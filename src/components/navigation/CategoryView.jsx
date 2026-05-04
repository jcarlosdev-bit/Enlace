import React from 'react';

const CategoryView = ({ category, words, onBack, onSelectWord }) => {
  return (
    <div className="p-4 max-w-2xl mx-auto">
      <button onClick={onBack} className="mb-6 text-blue-600 font-bold flex items-center">
        ← VOLVER AL INICIO
      </button>
      <h2 className="text-3xl font-black mb-6 uppercase" style={{ color: category.color }}>
        {category.label}
      </h2 >
      <div className="grid gap-3">
        {words.map((w, i) => (
          <div
            key={i}
            onClick={() => onSelectWord(w)}
            className="bg-white p-6 rounded-2xl shadow border-l-8 border-blue-400 cursor-pointer text-2xl font-bold"
          >
            {w.word}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryView;