import React, { useState, useMemo } from 'react';
import { ChevronRight, CheckCircle2 } from 'lucide-react';
import { COLORS, fontStack } from '../styles/theme';
import SectionHeader from './SectionHeader';
import StatusDot from './StatusDot';

import FilterPill from './FilterPill';

const ChecklistRow = ({ aspect, flags, isLast }) => {
  const flagsCount = flags.filter(f => f.aspecto === aspect.id).length;
  const completion = (aspect.evidencias / aspect.total_evidencias) * 100;

  return (
    <div style={{
      padding: '16px 20px',
      borderBottom: isLast ? 'none' : `1px solid ${COLORS.borderSoft}`,
      display: 'grid',
      gridTemplateColumns: '32px 1fr auto auto auto',
      gap: 16,
      alignItems: 'center',
    }}>
      <StatusDot status={aspect.status} size={12} />

      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 600, letterSpacing: '0.04em' }}>
            {aspect.id}
          </span>
          {aspect.gap_historico && (
            <span style={{
              fontSize: 10,
              padding: '1px 6px',
              borderRadius: 3,
              background: COLORS.trueBlue,
              color: COLORS.snowWhite,
              fontWeight: 600,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}>
              Gap histórico
            </span>
          )}
          <span style={{
            fontSize: 10,
            padding: '1px 6px',
            borderRadius: 3,
            background: aspect.tipo === 'financeira' ? COLORS.trueBlue10 : COLORS.amberBg,
            color: aspect.tipo === 'financeira' ? COLORS.trueBlue : COLORS.amber,
            fontWeight: 600,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}>
            {aspect.tipo}
          </span>
        </div>
        <div style={{ fontSize: 14, color: COLORS.ink, fontWeight: 500 }}>
          {aspect.nome}
        </div>
        <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>
          Responsável: {aspect.responsavel}
        </div>
      </div>

      <div style={{ minWidth: 100 }}>
        <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4 }}>Evidências</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 60, height: 4, background: COLORS.trueBlue10, borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              width: `${completion}%`,
              height: '100%',
              background: completion === 100 ? COLORS.green : COLORS.trueBlue,
            }} />
          </div>
          <span style={{ fontSize: 12, color: COLORS.textSecondary, fontWeight: 600 }}>
            {aspect.evidencias}/{aspect.total_evidencias}
          </span>
        </div>
      </div>

      <div style={{ minWidth: 80, textAlign: 'right' }}>
        {flagsCount > 0 ? (
          <span style={{ fontSize: 12, color: COLORS.textSecondary }}>
            <strong style={{ color: COLORS.ink, fontSize: 14 }}>{flagsCount}</strong> {flagsCount === 1 ? 'flag' : 'flags'}
          </span>
        ) : (
          <CheckCircle2 size={16} color={COLORS.green} />
        )}
      </div>

      <ChevronRight size={16} color={COLORS.textTertiary} />
    </div>
  );
};

const ChecklistView = ({ aspectos, flags }) => {
  const [filter, setFilter] = useState('todos');

  const filtered = useMemo(() => {
    if (filter === 'gaps') return aspectos.filter(a => a.gap_historico);
    if (filter === 'financeira') return aspectos.filter(a => a.tipo === 'financeira');
    if (filter === 'comportamental') return aspectos.filter(a => a.tipo === 'comportamental');
    return aspectos;
  }, [filter, aspectos]);

  return (
    <div>
      <SectionHeader
        title="Checklist consolidado de conformidade"
        subtitle="12 aspectos derivados do Ethics Navigator + Adendo Brasil + Interfarma"
      />

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <FilterPill active={filter === 'todos'} onClick={() => setFilter('todos')}>
          Todos os aspectos
        </FilterPill>
        <FilterPill active={filter === 'gaps'} onClick={() => setFilter('gaps')}>
          Gaps históricos
        </FilterPill>
        <FilterPill active={filter === 'financeira'} onClick={() => setFilter('financeira')}>
          Auditoria financeira
        </FilterPill>
        <FilterPill active={filter === 'comportamental'} onClick={() => setFilter('comportamental')}>
          Auditoria comportamental
        </FilterPill>
      </div>

      <div style={{
        background: COLORS.snowWhite,
        border: `1px solid ${COLORS.borderSoft}`,
        borderRadius: 8,
        overflow: 'hidden',
      }}>
        {filtered.map((aspect, idx) => (
          <ChecklistRow 
            key={aspect.id} 
            aspect={aspect} 
            flags={flags}
            isLast={idx === filtered.length - 1} 
          />
        ))}
      </div>
    </div>
  );
};

export default ChecklistView;
