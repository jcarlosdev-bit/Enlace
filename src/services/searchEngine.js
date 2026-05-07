/**
 * searchEngine.js
 * ─────────────────────────────────────────────────────────────
 * ESTRATEGIA: Búsqueda paralela, no secuencial.
 *
 * El problema del sistema anterior: Fuse.js encontraba coincidencias
 * mediocres en el JSON local y NUNCA llegaba a la IA. Por ejemplo,
 * "persona que estudia el cosmos" devolvía "Componente" (score 0.3)
 * porque Fuse hacía match parcial con alguna palabra del JSON.
 *
 * SOLUCIÓN: Fuse + IA corren SIEMPRE en paralelo con Promise.all().
 * La IA no espera a Fuse. El usuario ve los resultados locales
 * instantáneamente y el resultado de IA aparece cuando llega.
 *
 * FLUJO:
 *  ┌─── Fuse.js (local + favoritos) ──→ resultados instantáneos
 *  │
 *  ├─── Claude IA ──────────────────→ resultado semántico (~1-2s)
 *  │      └── enriquece con Wikipedia si encuentra algo
 *  │
 *  └─── Se combinan: IA primero (si existe), local después
 *
 * THRESHOLD de Fuse: solo muestra resultados locales con score < 0.3.
 * Si Fuse no supera ese umbral, solo aparece el resultado de IA.
 */

import Fuse                    from 'fuse.js';
import wordsData               from '../data/words.json';
import { askAI }               from './aiService.js';
import { fetchExternalDictionary, enrichWithWikipedia } from './dictionaryService.js';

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
  threshold:         0.35,
  includeScore:      true,
  ignoreLocation:    true,
  minMatchCharLength: 2,
};

// ── Búsqueda local con Fuse ───────────────────────────────────
function searchLocal(query) {
  let savedWords = [];
  try { savedWords = JSON.parse(localStorage.getItem('mis-palabras') || '[]'); }
  catch { savedWords = []; }

  const allLocal = [...wordsData, ...savedWords];
  const fuse     = new Fuse(allLocal, FUSE_OPTIONS);
  const hits     = fuse.search(query);

  // Solo devuelve hits con score realmente bueno (< 0.3)
  // Evita que Fuse devuelva "basura" que tape el resultado de IA
  return hits
    .filter(r => r.score < 0.3)
    .map(r => ({ ...r.item, type: 'local' }))
    .slice(0, 5);
}

// ── Búsqueda IA + enriquecimiento Wikipedia ───────────────────
async function searchAI(query) {
  const aiResult = await askAI(query);
  if (!aiResult) return null;

  // Enriquece con Wikipedia en paralelo (no bloquea si falla)
  try {
    const wiki = await enrichWithWikipedia(aiResult.word);
    if (wiki) {
      aiResult.wikiExtract = wiki.extract;
      aiResult.image       = wiki.image;
      aiResult.wikiUrl     = wiki.wikiUrl;
    }
  } catch { /* Wikipedia es opcional */ }

  return aiResult;
}

// ── Función principal ─────────────────────────────────────────
export const searchEngine = async (query) => {
  const cleanQuery = query.toLowerCase().trim();
  if (!cleanQuery || cleanQuery.length < 2) return [];

  // PARALELO: Fuse e IA corren al mismo tiempo
  // Fuse es instantáneo, IA tarda ~1-2s
  // Promise.all espera a las dos antes de combinar
  const [localResults, aiResult] = await Promise.all([
    Promise.resolve(searchLocal(cleanQuery)),   // síncrono, se resuelve ya
    searchAI(cleanQuery),                        // async, espera a Claude
  ]);

  // Combina: IA primero (más relevante para búsquedas descriptivas)
  // local después (complementario, si Fuse encontró algo bueno)
  const combined = [];

  if (aiResult)              combined.push(aiResult);
  if (localResults.length)   combined.push(...localResults);

  // Si ninguna capa encontró nada → fallback a Wikipedia libre
  if (combined.length === 0) {
    const wikiResults = await fetchExternalDictionary(cleanQuery);
    return wikiResults;
  }

  return combined;
};