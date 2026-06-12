import React from 'react';
import { 
  ClipboardList, FileText, Inbox, ClipboardCheck
} from 'lucide-react';
import { COLORS, fontStack } from '../styles/theme';

const Sidebar = ({ active, onChange, kpis, eventId, eventTitle }) => {
  const items = [
    { id: 'inbox', label: 'Inbox de eventos', icon: Inbox, dividerAfter: true },
    { id: 'overview', label: 'Visão geral', icon: ClipboardList },
    { id: 'painel-auditoria', label: 'Painel de auditoria', icon: ClipboardCheck },
    { id: 'documents', label: 'Documentos', icon: FileText, badge: '18' },
  ];

  return (
    <aside style={{
      width: 280,
      background: COLORS.snowWhite,
      borderRight: `1px solid ${COLORS.borderSoft}`,
      padding: '24px 0',
      flexShrink: 0,
      height: '100vh',
      position: 'sticky',
      top: 0,
      overflowY: 'auto',
    }}>
      {/* Brand */}
      <div style={{ padding: '0 24px 24px', borderBottom: `1px solid ${COLORS.borderSoft}` }}>
        <div style={{
          fontSize: 11, color: COLORS.textTertiary, letterSpacing: '0.12em',
          textTransform: 'uppercase', marginBottom: 4, fontWeight: 600,
        }}>novo nordisk</div>
        <div style={{ fontSize: 16, color: COLORS.trueBlue, fontWeight: 600, letterSpacing: '-0.01em' }}>
          Auditoria de Eventos
        </div>
        <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>
          Portal de Evidências e Compliance
        </div>
      </div>

      {/* Event context */}
      {eventId && active !== 'inbox' && (
        <div style={{
          padding: '16px 24px', background: COLORS.trueBlue05,
          margin: '16px 16px 24px', borderRadius: 6,
          border: `1px solid ${COLORS.borderSoft}`,
        }}>
          <div style={{ fontSize: 11, color: COLORS.textTertiary, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>
            Evento ativo
          </div>
          <div style={{ fontSize: 13, color: COLORS.trueBlue, fontWeight: 600, marginBottom: 2 }}>
            {eventId}
          </div>
          <div style={{ fontSize: 12, color: COLORS.textSecondary, lineHeight: 1.4 }}>
            {eventTitle || 'Standalone'}
          </div>
        </div>
      )}

      {/* Nav items */}
      <nav style={{ padding: '0 16px' }}>
        {items.map(item => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <React.Fragment key={item.id}>
              {item.dividerBefore && (
                <div style={{ height: 1, background: COLORS.borderSoft, margin: '8px 0' }} />
              )}
              <button
                onClick={() => onChange(item.id)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', gap: 12, padding: '10px 12px',
                  background: isActive ? COLORS.trueBlue : 'transparent',
                  color: isActive ? COLORS.snowWhite : COLORS.ink,
                  border: 'none', borderRadius: 6, fontSize: 13,
                  fontWeight: isActive ? 600 : 500, cursor: 'pointer',
                  marginBottom: 2, textAlign: 'left', transition: 'background 0.15s',
                  fontFamily: fontStack,
                }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = COLORS.trueBlue05; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge !== 0 && (
                  <span style={{
                    fontSize: 11, padding: '2px 8px', borderRadius: 10,
                    background: isActive ? 'rgba(255,255,255,0.2)' : item.badgeStatus === 'vermelho' ? COLORS.redBg : COLORS.trueBlue10,
                    color: isActive ? COLORS.snowWhite : item.badgeStatus === 'vermelho' ? COLORS.red : COLORS.trueBlue,
                    fontWeight: 600, minWidth: 22, textAlign: 'center',
                  }}>
                    {item.badge}
                  </span>
                )}
              </button>
              {item.dividerAfter && (
                <div style={{ height: 1, background: COLORS.borderSoft, margin: '8px 0' }} />
              )}
            </React.Fragment>
          );
        })}
      </nav>

      {/* User context */}
      <div style={{
        position: 'absolute', bottom: 24, left: 16, right: 16,
        padding: '12px 16px', borderTop: `1px solid ${COLORS.borderSoft}`, paddingTop: 16,
      }}>
        <div style={{ fontSize: 12, color: COLORS.textSecondary }}>Logado como</div>
        <div style={{ fontSize: 13, color: COLORS.ink, fontWeight: 600 }}>Priscila Braz Queiroz</div>
        <div style={{ fontSize: 11, color: COLORS.textTertiary }}>Auditoria · WPQU</div>
      </div>
    </aside>
  );
};

export default Sidebar;
