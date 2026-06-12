import React from 'react';
import { COLORS } from '../styles/theme';

const KpiCard = ({ label, value, sub, status }) => {
  const accent = status === 'vermelho' ? COLORS.red : status === 'amarelo' ? COLORS.amber : COLORS.green;
  return (
    <div style={{
      background: COLORS.snowWhite,
      border: `1px solid ${COLORS.borderSoft}`,
      borderTop: `3px solid ${accent}`,
      borderRadius: 6,
      padding: '18px 20px',
    }}>
      <div style={{
        fontSize: 11,
        color: COLORS.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        fontWeight: 600,
        marginBottom: 8,
      }}>{label}</div>
      <div style={{
        fontSize: 28,
        fontWeight: 700,
        color: COLORS.trueBlue,
        lineHeight: 1,
        letterSpacing: '-0.02em',
        marginBottom: 4,
      }}>{value}</div>
      <div style={{ fontSize: 12, color: COLORS.textSecondary }}>{sub}</div>
    </div>
  );
};

export default KpiCard;
