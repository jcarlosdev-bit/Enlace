import React from 'react';

const SearchBar = ({ query, setQuery, isListening, startListening }) => {
  return (
    <div style={{ width: '100%', maxWidth: '600px', margin: '20px auto', padding: '0 15px' }}>
      
      {/* Contenedor del buscador con posición relativa para que el micro no se escape */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Describe lo que buscas..."
          className="w-full shadow-xl text-lg"
          style={{
            width: '100%',
            padding: '20px 60px 20px 25px',
            borderRadius: '50px',
            border: '2px solid #e2e8f0',
            fontSize: '1.1rem',
            outline: 'none',
            backgroundColor: 'white'
          }}
        />

        {/* Botón del micro forzado a estar dentro a la derecha */}
        <button
          onClick={(e) => {
            e.preventDefault();
            startListening();
          }}
          className={isListening ? 'animate-pulse' : ''}
          style={{
            position: 'absolute',
            right: '8px',
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            border: 'none',
            backgroundColor: isListening ? '#ef4444' : '#f1f5f9',
            color: isListening ? 'white' : '#94a3b8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease'
          }}
        >
          <span style={{ fontSize: '1.5rem' }}>
            {isListening ? '🛑' : '🎤'}
          </span>
        </button>

      </div>
    </div>
  );
};

export default SearchBar;