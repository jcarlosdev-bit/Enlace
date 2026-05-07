/**
 * dictionaryService.js
 * ─────────────────────────────────────────────────────────────
 * Servicio Wikipedia en español.
 * Dos modos de uso:
 *
 *  1. fetchExternalDictionary(query)
 *     Búsqueda libre — devuelve hasta 5 resultados de Wikipedia
 *     para mostrar cuando no hay nada en local ni en IA.
 *
 *  2. enrichWithWikipedia(word)
 *     Enriquecimiento — dado un nombre exacto, devuelve extracto
 *     + imagen para añadir al resultado de IA. Esto lo llama
 *     searchEngine.js después de que askAI() devuelva un resultado.
 */

// ── Búsqueda libre en Wikipedia ────────────────────────────────
export const fetchExternalDictionary = async (query) => {
  try {
    // Paso 1: búsqueda de artículos
    const searchUrl = [
      'https://es.wikipedia.org/w/api.php',
      '?action=query',
      '&list=search',
      `&srsearch=${encodeURIComponent(query)}`,
      '&format=json',
      '&origin=*',
      '&srlimit=5',
    ].join('');

    const searchRes  = await fetch(searchUrl);
    const searchData = await searchRes.json();

    if (!searchData.query?.search?.length) return [];

    // Paso 2: imágenes para esos artículos
    const titles = searchData.query.search.map(i => i.title).join('|');
    const imgUrl = [
      'https://es.wikipedia.org/w/api.php',
      '?action=query',
      '&prop=pageimages',
      '&format=json',
      '&piprop=thumbnail',
      '&pithumbsize=300',
      `&titles=${encodeURIComponent(titles)}`,
      '&origin=*',
    ].join('');

    const imgRes  = await fetch(imgUrl);
    const imgData = await imgRes.json();
    const pages   = imgData.query?.pages || {};

    // Combina búsqueda + imágenes
    return searchData.query.search.map(item => {
      const pageInfo  = Object.values(pages).find(p => p.title === item.title);
      const thumbnail = pageInfo?.thumbnail?.source || null;
      const snippet   = item.snippet.replace(/<[^>]*>/g, '');

      return {
        id:       item.pageid,
        word:     item.title,
        icon:     '📖',
        category: 'conceptos',
        definition: snippet.slice(0, 120) + '…',
        example:  '',
        hints: {
          functional: [snippet.slice(0, 80) + '…'],
          sensory:    [],
          location:   [],
          action:     [],
          negative:   [],
        },
        related:  [],
        image:    thumbnail,                // ← imagen real de Wikipedia
        wikiUrl:  `https://es.wikipedia.org/wiki/${encodeURIComponent(item.title)}`,
        type:     'wiki',
      };
    });

  } catch (err) {
    console.error('[Enlace] Error fetchExternalDictionary:', err);
    return [];
  }
};

// ── Enriquecimiento de un resultado IA con Wikipedia ──────────
// Recibe el nombre exacto que devolvió la IA y busca su resumen
// + imagen en Wikipedia para adjuntarlos al resultado.
export const enrichWithWikipedia = async (wordName) => {
  try {
    const url = [
      'https://es.wikipedia.org/api/rest_v1/page/summary/',
      encodeURIComponent(wordName),
    ].join('');

    const res  = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();

    return {
      extract:  data.extract?.slice(0, 220) || null,
      image:    data.thumbnail?.source       || null,
      wikiUrl:  data.content_urls?.desktop?.page || null,
    };
  } catch {
    return null; // Wikipedia nunca bloquea la búsqueda si falla
  }
};