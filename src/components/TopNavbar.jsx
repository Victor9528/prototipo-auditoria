import React from 'react';
import { COLORS, fontStack } from '../styles/theme';
import { Users, Building2, ShieldCheck, RotateCcw } from 'lucide-react';

const TopNavbar = ({ currentRole, onRoleChange, onResetDemo }) => {
  return (
    <nav style={{
      height: 56,
      background: COLORS.snowWhite,
      borderBottom: `1px solid ${COLORS.borderSoft}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 32, height: 32, background: COLORS.trueBlue, borderRadius: 6,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <ShieldCheck size={20} color={COLORS.snowWhite} />
        </div>
        <span style={{ 
          fontSize: 16, 
          fontWeight: 700, 
          color: COLORS.trueBlue, 
          letterSpacing: '-0.02em',
          fontFamily: fontStack
        }}>
          AuditFlow <span style={{ fontWeight: 400, opacity: 0.6 }}>| NN</span>
        </span>
      </div>

      <div style={{ 
        display: 'flex', 
        background: COLORS.trueBlue05, 
        padding: 4, 
        borderRadius: 8,
        gap: 4
      }}>
        <button
          onClick={() => onRoleChange('agencia')}
          style={{
            padding: '6px 16px',
            borderRadius: 6,
            border: 'none',
            background: currentRole === 'agencia' ? COLORS.snowWhite : 'transparent',
            color: currentRole === 'agencia' ? COLORS.trueBlue : COLORS.textSecondary,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: currentRole === 'agencia' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.2s ease',
            fontFamily: fontStack
          }}
        >
          <Building2 size={14} /> Portal da Agência
        </button>
        <button
          onClick={() => onRoleChange('auditoria')}
          style={{
            padding: '6px 16px',
            borderRadius: 6,
            border: 'none',
            background: currentRole === 'auditoria' ? COLORS.snowWhite : 'transparent',
            color: currentRole === 'auditoria' ? COLORS.trueBlue : COLORS.textSecondary,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: currentRole === 'auditoria' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
            transition: 'all 0.2s ease',
            fontFamily: fontStack
          }}
        >
          <ShieldCheck size={14} /> Painel de Auditoria
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={onResetDemo}
          style={{
            padding: '7px 12px',
            borderRadius: 8,
            border: `1px solid ${COLORS.borderMid}`,
            background: COLORS.snowWhite,
            color: COLORS.textSecondary,
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: fontStack,
          }}
        >
          <RotateCcw size={14} /> Resetar demo
        </button>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.ink }}>Priscila Queiroz</div>
          <div style={{ fontSize: 10, color: COLORS.textTertiary }}>Administrador</div>
        </div>
        <div style={{ 
          width: 32, height: 32, borderRadius: '50%', background: COLORS.trueBlue10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 700, color: COLORS.trueBlue
        }}>
          PQ
        </div>
      </div>
    </nav>
  );
};

export default TopNavbar;
