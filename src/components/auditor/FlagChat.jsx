import React, { useState } from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { MessageCircle, Send, Paperclip, Clock, User, ChevronDown, ChevronUp } from 'lucide-react';

const TREATMENT_STATUS = {
  aberta: { label: 'Aberta', color: COLORS.amber, bg: COLORS.amberBg },
  aguardando_agencia: { label: 'Aguardando agência', color: COLORS.textSecondary, bg: COLORS.borderLight },
  respondida: { label: 'Respondida pela agência', color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
  em_revisao: { label: 'Em revisão pelo requisitante', color: COLORS.amber, bg: COLORS.amberBg },
  resolvida: { label: 'Resolvida', color: '#166534', bg: '#F0FDF4' },
  rejeitada: { label: 'Rejeitada', color: COLORS.red, bg: COLORS.redBg },
  aprovada: { label: 'Aprovada', color: '#166534', bg: '#F0FDF4' },
};

const FlagChat = ({ flagId, messages = [], status = 'aberta', onSendMessage }) => {
  const [expanded, setExpanded] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [showAttachments, setShowAttachments] = useState(false);

  const statusConfig = TREATMENT_STATUS[status] || TREATMENT_STATUS.aberta;

  const handleSend = () => {
    if (!newMessage.trim()) return;
    onSendMessage && onSendMessage(flagId, {
      type: 'requisitante',
      text: newMessage,
      timestamp: new Date().toISOString(),
      responsavel: 'Requisitante',
    });
    setNewMessage('');
  };

  return (
    <div style={{ marginTop: 12, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, overflow: 'hidden' }}>
      {/* Header */}
      <div
        onClick={() => setExpanded(!expanded)}
        style={{
          padding: '12px 16px',
          background: statusConfig.bg,
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageCircle size={16} color={statusConfig.color} />
          <span style={{ fontSize: 12, fontWeight: 600, color: statusConfig.color }}>
            Tratativa #{flagId}
          </span>
          <span style={{
            fontSize: 10,
            padding: '2px 8px',
            borderRadius: 10,
            background: statusConfig.color + '20',
            color: statusConfig.color,
            fontWeight: 600,
          }}>
            {statusConfig.label}
          </span>
        </div>
        {expanded ? <ChevronUp size={16} color={COLORS.textTertiary} /> : <ChevronDown size={16} color={COLORS.textTertiary} />}
      </div>

      {/* Chat body */}
      {expanded && (
        <div style={{ padding: 16 }}>
          {/* Messages */}
          {messages.length > 0 ? (
            <div style={{ marginBottom: 16 }}>
              {messages.map((msg, idx) => (
                <div key={idx} style={{
                  marginBottom: 12,
                  padding: msg.type === 'agencia' ? '12px 16px' : '8px 12px',
                  background: msg.type === 'agencia' ? COLORS.borderLight : COLORS.trueBlue05,
                  borderRadius: 8,
                  borderLeft: `3px solid ${msg.type === 'agencia' ? COLORS.textSecondary : COLORS.trueBlue}`,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: msg.type === 'agencia' ? COLORS.textSecondary : COLORS.trueBlue }}>
                      <User size={10} style={{ marginRight: 4 }} />
                      {msg.responsavel}
                    </span>
                    <span style={{ fontSize: 10, color: COLORS.textTertiary, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={10} />
                      {msg.timestamp ? new Date(msg.timestamp).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: COLORS.ink, lineHeight: 1.5 }}>
                    {msg.text}
                  </div>
                  {msg.anexos && msg.anexos.length > 0 && (
                    <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {msg.anexos.map((anexo, aIdx) => (
                        <span key={aIdx} style={{ fontSize: 11, padding: '2px 8px', background: COLORS.snowWhite, borderRadius: 4, color: COLORS.trueBlue }}>
                          📎 {anexo}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 20, color: COLORS.textTertiary, fontSize: 13, marginBottom: 16 }}>
              Nenhuma mensagem ainda. Inicie a conversa.
            </div>
          )}

          {/* Input */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Digite sua mensagem para a agência..."
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: `1px solid ${COLORS.borderMid}`,
                  borderRadius: 6,
                  fontSize: 13,
                  fontFamily: fontStack,
                  outline: 'none',
                  minHeight: 60,
                  resize: 'vertical',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button
                onClick={() => setShowAttachments(!showAttachments)}
                style={{
                  padding: 8,
                  background: COLORS.snowWhite,
                  border: `1px solid ${COLORS.borderSoft}`,
                  borderRadius: 6,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Anexar documento"
              >
                <Paperclip size={16} color={COLORS.textSecondary} />
              </button>
              <button
                onClick={handleSend}
                disabled={!newMessage.trim()}
                style={{
                  padding: 8,
                  background: newMessage.trim() ? COLORS.trueBlue : COLORS.borderLight,
                  border: 'none',
                  borderRadius: 6,
                  cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Enviar"
              >
                <Send size={16} color={newMessage.trim() ? COLORS.snowWhite : COLORS.textTertiary} />
              </button>
            </div>
          </div>

          {showAttachments && (
            <div style={{ marginTop: 8, padding: 12, background: COLORS.borderLight, borderRadius: 6, fontSize: 12, color: COLORS.textSecondary }}>
              Funcionalidade de upload de documentos em desenvolvimento.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FlagChat;