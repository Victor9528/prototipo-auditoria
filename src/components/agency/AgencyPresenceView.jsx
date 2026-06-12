import React from 'react';
import { COLORS } from '../../styles/theme';
import { FormSection } from '../AgencyAirView';
import { AlertTriangle, UserCheck, Users } from 'lucide-react';

const AgencyPresenceView = ({ selasData }) => {
  if (!selasData || !selasData.convidados) return null;

  const convidados = selasData.convidados;
  const noShows = convidados.filter(c => c.status === 'Confirmado' && !c.assinouLista);
  const surpriseGuests = convidados.filter(c => c.status !== 'Confirmado' && c.assinouLista);
  const perfectMatch = convidados.filter(c => c.status === 'Confirmado' && c.assinouLista);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        <div style={{ padding: '16px', background: COLORS.greenBg, borderRadius: 8, border: `1px solid ${COLORS.green}` }}>
          <div style={{ color: COLORS.green, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}><UserCheck size={16}/> Match Perfeito</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.ink }}>{perfectMatch.length} HCPs</div>
          <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 4 }}>RSVP Confirmado + Assinatura</div>
        </div>
        <div style={{ padding: '16px', background: COLORS.amberBg, borderRadius: 8, border: `1px solid ${COLORS.amber}` }}>
          <div style={{ color: COLORS.amber, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}><AlertTriangle size={16}/> No-Show</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.ink }}>{noShows.length} HCPs</div>
          <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 4 }}>RSVP Confirmado mas NÃO assinaram</div>
        </div>
        <div style={{ padding: '16px', background: COLORS.redBg, borderRadius: 8, border: `1px solid ${COLORS.red}` }}>
          <div style={{ color: COLORS.red, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}><AlertTriangle size={16}/> Inesperados</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.ink }}>{surpriseGuests.length} HCPs</div>
          <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 4 }}>Sem RSVP Confirmado mas ASSINARAM</div>
        </div>
      </div>

      <FormSection title="Lista de Presença Eletrônica (via Tablet)" icon={Users} type="blue">
        <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>HCP (Nome / CPF)</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>RSVP (SELAS)</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Presença Coletada</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Auditoria Automática (Flag)</th>
              </tr>
            </thead>
            <tbody>
              {convidados.map(c => {
                let flag = null;
                if (c.status === 'Confirmado' && !c.assinouLista) {
                  flag = <span style={{ color: COLORS.amber, fontWeight: 600, fontSize: 12 }}>⚠ No-Show registrado</span>;
                } else if (c.status !== 'Confirmado' && c.assinouLista) {
                  flag = <span style={{ color: COLORS.red, fontWeight: 600, fontSize: 12 }}>❌ Assinatura sem RSVP</span>;
                } else if (c.status === 'Confirmado' && c.assinouLista) {
                  flag = <span style={{ color: COLORS.green, fontWeight: 600, fontSize: 12 }}>✅ Conforme</span>;
                } else {
                  flag = <span style={{ color: COLORS.textSecondary, fontSize: 12 }}>Não aplicável</span>;
                }

                return (
                  <tr key={c.id} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                    <td style={{ padding: '12px 8px', fontSize: 13, fontWeight: 600, color: COLORS.ink }}>
                      {c.nome} <br/>
                      <span style={{ fontSize: 11, fontWeight: 400, color: COLORS.textSecondary }}>{c.cpf}</span>
                    </td>
                    <td style={{ padding: '12px 8px', fontSize: 13 }}>
                      <span style={{ 
                        padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 700,
                        background: c.status === 'Confirmado' ? COLORS.greenBg : c.status === 'Cancelado' ? COLORS.redBg : COLORS.amberBg,
                        color: c.status === 'Confirmado' ? COLORS.green : c.status === 'Cancelado' ? COLORS.red : COLORS.amber
                      }}>
                        {c.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px', fontSize: 13 }}>
                      {c.assinouLista ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: COLORS.trueBlue, fontWeight: 600 }}>
                          <UserCheck size={16}/> Assinado (08:42)
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: COLORS.textSecondary }}>
                          Sem registro
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      {flag}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </FormSection>
    </div>
  );
};

export default AgencyPresenceView;
