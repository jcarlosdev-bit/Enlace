import React from 'react';

const SearchResults = ({ results }) => {
  if (results.length === 0) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {results.map((result) => (
        <div 
          key={result.id}
          className="bg-white p-6 rounded-3xl shadow-lg flex flex-col items-center hover:scale-105 transition-transform cursor-pointer border-2 border-transparent hover:border-blue-200"
        >
          <span className="text-5xl mb-3">{result.icon}</span>
          {/* Cambiamos result.name por result.word */}
          <span className="text-xl font-bold text-blue-900">{result.word}</span>
        </div>
      ))}
    </div>
  );
};

export default SearchResults;