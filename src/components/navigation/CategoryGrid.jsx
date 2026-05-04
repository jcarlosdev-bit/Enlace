import React from 'react';

const CategoryGrid = ({ categories = [], onSelect }) => {
  // Si por alguna razón no hay categorías, no dibujamos nada pero no rompemos la app
  if (!categories || categories.length === 0) {
    return <div className="p-4 text-center">Cargando categorías...</div>;
  }

  return (
    <div className="grid grid-cols-2 gap-4 p-4 max-w-2xl mx-auto">
      {categories.map((cat) => (
        <div
          key={cat.id}
          onClick={() => onSelect(cat)}
          style={{ backgroundColor: cat.color }}
          className="p-8 rounded-3xl text-white text-center shadow-lg cursor-pointer transform active:scale-95 transition-all"
        >
          <span className="text-5xl block mb-2">{cat.icon}</span>
          <span className="font-bold text-xl uppercase">{cat.label}</span>
        </div>
      ))}
    </div>
  );
};

export default CategoryGrid;