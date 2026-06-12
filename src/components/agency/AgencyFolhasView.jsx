import React from 'react';
import { COLORS } from '../../styles/theme';
import { FileCheck, ArrowRight, TrendingUp } from 'lucide-react';
import { FormSection } from '../AgencyAirView';

const AgencyFolhasView = ({ handleGoToReview, selasData }) => {
  const formatCurrency = (value) => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  // Simulando a consolidação auditada por frente
  const realizedAir = { fee: 2450 };
  const realizedGround = { subtotal: 62000, fee: 4340 };
  const creditos = 2000;

  const auditedAir = realizedAir.fee;
  const auditedGround = realizedGround.subtotal + realizedGround.fee - creditos;
  const auditedTotal = auditedAir + auditedGround;

  const poNumber = selasData?.po_num || '—';
  const poValue = Number(selasData?.valor_po) || 0;
  const advanceValue = Number(selasData?.po_adiantamento) || 0;
  const creditValue = Number(selasData?.po_credito) || 0;
  const amountToPayNow = Math.max(auditedTotal - advanceValue - creditValue, 0);

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <FormSection title="Dados da PO" icon={FileCheck} type="blue">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
          <div style={{ padding: 14, borderRadius: 10, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 }}>Nº da PO</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink }}>{poNumber}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 10, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 }}>Valor da PO</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink }}>{formatCurrency(poValue)}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 10, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 }}>Adiantamento</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink }}>{formatCurrency(advanceValue)}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 10, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 }}>Crédito / abatimento</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink }}>{formatCurrency(creditValue)}</div>
          </div>
        </div>
      </FormSection>

      <FormSection title="Consolidação — Aéreo" icon={TrendingUp}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 12, color: COLORS.textSecondary }}>No aéreo, a cobrança considerada para a agência é somente o fee.</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span style={{ color: COLORS.textSecondary }}>Cobrança Aérea (Fee)</span><span style={{ fontWeight: 600 }}>{formatCurrency(realizedAir.fee)}</span></div>
          <div style={{ marginTop: 8, paddingTop: 16, borderTop: `1px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>Total Aéreo Auditado</span>
            <span style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink }}>{formatCurrency(auditedAir)}</span>
          </div>
        </div>
      </FormSection>

      <FormSection title="Consolidação — Terrestre" icon={TrendingUp}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span style={{ color: COLORS.textSecondary }}>Subtotal Terrestre</span><span style={{ fontWeight: 600 }}>{formatCurrency(realizedGround.subtotal)}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span style={{ color: COLORS.textSecondary }}>Fee Terrestre (7%)</span><span style={{ fontWeight: 600 }}>{formatCurrency(realizedGround.fee)}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: COLORS.red }}>
            <span>Cartas de Crédito (No-shows)</span>
            <span>- {formatCurrency(creditos)}</span>
          </div>
          <div style={{ marginTop: 8, paddingTop: 16, borderTop: `1px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>Total Terrestre</span>
            <span style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink }}>{formatCurrency(auditedGround)}</span>
          </div>
        </div>
      </FormSection>

      <FormSection title="Folha de Rosto Final" icon={FileCheck} type="green">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#166534' }}>Saldo total a pagar após auditoria</span>
            <span style={{ fontSize: 24, fontWeight: 800, color: '#166534' }}>
              {formatCurrency(amountToPayNow)}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 10, background: COLORS.greenBg, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 }}>Valor auditado</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink }}>{formatCurrency(auditedTotal)}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 10, background: COLORS.greenBg, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 }}>Valor ainda a pagar</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink }}>{formatCurrency(amountToPayNow)}</div>
            </div>
          </div>
        </div>
        <button onClick={handleGoToReview} style={{ width: '100%', marginTop: 24, padding: '14px', background: COLORS.trueBlue, color: COLORS.snowWhite, border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          Finalizar envio <ArrowRight size={18} />
        </button>
      </FormSection>
    </div>
  );
};

export default AgencyFolhasView;
