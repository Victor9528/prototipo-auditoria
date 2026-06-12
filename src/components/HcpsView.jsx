import React from 'react';
import { FileSearch, CheckCircle2 } from 'lucide-react';
import { COLORS } from '../styles/theme';
import SectionHeader from './SectionHeader';

const HcpCard = ({ hcp }) => {
  const isInvalid = hcp.papel === 'Não convidado';
  const initials = hcp.nome.replace(/^Dr[a]?\.\s+/, '').split(' ').map(p => p[0]).slice(0, 2).join('');

  return (
    <div style={{
      background: COLORS.snowWhite,
      border: `1px solid ${isInvalid ? COLORS.redBorder : COLORS.borderSoft}`,
      borderRadius: 8,
      padding: 18,
      display: 'grid',
      gridTemplateColumns: '48px 1fr auto auto',
      gap: 16,
      alignItems: 'center',
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%',
        background: isInvalid ? COLORS.redBg : COLORS.trueBlue05,
        color: isInvalid ? COLORS.red : COLORS.trueBlue,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 14, fontWeight: 600, letterSpacing: '0.02em',
      }}>
        {initials}
      </div>

      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.ink, marginBottom: 2 }}>
          {hcp.nome}
        </div>
        <div style={{ fontSize: 12, color: COLORS.textSecondary }}>
          CPF {hcp.cpf} · {hcp.crm} · {hcp.uf}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <span style={{
          fontSize: 11,
          padding: '3px 10px',
          borderRadius: 4,
          background: isInvalid ? COLORS.redBg : COLORS.trueBlue05,
          color: isInvalid ? COLORS.red : COLORS.trueBlue,
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          border: isInvalid ? `1px solid ${COLORS.redBorder}` : 'none',
        }}>
          {hcp.papel}
        </span>
        <span style={{
          fontSize: 11,
          padding: '3px 10px',
          borderRadius: 4,
          background: COLORS.trueBlue05,
          color: COLORS.trueBlue,
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}>
          KOL {hcp.segmentacao}
        </span>
      </div>

      <div style={{ textAlign: 'right' }}>
        {hcp.flags > 0 ? (
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.red, lineHeight: 1 }}>{hcp.flags}</div>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, marginTop: 2 }}>{hcp.flags === 1 ? 'flag' : 'flags'}</div>
          </div>
        ) : (
          <CheckCircle2 size={20} color={COLORS.green} />
        )}
      </div>
    </div>
  );
};

const HcpsView = ({ hcps }) => {
  return (
    <div>
      <SectionHeader
        title="HCPs e timeline por CPF"
        subtitle="Cruzamento de evidências por participante usando CPF como chave primária"
      />

      <div style={{
        background: COLORS.trueBlue05,
        border: `1px solid ${COLORS.borderSoft}`,
        borderRadius: 6,
        padding: '12px 16px',
        marginBottom: 20,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <FileSearch size={18} color={COLORS.trueBlue} />
        <div style={{ fontSize: 13, color: COLORS.trueBlue, lineHeight: 1.5 }}>
          <strong>CPF como chave primária:</strong> elimina retrabalho de cruzamento manual por nome. Cruzamento entre SELAS, bilhetes, hospedagem e A&B feito automaticamente.
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {hcps.map(hcp => <HcpCard key={hcp.cpf} hcp={hcp} />)}
      </div>
    </div>
  );
};

export default HcpsView;
