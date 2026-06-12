import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { COLORS } from '../styles/theme';

const StatusBadge = ({ status, count }) => {
  const config = {
    vermelho: { bg: COLORS.redBg, color: COLORS.red, border: COLORS.redBorder, icon: AlertCircle, label: 'Crítico' },
    amarelo: { bg: COLORS.amberBg, color: COLORS.amber, border: COLORS.amberBorder, icon: AlertTriangle, label: 'Atenção' },
    verde: { bg: COLORS.greenBg, color: COLORS.green, border: COLORS.greenBorder, icon: CheckCircle2, label: 'Conforme' },
  };
  const c = config[status];
  const Icon = c.icon;
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '3px 10px',
      borderRadius: 4,
      background: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      fontSize: 12,
      fontWeight: 600,
      letterSpacing: '0.02em',
    }}>
      <Icon size={13} strokeWidth={2.5} />
      {count !== undefined ? `${count} ${c.label.toLowerCase()}` : c.label}
    </span>
  );
};

export default StatusBadge;
