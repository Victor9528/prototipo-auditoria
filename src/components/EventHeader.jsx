import React from 'react';
import { Calendar, MapPin, Building2, Users } from 'lucide-react';
import { COLORS } from '../styles/theme';

const MetadataItem = ({ icon: Icon, label, value }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
    <Icon size={14} color={COLORS.textTertiary} style={{ marginTop: 2 }} strokeWidth={2} />
    <div>
      <div style={{ fontSize: 11, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
        {label}
      </div>
      <div style={{ color: COLORS.ink, fontWeight: 500, lineHeight: 1.4, fontSize: 13 }}>
        {value}
      </div>
    </div>
  </div>
);

const EventHeader = ({ evento }) => {
  const dataFmt = new Date(evento.data_realizacao).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric'
  });

  return (
    <div style={{
      background: COLORS.snowWhite,
      borderBottom: `1px solid ${COLORS.borderSoft}`,
      padding: '20px 32px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{
          fontSize: 11,
          color: COLORS.textTertiary,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          fontWeight: 600,
        }}>
          {evento.id} · SELAS {evento.selas_id}
        </span>
        <span style={{ fontSize: 12, color: COLORS.borderMid }}>·</span>
        <span style={{
          fontSize: 11,
          padding: '2px 8px',
          borderRadius: 4,
          background: COLORS.trueBlue05,
          color: COLORS.trueBlue,
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}>
          {evento.tipo}
        </span>
        <span style={{ fontSize: 12, color: COLORS.borderMid }}>·</span>
        <span style={{
          fontSize: 11,
          padding: '2px 8px',
          borderRadius: 4,
          background: COLORS.amberBg,
          color: COLORS.amber,
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}>
          {evento.status || 'Em auditoria'}
        </span>
      </div>

      <h1 style={{
        fontSize: 24,
        fontWeight: 600,
        color: COLORS.trueBlue,
        margin: '0 0 12px',
        letterSpacing: '-0.015em',
        lineHeight: 1.2,
      }}>
        {evento.titulo}
      </h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 16,
        fontSize: 13,
      }}>
        <MetadataItem icon={Calendar} label="Data" value={`${dataFmt} · ${evento.horario}`} />
        <MetadataItem icon={MapPin} label="Local" value={evento.local} />
        <MetadataItem icon={Building2} label="Agência" value={evento.agencia} />
        <MetadataItem icon={Users} label="HCPs" value={`${evento.n_hcps_compareceram} compareceram (${evento.n_hcps_convidados} convidados)`} />
      </div>
    </div>
  );
};

export default EventHeader;
