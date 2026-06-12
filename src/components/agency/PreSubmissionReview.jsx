import React, { useState } from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { AlertTriangle, CheckCircle2, XCircle, MessageSquare, ArrowRight, ArrowLeft, ShieldAlert, Plane } from 'lucide-react';

const PreSubmissionReview = ({ event, onSubmit, onBack, ticketJustifications }) => {
  const [justifications, setJustifications] = useState({});
  const flags = event.flags_pre || [];
  const bloqueantes = flags.filter(f => f.tipo === 'bloqueante');
  const informativos = flags.filter(f => f.tipo === 'informativo');
  const hasBloqueante = bloqueantes.some(f => !justifications[f.id]?.resolved);

  const resolveFlag = (flagId) => {
    setJustifications(prev => ({
      ...prev,
      [flagId]: { ...prev[flagId], resolved: true }
    }));
  };

  const addJustification = (flagId, text) => {
    setJustifications(prev => ({
      ...prev,
      [flagId]: { ...prev[flagId], text, hasJustification: true }
    }));
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: COLORS.trueBlue, fontSize: 13, fontWeight: 600, cursor: 'pointer', marginBottom: 16, fontFamily: fontStack }}>
          <ArrowLeft size={14} /> Voltar ao formulário
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: COLORS.ink, margin: '0 0 8px' }}>
          Revisão Pré-Submissão
        </h1>
        <p style={{ fontSize: 14, color: COLORS.textSecondary, margin: 0 }}>
          Revise as pendências abaixo antes de enviar para auditoria. Flags bloqueantes impedem a submissão.
        </p>
      </div>

      {/* Resumo */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 32 }}>
        <div style={{ padding: 20, background: bloqueantes.length > 0 ? COLORS.redBg : '#F0FDF4', borderRadius: 12, border: `1px solid ${bloqueantes.length > 0 ? COLORS.redBorder : '#BBF7D0'}`, textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: bloqueantes.length > 0 ? COLORS.red : '#166534' }}>{bloqueantes.length}</div>
          <div style={{ fontSize: 12, color: bloqueantes.length > 0 ? COLORS.red : '#166534', fontWeight: 600 }}>Bloqueantes</div>
        </div>
        <div style={{ padding: 20, background: COLORS.amberBg, borderRadius: 12, border: `1px solid ${COLORS.amberBorder}`, textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.amber }}>{informativos.length}</div>
          <div style={{ fontSize: 12, color: COLORS.amber, fontWeight: 600 }}>Informativos</div>
        </div>
        <div style={{ padding: 20, background: '#F0FDF4', borderRadius: 12, border: '1px solid #BBF7D0', textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#166534' }}>{Object.values(justifications).filter(j => j.hasJustification).length}</div>
          <div style={{ fontSize: 12, color: '#166534', fontWeight: 600 }}>Justificativas antecipadas</div>
        </div>
      </div>

      {/* Bloqueantes */}
      {bloqueantes.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: COLORS.red, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <XCircle size={16} /> Flags Bloqueantes — Resolver para submeter
          </h3>
          {bloqueantes.map(flag => (
            <FlagCard key={flag.id} flag={flag} justification={justifications[flag.id]} onResolve={() => resolveFlag(flag.id)} onJustify={(text) => addJustification(flag.id, text)} isBloqueante />
          ))}
        </div>
      )}

      {/* Informativos */}
      {informativos.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: COLORS.amber, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} /> Flags Informativas — O auditor verá esses alertas
          </h3>
          {informativos.map(flag => (
            <FlagCard key={flag.id} flag={flag} justification={justifications[flag.id]} onJustify={(text) => addJustification(flag.id, text)} />
          ))}
        </div>
      )}

      {/* Ticket Justifications Summary */}
      {ticketJustifications && Object.keys(ticketJustifications).length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: COLORS.trueBlue, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plane size={16} /> Justificativas de Bilhetes Aéreos
          </h3>
          {Object.entries(ticketJustifications).map(([ticketId, just]) => (
            just.text?.trim() ? (
              <div key={ticketId} style={{ background: COLORS.greenBg, border: `1px solid ${COLORS.greenBorder}`, borderRadius: 8, padding: 14, marginBottom: 8, borderLeft: `4px solid ${COLORS.green}` }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.green, marginBottom: 6 }}>Bilhete #{ticketId}</div>
                <div style={{ fontSize: 13, color: COLORS.ink, lineHeight: 1.5 }}>{just.text}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: 11, color: COLORS.green, fontWeight: 600 }}>
                  <CheckCircle2 size={12} /> Justificativa registrada
                </div>
              </div>
            ) : null
          ))}
        </div>
      )}

      {/* Empty State */}
      {flags.length === 0 && (
        <div style={{ textAlign: 'center', padding: 48, background: '#F0FDF4', borderRadius: 12, border: '1px solid #BBF7D0', marginBottom: 32 }}>
          <CheckCircle2 size={40} color="#166534" style={{ marginBottom: 12 }} />
          <div style={{ fontSize: 16, fontWeight: 700, color: '#166534' }}>Nenhuma pendência encontrada!</div>
          <div style={{ fontSize: 13, color: '#166534', marginTop: 4 }}>O evento está pronto para submissão.</div>
        </div>
      )}

      {/* Botão de Submissão */}
      <div style={{
        position: 'sticky', bottom: 24, background: COLORS.snowWhite,
        padding: 20, borderRadius: 12, border: `1px solid ${hasBloqueante ? COLORS.redBorder : COLORS.trueBlue}`,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        boxShadow: '0 -4px 24px rgba(0,0,0,0.08)'
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>{event.titulo}</div>
          <div style={{ fontSize: 12, color: hasBloqueante ? COLORS.red : COLORS.textSecondary }}>
            {hasBloqueante ? `${bloqueantes.filter(f => !justifications[f.id]?.resolved).length} bloqueantes pendentes` : 'Pronto para submissão'}
          </div>
        </div>
        <button
          onClick={() => !hasBloqueante && onSubmit(justifications)}
          disabled={hasBloqueante}
          style={{
            padding: '14px 32px', 
            background: hasBloqueante ? COLORS.textTertiary : COLORS.trueBlue, 
            color: COLORS.snowWhite,
            border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700,
            cursor: hasBloqueante ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', gap: 8,
            fontFamily: fontStack, opacity: hasBloqueante ? 0.6 : 1,
            boxShadow: hasBloqueante ? 'none' : '0 4px 12px rgba(0, 25, 101, 0.2)'
          }}
        >
          <ShieldAlert size={18} /> Submeter para Auditoria <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

// --- Sub-componente: Card de Flag ---
const FlagCard = ({ flag, justification, onResolve, onJustify, isBloqueante }) => {
  const [showJustify, setShowJustify] = useState(false);
  const [text, setText] = useState('');

  return (
    <div style={{
      background: COLORS.snowWhite, border: `1px solid ${isBloqueante ? COLORS.redBorder : COLORS.amberBorder}`,
      borderRadius: 8, padding: 16, marginBottom: 8,
      borderLeft: `4px solid ${isBloqueante ? COLORS.red : COLORS.amber}`
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 600, marginBottom: 4 }}>{flag.id} · Aspecto {flag.aspecto}</div>
          <div style={{ fontSize: 14, color: COLORS.ink, fontWeight: 500 }}>{flag.desc}</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {isBloqueante && !justification?.resolved && (
            <button onClick={onResolve} style={{ padding: '6px 12px', background: '#F0FDF4', color: '#166534', border: '1px solid #BBF7D0', borderRadius: 4, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: fontStack }}>
              ✓ Resolvido
            </button>
          )}
          {justification?.resolved && (
            <span style={{ padding: '6px 12px', background: '#F0FDF4', color: '#166534', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>✅ Resolvido</span>
          )}
          {!showJustify && !justification?.hasJustification && (
            <button onClick={() => setShowJustify(true)} style={{ padding: '6px 12px', background: COLORS.trueBlue05, color: COLORS.trueBlue, border: 'none', borderRadius: 4, fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontFamily: fontStack }}>
              <MessageSquare size={12} /> Justificar
            </button>
          )}
          {justification?.hasJustification && (
            <span style={{ padding: '6px 12px', background: COLORS.trueBlue05, color: COLORS.trueBlue, borderRadius: 4, fontSize: 12, fontWeight: 600 }}>💬 Justificativa anexada</span>
          )}
        </div>
      </div>
      {showJustify && !justification?.hasJustification && (
        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          <input
            value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Escreva a justificativa para o auditor..."
            style={{ flex: 1, padding: '8px 12px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 13, fontFamily: fontStack, outline: 'none' }}
          />
          <button onClick={() => { onJustify(text); setShowJustify(false); }} style={{ padding: '8px 16px', background: COLORS.trueBlue, color: COLORS.snowWhite, border: 'none', borderRadius: 4, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: fontStack }}>
            Salvar
          </button>
        </div>
      )}
    </div>
  );
};

export default PreSubmissionReview;
