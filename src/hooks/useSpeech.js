import { useState, useCallback, useRef } from 'react';

export function useSpeech() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);

  const supported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  const startListening = useCallback((onResult) => {
    if (!supported) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRecognition();

    rec.lang = 'es-ES';
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => setListening(true);
    
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setTranscript(text); // IMPORTANTE: Esto es lo que actualiza el buscador
      if (typeof onResult === 'function') {
        onResult(text);
      }
    };

    rec.onend = () => setListening(false);
    rec.onerror = (e) => {
      console.error('Speech recognition error:', e.error);
      setListening(false);
    };

    recognitionRef.current = rec;
    rec.start();
  }, [supported]);

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    window.speechSynthesis.speak(utterance);
  };

  return { listening, transcript, startListening, speak, supported };
} // Asegúrate de que esta llave final esté puesta