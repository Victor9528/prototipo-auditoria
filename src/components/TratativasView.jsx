import React, { useState, useMemo } from 'react';
import { COLORS, fontStack } from '../styles/theme';
import SectionHeader from './SectionHeader';
import FilterPill from './FilterPill';
import FlagRow from './FlagRow';

const TratativasView = ({ flags, aspectos, flagStates = {}, eventId, onTreatFlag }) => {
  const [filter, setFilter] = useState('todos');

  const filtered = useMemo(() => {
    if (filter === 'criticos') return flags.filter(f => f.gravidade === 'vermelho');
    if (filter === 'atencao') return flags.filter(f => f.gravidade === 'amarelo');
    if (filter === 'pendentes') return flags.filter(f => !flagStates[`${eventId}::${f.id}`]);
    if (filter === 'resolvidos') return flags.filter(f => !!flagStates[`${eventId}::${f.id}`]);
    return flags;
  }, [filter, flags, flagStates, eventId]);

  const totalTreated = flags.filter(f => !!flagStates[`${eventId}::${f.id}`]).length;
  const pct = flags.length > 0 ? Math.round((totalTreated / flags.length) * 100) : 0;

  return (
    <div>
      <SectionHeader
        title="Tratativas de divergências"
        subtitle="Gerencie cada flag identificada pelo motor de auditoria"
      />

      {/* Barra de progresso */}
      <div style={{ marginBottom: 24, background: COLORS.snowWhite, padding: 16, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.ink }}>{totalTreated}/{flags.length} flags tratadas</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: pct === 100 ? '#166534' : COLORS.trueBlue }}>{pct}%</span>
        </div>
        <div style={{ height: 6, background: COLORS.trueBlue05, borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: pct === 100 ? '#22C55E' : COLORS.trueBlue, borderRadius: 3, transition: 'width 0.3s ease' }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <FilterPill active={filter === 'todos'} onClick={() => setFilter('todos')}>Todas ({flags.length})</FilterPill>
        <FilterPill active={filter === 'pendentes'} onClick={() => setFilter('pendentes')}>Pendentes ({flags.length - totalTreated})</FilterPill>
        <FilterPill active={filter === 'resolvidos'} onClick={() => setFilter('resolvidos')}>Resolvidos ({totalTreated})</FilterPill>
        <FilterPill active={filter === 'criticos'} onClick={() => setFilter('criticos')}>Críticos ({flags.filter(f => f.gravidade === 'vermelho').length})</FilterPill>
        <FilterPill active={filter === 'atencao'} onClick={() => setFilter('atencao')}>Atenção ({flags.filter(f => f.gravidade === 'amarelo').length})</FilterPill>
      </div>

      <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, overflow: 'hidden' }}>
        {filtered.map((flag, idx) => (
          <FlagRow 
            key={flag.id} 
            flag={flag} 
            aspectoNome={aspectos.find(a => a.id === flag.aspecto)?.nome}
            isLast={idx === filtered.length - 1}
            treatmentState={flagStates[`${eventId}::${flag.id}`]}
            onTreat={(flagId, action, payload) => onTreatFlag && onTreatFlag(eventId, flagId, action, payload)}
          />
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: COLORS.textTertiary, fontSize: 14 }}>
            Nenhuma flag encontrada com este filtro.
          </div>
        )}
      </div>
    </div>
  );
};

export default TratativasView;
