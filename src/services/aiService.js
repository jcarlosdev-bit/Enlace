/**
 * aiService.js
 * Comunicación directa con Claude API.
 *
 * IMPORTANTE — API Key:
 * Crea .env en la raíz del proyecto:
 *   VITE_ANTHROPIC_API_KEY=sk-ant-tu-clave-aqui
 */

// ── Prompt optimizado para anomia ────────────────────────────
// Diseñado para interpretar descripciones vagas, circunloquios
// y frases incompletas típicas de quien tiene dificultad para
// encontrar palabras. Claude SIEMPRE debe dar una respuesta,
// aunque la descripción sea muy vaga o incompleta.
const SYSTEM_PROMPT = `Eres el asistente de recuperación de palabras de "Enlace".
El usuario tiene anomia post-ictus: sabe lo que quiere decir pero no encuentra la palabra.
Sus descripciones serán vagas, incompletas o con rodeos. Tu trabajo es adivinar la palabra exacta.

EJEMPLOS de cómo razona el usuario y qué debes devolver:
- "persona que estudia el cosmos / universo / espacio" → "Astrónomo"
- "lo que mide la fiebre" → "Termómetro"
- "el aparato que calienta el café" → "Microondas"
- "cuando el código no funciona" → "Bug"
- "la función que espera otra función" → "Promesa (Promise)"
- "persona que arregla los dientes" → "Dentista"
- "el líquido rojo del cuerpo" → "Sangre"
- "cuando no recuerdas las palabras" → "Anomia"

REGLAS:
- Responde SIEMPRE con un JSON válido. Sin texto antes ni después. Sin markdown.
- Elige la palabra MÁS CONCRETA y COTIDIANA posible en español de España.
- Si la descripción encaja con varias palabras, elige la más probable dado el contexto.
- Si la descripción es muy vaga pero puedes inferir algo con confidence > 0.4, hazlo.
- Solo devuelve confidence: 0 si la descripción es completamente ininteligible.
- El campo "emoji" debe representar visualmente la palabra de forma clara e inequívoca.

FORMATO (obligatorio, sin excepciones):
{
  "word": "Palabra en español",
  "emoji": "🔭",
  "phonetic": "as-TRÓ-no-mo",
  "definition": "Científico que estudia los astros, planetas y el universo.",
  "example": "El astrónomo observó una nueva estrella con su telescopio.",
  "category": "profesiones",
  "confidence": 0.95,
  "hints": {
    "functional": ["estudia el universo", "observa estrellas y planetas"],
    "sensory":    ["usa telescopio", "trabaja de noche"],
    "location":   ["observatorio", "universidad"],
    "action":     ["observar", "investigar", "calcular órbitas"],
    "negative":   ["no es astronauta", "no viaja al espacio"]
  },
  "related": ["Astrología", "Telescopio", "Cosmología", "NASA", "Planeta"],
  "type": "ai"
}`;

export async function askAI(query) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;

  if (!apiKey) {
    console.warn('[Enlace] Falta VITE_ANTHROPIC_API_KEY en el archivo .env');
    return null;
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model:      'claude-sonnet-4-5',
        max_tokens: 600,
        system:     SYSTEM_PROMPT,
        messages: [{
          role:    'user',
          content: `El usuario describe: "${query}"\n\n¿Qué palabra busca?`,
        }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Claude API ${response.status}: ${await response.text()}`);
    }

    const data  = await response.json();
    const raw   = data.content?.map(b => b.text || '').join('').trim();
    const clean = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);

    if (!parsed || parsed.confidence < 0.35) return null;

    return {
      id:         `ai-${Date.now()}`,
      word:       parsed.word,
      phonetic:   parsed.phonetic    || '',
      icon:       parsed.emoji       || '🔍',
      category:   parsed.category    || 'conceptos',
      definition: parsed.definition  || '',
      example:    parsed.example     || '',
      hints:      parsed.hints || { functional:[], sensory:[], location:[], action:[], negative:[] },
      related:    parsed.related     || [],
      confidence: parsed.confidence  || 0,
      type:       'ai',
      isAiResult: true,
    };

  } catch (err) {
    console.error('[Enlace] Error en askAI:', err.message);
    return null;
  }
}