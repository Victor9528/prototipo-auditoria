import React from 'react';
import { COLORS } from '../../styles/theme';
import { ShieldCheck, AlertCircle, Plus } from 'lucide-react';
import { FormSection } from '../AgencyAirView';

const AgencyTransparenciaView = () => {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <FormSection title="BETA SELAS (Lei da Transparência)" icon={ShieldCheck} type="green">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, padding: '10px', background: '#DCFCE7', borderRadius: 8, fontSize: 12, color: '#166534' }}>
          <AlertCircle size={14} /> 
          Valores consolidados por CPF para reporte legal. O sistema deriva automaticamente do Aéreo + Terrestre.
        </div>
        <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: `2px solid #DCFCE7` }}>
                {['Cód', 'Nome', 'A&B Ger', 'A&B Fat', 'Hosp', 'Aéreo', 'Transfer', ''].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { id: '285211', nome: 'JOSE F. SARAIVA', ab_ger: 531, ab_fat: 0, hosp: 0, aereo: 0, trans: 1795 },
                { id: '285134', nome: 'ALBERTO FONSECA', ab_ger: 531, ab_fat: 0, hosp: 567, aereo: 1210.83, trans: 183 },
                { id: '285133', nome: 'AMANDA SOPRANE', ab_ger: 531, ab_fat: 260, hosp: 1134, aereo: 1404.94, trans: 410 },
                { id: '285077', nome: 'JULIA STOLARUCK', ab_ger: 850, ab_fat: 40, hosp: 567, aereo: 1220.56, trans: 364, override: true },
              ].map(row => (
                <tr key={row.id} style={{ borderBottom: `1px solid #DCFCE7`, background: row.override ? '#F0FDF4' : 'transparent' }}>
                  <td style={{ padding: '8px', fontSize: 12 }}>{row.id}</td>
                  <td style={{ padding: '8px', fontSize: 12, fontWeight: 600 }}>{row.nome} {row.override && <AlertCircle size={10} color={COLORS.amber} />}</td>
                  <td style={{ padding: '8px', fontSize: 12 }}>{row.ab_ger}</td>
                  <td style={{ padding: '8px', fontSize: 12 }}>{row.ab_fat}</td>
                  <td style={{ padding: '8px', fontSize: 12 }}>{row.hosp}</td>
                  <td style={{ padding: '8px', fontSize: 12 }}>{row.aereo.toLocaleString()}</td>
                  <td style={{ padding: '8px', fontSize: 12 }}>{row.trans}</td>
                  <td style={{ padding: '8px' }}>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.trueBlue }} title="Justificar / Alterar">
                      <Plus size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </FormSection>
    </div>
  );
};

export default AgencyTransparenciaView;
