import React from 'react';
import { COLORS, fontStack } from '../styles/theme';

const FilterPill = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    style={{
      padding: '6px 14px',
      background: active ? COLORS.trueBlue : COLORS.snowWhite,
      color: active ? COLORS.snowWhite : COLORS.trueBlue,
      border: `1px solid ${active ? COLORS.trueBlue : COLORS.borderMid}`,
      borderRadius: 16,
      fontSize: 12,
      fontWeight: 600,
      cursor: 'pointer',
      fontFamily: fontStack,
    }}
  >
    {children}
  </button>
);

export default FilterPill;
