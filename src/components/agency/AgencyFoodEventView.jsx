import React, { useState, useMemo } from 'react';
import { COLORS } from '../../styles/theme';
import { FormSection, Field } from '../AgencyAirView';
import { Coffee, Receipt, Upload, RefreshCw } from 'lucide-react';

const normalizeKey = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/\s+/g, ' ')
  .trim()
  .toUpperCase();

const isFoodAccepted = (participant = {}) => {
  return Boolean(participant?.assinouLista);
};

const AgencyFoodEventView = ({ selasData }) => {
  if (!selasData || !selasData.convidados) return null;

  const convidados = selasData.convidados;
  const elegiveis = useMemo(() => {
    const seen = new Set();

    return convidados.filter((participant) => {
      if (!isFoodAccepted(participant)) return false;

      const key = normalizeKey(participant.id || participant.cpf || participant.nome);
      if (seen.has(key)) return false;

      seen.add(key);
      return true;
    });
  }, [convidados]);
  const [nf, setNf] = useState(null);
  const [valorNf, setValorNf] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUploadNf = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setNf({ numero: 'NF-2026-0315', fornecedor: 'Buffet Fasano', arquivo: 'nf_buffet.pdf' });
      setValorNf('17552.04');
      setIsProcessing(false);
    }, 1500);
  };

  const rateioPerCapita = useMemo(() => {
    if (!valorNf || isNaN(valorNf) || elegiveis.length === 0) return 0;
    return Number(valorNf) / elegiveis.length;
  }, [valorNf, elegiveis.length]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <FormSection title="A&B do Evento (Rateio Coletivo)" icon={Coffee} type="blue">
          <p style={{ margin: '0 0 16px 0', fontSize: 13, color: COLORS.textSecondary }}>
            Insira as despesas coletivas (Coffee Break, Almoço no local do evento). O rateio será feito automaticamente apenas entre os HCPs presentes.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, alignItems: 'end', padding: 16, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
            <Field label="Valor Total da NF (R$)" value={valorNf} onChange={setValorNf} placeholder="Ex: 17552" />
            <button onClick={handleUploadNf} disabled={isProcessing} style={{ height: 40, background: nf ? COLORS.greenBg : COLORS.trueBlue05, border: `1px dashed ${nf ? COLORS.green : COLORS.trueBlue}`, borderRadius: 6, color: nf ? COLORS.green : COLORS.trueBlue, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s' }}>
              {isProcessing ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> : nf ? <Receipt size={16}/> : <Upload size={16} />}
              {isProcessing ? 'Processando...' : nf ? nf.arquivo : 'Anexar NF A&B'}
            </button>
            <div style={{ padding: '8px 12px', background: COLORS.trueBlue05, borderRadius: 6, fontSize: 12, color: COLORS.trueBlue, fontWeight: 600 }}>
              Base de Rateio: {elegiveis.length} HCPs presentes
              <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>
                {rateioPerCapita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} / pax
              </div>
            </div>
          </div>
        </FormSection>

        <FormSection title={`Convidados Elegíveis (${elegiveis.length})`} icon={Coffee} type="white">
          <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                  <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>HCP (Nome / CPF)</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Cota de Rateio (R$)</th>
                </tr>
              </thead>
              <tbody>
                {elegiveis.map(c => (
                  <tr key={c.id} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                    <td style={{ padding: '12px 8px', fontSize: 13, fontWeight: 600, color: COLORS.ink }}>
                      {c.nome} <br/><span style={{ fontSize: 11, fontWeight: 400, color: COLORS.textSecondary }}>{c.cpf}</span>
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 14, fontWeight: 700, color: rateioPerCapita > 0 ? COLORS.trueBlue : COLORS.textSecondary }}>
                      {rateioPerCapita > 0 ? rateioPerCapita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FormSection>

      </div>
    </div>
  );
};

export default AgencyFoodEventView;
