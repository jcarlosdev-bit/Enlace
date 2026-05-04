import React, { useState, useEffect } from 'react';
import { useSpeech } from "./hooks/useSpeech.js";
import { searchWords } from "./services/searchEngine.js";

// Componentes
import SearchBar from "./components/search/SearchBar.jsx";
import SearchResults from "./components/search/SearchResults.jsx";
import CategoryGrid from "./components/navigation/CategoryGrid.jsx";
import CategoryView from "./components/navigation/CategoryView.jsx";
import WordDetail from "./components/word/WordDetail.jsx";

// DATOS
import categories from "./data/categories.json";
import words from "./data/words.json";

export default function App() {
  const [view, setView] = useState('home');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [selectedWord, setSelectedWord] = useState(null);

  const { listening, speak, startListening, transcript } = useSpeech();

  // 1. Efecto para la voz
  useEffect(() => {
    if (transcript) {
      setQuery(transcript);
    }
  }, [transcript]);

  // 2. Efecto para la búsqueda
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      if (view === 'search') setView('home');
      return;
    }

    // Usamos la función importada de searchEngine.js
    const filtered = searchWords(query, words);
    setResults(filtered);
    setView('search');
  }, [query]);

  return (
    <div className="min-h-screen w-full bg-sky-50 flex flex-col items-center p-4">
      {/* Cabecera */}
      <header className="w-full max-w-2xl text-center my-8">
        <h1 className="text-5xl font-black text-blue-900 tracking-tighter mb-2">ENLACE</h1>
        <p className="text-blue-600 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2">
          Asistente de Recuperación 🧠
        </p>
      </header>

      {/* Buscador */}
      <SearchBar 
        query={query} 
        setQuery={setQuery} 
        isListening={listening} 
        startListening={startListening} 
      />

      {/* Contenido Principal */}
      <main className="w-full max-w-4xl mt-8">
        {view === 'home' && (
          <CategoryGrid 
            categories={categories} 
            onSelect={(cat) => {
              setActiveCategory(cat);
              setView('category');
            }} 
          />
        )}

        {view === 'search' && (
          <SearchResults results={results} />
        )}

        {view === 'category' && activeCategory && (
          <CategoryView 
            category={activeCategory}
            words={words.filter(w => w.category === activeCategory.id)}
            onBack={() => setView('home')}
            onSelectWord={setSelectedWord}
          />
        )}
      </main>

      {/* Modal de Detalle */}
      {selectedWord && (
        <WordDetail 
          word={selectedWord} 
          onBack={() => setSelectedWord(null)} 
          onSpeak={speak} 
        />
      )}
    </div>
  );
}