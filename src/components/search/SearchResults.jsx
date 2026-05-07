/**
 * SearchResults.jsx
 * ─────────────────────────────────────────────────────────────
 * Tu componente original mejorado:
 *  - Badge tri-color: MI LISTA (verde) | IA ✨ (morado) | WIKI (azul)
 *  - Barra de confianza para resultados de IA
 *  - Imagen de Wikipedia si existe
 *  - Extracto de Wikipedia si existe
 *  - Botón guardar (+) en todos los tipos
 *  - Primer resultado de IA destacado (más grande)
 */
import React from 'react';

// Configuración de badges por tipo de resultado
const BADGE = {
  local: { label: 'MI LISTA', bg: '#10b981', text: 'white' },
  ai:    { label: 'IA ✨',    bg: '#7c3aed', text: 'white' },
  wiki:  { label: 'WIKI',    bg: '#3b82f6', text: 'white' },
};

// ── Tarjeta destacada para el primer resultado de IA ─────────
function AICard({ result, onSelectWord, onSave }) {
  const badge = BADGE[result.type] || BADGE.wiki;
  const pct   = result.confidence ? Math.round(result.confidence * 100) : null;
  const barColor = pct >= 80 ? '#10b981' : pct >= 55 ? '#3b82f6' : '#f59e0b';

  return (
    <div
      onClick={() => onSelectWord && onSelectWord(result)}
      style={{
        backgroundColor: 'white',
        borderRadius: '20px',
        boxShadow: '0 8px 24px rgba(124,58,237,0.15)',
        border: '2px solid #7c3aed',
        padding: '24px',
        cursor: 'pointer',
        marginBottom: '20px',
        position: 'relative',
        transition: 'transform 0.15s ease',
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
    >
      {/* Badge */}
      <span style={{
        backgroundColor: badge.bg, color: badge.text,
        fontSize: '11px', padding: '3px 10px',
        borderRadius: '10px', fontWeight: 'bold',
      }}>
        {badge.label}
      </span>

      <div style={{ display: 'flex', gap: '16px', marginTop: '12px', alignItems: 'flex-start' }}>
        {/* Imagen Wikipedia o emoji grande */}
        <div style={{ flexShrink: 0 }}>
          {result.image
            ? <img
                src={result.image}
                alt={result.word}
                style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '12px' }}
              />
            : <span style={{ fontSize: '4rem', lineHeight: 1 }}>{result.icon || '🔍'}</span>
          }
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Palabra — protagonista */}
          <h2 style={{ fontSize: '2rem', fontWeight: '900', color: '#7c3aed', margin: '0 0 4px', lineHeight: 1.1 }}>
            {result.word}
          </h2>

          {/* Fonética */}
          {result.phonetic && (
            <p style={{ fontSize: '12px', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 8px' }}>
              {result.phonetic}
            </p>
          )}

          {/* Definición */}
          <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.5, margin: '0 0 10px' }}>
            {result.definition}
          </p>

          {/* Barra de confianza */}
          {pct !== null && (
            <div style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Confianza de la IA</span>
                <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#1e293b' }}>{pct}%</span>
              </div>
              <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', backgroundColor: barColor, borderRadius: '99px', transition: 'width 0.6s ease' }} />
              </div>
            </div>
          )}

          {/* Extracto Wikipedia */}
          {result.wikiExtract && (
            <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', padding: '10px', marginBottom: '10px', borderLeft: '3px solid #3b82f6' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span style={{ fontSize: '12px' }}>📖</span>
                <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Wikipedia</span>
              </div>
              <p style={{ fontSize: '12px', color: '#475569', lineHeight: 1.5, margin: 0 }}>
                {result.wikiExtract}
                {result.wikiUrl && (
                  <a
                    href={result.wikiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    style={{ color: '#3b82f6', marginLeft: '4px', fontWeight: 'bold' }}
                  >
                    leer más
                  </a>
                )}
              </p>
            </div>
          )}

          {/* Relacionadas */}
          {result.related?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {result.related.slice(0, 4).map((r, i) => (
                <span key={i} style={{
                  fontSize: '11px', padding: '2px 10px',
                  backgroundColor: '#ede9fe', color: '#7c3aed',
                  borderRadius: '99px', border: '1px solid #c4b5fd',
                }}>
                  {r}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Botón guardar */}
      <button
        onClick={e => { e.stopPropagation(); onSave(result); }}
        title="Guardar en Mis Favoritos"
        style={{
          position: 'absolute', bottom: '16px', right: '16px',
          backgroundColor: '#10b981', color: 'white',
          border: 'none', borderRadius: '50%',
          width: '38px', height: '38px',
          cursor: 'pointer', fontSize: '22px', fontWeight: 'bold',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(16,185,129,0.3)',
        }}
      >
        +
      </button>
    </div>
  );
}

// ── Tarjeta compacta para resultados locales y wiki ───────────
function CompactCard({ result, onSelectWord, onSave }) {
  const badge = BADGE[result.type] || BADGE.local;

  return (
    <div
      onClick={() => onSelectWord && onSelectWord(result)}
      style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '20px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.08)',
        position: 'relative',
        cursor: 'pointer',
        border: '2px solid #e2e8f0',
        transition: 'all 0.15s ease',
        minHeight: '120px',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.12)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.08)';
      }}
    >
      <span style={{
        backgroundColor: badge.bg, color: badge.text,
        fontSize: '10px', padding: '2px 8px',
        borderRadius: '10px', fontWeight: 'bold',
      }}>
        {badge.label}
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
        {result.image
          ? <img src={result.image} alt={result.word} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} />
          : <span style={{ fontSize: '2rem', lineHeight: 1, flexShrink: 0 }}>{result.icon || '📝'}</span>
        }
        <div>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0, color: '#1e293b' }}>{result.word}</h3>
          {result.phonetic && (
            <p style={{ fontSize: '11px', color: '#94a3b8', margin: '2px 0 0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {result.phonetic}
            </p>
          )}
        </div>
      </div>

      <p style={{ color: '#64748b', fontSize: '13px', fontStyle: 'italic', marginTop: '8px', marginBottom: '20px' }}>
        {result.hints?.functional?.[0] || result.definition?.slice(0, 60)}
      </p>

      <button
        onClick={e => { e.stopPropagation(); onSave(result); }}
        title="Guardar en Mis Favoritos"
        style={{
          position: 'absolute', bottom: '10px', right: '10px',
          backgroundColor: '#10b981', color: 'white',
          border: 'none', borderRadius: '50%',
          width: '35px', height: '35px',
          cursor: 'pointer', fontSize: '20px', fontWeight: 'bold',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        +
      </button>
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────
const SearchResults = ({ results, onSelectWord, onSave }) => {
  if (!results || results.length === 0) return null;

  // Separa el primer resultado de IA del resto
  const firstAI    = results.find(r => r.type === 'ai');
  const restResults = results.filter(r => r !== firstAI);

  return (
    <div style={{ width: '100%', marginTop: '20px' }}>

      {/* Resultado de IA — destacado en la parte superior */}
      {firstAI && (
        <AICard result={firstAI} onSelectWord={onSelectWord} onSave={onSave} />
      )}

      {/* Resto de resultados — grid compacto */}
      {restResults.length > 0 && (
        <>
          {firstAI && (
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
              También encontrado en tu enciclopedia:
            </p>
          )}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '16px',
          }}>
            {restResults.map((result, index) => (
              <CompactCard
                key={result.id || index}
                result={result}
                onSelectWord={onSelectWord}
                onSave={onSave}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default SearchResults;