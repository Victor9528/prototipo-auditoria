import React, { useMemo } from 'react';
import { COLORS, fontStack } from '../styles/theme';
import { FileText, CheckCircle2, AlertTriangle, AlertCircle, Download, DollarSign, Plane, Hotel, UtensilsCrossed, Truck, ArrowRight } from 'lucide-react';
import SectionHeader from './SectionHeader';
import StatusDot from './StatusDot';

const SummaryRow = ({ label, value, sub, color, bold }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 0', borderBottom: `1px solid ${COLORS.borderSoft}`
  }}>
    <span style={{ fontSize: 13, color: bold ? COLORS.ink : COLORS.textSecondary, fontWeight: bold ? 700 : 400 }}>{label}</span>
    <div style={{ textAlign: 'right' }}>
      <div style={{ fontSize: 14, color: color || COLORS.ink, fontWeight: bold ? 700 : 600 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: COLORS.textTertiary }}>{sub}</div>}
    </div>
  </div>
);

const CategoryBreakdown = ({ icon: Icon, label, valor }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 16px', background: COLORS.trueBlue05, borderRadius: 6, marginBottom: 8
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <Icon size={16} color={COLORS.trueBlue} />
      <span style={{ fontSize: 13, color: COLORS.ink }}>{label}</span>
    </div>
    <span style={{ fontSize: 13, color: COLORS.trueBlue, fontWeight: 700 }}>
      R$ {valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
    </span>
  </div>
);

const FlagsSummary = ({ flags = [] }) => {
  const safeFlags = Array.isArray(flags) ? flags : [];
  const red = safeFlags.filter(f => f.gravidade === 'vermelho');
  const amber = safeFlags.filter(f => f.gravidade === 'amarelo');

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.textTertiary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Resumo de flags</div>
      <div style={{ display: 'flex', gap: 16 }}>
        <div style={{ flex: 1, padding: 12, background: COLORS.redBg, borderRadius: 6, textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.red }}>{red.length}</div>
          <div style={{ fontSize: 10, color: COLORS.red, fontWeight: 600, textTransform: 'uppercase' }}>Críticas</div>
        </div>
        <div style={{ flex: 1, padding: 12, background: COLORS.amberBg, borderRadius: 6, textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.amber }}>{amber.length}</div>
          <div style={{ fontSize: 10, color: COLORS.amber, fontWeight: 600, textTransform: 'uppercase' }}>Atenção</div>
        </div>
        <div style={{ flex: 1, padding: 12, background: COLORS.greenBg, borderRadius: 6, textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.green }}>0</div>
          <div style={{ fontSize: 10, color: COLORS.green, fontWeight: 600, textTransform: 'uppercase' }}>Resolvidas</div>
        </div>
      </div>
    </div>
  );
};

const NotaFiscalRow = ({ id, fornecedor, descricao, valor, status }) => {
  const s = status === 'ok' ? { bg: COLORS.greenBg, color: COLORS.green } : { bg: COLORS.amberBg, color: COLORS.amber };

  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '10px 14px', background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`,
      borderRadius: 6, marginBottom: 8
    }}>
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.ink }}>{id} — {fornecedor}</div>
        <div style={{ fontSize: 11, color: COLORS.textTertiary }}>{descricao}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ fontSize: 13, color: COLORS.red, fontWeight: 700 }}>R$ {valor.toLocaleString('pt-BR')}</div>
        <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 10, background: s.bg, color: s.color, fontWeight: 600 }}>{status}</span>
      </div>
    </div>
  );
};

const FolhaDeRostoView = ({ evento, flags = [], creditNotesData = {} }) => {
  const safeFlags = Array.isArray(flags) ? flags : [];
  const valorSubmetido = evento?.valor_faturado || 478500;
  const valorPO = evento?.po_valor || 520000;
  const valorGlosado = 28500;
  const valorNotaCredito = creditNotesData?.total || 0;
  const valorFinal = valorSubmetido - valorGlosado - valorNotaCredito;
  const estouroPct = ((valorSubmetido - valorPO) / valorPO * 100).toFixed(1);

  const notasFiscais = [
    { id: 'NF-001', fornecedor: 'LTN Eventos & Logística', descricao: 'Logística completa: passagens + hospedagem + transfer + A&B', valor: 423500, status: 'ok' },
    { id: 'NF-002', fornecedor: 'Hotel Tivoli Mofarrej', descricao: 'Locação de espaço + coffee + almoço (40 pax)', valor: 55000, status: 'ok' },
  ];

  const podeAprovar = safeFlags.filter(f => f.gravidade === 'vermelho').length === 0;
  const bloqueio = podeAprovar ? null : 'Flags críticas pendentes de tratamento';

  return (
    <div>
      <SectionHeader
        title="Folha de Rosto — Fechamento Financeiro"
        subtitle="Resumo consolidado para envio ao GBS"
        action={
          <button style={{
            padding: '8px 16px', background: COLORS.trueBlue, color: COLORS.snowWhite,
            border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 8, fontFamily: fontStack
          }}>
            <Download size={16} /> Exportar PDF
          </button>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 20, marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={16} /> Dados do Evento
            </h3>
            <SummaryRow label="ID do Evento" value={evento?.selas_id || '183604'} bold />
            <SummaryRow label="Título" value={evento?.titulo || 'ZEUS — Reunião de Investigadores'} />
            <SummaryRow label="Data de realização" value={evento?.data_realizacao || '26/01/2026'} />
            <SummaryRow label="Centro de custo" value={evento?.centro_custo || 'BR-MED-ENDO-2026'} />
            <SummaryRow label="Agência responsável" value={evento?.agencia || 'LTN Eventos & Logística'} />
          </div>

          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <DollarSign size={16} /> Resumo de Valores
            </h3>
            <SummaryRow label="Valor total submetido" value={`R$ ${valorSubmetido.toLocaleString('pt-BR')}`} color={COLORS.red} />
            <SummaryRow label="Valor PO aprovado" value={`R$ ${valorPO.toLocaleString('pt-BR')}`} sub="PO 8002546059" />
            <div style={{ padding: '12px', background: COLORS.amberBg, borderRadius: 6, marginBottom: 8 }}>
              <SummaryRow label="Estouro" value={`+R$ ${(valorSubmetido - valorPO).toLocaleString('pt-BR')}`} sub={`+${estouroPct}% do valor PO`} color={COLORS.amber} />
            </div>
            <SummaryRow label="Valor glosado" value={`-R$ ${valorGlosado.toLocaleString('pt-BR')}`} color={COLORS.red} />
            <SummaryRow label="Nota de crédito" value={`-R$ ${valorNotaCredito.toLocaleString('pt-BR')}`} color={COLORS.green} />
            <div style={{ padding: '14px', background: COLORS.trueBlue05, borderRadius: 6, marginTop: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.trueBlue }}>Valor final para pagamento</span>
                <span style={{ fontSize: 18, fontWeight: 800, color: COLORS.trueBlue }}>
                  R$ {valorFinal.toLocaleString('pt-BR')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 20, marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Plane size={16} /> Resumo por Categoria
            </h3>
            <CategoryBreakdown icon={Plane} label="Aéreo" valor={7840.94} />
            <CategoryBreakdown icon={Hotel} label="Hospedagem" valor={4734.00} />
            <CategoryBreakdown icon={UtensilsCrossed} label="Alimentação" valor={604.00} />
            <CategoryBreakdown icon={Truck} label="Transfer" valor={18829.65} />
            <CategoryBreakdown icon={FileText} label="Espaço + coffee + almoço" valor={55000.00} />
            <div style={{ padding: '12px 16px', background: COLORS.trueBlue05, borderRadius: 6, marginTop: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.trueBlue }}>Total</span>
                <span style={{ fontSize: 14, fontWeight: 800, color: COLORS.trueBlue }}>
                  R$ {valorSubmetido.toLocaleString('pt-BR')}
                </span>
              </div>
            </div>
            <FlagsSummary flags={safeFlags} />
          </div>

          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={16} /> Notas Fiscais Anexadas
            </h3>
            {notasFiscais.map(nf => <NotaFiscalRow key={nf.id} {...nf} />)}
            <div style={{ marginTop: 16, padding: '14px', background: COLORS.trueBlue05, borderRadius: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.trueBlue }}>Total das NFs</span>
                <span style={{ fontSize: 14, fontWeight: 800, color: COLORS.trueBlue }}>
                  R$ {notasFiscais.reduce((s, n) => s + n.valor, 0).toLocaleString('pt-BR')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{
        marginTop: 24, padding: 20, background: podeAprovar ? COLORS.greenBg : COLORS.redBg,
        border: `1px solid ${podeAprovar ? COLORS.greenBorder : COLORS.redBorder}`,
        borderRadius: 8
      }}>
        {bloqueio ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <AlertCircle size={24} color={COLORS.red} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.red, marginBottom: 4 }}>
                Bloqueio para envio ao GBS
              </div>
              <div style={{ fontSize: 13, color: COLORS.textSecondary }}>
                {bloqueio}. Trate todas as flags críticas antes de aprovar.
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <CheckCircle2 size={24} color={COLORS.green} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.green, marginBottom: 4 }}>
                Pronto para aprovação
              </div>
              <div style={{ fontSize: 13, color: COLORS.textSecondary }}>
                Todas as flags foram tratadas. Valor final: <strong>R$ {valorFinal.toLocaleString('pt-BR')}</strong>
              </div>
            </div>
            <button style={{
              padding: '10px 24px', background: COLORS.green, color: COLORS.snowWhite,
              border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8, fontFamily: fontStack
            }}>
              Aprovar e enviar para pagamento <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FolhaDeRostoView;
