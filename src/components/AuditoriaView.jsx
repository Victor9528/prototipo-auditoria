import React from 'react';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { COLORS } from '../styles/theme';
import SectionHeader from './SectionHeader';
import KpiCard from './KpiCard';
import FlagRow from './FlagRow';

const AuditoriaView = ({ tipo, aspectos, flags }) => {
  const filteredAspectos = aspectos.filter(a => a.tipo === tipo);
  const filteredFlags = flags.filter(f => {
    const a = aspectos.find(asp => asp.id === f.aspecto);
    return a?.tipo === tipo;
  });
  
  const flagsRed = filteredFlags.filter(f => f.gravidade === 'vermelho');
  const flagsAmber = filteredFlags.filter(f => f.gravidade === 'amarelo');

  const tipoLabel = tipo === 'financeira' ? 'Auditoria financeira' : 'Auditoria comportamental';
  const tipoSub = tipo === 'financeira'
    ? 'Validações sobre valores, notas fiscais, bilhetes e hospitalidade'
    : 'Validações sobre propósito, elegibilidade, conteúdo e governança';

  return (
    <div>
      <SectionHeader title={tipoLabel} subtitle={tipoSub} />

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: 16,
        marginBottom: 24,
      }}>
        <KpiCard label="Aspectos avaliados" value={filteredAspectos.length} sub="neste tipo de auditoria" status="verde" />
        <KpiCard label="Alertas críticos" value={flagsRed.length} sub="exigem ação imediata" status={flagsRed.length > 0 ? 'vermelho' : 'verde'} />
        <KpiCard label="Pontos de atenção" value={flagsAmber.length} sub="requerem revisão" status={flagsAmber.length > 0 ? 'amarelo' : 'verde'} />
      </div>

      {/* Critical flags first */}
      {flagsRed.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <h3 style={{
            fontSize: 13, fontWeight: 600, color: COLORS.red, margin: '0 0 12px',
            textTransform: 'uppercase', letterSpacing: '0.06em',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <AlertCircle size={14} /> Alertas críticos
          </h3>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, overflow: 'hidden' }}>
            {flagsRed.map((flag, idx) => (
              <FlagRow 
                key={flag.id} 
                flag={flag} 
                aspectoNome={aspectos.find(a => a.id === flag.aspecto)?.nome}
                isLast={idx === flagsRed.length - 1} 
              />
            ))}
          </div>
        </div>
      )}

      {flagsAmber.length > 0 && (
        <div>
          <h3 style={{
            fontSize: 13, fontWeight: 600, color: COLORS.amber, margin: '0 0 12px',
            textTransform: 'uppercase', letterSpacing: '0.06em',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <AlertTriangle size={14} /> Pontos de atenção
          </h3>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, overflow: 'hidden' }}>
            {flagsAmber.map((flag, idx) => (
              <FlagRow 
                key={flag.id} 
                flag={flag} 
                aspectoNome={aspectos.find(a => a.id === flag.aspecto)?.nome}
                isLast={idx === flagsAmber.length - 1} 
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditoriaView;
