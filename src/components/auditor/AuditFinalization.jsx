import React from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { CheckCircle2, XCircle, ShieldCheck, FileText, CreditCard, AlertTriangle, Lock } from 'lucide-react';

const AuditFinalization = ({ event, finalizationStatus, creditNotesData, onFinalize }) => {
  const { redTotal, redResolved, amberTotal, amberResolved, betaApproved, canFinalize } = finalizationStatus;

  const conditions = [
    { label: '100% flags críticas resolvidas', met: redTotal === 0 || redResolved === redTotal, detail: `${redResolved}/${redTotal}` },
    { label: '100% flags de atenção tratadas', met: amberTotal === 0 || amberResolved === amberTotal, detail: `${amberResolved}/${amberTotal}` },
    { label: 'BETA SELAS revisado e aprovado', met: betaApproved, detail: betaApproved ? 'Aprovado' : 'Pendente' },
    { label: 'Notas de crédito calculadas', met: true, detail: `${creditNotesData.count} nota(s) · R$ ${creditNotesData.total.toLocaleString()}` },
  ];

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{
          width: 64, height: 64, borderRadius: 16,
          background: canFinalize ? '#F0FDF4' : COLORS.amberBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px'
        }}>
          {canFinalize ? <CheckCircle2 size={32} color="#166534" /> : <Lock size={32} color={COLORS.amber} />}
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: COLORS.ink, margin: '0 0 8px' }}>
          Encerramento da Auditoria
        </h1>
        <p style={{ fontSize: 14, color: COLORS.textSecondary, margin: 0 }}>
          {event?.titulo} — SELAS {event?.selas_id}
        </p>
      </div>

      {/* Pré-condições */}
      <div style={{ background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}`, padding: 24, marginBottom: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={18} color={COLORS.trueBlue} /> Pré-condições de finalização
        </h3>
        {conditions.map((cond, idx) => (
          <div key={idx} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 0', borderBottom: idx < conditions.length - 1 ? `1px solid ${COLORS.borderSoft}` : 'none'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {cond.met ? <CheckCircle2 size={18} color="#22C55E" /> : <XCircle size={18} color={COLORS.red} />}
              <span style={{ fontSize: 14, color: cond.met ? COLORS.ink : COLORS.red, fontWeight: cond.met ? 400 : 600 }}>{cond.label}</span>
            </div>
            <span style={{ fontSize: 12, color: COLORS.textTertiary, fontWeight: 600 }}>{cond.detail}</span>
          </div>
        ))}
      </div>

      {/* Resumo Financeiro */}
      <div style={{ background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}`, padding: 24, marginBottom: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CreditCard size={18} color={COLORS.trueBlue} /> Resumo de Notas de Crédito
        </h3>
        {creditNotesData.notes.length > 0 ? (
          <div>
            {creditNotesData.notes.map((note, idx) => (
              <div key={note.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 0', borderBottom: idx < creditNotesData.notes.length - 1 ? `1px solid ${COLORS.borderSoft}` : 'none'
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{note.descricao || `Nota #${idx + 1}`}</div>
                  <div style={{ fontSize: 11, color: COLORS.textTertiary }}>Flag {note.flagId} · {new Date(note.criadoEm).toLocaleDateString('pt-BR')}</div>
                </div>
                <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.red }}>
                  - R$ {note.valor.toLocaleString()}
                </span>
              </div>
            ))}
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: `2px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>Total de descontos</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: COLORS.red }}>- R$ {creditNotesData.total.toLocaleString()}</span>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 20, color: COLORS.textTertiary, fontSize: 13 }}>
            Nenhuma nota de crédito gerada nesta auditoria.
          </div>
        )}
      </div>

      {/* Aviso de geração do output */}
      <div style={{ background: COLORS.trueBlue05, borderRadius: 12, padding: 20, marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
        <FileText size={20} color={COLORS.trueBlue} />
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.trueBlue }}>Ao finalizar, o sistema irá:</div>
          <div style={{ fontSize: 12, color: COLORS.trueBlue, marginTop: 4 }}>
            • Bloquear alterações na auditoria<br />
            • Gerar o Working Paper (PDF + Excel)<br />
            • Notificar o time de pagamentos
          </div>
        </div>
      </div>

      {/* Botão Final */}
      <button
        onClick={() => canFinalize && onFinalize()}
        disabled={!canFinalize}
        style={{
          width: '100%', padding: '16px',
          background: canFinalize ? COLORS.trueBlue : COLORS.textTertiary,
          color: COLORS.snowWhite, border: 'none', borderRadius: 12,
          fontSize: 16, fontWeight: 700, cursor: canFinalize ? 'pointer' : 'not-allowed',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          fontFamily: fontStack, opacity: canFinalize ? 1 : 0.5,
          boxShadow: canFinalize ? '0 4px 16px rgba(0, 25, 101, 0.2)' : 'none'
        }}
      >
        <Lock size={20} /> Finalizar Auditoria
      </button>

      {!canFinalize && (
        <div style={{ marginTop: 12, textAlign: 'center', fontSize: 12, color: COLORS.red, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <AlertTriangle size={14} /> Resolva todas as pré-condições antes de finalizar.
        </div>
      )}
    </div>
  );
};

export default AuditFinalization;
