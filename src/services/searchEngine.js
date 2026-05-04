export const searchWords = (query, words) => {
  if (!query || query.trim().length < 2) return [];

  const ignore = ["me", "he", "que", "el", "la", "un", "una", "de", "hace", "con", "persona", "quien", "tengo"];
  
  const terms = query.toLowerCase()
    .split(/\s+/)
    .filter(w => w.length > 2 && !ignore.includes(w));

  if (terms.length === 0) return [];

  const results = words.map(item => {
    let score = 0;
    const wordLower = item.word.toLowerCase();
    
    // Categorizamos las pistas para darles peso
    const highPriority = (item.hints?.functional || []).join(" ").toLowerCase();
    const normalPriority = [
      ...(item.hints?.sensory || []),
      ...(item.hints?.location || []),
      ...(item.hints?.action || [])
    ].join(" ").toLowerCase();

    terms.forEach(term => {
      const root = term.length > 3 ? term.replace(/(es|s|a|o|ado|ido)$/g, "") : term;

      // 1. Prioridad Máxima: La palabra coincide directamente (Ej: buscas "Mecánico")
      if (wordLower.includes(root)) score += 100;

      // 2. Prioridad Alta: Está en la función principal (Ej: buscas "arregla" o "coche")
      if (highPriority.includes(root)) score += 10;

      // 3. Prioridad Baja: Está en detalles sensoriales o lugares
      if (normalPriority.includes(root)) score += 1;
    });

    return { ...item, score };
  });

  // Solo devolvemos los que tengan coincidencia y ORDENAMOS por puntos
  return results
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);
};