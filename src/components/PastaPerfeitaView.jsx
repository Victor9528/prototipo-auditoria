import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Download } from 'lucide-react';
import { COLORS, fontStack } from '../styles/theme';
import SectionHeader from './SectionHeader';

const PastaSection = ({ item, isLast }) => {
  const config = {
    pronto: { icon: CheckCircle2, color: COLORS.green, bg: COLORS.greenBg, label: 'Completo' },
    pendente: { icon: AlertCircle, color: COLORS.red, bg: COLORS.redBg, label: 'Pendente' },
    parcial: { icon: AlertTriangle, color: COLORS.amber, bg: COLORS.amberBg, label: 'Parcial' },
  };
  const c = config[item.status];
  const Icon = c.icon;

  return (
    <div style={{
      padding: '16px 20px',
      borderBottom: isLast ? 'none' : `1px solid ${COLORS.borderSoft}`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Icon size={18} color={c.color} strokeWidth={2.5} />
          <h4 style={{ fontSize: 14, fontWeight: 600, color: COLORS.ink, margin: 0 }}>{item.categoria}</h4>
          {item.destaque && (
            <span style={{
              fontSize: 10,
              padding: '2px 8px',
              borderRadius: 3,
              background: COLORS.trueBlue,
              color: COLORS.snowWhite,
              fontWeight: 600,
              letterSpacing: '0.04em',
            }}>{item.destaque}</span>
          )}
        </div>
        <span style={{
          fontSize: 11,
          color: c.color,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          padding: '2px 8px',
          background: c.bg,
          borderRadius: 3,
        }}>
          {c.label}
        </span>
      </div>
      <ul style={{ margin: 0, padding: '0 0 0 30px', listStyle: 'none' }}>
        {item.docs.map((doc, i) => (
          <li key={i} style={{
            fontSize: 13, color: COLORS.textSecondary, padding: '3px 0',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ width: 4, height: 4, borderRadius: '50%', background: COLORS.borderMid }} />
            {doc}
          </li>
        ))}
      </ul>
    </div>
  );
};

const PastaPerfeitaView = ({ flags }) => {
  const items = [
    { categoria: 'Metadados do evento', docs: ['Capa com dados SELAS', 'Working Paper preenchido'], status: 'pronto' },
    { categoria: 'Documentos financeiros', docs: ['NFs categorizadas', 'Bilhetes aéreos por CPF', 'Rooming List', 'Cupons A&B com link CPF↔consumo', 'E-mail aprovação valor final'], status: 'pronto' },
    { categoria: 'Compliance comportamental', docs: ['Propósito do evento documentado', 'Critério de elegibilidade por HCP', 'E-mail aprovação Medical de aula', 'Validação anti-luxo do local', 'Comprovante de não-antecipação'], status: 'pendente', destaque: 'GAPS HISTÓRICOS — agora cobertos' },
    { categoria: 'Execução', docs: ['Lista de presença EDC', 'Agenda', 'Fotos do evento', 'Slides aprovados'], status: 'parcial' },
    { categoria: 'Histórico', docs: ['Tratativas de flags', 'Sumário executivo de auditoria'], status: 'pronto' },
  ];

  const statusFlagsCount = {
    vermelho: flags.filter(f => f.gravidade === 'vermelho').length,
    amarelo: flags.filter(f => f.gravidade === 'amarelo').length,
  };
  const allClear = statusFlagsCount.vermelho === 0 && statusFlagsCount.amarelo === 0;

  return (
    <div>
      <SectionHeader
        title="Pasta perfeita"
        subtitle="Pacote consolidado de evidências para envio ao GBS"
      />

      {!allClear && (
        <div style={{
          background: COLORS.amberBg,
          border: `1px solid ${COLORS.amberBorder}`,
          borderRadius: 6,
          padding: 16,
          marginBottom: 24,
          display: 'flex',
          gap: 12,
          alignItems: 'flex-start',
        }}>
          <AlertTriangle size={20} color={COLORS.amber} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.amber, marginBottom: 4 }}>
              Pasta ainda não está pronta para envio
            </div>
            <div style={{ fontSize: 13, color: COLORS.textSecondary }}>
              {statusFlagsCount.vermelho} alerta{statusFlagsCount.vermelho !== 1 ? 's' : ''} crítico{statusFlagsCount.vermelho !== 1 ? 's' : ''} e {statusFlagsCount.amarelo} ponto{statusFlagsCount.amarelo !== 1 ? 's' : ''} de atenção precisam ser tratados antes do encerramento.
            </div>
          </div>
        </div>
      )}

      <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, overflow: 'hidden' }}>
        {items.map((item, idx) => (
          <PastaSection key={idx} item={item} isLast={idx === items.length - 1} />
        ))}
      </div>

      <div style={{
        marginTop: 24,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        background: COLORS.trueBlue05,
        borderRadius: 8,
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.trueBlue, marginBottom: 2 }}>
            Tempo estimado para conclusão
          </div>
          <div style={{ fontSize: 12, color: COLORS.textSecondary }}>
            Após resolução das pendências: ~30 minutos · Processo atual: ~12 horas
          </div>
        </div>
        <button
          disabled={!allClear}
          style={{
            padding: '10px 20px',
            background: allClear ? COLORS.trueBlue : COLORS.borderMid,
            color: COLORS.snowWhite,
            border: 'none',
            borderRadius: 6,
            fontSize: 13,
            fontWeight: 600,
            cursor: allClear ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', gap: 8,
            fontFamily: fontStack,
          }}
        >
          <Download size={16} /> Gerar e enviar ao GBS
        </button>
      </div>
    </div>
  );
};

export default PastaPerfeitaView;
