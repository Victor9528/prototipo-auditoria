import React from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { CheckCircle2, Clock, ArrowLeft, FileText } from 'lucide-react';

const SubmissionConfirmation = ({ event, onNewEvent }) => {
  return (
    <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center', paddingTop: 60 }}>
      <div style={{
        width: 80, height: 80, borderRadius: '50%', background: '#F0FDF4',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 24px', border: '3px solid #BBF7D0'
      }}>
        <CheckCircle2 size={40} color="#166534" />
      </div>

      <h1 style={{ fontSize: 24, fontWeight: 700, color: COLORS.ink, margin: '0 0 8px' }}>
        Evento submetido com sucesso!
      </h1>
      <p style={{ fontSize: 14, color: COLORS.textSecondary, margin: '0 0 32px', lineHeight: 1.6 }}>
        O fechamento do evento <strong>{event.titulo}</strong> foi enviado para a equipe de auditoria da Novo Nordisk.
      </p>

      {/* Status Card */}
      <div style={{
        background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`,
        borderRadius: 12, padding: 24, marginBottom: 32, textAlign: 'left'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <Clock size={20} color={COLORS.amber} />
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>Aguardando revisão NN</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>Evento</div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{event.titulo}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>ID SELAS</div>
            <div style={{ fontSize: 13 }}>{event.selas_id}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>PO</div>
            <div style={{ fontSize: 13 }}>{event.po_numero}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>Submetido em</div>
            <div style={{ fontSize: 13 }}>{new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        </div>

        <div style={{ marginTop: 20, padding: '12px', background: COLORS.trueBlue05, borderRadius: 8, fontSize: 12, color: COLORS.trueBlue }}>
          O auditor será notificado automaticamente. Prazo estimado de revisão: 5-7 dias úteis.
        </div>
      </div>

      {/* Resumo */}
      <div style={{
        background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`,
        borderRadius: 12, padding: 24, marginBottom: 32, textAlign: 'left'
      }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={18} color={COLORS.trueBlue} /> Resumo do que foi enviado
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          {[
            { label: 'Bilhetes aéreos', value: event.aereo?.bilhetes?.length || 0 },
            { label: 'Hospedagens', value: event.terrestre?.hospedagens || 0 },
            { label: 'Transfers', value: `${(event.terrestre?.transfer_receptivo?.in || 0) + (event.terrestre?.transfer_pap?.in || 0)} IN` },
            { label: 'Convidados', value: event.n_convidados },
            { label: 'Vouchers', value: event.terrestre?.vouchers || 0 },
            { label: 'NFs agência', value: '2' },
          ].map(item => (
            <div key={item.label} style={{ padding: 12, background: COLORS.trueBlue05, borderRadius: 6, textAlign: 'center' }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.trueBlue }}>{item.value}</div>
              <div style={{ fontSize: 11, color: COLORS.textTertiary }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={onNewEvent}
        style={{
          padding: '14px 32px', background: COLORS.trueBlue05, color: COLORS.trueBlue,
          border: `1px solid ${COLORS.trueBlue}`, borderRadius: 8, fontSize: 14, fontWeight: 700,
          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: fontStack
        }}
      >
        <ArrowLeft size={18} /> Submeter outro evento
      </button>
    </div>
  );
};

export default SubmissionConfirmation;
