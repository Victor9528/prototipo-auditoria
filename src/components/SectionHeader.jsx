import React from 'react';
import { COLORS } from '../styles/theme';

const SectionHeader = ({ title, subtitle, action }) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottom: `1px solid ${COLORS.borderSoft}`,
  }}>
    <div>
      <h2 style={{
        fontSize: 22,
        fontWeight: 600,
        color: COLORS.trueBlue,
        margin: 0,
        letterSpacing: '-0.01em',
      }}>{title}</h2>
      {subtitle && (
        <p style={{
          fontSize: 14,
          color: COLORS.textSecondary,
          margin: '6px 0 0',
        }}>{subtitle}</p>
      )}
    </div>
    {action}
  </div>
);

export default SectionHeader;
