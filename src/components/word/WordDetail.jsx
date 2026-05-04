import React from 'react';

const WordDetail = ({ word, onBack, onSpeak }) => {
  // Si por algún motivo 'word' no existe, no dibujamos nada para evitar el error
  if (!word) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-[40px] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        
        {/* Cabecera de color con el icono */}
        <div className="bg-blue-600 p-12 flex justify-center items-center relative">
           <button 
            onClick={onBack}
            className="absolute top-6 left-6 text-white/80 hover:text-white text-4xl"
          >
            ✕
          </button>
          <span className="text-9xl drop-shadow-lg">{word.icon}</span>
        </div>

        {/* Cuerpo con la palabra y el botón de voz */}
        <div className="p-10 text-center">
          {/* Cambiamos word.name por word.word que es lo que hay en tu JSON */}
          <h2 className="text-6xl font-black text-blue-900 mb-8 tracking-tight">
            {word.word}
          </h2>

          <button
            onClick={() => onSpeak(word.word)} // Aquí también usamos word.word
            className="w-full bg-blue-100 hover:bg-blue-200 text-blue-700 py-6 rounded-3xl flex items-center justify-center gap-4 transition-all active:scale-95"
          >
            <span className="text-4xl">🔊</span>
            <span className="text-2xl font-bold">Escuchar</span>
          </button>
        </div>
        
      </div>
    </div>
  );
};

export default WordDetail;