import React from 'react';
import { COLORS } from '../../styles/theme';
import { FormSection } from '../AgencyAirView';
import { ShieldCheck, Users } from 'lucide-react';

const AgencyContextView = ({ selasData }) => {
  if (!selasData || !selasData.convidados) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ padding: '16px', background: COLORS.trueBlue05, borderRadius: 8, border: `1px solid ${COLORS.trueBlue}` }}>
        <h3 style={{ margin: '0 0 8px 0', color: COLORS.trueBlue, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={20} />
          Compliance by Design (Matriz de RSVP)
        </h3>
        <p style={{ margin: 0, fontSize: 13, color: COLORS.textSecondary, lineHeight: '1.5' }}>
          Esta aba apresenta a visão consolidada do SELAS. <strong>Regra de ouro:</strong> a agência só pode anexar documentos ou incluir no rateio os médicos que deram aceite explícito no item logístico.
        </p>
      </div>

      <FormSection title="Lista Consolidada de RSVP" icon={Users} type="blue">
        <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>HCP (Nome / CPF)</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Status RSVP</th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>✈️ Aéreo</th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>🏨 Hospedagem</th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>🍽️ A&B</th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>🚗 Transfer</th>
              </tr>
            </thead>
            <tbody>
              {selasData.convidados.map(c => {
                const hasItem = (item) => c.rsvp.includes(item);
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
                    <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 14 }}>{hasItem('aereo') ? '✅' : '❌'}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 14 }}>{hasItem('hospedagem') ? '✅' : '❌'}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 14 }}>{hasItem('alimentacao') ? '✅' : '❌'}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 14 }}>{hasItem('transfer') ? '✅' : '❌'}</td>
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

export default AgencyContextView;
