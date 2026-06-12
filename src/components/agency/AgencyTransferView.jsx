import React, { useMemo, useState } from 'react';
import { COLORS } from '../../styles/theme';
import { FormSection, Field } from '../AgencyAirView';
import { CarFront, Receipt, Upload, RefreshCw, CheckCircle2 } from 'lucide-react';
import { extractNotaFiscal } from '../../engine/ocrEngine';

const AgencyTransferView = ({ selasData, initialStaffs = [] }) => {
  if (!selasData || !selasData.convidados) return null;

  const convidados = selasData.convidados;
  const elegiveis = convidados.filter(c => c.rsvp.includes('transfer'));
  const [nf, setNf] = useState(null);
  const [valorNf, setValorNf] = useState('');
  const [isNfProcessing, setIsNfProcessing] = useState(false);

  // Planilha de fechamento (simulada): extrai custos de transfer por medico e lista de staffs.
  const [fechamentoSheet, setFechamentoSheet] = useState(null);
  const [fechamentoData, setFechamentoData] = useState(null);
  const [isFechamentoProcessing, setIsFechamentoProcessing] = useState(false);

  const handleUploadFechamento = () => {
    setIsFechamentoProcessing(true);
    setTimeout(() => {
      setFechamentoSheet({ arquivo: 'fechamento_transfer.xlsx' });
      setFechamentoData({
        competencia: 'Jan/2026',
        linhas: [
          { hcp_id: '285211', corridas: 2, valor_unit: 180, total: 360 },
          { hcp_id: '285134', corridas: 2, valor_unit: 160, total: 320 },
          { hcp_id: '285127', corridas: 4, valor_unit: 140, total: 560 },
          { hcp_id: '285085', corridas: 2, valor_unit: 170, total: 340 },
        ],
        staffs: [
          { staff_id: 'STF-TR-01', nome: 'MARCELA P. MOURA', cpf: '***.101.***-11', corridas: 4, valor_unit: 120, total: 480 },
          { staff_id: 'STF-TR-02', nome: 'RODRIGO S. LIMA', cpf: '***.202.***-22', corridas: 2, valor_unit: 150, total: 300 },
        ]
      });
      setIsFechamentoProcessing(false);
    }, 1600);
  };

  const handleUploadNf = async () => {
    setIsNfProcessing(true);
    try {
      const result = await extractNotaFiscal({ name: 'nf_transfer.pdf', type: 'nf' });
      const valorExtraido = result?.extracted?.valor_total;
      const numeroExtraido = result?.extracted?.numero_nf;
      setNf({ numero: numeroExtraido || 'NF-TR-0001', arquivo: 'nf_transfer.pdf', ocr: result });
      if (typeof valorExtraido === 'number') setValorNf(String(valorExtraido));
      else setValorNf('0');
    } finally {
      setIsNfProcessing(false);
    }
  };

  const fechamentoByHcpId = useMemo(() => {
    const m = {};
    (fechamentoData?.linhas || []).forEach(l => { m[l.hcp_id] = l; });
    return m;
  }, [fechamentoData]);

  const staffs = (fechamentoData?.staffs && fechamentoData.staffs.length > 0)
    ? fechamentoData.staffs
    : (initialStaffs || []).map((s, idx) => ({
      staff_id: s.id || `STF-${idx}`,
      nome: s.nome || '',
      cpf: s.cpf || '',
      corridas: null,
      valor_unit: null,
      total: null,
    }));

  const baseRateioCount = elegiveis.length + staffs.length;
  const rateioPerCapita = useMemo(() => {
    if (!valorNf || isNaN(valorNf) || baseRateioCount === 0) return 0;
    return Number(valorNf) / baseRateioCount;
  }, [valorNf, baseRateioCount]);

  const totais = useMemo(() => {
    const conv = (fechamentoData?.linhas || []).reduce((acc, l) => acc + (Number(l.total) || 0), 0);
    const st = (fechamentoData?.staffs || []).reduce((acc, l) => acc + (Number(l.total) || 0), 0);
    return { convidados: conv, staffs: st, total: conv + st };
  }, [fechamentoData]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <FormSection title="Transfer (PAP e Receptivo)" icon={CarFront} type="blue">
        <p style={{ margin: '0 0 16px 0', fontSize: 13, color: COLORS.textSecondary }}>
          No início, o sistema faz o rateio automático pelo número de participantes (HCPs com RSVP + staffs) usando o valor da NF via OCR.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, alignItems: 'end', padding: 16, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, marginBottom: 16 }}>
          <Field label="Valor Total da NF (R$)" value={valorNf} onChange={setValorNf} placeholder="Ex: 4800" />
          <button onClick={handleUploadNf} disabled={isNfProcessing} style={{ height: 40, background: nf ? COLORS.greenBg : COLORS.trueBlue05, border: `1px dashed ${nf ? COLORS.green : COLORS.trueBlue}`, borderRadius: 6, color: nf ? COLORS.green : COLORS.trueBlue, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s' }}>
            {isNfProcessing ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> : nf ? <Receipt size={16}/> : <Upload size={16} />}
            {isNfProcessing ? 'Processando OCR...' : nf ? nf.arquivo : 'Anexar NF do Transfer'}
          </button>
          <div style={{ padding: '8px 12px', background: COLORS.trueBlue05, borderRadius: 6, fontSize: 12, color: COLORS.trueBlue, fontWeight: 600 }}>
            Rateio: {rateioPerCapita > 0 ? rateioPerCapita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'} por participante ({baseRateioCount}).
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.textSecondary, marginTop: 4 }}>
              A planilha de fechamento detalha corridas e valores por pessoa.
            </div>
          </div>
        </div>

        <div style={{ padding: 16, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.ink }}>Planilha de Fechamento — Transfer</div>
              <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>
                Lista de médicos e valores virão em branco até rodar o OCR da planilha.
              </div>
            </div>
            <button
              onClick={handleUploadFechamento}
              disabled={isFechamentoProcessing}
              style={{
                height: 40,
                background: fechamentoSheet ? COLORS.greenBg : COLORS.trueBlue05,
                border: `1px dashed ${fechamentoSheet ? COLORS.green : COLORS.trueBlue}`,
                borderRadius: 6,
                color: fechamentoSheet ? COLORS.green : COLORS.trueBlue,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minWidth: 240
              }}
            >
              {isFechamentoProcessing ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> : fechamentoSheet ? <CheckCircle2 size={16} /> : <Upload size={16} />}
              {isFechamentoProcessing ? 'Analisando planilha...' : fechamentoSheet ? fechamentoSheet.arquivo : 'Anexar planilha (XLSX)'}
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 250 }}>HCP (Nome / CPF)</th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 90 }}>Corridas</th>
                <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 140 }}>Valor unit.</th>
                <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 160 }}>Total (HCP)</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 160 }}>Comprovante</th>
              </tr>
            </thead>
            <tbody>
              {elegiveis.map(c => {
                const l = fechamentoByHcpId[c.id];
                const hasLinha = !!l;
                return (
                  <tr key={c.id} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                    <td style={{ padding: '14px 8px', fontSize: 13, fontWeight: 700, color: COLORS.ink }}>
                      {c.nome} <br/><span style={{ fontSize: 11, fontWeight: 400, color: COLORS.textSecondary }}>{c.cpf}</span>
                    </td>
                    <td style={{ padding: '14px 8px', textAlign: 'center', fontSize: 13, fontWeight: 800, color: hasLinha ? COLORS.ink : COLORS.textTertiary }}>
                      {l?.corridas ?? '--'}
                    </td>
                    <td style={{ padding: '14px 8px', textAlign: 'right', fontSize: 13, fontWeight: 700, color: hasLinha ? COLORS.textSecondary : COLORS.textTertiary }}>
                      {l?.valor_unit != null ? Number(l.valor_unit).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                    </td>
                    <td style={{ padding: '14px 8px', textAlign: 'right', fontSize: 14, fontWeight: 900, color: hasLinha ? COLORS.green : COLORS.textTertiary }}>
                      {l?.total != null ? Number(l.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                    </td>
                    <td style={{ padding: '14px 8px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: COLORS.textSecondary }}>
                        <Receipt size={14} color={COLORS.textTertiary} />
                        {hasLinha ? 'voucher.pdf' : '--'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </FormSection>

      <FormSection title={`Staffs (OCR) (${staffs.length})`} icon={CarFront} type="white">
        <p style={{ margin: '0 0 14px 0', fontSize: 13, color: COLORS.textSecondary }}>
          Staffs não constam no RSVP, mas são identificados na planilha de fechamento.
        </p>
        {!fechamentoData && (
          <div style={{ marginBottom: 12, padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}`, fontSize: 12, color: COLORS.textSecondary }}>
            Anexe e analise a <strong>planilha de fechamento</strong> para carregar a lista completa de staffs.
          </div>
        )}
        <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 860 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 260 }}>Staff (Nome / CPF)</th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 90 }}>Corridas</th>
                <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 140 }}>Valor unit.</th>
                <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 160 }}>Total (Staff)</th>
              </tr>
            </thead>
            <tbody>
              {staffs.map(s => (
                <tr key={s.staff_id || s.id} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                  <td style={{ padding: '12px 8px', fontSize: 13, fontWeight: 700, color: COLORS.ink }}>
                    {s.nome} <br/><span style={{ fontSize: 11, fontWeight: 400, color: COLORS.textSecondary }}>{s.cpf}</span>
                  </td>
                  <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 13, fontWeight: 800, color: s.corridas != null ? COLORS.ink : COLORS.textTertiary }}>{s.corridas ?? '--'}</td>
                  <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 700, color: s.valor_unit != null ? COLORS.textSecondary : COLORS.textTertiary }}>
                    {s.valor_unit != null ? Number(s.valor_unit).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                  </td>
                  <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 14, fontWeight: 900, color: s.total != null ? COLORS.green : COLORS.textTertiary }}>
                    {s.total != null ? Number(s.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                  </td>
                </tr>
              ))}
              {staffs.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '16px 8px', fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' }}>
                    Nenhum staff carregado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </FormSection>

      <FormSection title="Fechamento Financeiro — Transfer" icon={Receipt} type="green">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          <div style={{ padding: 16, background: COLORS.snowWhite, borderRadius: 10, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total convidados</div>
            <div style={{ marginTop: 6, fontSize: 18, fontWeight: 900, color: COLORS.ink }}>
              {totais.convidados.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
          </div>
          <div style={{ padding: 16, background: COLORS.snowWhite, borderRadius: 10, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total staff</div>
            <div style={{ marginTop: 6, fontSize: 18, fontWeight: 900, color: COLORS.ink }}>
              {totais.staffs.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
          </div>
          <div style={{ padding: 16, background: COLORS.greenBg, borderRadius: 10, border: `1px solid ${COLORS.greenBorder}` }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total geral</div>
            <div style={{ marginTop: 6, fontSize: 22, fontWeight: 900, color: COLORS.green }}>
              {totais.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </div>
          </div>
        </div>

        {!fechamentoData && (
          <div style={{ marginTop: 12, fontSize: 12, color: COLORS.textSecondary }}>
            Para preencher os valores, rode o OCR da <strong>planilha de fechamento</strong> acima.
          </div>
        )}
      </FormSection>

    </div>
  );
};

export default AgencyTransferView;
