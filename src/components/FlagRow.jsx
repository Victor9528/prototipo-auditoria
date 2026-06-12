import React, { useState } from 'react';
import { COLORS, fontStack } from '../styles/theme';
import StatusDot from './StatusDot';
import { CheckCircle2, HelpCircle, AlertTriangle, CreditCard, XCircle, ChevronDown, X, FileText, User, DollarSign, MessageSquare } from 'lucide-react';
import FlagChat from './auditor/FlagChat';

const ACTIONS = [
  { id: 'aprovar', label: 'Aprovar justificativa', icon: CheckCircle2, color: '#166534', bg: '#F0FDF4' },
  { id: 'esclarecimento', label: 'Solicitar mais informações', icon: HelpCircle, color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
  { id: 'pedir_documento', label: 'Solicitar novo documento', icon: FileText, color: '#7C3AED', bg: '#F5F3FF' },
  { id: 'pergunta_agencia', label: 'Enviar pergunta para agência', icon: MessageSquare, color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
  { id: 'ajuste_valor', label: 'Solicitar ajuste de valor', icon: DollarSign, color: COLORS.amber, bg: COLORS.amberBg },
  { id: 'nota_credito', label: 'Solicitar nota de crédito', icon: CreditCard, color: '#7C3AED', bg: '#F5F3FF' },
  { id: 'rejeitar', label: 'Rejeitar cobrança', icon: XCircle, color: COLORS.red, bg: COLORS.redBg },
  { id: 'aprovar_pagamento', label: 'Aprovar para pagamento', icon: CheckCircle2, color: '#166534', bg: '#F0FDF4' },
];

const TREATMENT_STATUS = {
  aberta: { label: 'Aberta', color: COLORS.amber },
  aguardando_agencia: { label: 'Aguardando agência', color: COLORS.textSecondary },
  respondida: { label: 'Respondida', color: COLORS.trueBlue },
  em_revisao: { label: 'Em revisão', color: COLORS.amber },
  resolvida: { label: 'Resolvida', color: '#166534' },
  rejeitada: { label: 'Rejeitada', color: COLORS.red },
  aprovada: { label: 'Aprovada', color: '#166534' },
};

const FlagRow = ({ flag, aspectoNome, isLast = false, compact = false, treatmentState, onTreat, enrichedData, chatMessages = [], chatStatus, onSendChatMessage }) => {
  const [showActions, setShowActions] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [formData, setFormData] = useState({ justificativa: '', valor: '', descricao: '' });

  const isTreated = !!treatmentState;
  const treatmentAction = isTreated ? ACTIONS.find(a => a.id === treatmentState.action) : null;

  const { hcp, documento, valor, limite, justificativaAgencia, status: tratativaStatus } = enrichedData || {};

  const handleSubmitAction = () => {
    if (!activeAction) return;
    const payload = {};
    const needsJustificativa = ['aprovar', 'esclarecimento', 'pedir_documento', 'pergunta_agencia', 'ajuste_valor', 'rejeitar', 'aprovar_pagamento'];
    const needsValor = ['nota_credito', 'ajuste_valor'];

    if (needsJustificativa.includes(activeAction)) {
      payload.justificativa = formData.justificativa;
    }
    if (needsValor.includes(activeAction)) {
      payload.valor = Number(formData.valor);
      payload.descricao = formData.descricao;
    }
    if (activeAction === 'nota_credito') {
      payload.evidencia = flag.evidencia;
    }
    onTreat && onTreat(flag.id, activeAction, payload);
    setActiveAction(null);
    setShowActions(false);
    setFormData({ justificativa: '', valor: '', descricao: '' });
  };

  return (
    <div style={{
      padding: compact ? '12px 0' : '16px 20px',
      borderBottom: isLast || compact ? 'none' : `1px solid ${COLORS.borderSoft}`,
      borderTop: compact && !isLast ? `1px solid ${COLORS.borderSoft}` : 'none',
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: '24px 1fr auto', gap: 14, alignItems: 'flex-start' }}>
        <StatusDot status={isTreated ? 'verde' : flag.gravidade} size={10} />
        <div>
          {/* Header with ID and status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 600 }}>
              {flag.id} · {flag.regra} · {flag.aspecto}
            </span>
            {isTreated && (
              <span style={{
                fontSize: 10, padding: '2px 8px', borderRadius: 10,
                background: treatmentAction?.bg, color: treatmentAction?.color,
                fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4
              }}>
                {React.createElement(treatmentAction?.icon || CheckCircle2, { size: 10 })}
                {treatmentAction?.label} · {treatmentState.treatedBy}
              </span>
            )}
            {tratativaStatus && TREATMENT_STATUS[tratativaStatus] && (
              <span style={{
                fontSize: 10, padding: '2px 8px', borderRadius: 10,
                background: TREATMENT_STATUS[tratativaStatus].color + '20',
                color: TREATMENT_STATUS[tratativaStatus].color,
                fontWeight: 600
              }}>
                {TREATMENT_STATUS[tratativaStatus].label}
              </span>
            )}
          </div>

          {/* Enriched fields row */}
          {(hcp || documento || valor) && (
            <div style={{ display: 'flex', gap: 16, marginBottom: 8, flexWrap: 'wrap' }}>
              {hcp && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: COLORS.trueBlue, background: COLORS.trueBlue05, padding: '2px 8px', borderRadius: 4 }}>
                  <User size={12} /> {hcp}
                </span>
              )}
              {documento && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: COLORS.textSecondary, background: COLORS.borderLight, padding: '2px 8px', borderRadius: 4 }}>
                  <FileText size={12} /> {documento}
                </span>
              )}
              {valor !== undefined && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: COLORS.red, fontWeight: 600 }}>
                  <DollarSign size={12} /> R$ {valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  {limite && <span style={{ color: COLORS.textSecondary, fontWeight: 400 }}> / limite: R$ {limite.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>}
                </span>
              )}
            </div>
          )}

          {/* Main description */}
          <div style={{ fontSize: 13, color: COLORS.ink, lineHeight: 1.5, marginBottom: 4 }}>
            {flag.descricao}
          </div>

          {/* Aspecto and evidencia */}
          <div style={{ fontSize: 12, color: COLORS.textSecondary }}>
            <strong>Aspecto:</strong> {aspectoNome} · <strong>Evidência:</strong> {flag.evidencia}
          </div>

          {/* Justificativa da agência */}
          {justificativaAgencia && (
            <div style={{ marginTop: 10, padding: '10px 14px', background: COLORS.amberBg, borderRadius: 6, borderLeft: `3px solid ${COLORS.amber}` }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.amber, marginBottom: 4, textTransform: 'uppercase' }}>Justificativa da agência</div>
              <div style={{ fontSize: 12, color: COLORS.ink, fontStyle: 'italic' }}>"{justificativaAgencia}"</div>
            </div>
          )}

          {/* Treatment justification */}
          {isTreated && treatmentState.justificativa && (
            <div style={{ marginTop: 8, padding: '8px 12px', background: COLORS.trueBlue05, borderRadius: 6, fontSize: 12, color: COLORS.trueBlue, fontStyle: 'italic' }}>
              "{treatmentState.justificativa}"
            </div>
          )}

          {/* Chat/Tratativa toggle */}
          {!compact && (
            <div style={{ marginTop: 12 }}>
              <button
                onClick={() => setShowChat(!showChat)}
                style={{
                  fontSize: 12,
                  color: COLORS.trueBlue,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 0',
                  fontWeight: 600,
                }}
              >
                <MessageSquare size={14} />
                {showChat ? 'Ocultar conversa' : `Ver tratativa (${chatMessages.length} mensagens)`}
              </button>
              {showChat && (
                <FlagChat
                  flagId={flag.id}
                  messages={chatMessages}
                  status={chatStatus}
                  onSendMessage={onSendChatMessage}
                />
              )}
            </div>
          )}
        </div>

        {!compact && !isTreated && (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowActions(!showActions)}
              style={{
                padding: '6px 12px', background: COLORS.snowWhite, color: COLORS.trueBlue,
                border: `1px solid ${COLORS.trueBlue}`, borderRadius: 4, fontSize: 12,
                fontWeight: 600, cursor: 'pointer', fontFamily: fontStack, whiteSpace: 'nowrap',
                display: 'flex', alignItems: 'center', gap: 4
              }}
            >
              Tratar <ChevronDown size={12} />
            </button>

            {/* Dropdown de ações */}
            {showActions && (
              <div style={{
                position: 'absolute', top: '100%', right: 0, marginTop: 4,
                background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`,
                borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                zIndex: 100, width: 240, overflow: 'hidden'
              }}>
                {ACTIONS.map(action => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      onClick={() => { setActiveAction(action.id); setShowActions(false); }}
                      style={{
                        width: '100%', padding: '10px 16px', background: 'none', border: 'none',
                        display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
                        fontSize: 13, color: action.color, fontFamily: fontStack, textAlign: 'left',
                        borderBottom: `1px solid ${COLORS.borderSoft}`
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = action.bg}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <Icon size={16} /> {action.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {!compact && isTreated && (
          <span style={{ fontSize: 11, color: COLORS.textTertiary }}>
            {new Date(treatmentState.treatedAt).toLocaleDateString('pt-BR')}
          </span>
        )}
      </div>

      {/* Formulário inline da ação selecionada */}
      {activeAction && (
        <div style={{
          marginTop: 12, marginLeft: 38, padding: 16, borderRadius: 8,
          background: ACTIONS.find(a => a.id === activeAction)?.bg,
          border: `1px solid ${COLORS.borderSoft}`
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: ACTIONS.find(a => a.id === activeAction)?.color }}>
              {ACTIONS.find(a => a.id === activeAction)?.label}
            </span>
            <button onClick={() => setActiveAction(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={16} color={COLORS.textTertiary} />
            </button>
          </div>

          {['nota_credito', 'ajuste_valor'].includes(activeAction) ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activeAction === 'ajuste_valor' && (
                <input type="number" placeholder="Novo valor correto (R$)" value={formData.valor}
                  onChange={e => setFormData({...formData, valor: e.target.value})}
                  style={{ padding: '8px 12px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 13, fontFamily: fontStack, outline: 'none' }} />
              )}
              {activeAction === 'nota_credito' && (
                <input type="number" placeholder="Valor a descontar (R$)" value={formData.valor}
                  onChange={e => setFormData({...formData, valor: e.target.value})}
                  style={{ padding: '8px 12px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 13, fontFamily: fontStack, outline: 'none' }} />
              )}
              <input placeholder={
                activeAction === 'ajuste_valor' ? 'Justificativa do ajuste...' :
                'Descrição (ex: cover charge CUP-001)...'
              }
                value={formData.descricao}
                onChange={e => setFormData({...formData, descricao: e.target.value})}
                style={{ padding: '8px 12px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 13, fontFamily: fontStack, outline: 'none' }} />
            </div>
          ) : (
            <textarea placeholder={
              activeAction === 'aprovar' || activeAction === 'aprovar_pagamento' ? 'Nota de aprovação (opcional)...' :
              activeAction === 'esclarecimento' ? 'Descreva o que precisa ser esclarecido...' :
              activeAction === 'pedir_documento' ? 'Qual documento está faltando ou incorreto?' :
              activeAction === 'pergunta_agencia' ? 'Sua pergunta para a agência...' :
              activeAction === 'rejeitar' ? 'Motivo da rejeição e prazo de correção...' :
              'Descreva...'
            }
              value={formData.justificativa}
              onChange={e => setFormData({...formData, justificativa: e.target.value})}
              style={{ width: '100%', padding: '8px 12px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 13, fontFamily: fontStack, outline: 'none', minHeight: 60, resize: 'vertical' }}
            />
          )}
          <button onClick={handleSubmitAction} style={{
            marginTop: 10, padding: '8px 20px',
            background: ACTIONS.find(a => a.id === activeAction)?.color,
            color: COLORS.snowWhite, border: 'none', borderRadius: 4,
            fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: fontStack
          }}>
            Confirmar
          </button>
        </div>
      )}
    </div>
  );
};

export default FlagRow;
