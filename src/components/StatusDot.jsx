import React from 'react';
import { COLORS } from '../styles/theme';

const StatusDot = ({ status, size = 10 }) => {
  const color = status === 'vermelho' ? COLORS.red : status === 'amarelo' ? COLORS.amber : COLORS.green;
  return (
    <span style={{
      display: 'inline-block',
      width: size,
      height: size,
      borderRadius: '50%',
      background: color,
      flexShrink: 0,
    }} />
  );
};

export default StatusDot;
