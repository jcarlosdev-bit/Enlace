/**
 * App.jsx
 * ─────────────────────────────────────────────────────────────
 * UX mejorada para búsqueda con IA:
 *
 * ANTES: El usuario esperaba a Fuse + IA antes de ver cualquier resultado.
 * AHORA: Los resultados locales aparecen al instante (Fuse es síncrono).
 *        El badge "IA pensando..." aparece mientras Claude responde.
 *        Cuando la IA llega, se inserta encima sin borrar lo que ya había.
 *
 * Esto es crítico para anomia: el usuario ve feedback inmediato
 * y no siente que la app está rota mientras espera a la IA.
 */
import React, { useState, useEffect, useRef } from 'react';
import Fuse                from 'fuse.js';
import { useSpeech }       from "./hooks/useSpeech.js";
import { askAI }           from "./services/aiService.js";
import { enrichWithWikipedia, fetchExternalDictionary } from "./services/dictionaryService.js";
import SearchBar           from "./components/search/SearchBar.jsx";
import SearchResults       from "./components/search/SearchResults.jsx";
import CategoryGrid        from "./components/navigation/CategoryGrid.jsx";
import WordDetail          from "./components/word/WordDetail.jsx";
import categories          from "./data/categories.json";
import wordsData           from "./data/words.json";

// Fuse configurado para búsqueda local
const FUSE_OPTIONS = {
  keys: [
    { name: 'word',             weight: 2.0 },
    { name: 'hints.functional', weight: 1.8 },
    { name: 'hints.action',     weight: 1.5 },
    { name: 'hints.sensory',    weight: 1.2 },
    { name: 'hints.location',   weight: 1.0 },
    { name: 'tags',             weight: 1.4 },
    { name: 'related',          weight: 1.0 },
    { name: 'definition',       weight: 0.8 },
  ],
  threshold: 0.35, includeScore: true, ignoreLocation: true, minMatchCharLength: 2,
};

export default function App() {
  const [view,          setView]         = useState('home');
  const [query,         setQuery]        = useState('');
  const [localResults,  setLocalResults] = useState([]);   // Fuse — instantáneo
  const [aiResult,      setAiResult]     = useState(null); // Claude — async
  const [isLoadingAI,   setIsLoadingAI]  = useState(false);
  const [selectedWord,  setSelectedWord] = useState(null);
  const [toast,         setToast]        = useState(null);

  const [savedWords, setSavedWords] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mis-palabras') || '[]'); }
    catch { return []; }
  });

  const { listening, speak, startListening, transcript } = useSpeech();
  const toastRef   = useRef(null);
  const aiAbortRef = useRef(0); // cancela respuestas de IA obsoletas

  // Transcript del micrófono → query
  useEffect(() => { if (transcript) setQuery(transcript); }, [transcript]);

  // Toast temporal
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(null), 2500);
  };

  // Guardar en favoritos
  const handleSaveWord = (wordObj) => {
    if (savedWords.some(w => w.word === wordObj.word)) {
      showToast(`"${wordObj.word}" ya está en favoritos`, 'info');
      return;
    }
    const updated = [wordObj, ...savedWords];
    setSavedWords(updated);
    localStorage.setItem('mis-palabras', JSON.stringify(updated));
    showToast(`✅ "${wordObj.word}" guardada`);
  };

  // Eliminar favorito
  const handleRemoveSaved = (word, e) => {
    e.stopPropagation();
    const updated = savedWords.filter(w => w.word !== word);
    setSavedWords(updated);
    localStorage.setItem('mis-palabras', JSON.stringify(updated));
  };

  // ── BÚSQUEDA EN DOS FASES ─────────────────────────────────────
  useEffect(() => {
    if (query.trim().length === 0) {
      setLocalResults([]);
      setAiResult(null);
      setIsLoadingAI(false);
      setView('home');
      return;
    }
    if (query.trim().length < 3) return;

    setView('search');
    const requestId = ++aiAbortRef.current;

    // ── FASE 1: Fuse local — instantáneo, sin await ───────────
    const saved    = (() => { try { return JSON.parse(localStorage.getItem('mis-palabras') || '[]'); } catch { return []; } })();
    const allLocal = [...wordsData, ...saved];
    const fuse     = new Fuse(allLocal, FUSE_OPTIONS);
    const hits     = fuse.search(query.toLowerCase().trim());
    const goodHits = hits.filter(r => r.score < 0.3).map(r => ({ ...r.item, type: 'local' })).slice(0, 5);

    setLocalResults(goodHits); // el usuario ve esto inmediatamente

    // ── FASE 2: Claude IA — con debounce 500ms ────────────────
    setIsLoadingAI(true);
    setAiResult(null);

    const timer = setTimeout(async () => {
      if (requestId !== aiAbortRef.current) return; // query cambió, ignorar

      try {
        const ai = await askAI(query.trim());
        if (requestId !== aiAbortRef.current) return;

        if (ai) {
          // Enriquece con Wikipedia sin bloquear
          try {
            const wiki = await enrichWithWikipedia(ai.word);
            if (wiki && requestId === aiAbortRef.current) {
              ai.wikiExtract = wiki.extract;
              ai.image       = wiki.image;
              ai.wikiUrl     = wiki.wikiUrl;
            }
          } catch { /* opcional */ }

          if (requestId === aiAbortRef.current) setAiResult(ai);
        } else if (goodHits.length === 0) {
          // Sin resultados en ninguna capa → Wikipedia libre
          const wiki = await fetchExternalDictionary(query.trim());
          if (requestId === aiAbortRef.current) setLocalResults(wiki);
        }
      } catch (err) {
        console.error('AI search error:', err);
      } finally {
        if (requestId === aiAbortRef.current) setIsLoadingAI(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  // Combina resultados: IA primero, locales después
  const allResults = [
    ...(aiResult ? [aiResult] : []),
    ...localResults,
  ];

  const noResults = !isLoadingAI && allResults.length === 0 && query.trim().length >= 3;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f0f9ff', padding: '20px', fontFamily: 'sans-serif' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '4px' }}>
        <h1 style={{ textAlign: 'center', color: '#1e3a8a', fontSize: '40px', fontWeight: '900', margin: 0 }}>
          ENLACE 🧠
        </h1>
        {savedWords.length > 0 && (
          <span style={{ backgroundColor: '#10b981', color: 'white', fontSize: '13px', fontWeight: 'bold', padding: '4px 10px', borderRadius: '99px' }}>
            ⭐ {savedWords.length}
          </span>
        )}
      </div>
      <p style={{ textAlign: 'center', color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>
        Describe lo que buscas con tus palabras
      </p>

      <SearchBar query={query} setQuery={setQuery} isListening={listening} startListening={startListening} />

      {/* Badge IA pensando — aparece mientras Claude responde */}
      {isLoadingAI && view === 'search' && (
        <div style={{ textAlign: 'center', margin: '12px 0' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            backgroundColor: '#ede9fe', color: '#7c3aed',
            padding: '8px 18px', borderRadius: '99px',
            fontSize: '13px', fontWeight: 'bold',
          }}>
            <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>✨</span>
            La IA está buscando la palabra…
          </span>
        </div>
      )}

      <main style={{ maxWidth: '800px', margin: '16px auto' }}>

        {/* Home: Favoritos + Categorías */}
        {view === 'home' && (
          <div>
            {savedWords.length > 0 && (
              <div style={{ marginBottom: '30px' }}>
                <h2 style={{ color: '#1e3a8a', marginBottom: '12px' }}>⭐ Mis Favoritos</h2>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {savedWords.map((w, i) => (
                    <div key={i} onClick={() => setSelectedWord(w)} style={{
                      padding: '10px 16px', backgroundColor: 'white',
                      borderRadius: '15px', cursor: 'pointer',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
                      border: '1px solid #e2e8f0',
                      display: 'flex', alignItems: 'center', gap: '8px',
                      fontSize: '15px', fontWeight: '600', color: '#1e293b',
                    }}>
                      <span>{w.icon || '📝'}</span>
                      {w.word}
                      <button onClick={(e) => handleRemoveSaved(w.word, e)} style={{
                        background: 'none', border: 'none', color: '#94a3b8',
                        cursor: 'pointer', fontSize: '16px', padding: 0, lineHeight: 1,
                      }}>×</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <h2 style={{ color: '#1e3a8a', marginBottom: '12px' }}>Categorías</h2>
            <CategoryGrid categories={categories} onSelect={() => {}} />
          </div>
        )}

        {/* Búsqueda: resultados */}
        {view === 'search' && allResults.length > 0 && (
          <SearchResults results={allResults} onSelectWord={setSelectedWord} onSave={handleSaveWord} />
        )}

        {/* Sin resultados */}
        {view === 'search' && noResults && (
          <div style={{
            textAlign: 'center', padding: '40px', color: '#64748b',
            backgroundColor: 'white', borderRadius: '20px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.06)',
          }}>
            <p style={{ fontSize: '40px', margin: '0 0 12px' }}>🤔</p>
            <p style={{ fontSize: '18px', fontWeight: '600', margin: '0 0 8px' }}>No encontré esa palabra</p>
            <p style={{ fontSize: '14px', margin: 0 }}>
              Intenta describirlo de otra manera.<br />
              <em>"la persona que estudia las estrellas"</em> → Astrónomo
            </p>
          </div>
        )}
      </main>

      {selectedWord && (
        <WordDetail word={selectedWord} onBack={() => setSelectedWord(null)} onSpeak={speak} />
      )}

      {toast && (
        <div style={{
          position: 'fixed', bottom: '24px', left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: toast.type === 'info' ? '#3b82f6' : '#10b981',
          color: 'white', padding: '12px 24px',
          borderRadius: '99px', fontWeight: 'bold', fontSize: '14px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.2)', zIndex: 9999,
        }}>
          {toast.msg}
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}