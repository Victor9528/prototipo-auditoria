import React, { useState } from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { ShieldCheck, AlertCircle, Download, CheckCircle2, Edit3, X } from 'lucide-react';
import { FormSection } from '../AgencyAirView';

const BetaSelasAuditor = ({ event, betaState, onApprove }) => {
  const [overrides, setOverrides] = useState([]);
  const [editingRow, setEditingRow] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [editReason, setEditReason] = useState('');

  const data = event?.beta_selas || [];
  const isApproved = betaState?.approved;

  const handleOverride = (rowId, field) => {
    setOverrides(prev => [...prev, { rowId, field, value: Number(editValue), reason: editReason }]);
    setEditingRow(null);
    setEditValue('');
    setEditReason('');
  };

  const getDisplayValue = (row, field) => {
    const override = overrides.find(o => o.rowId === row.id && o.field === field);
    return override ? override.value : row[field];
  };

  const totalPorHcp = (row) => {
    return getDisplayValue(row, 'ab_ger') + getDisplayValue(row, 'ab_fat') + 
           getDisplayValue(row, 'hosp') + getDisplayValue(row, 'aereo') + getDisplayValue(row, 'trans');
  };

  const grandTotal = data.reduce((sum, row) => sum + totalPorHcp(row), 0);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.ink, margin: '0 0 4px' }}>BETA SELAS — Lei da Transparência</h2>
          <p style={{ fontSize: 13, color: COLORS.textSecondary, margin: 0 }}>Consolidação por CPF para reporte legal. Revise e aprove.</p>
        </div>
        {isApproved && (
          <span style={{ padding: '8px 16px', background: '#F0FDF4', color: '#166534', borderRadius: 8, fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={16} /> Aprovado por {betaState.approvedBy}
          </span>
        )}
      </div>

      <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 12, padding: 24, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 12, color: '#166534' }}>
          <AlertCircle size={14} />
          Valores derivados do Aéreo + Terrestre. Hover para ver a origem. Clique no ✏️ para override com justificativa obrigatória.
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #DCFCE7' }}>
                {['Cód', 'Nome', 'A&B Ger', 'A&B Fat', 'Hosp', 'Aéreo', 'Transfer', 'Total', ''].map(h => (
                  <th key={h} style={{ textAlign: h === 'Nome' ? 'left' : 'right', padding: '10px 12px', fontSize: 10, fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map(row => (
                <tr key={row.id} style={{ borderBottom: '1px solid #DCFCE7', background: row.override ? '#F0FDF4' : 'transparent' }}>
                  <td style={{ padding: '10px 12px', fontSize: 12, color: COLORS.textSecondary }}>{row.id}</td>
                  <td style={{ padding: '10px 12px', fontSize: 12, fontWeight: 600 }}>
                    {row.nome}
                    {row.override && <AlertCircle size={10} color={COLORS.amber} style={{ marginLeft: 4 }} />}
                  </td>
                  {['ab_ger', 'ab_fat', 'hosp', 'aereo', 'trans'].map(field => {
                    const hasOverride = overrides.some(o => o.rowId === row.id && o.field === field);
                    return (
                      <td key={field} style={{ padding: '10px 12px', fontSize: 12, textAlign: 'right', position: 'relative' }}>
                        <span style={{ fontWeight: hasOverride ? 700 : 400, color: hasOverride ? '#7C3AED' : COLORS.ink }}>
                          {getDisplayValue(row, field).toLocaleString('pt-BR')}
                        </span>
                        {!isApproved && (
                          <button
                            onClick={() => setEditingRow({ id: row.id, field })}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: 4, opacity: 0.4 }}
                            title="Aplicar override"
                          >
                            <Edit3 size={10} color={COLORS.textTertiary} />
                          </button>
                        )}
                      </td>
                    );
                  })}
                  <td style={{ padding: '10px 12px', fontSize: 12, textAlign: 'right', fontWeight: 700 }}>
                    {totalPorHcp(row).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td style={{ padding: '10px 12px', width: 20 }} />
                </tr>
              ))}
              <tr style={{ borderTop: '2px solid #DCFCE7' }}>
                <td colSpan={7} style={{ padding: '12px', fontSize: 13, fontWeight: 700, color: '#166534', textAlign: 'right' }}>TOTAL CONSOLIDADO</td>
                <td style={{ padding: '12px', fontSize: 14, fontWeight: 800, color: '#166534', textAlign: 'right' }}>
                  {grandTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>

        {/* Override inline editor */}
        {editingRow && (
          <div style={{ marginTop: 16, padding: 16, background: COLORS.snowWhite, borderRadius: 8, border: `1px solid ${COLORS.borderMid}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#7C3AED' }}>Override: {editingRow.field} para {editingRow.id}</span>
              <button onClick={() => setEditingRow(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="number" placeholder="Novo valor (R$)" value={editValue} onChange={e => setEditValue(e.target.value)}
                style={{ flex: 1, padding: '8px 12px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 13, fontFamily: fontStack }} />
              <input placeholder="Justificativa obrigatória" value={editReason} onChange={e => setEditReason(e.target.value)}
                style={{ flex: 2, padding: '8px 12px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 13, fontFamily: fontStack }} />
              <button onClick={() => handleOverride(editingRow.id, editingRow.field)}
                disabled={!editValue || !editReason}
                style={{ padding: '8px 16px', background: editValue && editReason ? '#7C3AED' : COLORS.textTertiary, color: COLORS.snowWhite, border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 700, cursor: editValue && editReason ? 'pointer' : 'not-allowed', fontFamily: fontStack }}>
                Aplicar
              </button>
            </div>
          </div>
        )}

        {/* Overrides aplicados */}
        {overrides.length > 0 && (
          <div style={{ marginTop: 16, padding: 12, background: '#F5F3FF', borderRadius: 8, fontSize: 12, color: '#7C3AED' }}>
            <strong>{overrides.length} override(s) aplicado(s):</strong>
            {overrides.map((o, i) => (
              <div key={i} style={{ marginTop: 4 }}>· {o.rowId} / {o.field}: R$ {o.value.toLocaleString()} — "{o.reason}"</div>
            ))}
          </div>
        )}
      </div>

      {/* Ações */}
      {!isApproved && (
        <div style={{ display: 'flex', gap: 12 }}>
          <button style={{ flex: 1, padding: '14px', background: COLORS.snowWhite, border: `1px solid ${COLORS.trueBlue}`, color: COLORS.trueBlue, borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: fontStack }}>
            <Download size={18} /> Exportar Planilha BETA SELAS
          </button>
          <button onClick={() => onApprove(overrides)} style={{ flex: 1, padding: '14px', background: '#166534', color: COLORS.snowWhite, border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: fontStack }}>
            <CheckCircle2 size={18} /> Aprovar BETA SELAS
          </button>
        </div>
      )}
    </div>
  );
};

export default BetaSelasAuditor;
