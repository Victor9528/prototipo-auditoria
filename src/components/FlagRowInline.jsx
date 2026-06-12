import React, { useState } from 'react';
import { COLORS, fontStack } from '../styles/theme';
import { ChevronDown, X } from 'lucide-react';
import FlagChat from './auditor/FlagChat';
import StatusDot from './StatusDot';

const ACTIONS = [
  { id: 'aprovar', label: 'Aprovar justificativa', color: '#166534', bg: '#F0FDF4' },
  { id: 'esclarecimento', label: 'Solicitar mais informacoes', color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
  { id: 'pedir_documento', label: 'Solicitar novo documento', color: '#7C3AED', bg: '#F5F3FF' },
  { id: 'pergunta_agencia', label: 'Enviar pergunta para agencia', color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
  { id: 'ajuste_valor', label: 'Solicitar ajuste de valor', color: COLORS.amber, bg: COLORS.amberBg },
  { id: 'nota_credito', label: 'Solicitar nota de credito', color: '#7C3AED', bg: '#F5F3FF' },
  { id: 'rejeitar', label: 'Rejeitar cobranca', color: COLORS.red, bg: COLORS.redBg },
  { id: 'aprovar_pagamento', label: 'Aprovar para pagamento', color: '#166534', bg: '#F0FDF4' },
];

const FlagRowInline = ({ flag, tratamentoStates, onTreat, eventId }) => {
  const [showActions, setShowActions] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [formData, setFormData] = useState({ justificativa: '', valor: '', descricao: '' });
  const [showChat, setShowChat] = useState(false);

  const key = `${eventId}::${flag.id}`;
  const treatmentState = tratamentoStates?.[key];
  const isTreated = !!treatmentState;
  const treatmentAction = isTreated ? ACTIONS.find(a => a.id === treatmentState.action) : null;

  const color = flag.gravidade === 'vermelho' ? COLORS.red : COLORS.amber;
  const bg = flag.gravidade === 'vermelho' ? COLORS.redBg : COLORS.amberBg;

  const handleSubmit = () => {
    if (!activeAction) return;
    const payload = {};
    if (['aprovar', 'esclarecimento', 'pedir_documento', 'pergunta_agencia', 'ajuste_valor', 'rejeitar', 'aprovar_pagamento'].includes(activeAction)) {
      payload.justificativa = formData.justificativa;
    }
    if (['nota_credito', 'ajuste_valor'].includes(activeAction)) {
      payload.valor = Number(formData.valor);
      payload.descricao = formData.descricao;
    }
    payload._meta = { aspecto: flag.aspecto, evidencia: flag.evidencia, flagDescricao: flag.descricao };
    onTreat(eventId, flag.id, activeAction, payload);
    setActiveAction(null);
    setFormData({ justificativa: '', valor: '', descricao: '' });
  };

  return (
    <div style={{ marginBottom: 2 }}>
      <div style={{
        display: 'grid', gridTemplateColumns: '20px 1fr auto', gap: 12, alignItems: 'flex-start',
        padding: '14px 16px', background: isTreated ? COLORS.snowWhite : bg,
        borderBottom: `1px solid ${COLORS.borderSoft}`,
        borderLeft: `3px solid ${isTreated ? COLORS.green : color}`
      }}>
        <StatusDot status={isTreated ? 'verde' : flag.gravidade} size={8} />
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 600 }}>{flag.id} · {flag.aspecto}</span>
            {isTreated && (
              <span style={{ fontSize: 10, padding: '1px 7px', borderRadius: 8, background: treatmentAction?.bg, color: treatmentAction?.color, fontWeight: 700 }}>
                {treatmentAction?.label}
              </span>
            )}
          </div>
          <div style={{ fontSize: 13, color: COLORS.ink, lineHeight: 1.5 }}>{flag.descricao}</div>
          {flag.evidencia && <div style={{ fontSize: 11, color: COLORS.textTertiary, marginTop: 4 }}>Evidencia: {flag.evidencia}</div>}
          {flag.justificativaAgencia && (
            <div style={{ marginTop: 8, padding: '8px 10px', background: COLORS.amberBg, borderRadius: 6, borderLeft: `3px solid ${COLORS.amber}` }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: COLORS.amber, textTransform: 'uppercase' }}>Justificativa da agencia</div>
              <div style={{ marginTop: 4, fontSize: 12, color: COLORS.ink, fontStyle: 'italic' }}>
                "{flag.justificativaAgencia}"
              </div>
            </div>
          )}
          {isTreated && treatmentState?.justificativa && (
            <div style={{ marginTop: 6, padding: '6px 10px', background: COLORS.trueBlue05, borderRadius: 4, fontSize: 11, color: COLORS.trueBlue, fontStyle: 'italic' }}>
              "{treatmentState.justificativa}"
            </div>
          )}
          {isTreated && treatmentState?.agencyResponse?.text && (
            <div style={{ marginTop: 6, padding: '6px 10px', background: COLORS.snowWhite, borderRadius: 4, fontSize: 11, color: COLORS.textSecondary, border: `1px solid ${COLORS.borderSoft}` }}>
              <strong>Resposta da agencia:</strong> {treatmentState.agencyResponse.text}
            </div>
          )}
          <button onClick={() => setShowChat(!showChat)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: COLORS.trueBlue, fontWeight: 600, padding: '4px 0', display: 'flex', alignItems: 'center', gap: 4, marginTop: 8 }}>
            {showChat ? 'Ocultar' : 'Ver tratativa'}
          </button>
          {showChat && <FlagChat flagId={flag.id} messages={[]} status="aberta" onSendMessage={() => {}} />}
        </div>
        {!isTreated && (
          <div style={{ position: 'relative' }}>
            <button onClick={() => setShowActions(!showActions)} style={{
              padding: '5px 10px', background: COLORS.snowWhite, color: COLORS.trueBlue,
              border: `1px solid ${COLORS.trueBlue}`, borderRadius: 4, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: fontStack, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4
            }}>
              Tratar <ChevronDown size={10} />
            </button>
            {showActions && (
              <div style={{
                position: 'absolute', top: '100%', right: 0, marginTop: 4, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`,
                borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 100, width: 220, overflow: 'hidden'
              }}>
                {ACTIONS.map(act => (
                  <button key={act.id} onClick={() => { setActiveAction(act.id); setShowActions(false); }}
                    style={{ width: '100%', padding: '8px 14px', background: 'none', border: 'none', borderBottom: `1px solid ${COLORS.borderSoft}`,
                      display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, color: act.color, fontFamily: fontStack, textAlign: 'left' }}>
                    <span style={{ width: 13, height: 13, borderRadius: '50%', background: act.bg, border: `2px solid ${act.color}`, display: 'inline-block' }} />
                    {act.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {activeAction && (
        <div style={{ padding: '12px 16px 12px 48px', background: COLORS.trueBlue05, borderBottom: `1px solid ${COLORS.borderSoft}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: ACTIONS.find(a => a.id === activeAction)?.color }}>
              {ACTIONS.find(a => a.id === activeAction)?.label}
            </span>
            <button onClick={() => setActiveAction(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={14} color={COLORS.textTertiary} /></button>
          </div>
          {['nota_credito', 'ajuste_valor'].includes(activeAction) ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeAction === 'ajuste_valor' && <input type="number" placeholder="Novo valor (R$)" value={formData.valor} onChange={e => setFormData({...formData, valor: e.target.value})} style={{ padding: '6px 10px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 12, fontFamily: fontStack, outline: 'none' }} />}
              <input placeholder="Descricao..." value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} style={{ padding: '6px 10px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 12, fontFamily: fontStack, outline: 'none' }} />
            </div>
          ) : (
            <textarea placeholder="Justificativa..." value={formData.justificativa} onChange={e => setFormData({...formData, justificativa: e.target.value})}
              style={{ width: '100%', padding: '6px 10px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 12, fontFamily: fontStack, outline: 'none', minHeight: 50, resize: 'vertical' }} />
          )}
          <button onClick={handleSubmit} style={{ marginTop: 8, padding: '6px 16px', background: ACTIONS.find(a => a.id === activeAction)?.color, color: COLORS.snowWhite, border: 'none', borderRadius: 4, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: fontStack }}>
            Confirmar
          </button>
        </div>
      )}
    </div>
  );
};

export default FlagRowInline;
