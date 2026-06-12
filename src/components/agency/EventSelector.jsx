import React, { useState } from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { Search, ArrowRight, MapPin, Calendar, Users, Banknote, Building2, CheckCircle2 } from 'lucide-react';
import { searchEvent } from '../../data/mockEvents';

const EventSelector = ({ onSelectEvent }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    
    if (!value.trim()) {
      setResults([]);
      setSearched(false);
      setSelected(null);
      return;
    }

    const found = searchEvent(value);
    setResults(found);
    setSearched(true);
    setSelected(null);
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{ 
          width: 64, height: 64, borderRadius: 16, background: COLORS.trueBlue,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px', boxShadow: '0 8px 24px rgba(0, 25, 101, 0.15)'
        }}>
          <Search size={28} color={COLORS.snowWhite} />
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: COLORS.ink, margin: '0 0 8px' }}>
          Selecionar Evento
        </h1>
        <p style={{ fontSize: 14, color: COLORS.textSecondary, margin: 0, maxWidth: 500, marginLeft: 'auto', marginRight: 'auto' }}>
          Digite o ID do evento no SELAS ou o código interno. O sistema carregará automaticamente todos os dados do SELAS.
        </p>
      </div>

      {/* Barra de Busca */}
      <div style={{ 
        display: 'flex', gap: 12, marginBottom: 32,
        background: COLORS.snowWhite, padding: 8, borderRadius: 12,
        border: `2px solid ${selected ? '#22C55E' : COLORS.borderMid}`,
        boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
        transition: 'border-color 0.2s'
      }}>
        <input
          value={query}
          onChange={handleInputChange}
          placeholder="Ex: 183604 ou 3741-9 ou ZEUS..."
          style={{
            flex: 1, padding: '14px 16px', border: 'none', fontSize: 15,
            fontFamily: fontStack, outline: 'none', background: 'transparent',
            color: COLORS.ink
          }}
        />
      </div>

      {/* Resultados */}
      {searched && results.length === 0 && (
        <div style={{ 
          textAlign: 'center', padding: 40, background: COLORS.snowWhite,
          borderRadius: 12, border: `1px solid ${COLORS.borderSoft}`
        }}>
          <p style={{ fontSize: 14, color: COLORS.textSecondary }}>
            Nenhum evento encontrado para "{query}". Verifique o ID e tente novamente.
          </p>
        </div>
      )}

      {results.map(ev => (
        <div
          key={ev.selas_id}
          onClick={() => setSelected(ev)}
          style={{
            background: COLORS.snowWhite,
            border: `2px solid ${selected?.selas_id === ev.selas_id ? COLORS.trueBlue : COLORS.borderSoft}`,
            borderRadius: 12, padding: 24, marginBottom: 16, cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: selected?.selas_id === ev.selas_id ? '0 4px 16px rgba(0, 25, 101, 0.1)' : 'none'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4, background: COLORS.trueBlue05, color: COLORS.trueBlue, fontWeight: 700 }}>
                  SELAS {ev.selas_id}
                </span>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4, background: COLORS.trueBlue05, color: COLORS.textSecondary, fontWeight: 600 }}>
                  {ev.internal_id}
                </span>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4, background: ev.status === 'realizado' ? '#F0FDF4' : '#FFFBEB', color: ev.status === 'realizado' ? '#166534' : '#92400E', fontWeight: 600 }}>
                  {ev.status === 'realizado' ? '✓ Realizado' : '⏳ Em fechamento'}
                </span>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: COLORS.ink, margin: '8px 0 4px' }}>{ev.titulo}</h3>
              <span style={{ fontSize: 13, color: COLORS.textSecondary }}>{ev.tipo_label}</span>
            </div>
            {selected?.selas_id === ev.selas_id && (
              <CheckCircle2 size={24} color={COLORS.trueBlue} />
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={14} color={COLORS.textTertiary} />
              <span style={{ fontSize: 12, color: COLORS.textSecondary }}>{ev.data_inicio}{ev.data_fim !== ev.data_inicio ? ` a ${ev.data_fim}` : ''}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={14} color={COLORS.textTertiary} />
              <span style={{ fontSize: 12, color: COLORS.textSecondary }}>{ev.local.cidade}/{ev.local.uf}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={14} color={COLORS.textTertiary} />
              <span style={{ fontSize: 12, color: COLORS.textSecondary }}>{ev.n_convidados} convidados</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Banknote size={14} color={COLORS.textTertiary} />
              <span style={{ fontSize: 12, color: COLORS.textSecondary, fontWeight: 600 }}>PO {ev.po_valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
          </div>

          <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${COLORS.borderSoft}`, display: 'flex', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Building2 size={12} color={COLORS.textTertiary} />
              <span style={{ fontSize: 11, color: COLORS.textTertiary }}>{ev.agencia.nome} · Coord: {ev.agencia.coordenador}</span>
            </div>
            <span style={{ fontSize: 11, color: COLORS.textTertiary }}>PO {ev.po_numero} · CC {ev.centro_custo}</span>
          </div>
        </div>
      ))}

      {/* Botão de Continuar */}
      {selected && (
        <div style={{ 
          position: 'sticky', bottom: 24, background: COLORS.snowWhite,
          padding: 20, borderRadius: 12, border: `1px solid ${COLORS.trueBlue}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          boxShadow: '0 -4px 24px rgba(0,0,0,0.08)'
        }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>{selected.titulo}</div>
            <div style={{ fontSize: 12, color: COLORS.textSecondary }}>
              {selected.n_convidados} convidados · {selected.aereo.bilhetes.length} bilhetes · PO {selected.po_valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
          </div>
          <button
            onClick={() => onSelectEvent(selected)}
            style={{
              padding: '12px 28px', background: COLORS.trueBlue, color: COLORS.snowWhite,
              border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
              fontFamily: fontStack, boxShadow: '0 4px 12px rgba(0, 25, 101, 0.2)'
            }}
          >
            Iniciar Fechamento <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default EventSelector;
