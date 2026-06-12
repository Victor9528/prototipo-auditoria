import React from 'react';
import { COLORS, fontStack } from '../styles/theme';
import { TrendingUp, Plane, Hotel, UtensilsCrossed, Truck, FileText, AlertTriangle, CheckCircle2, Receipt, CreditCard } from 'lucide-react';
import SectionHeader from './SectionHeader';
import FlagRowInline from './FlagRowInline';

const CategoryCard = ({ icon: Icon, label, valor, budget }) => {
  const used = (valor / budget * 100).toFixed(0);
  const color = used > 100 ? COLORS.red : used > 90 ? COLORS.amber : COLORS.green;
  const bg = used > 100 ? COLORS.redBg : used > 90 ? COLORS.amberBg : COLORS.greenBg;

  return (
    <div style={{
      padding: 16, background: COLORS.snowWhite,
      border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ width: 32, height: 32, borderRadius: 6, background: COLORS.trueBlue05, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} color={COLORS.trueBlue} />
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.ink }}>{label}</span>
      </div>
      <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.ink, marginBottom: 4 }}>
        R$ {valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
      </div>
      <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 10 }}>
        Budget: R$ {budget.toLocaleString('pt-BR')}
      </div>
      <div style={{ height: 4, background: COLORS.borderSoft, borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ width: `${Math.min(used, 100)}%`, height: '100%', background: color, borderRadius: 2 }} />
      </div>
      <div style={{ fontSize: 10, color, fontWeight: 600, marginTop: 4, textAlign: 'right' }}>{used}% usado</div>
    </div>
  );
};

const PosEventoView = ({ evento, flags = [], flagStates = {}, onTreatFlag }) => {
  const eventId = evento?.selas_id || '183604';
  const financialFlags = flags.filter(f => ['A04', 'A04b', 'A05b', 'A05c', 'A06', 'A06b', 'A08'].some(p => f.aspecto?.startsWith(p) || f.id?.startsWith(p)));
  const mockPostFlags = financialFlags.length > 0 ? financialFlags : [
    { id: 'A04b-01', aspecto: 'A04b', gravidade: 'vermelho', descricao: 'Hospedagem ALOISIO M. ROCHA - no-show com cobranca integral', evidencia: 'Cobranca cheia sem pernoite' },
    { id: 'A05b-01', aspecto: 'A05b', gravidade: 'amarelo', descricao: 'Per capita HCP AMANDA SOPRANE R$ 260 (acima de R$ 180)', evidencia: 'Limite R$ 180 por categoria' },
    { id: 'A04b-02', aspecto: 'A04b', gravidade: 'amarelo', descricao: 'Voucher de hospedagem #24 nao anexado', evidencia: 'Documento pendente' },
  ];

  const categories = [
    { id: 'aereo', icon: Plane, label: 'Aereo', valor: 7840.94, budget: 10000 },
    { id: 'hospedagem', icon: Hotel, label: 'Hospedagem', valor: 4734.00, budget: 5000 },
    { id: 'alimentacao', icon: UtensilsCrossed, label: 'Alimentacao', valor: 604.00, budget: 1800 },
    { id: 'transfer', icon: Truck, label: 'Transfer', valor: 18829.65, budget: 20000 },
    { id: 'espaco', icon: FileText, label: 'Espaco + coffee + almoco', valor: 55000.00, budget: 60000 },
  ];

  const valorSubmetido = 548500;
  const valorPO = 520000;
  const valorGlosado = 28500;
  const valorNotaCredito = 0;
  const valorFinal = valorSubmetido - valorGlosado - valorNotaCredito;
  const estouro = valorSubmetido - valorPO;

  return (
    <div>
      <SectionHeader
        title="Pos-evento - Fechamento Financeiro"
        subtitle="Verificacao de valores e flags financeiras"
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Valor submetido', value: `R$ ${valorSubmetido.toLocaleString('pt-BR')}`, color: COLORS.red, bg: COLORS.redBg },
          { label: 'Valor PO', value: `R$ ${valorPO.toLocaleString('pt-BR')}`, color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
          { label: 'Estouro', value: `+R$ ${estouro.toLocaleString('pt-BR')}`, color: COLORS.amber, bg: COLORS.amberBg },
          { label: 'Valor final', value: `R$ ${(valorFinal).toLocaleString('pt-BR')}`, color: COLORS.green, bg: COLORS.greenBg },
        ].map(kpi => (
          <div key={kpi.label} style={{ padding: 16, background: kpi.bg, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}`, textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: kpi.color }}>{kpi.value}</div>
            <div style={{ fontSize: 11, color: kpi.color, fontWeight: 600, marginTop: 4 }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={16} /> Custos por Categoria
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
            {categories.map(cat => <CategoryCard key={cat.id} {...cat} />)}
          </div>

          <h3 style={{ fontSize: 14, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} /> Flags Financeiras ({mockPostFlags.length})
          </h3>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, overflow: 'hidden' }}>
            {mockPostFlags.map((flag, idx) => (
              <FlagRowInline key={flag.id} flag={flag} tratamentoStates={flagStates} onTreat={onTreatFlag} eventId={eventId} />
            ))}
          </div>
        </div>

        <div>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 20, marginBottom: 16 }}>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Receipt size={14} /> Notas Fiscais
            </h4>
            {[
              { id: 'NF-001', fornecedor: 'LTN Eventos', valor: 423500 },
              { id: 'NF-002', fornecedor: 'Hotel Tivoli', valor: 55000 },
            ].map(nf => (
              <div key={nf.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 0', borderBottom: `1px solid ${COLORS.borderSoft}`
              }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.ink }}>{nf.id}</div>
                  <div style={{ fontSize: 11, color: COLORS.textTertiary }}>{nf.fornecedor}</div>
                </div>
                <div style={{ fontSize: 13, color: COLORS.ink, fontWeight: 600 }}>
                  R$ {nf.valor.toLocaleString('pt-BR')}
                </div>
              </div>
            ))}
            <div style={{ padding: '10px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.trueBlue }}>Total</span>
              <span style={{ fontSize: 14, fontWeight: 800, color: COLORS.trueBlue }}>
                R$ 478500.00
              </span>
            </div>
          </div>

          <div style={{ background: COLORS.amberBg, border: `1px solid ${COLORS.amberBorder}`, borderRadius: 8, padding: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: COLORS.amber, margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CreditCard size={14} /> Cobrancas Pendentes
            </h4>
            <div style={{ fontSize: 12, color: COLORS.amber, fontWeight: 600, marginBottom: 8 }}>
              2 flags de valor requerem acao
            </div>
            <div style={{ fontSize: 11, color: COLORS.textSecondary }}>
              Cover charge CUP-001: R$ 19,50<br/>
              Per capita acima do limite: R$ 65,00
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PosEventoView;