import React, { useState } from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { FileText, Download, Table2, CreditCard, Building2, Banknote, ShieldCheck } from 'lucide-react';

const WorkingPaperPreview = ({ event, creditNotesData, betaState }) => {
  const [activeTab, setActiveTab] = useState('resumo');

  const tabs = [
    { id: 'resumo', label: 'Resumo Financeiro', icon: Banknote },
    { id: 'notas', label: 'Notas de Crédito', icon: CreditCard },
    { id: 'banco', label: 'Dados Bancários', icon: Building2 },
    { id: 'coupa', label: 'Dados PO/Coupa', icon: Table2 },
    { id: 'beta', label: 'BETA SELAS', icon: ShieldCheck },
  ];

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      {/* Header simulando PDF */}
      <div style={{ background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}`, overflow: 'hidden', marginBottom: 24 }}>
        {/* Capa */}
        <div style={{ background: COLORS.trueBlue, padding: '40px 48px', color: COLORS.snowWhite }}>
          <div style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8, opacity: 0.7 }}>NOVO NORDISK · AUDITORIA DE EVENTOS</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: '0 0 4px' }}>Working Paper</h1>
          <h2 style={{ fontSize: 18, fontWeight: 400, margin: '0 0 24px', opacity: 0.9 }}>{event?.titulo}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, fontSize: 12 }}>
            <div><div style={{ opacity: 0.6, marginBottom: 2 }}>ID Evento</div><div style={{ fontWeight: 600 }}>SELAS {event?.selas_id}</div></div>
            <div><div style={{ opacity: 0.6, marginBottom: 2 }}>Tipo</div><div style={{ fontWeight: 600 }}>{event?.tipo_label}</div></div>
            <div><div style={{ opacity: 0.6, marginBottom: 2 }}>Agência</div><div style={{ fontWeight: 600 }}>{event?.agencia?.nome}</div></div>
            <div><div style={{ opacity: 0.6, marginBottom: 2 }}>PO Coupa</div><div style={{ fontWeight: 600 }}>{event?.po_numero}</div></div>
            <div><div style={{ opacity: 0.6, marginBottom: 2 }}>Auditor</div><div style={{ fontWeight: 600 }}>Priscila Braz Queiroz (WPQU)</div></div>
            <div><div style={{ opacity: 0.6, marginBottom: 2 }}>Data Auditoria</div><div style={{ fontWeight: 600 }}>{new Date().toLocaleDateString('pt-BR')}</div></div>
            <div><div style={{ opacity: 0.6, marginBottom: 2 }}>Data Evento</div><div style={{ fontWeight: 600 }}>{event?.data_inicio}</div></div>
            <div><div style={{ opacity: 0.6, marginBottom: 2 }}>Local</div><div style={{ fontWeight: 600 }}>{event?.local?.cidade}/{event?.local?.uf}</div></div>
          </div>
        </div>

        {/* Sumário Executivo */}
        <div style={{ padding: '32px 48px', borderBottom: `1px solid ${COLORS.borderSoft}` }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.ink, marginBottom: 20 }}>Sumário Executivo</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            <div style={{ padding: 20, background: COLORS.trueBlue05, borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4 }}>Valor da PO</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.trueBlue }}>{event?.po_valor?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            </div>
            <div style={{ padding: 20, background: COLORS.redBg, borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4 }}>Notas de Crédito</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.red }}>- {creditNotesData?.total?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) || 'R$ 0'}</div>
            </div>
            <div style={{ padding: 20, background: '#F0FDF4', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4 }}>Valor Final a Pagar</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#166534' }}>{((event?.po_valor || 0) - (creditNotesData?.total || 0)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            </div>
          </div>
        </div>

        {/* Tabs da Planilha */}
        <div style={{ borderBottom: `1px solid ${COLORS.borderSoft}`, padding: '0 48px', display: 'flex', gap: 0 }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '12px 20px', background: 'none',
                  border: 'none', borderBottom: `2px solid ${activeTab === tab.id ? COLORS.trueBlue : 'transparent'}`,
                  color: activeTab === tab.id ? COLORS.trueBlue : COLORS.textSecondary,
                  fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6,
                  fontFamily: fontStack
                }}
              >
                <Icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* Conteúdo da aba */}
        <div style={{ padding: '24px 48px', minHeight: 200 }}>
          {activeTab === 'resumo' && (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                  {['Item', 'Valor Bruto', 'Descontos', 'Valor Líquido'].map(h => (
                    <th key={h} style={{ textAlign: h === 'Item' ? 'left' : 'right', padding: '10px 12px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { item: 'Faturamento Aéreo', bruto: 'R$ 62.111,81', desc: 'R$ 0', liq: 'R$ 62.111,81' },
                  { item: 'Fee Aéreo (7%)', bruto: 'R$ 4.347,83', desc: 'R$ 0', liq: 'R$ 4.347,83' },
                  { item: 'Faturamento Terrestre', bruto: 'R$ 53.656,00', desc: `R$ ${creditNotesData?.total?.toLocaleString() || '0'}`, liq: `R$ ${(53656 - (creditNotesData?.total || 0)).toLocaleString()}` },
                  { item: 'Fee Terrestre (7%)', bruto: 'R$ 3.755,92', desc: 'R$ 0', liq: 'R$ 3.755,92' },
                ].map(row => (
                  <tr key={row.item} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                    <td style={{ padding: '10px 12px', fontSize: 13, fontWeight: 600 }}>{row.item}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13, textAlign: 'right' }}>{row.bruto}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13, textAlign: 'right', color: COLORS.red }}>{row.desc}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13, textAlign: 'right', fontWeight: 600 }}>{row.liq}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'notas' && (
            <div>
              {creditNotesData?.notes?.length > 0 ? (
                creditNotesData.notes.map((note, idx) => (
                  <div key={note.id} style={{ padding: '12px 0', borderBottom: `1px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{note.descricao || `Nota #${idx + 1}`}</div>
                      <div style={{ fontSize: 11, color: COLORS.textTertiary }}>Flag {note.flagId} · {new Date(note.criadoEm).toLocaleDateString('pt-BR')}</div>
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.red }}>- R$ {note.valor.toLocaleString()}</span>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: 40, color: COLORS.textTertiary }}>Nenhuma nota de crédito.</div>
              )}
            </div>
          )}

          {activeTab === 'banco' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {[
                { label: 'Razão Social', value: event?.agencia?.nome },
                { label: 'CNPJ', value: event?.agencia?.cnpj },
                { label: 'Banco', value: 'Itaú (341)' },
                { label: 'Agência', value: '0910' },
                { label: 'Conta', value: '44556-7' },
                { label: 'PIX', value: event?.agencia?.cnpj },
              ].map(item => (
                <div key={item.label}>
                  <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.ink }}>{item.value}</div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'coupa' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {[
                { label: 'Nº PO', value: event?.po_numero },
                { label: 'Valor Aprovado', value: event?.po_valor?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) },
                { label: 'Centro de Custo', value: event?.centro_custo },
                { label: 'Requisitor', value: event?.requisitor },
                { label: 'Autorizador', value: event?.autorizador },
                { label: 'Status', value: 'Pronto para pagamento' },
              ].map(item => (
                <div key={item.label}>
                  <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.ink }}>{item.value}</div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'beta' && (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                  {['Cód', 'Nome', 'A&B Ger', 'A&B Fat', 'Hosp', 'Aéreo', 'Transfer'].map(h => (
                    <th key={h} style={{ textAlign: h === 'Nome' ? 'left' : 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(event?.beta_selas || []).map(row => (
                  <tr key={row.id} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                    <td style={{ padding: '8px', fontSize: 12 }}>{row.id}</td>
                    <td style={{ padding: '8px', fontSize: 12, fontWeight: 600 }}>{row.nome}</td>
                    <td style={{ padding: '8px', fontSize: 12, textAlign: 'right' }}>{row.ab_ger}</td>
                    <td style={{ padding: '8px', fontSize: 12, textAlign: 'right' }}>{row.ab_fat}</td>
                    <td style={{ padding: '8px', fontSize: 12, textAlign: 'right' }}>{row.hosp}</td>
                    <td style={{ padding: '8px', fontSize: 12, textAlign: 'right' }}>{row.aereo.toLocaleString()}</td>
                    <td style={{ padding: '8px', fontSize: 12, textAlign: 'right' }}>{row.trans}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Botões de exportação */}
      <div style={{ display: 'flex', gap: 12 }}>
        <button style={{ flex: 1, padding: '14px', background: COLORS.snowWhite, border: `1px solid ${COLORS.trueBlue}`, color: COLORS.trueBlue, borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: fontStack }}>
          <FileText size={18} /> Exportar PDF
        </button>
        <button style={{ flex: 1, padding: '14px', background: COLORS.snowWhite, border: `1px solid #166534`, color: '#166534', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: fontStack }}>
          <Download size={18} /> Exportar Excel (5 abas)
        </button>
      </div>
    </div>
  );
};

export default WorkingPaperPreview;
