import React, { useState } from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { Clock, CheckCircle2, HelpCircle, AlertTriangle, CreditCard, XCircle, Mail, Send, X, FileText, ChevronDown, ChevronUp } from 'lucide-react';

const EMAIL_TEMPLATES = [
  {
    id: 'TPL-DOC-FALTANTE',
    label: 'Documento pendente',
    assunto: '[NN-Auditoria] Evento {{evento_id}} — Documento pendente',
    corpo: 'Prezados {{agencia}},\n\nO evento {{evento_titulo}} (ID {{evento_id}}) requer o seguinte documento ainda não recebido:\n\n• {{descricao_flag}}\n• Aspecto: {{aspecto}}\n• Prazo de envio: 48h\n\nLink direto para upload: {{link_portal}}\n\nAtenciosamente,\nTime de Auditoria — Novo Nordisk Brasil',
  },
  {
    id: 'TPL-DIVERG-VALOR',
    label: 'Divergência de valor',
    assunto: '[NN-Auditoria] Evento {{evento_id}} — Divergência de valor',
    corpo: 'Prezados {{agencia}},\n\nForam identificadas as seguintes divergências:\n\n{{descricao_flag}}\n\nSolicitamos justificativa formal e/ou correção no prazo de 48h.\n\nAtenciosamente,\nTime de Auditoria — Novo Nordisk Brasil',
  },
  {
    id: 'TPL-CORRECAO-DOC',
    label: 'Correção de documento',
    assunto: '[NN-Auditoria] Evento {{evento_id}} — Correção solicitada',
    corpo: 'Prezados {{agencia}},\n\nO documento relacionado apresenta a seguinte inconsistência:\n\n{{descricao_flag}}\n\nSolicitamos reenvio corrigido no link: {{link_portal}}\n\nAtenciosamente,\nTime de Auditoria — Novo Nordisk Brasil',
  },
];

const ACTION_CONFIG = {
  aprovar: { icon: CheckCircle2, color: '#166534', bg: '#F0FDF4', label: 'Aprovado' },
  esclarecimento: { icon: HelpCircle, color: COLORS.trueBlue, bg: COLORS.trueBlue05, label: 'Esclarecimento solicitado' },
  excecao: { icon: AlertTriangle, color: COLORS.amber, bg: COLORS.amberBg, label: 'Exceção justificada' },
  nota_credito: { icon: CreditCard, color: '#7C3AED', bg: '#F5F3FF', label: 'Nota de crédito gerada' },
  rejeitar: { icon: XCircle, color: COLORS.red, bg: COLORS.redBg, label: 'Rejeitado' },
};

const FlagTimeline = ({ flag, treatment, history = [], onSendEmail }) => {
  const [expanded, setExpanded] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [emailBody, setEmailBody] = useState('');

  // Monta timeline de eventos
  const timelineItems = [
    { type: 'criacao', label: 'Flag gerada pelo motor de validação', time: flag.timestamp || '2026-02-10T14:30:00', icon: Zap, color: COLORS.textTertiary },
    ...history.map(h => ({
      type: 'historico',
      label: h.descricao,
      time: h.timestamp,
      icon: h.icon || Clock,
      color: h.color || COLORS.textSecondary,
    })),
    ...(treatment ? [{
      type: 'tratativa',
      label: `${ACTION_CONFIG[treatment.action]?.label || treatment.action} por ${treatment.treatedBy}`,
      time: treatment.treatedAt,
      icon: ACTION_CONFIG[treatment.action]?.icon || CheckCircle2,
      color: ACTION_CONFIG[treatment.action]?.color || COLORS.textSecondary,
      detail: treatment.justificativa || (treatment.valor ? `R$ ${treatment.valor.toLocaleString()}` : null),
    }] : []),
  ];

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplate(tpl);
    setEmailBody(tpl.corpo
      .replace('{{evento_id}}', 'ZEUS-183604')
      .replace('{{evento_titulo}}', 'ZEUS — Reunião de Investigadores')
      .replace('{{agencia}}', 'LTN Eventos')
      .replace('{{descricao_flag}}', flag.descricao)
      .replace('{{aspecto}}', flag.aspecto)
      .replace('{{link_portal}}', 'https://auditflow.nn.com/portal/upload/183604')
    );
  };

  return (
    <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, marginBottom: 8, overflow: 'hidden' }}>
      {/* Header */}
      <div
        onClick={() => setExpanded(!expanded)}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', cursor: 'pointer' }}
        onMouseEnter={e => e.currentTarget.style.background = COLORS.trueBlue05}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: treatment ? '#22C55E' : flag.gravidade === 'vermelho' ? COLORS.red : COLORS.amber }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.textTertiary }}>{flag.id}</span>
          <span style={{ fontSize: 13, color: COLORS.ink, fontWeight: 500 }}>{flag.descricao}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {treatment && (
            <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 10, background: ACTION_CONFIG[treatment.action]?.bg, color: ACTION_CONFIG[treatment.action]?.color, fontWeight: 700 }}>
              {ACTION_CONFIG[treatment.action]?.label}
            </span>
          )}
          {expanded ? <ChevronUp size={14} color={COLORS.textTertiary} /> : <ChevronDown size={14} color={COLORS.textTertiary} />}
        </div>
      </div>

      {/* Expanded: Timeline + Email */}
      {expanded && (
        <div style={{ padding: '0 16px 16px' }}>
          {/* Timeline */}
          <div style={{ paddingLeft: 20, borderLeft: `2px solid ${COLORS.borderSoft}`, marginLeft: 4, marginBottom: 16 }}>
            {timelineItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '8px 0', position: 'relative' }}>
                  <div style={{ position: 'absolute', left: -27, width: 14, height: 14, borderRadius: '50%', background: COLORS.snowWhite, border: `2px solid ${item.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={8} color={item.color} />
                  </div>
                  <div style={{ marginLeft: 4 }}>
                    <div style={{ fontSize: 12, color: COLORS.ink, fontWeight: 500 }}>{item.label}</div>
                    {item.detail && <div style={{ fontSize: 11, color: COLORS.textTertiary, fontStyle: 'italic', marginTop: 2 }}>"{item.detail}"</div>}
                    <div style={{ fontSize: 10, color: COLORS.textTertiary, marginTop: 2 }}>
                      {new Date(item.time).toLocaleDateString('pt-BR')} às {new Date(item.time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ação: Enviar e-mail */}
          {!treatment && (
            <div>
              <button onClick={() => setShowEmailModal(!showEmailModal)}
                style={{ padding: '6px 14px', background: COLORS.trueBlue05, color: COLORS.trueBlue, border: 'none', borderRadius: 4, fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: fontStack }}>
                <Mail size={12} /> Enviar e-mail à agência
              </button>

              {showEmailModal && (
                <div style={{ marginTop: 12, padding: 16, background: COLORS.trueBlue05, borderRadius: 8, border: `1px solid ${COLORS.trueBlue}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.trueBlue }}>Selecione o template</span>
                    <button onClick={() => setShowEmailModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={16} color={COLORS.textTertiary} /></button>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                    {EMAIL_TEMPLATES.map(tpl => (
                      <button key={tpl.id} onClick={() => handleSelectTemplate(tpl)}
                        style={{ padding: '6px 12px', background: selectedTemplate?.id === tpl.id ? COLORS.trueBlue : COLORS.snowWhite, color: selectedTemplate?.id === tpl.id ? COLORS.snowWhite : COLORS.trueBlue, border: `1px solid ${COLORS.trueBlue}`, borderRadius: 4, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: fontStack }}>
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                  {selectedTemplate && (
                    <>
                      <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4 }}>Assunto: {selectedTemplate.assunto.replace('{{evento_id}}', 'ZEUS-183604')}</div>
                      <textarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)}
                        style={{ width: '100%', minHeight: 120, padding: 12, border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 12, fontFamily: fontStack, outline: 'none', resize: 'vertical', lineHeight: 1.6 }} />
                      <button onClick={() => { onSendEmail && onSendEmail(flag.id, selectedTemplate, emailBody); setShowEmailModal(false); }}
                        style={{ marginTop: 8, padding: '8px 16px', background: COLORS.trueBlue, color: COLORS.snowWhite, border: 'none', borderRadius: 4, fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: fontStack }}>
                        <Send size={12} /> Enviar e-mail
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Importação para usar o ícone Zap na timeline
const Zap = ({ size, color, ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);

export default FlagTimeline;
