import React, { useState, useMemo } from 'react';
import { COLORS } from '../../styles/theme';
import { FormSection, Field } from '../AgencyAirView';
import { Bed, Receipt, Upload, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { extractNotaFiscal, extractComprovantePagamentoHotel } from '../../engine/ocrEngine';

const FECHAMENTO_MOCK = {
  hotel: 'Laghetto Stilo SP',
  competencia: 'Jan/2026',
  linhas: [
    { nome: 'ALBERTO GOMES TAQUES FONSECA', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 0, carta_credito: null, transfer: 183.86 },
    { nome: 'AMANDA SOPRANE', chegada: '25/01/2026', partida: '27/01/2026', diarias: 2, valor_diaria: 540, iss: 54, total_diarias: 1134, extras: 260.6, carta_credito: null, transfer: 410.55 },
    { nome: 'ANA BEATRIZ DOS SANTOS', chegada: '25/01/2026', partida: '27/01/2026', diarias: 2, valor_diaria: 540, iss: 54, total_diarias: 1134, extras: 327.3, carta_credito: null, transfer: 287.18 },
    { nome: 'BEATRIZ PEREIRA DOS SANTOS', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 180, carta_credito: null, transfer: 183.86 },
    { nome: 'CATARINA MESQUITA OBANDO', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 137.3, carta_credito: null, transfer: 183.86 },
    { nome: 'DIEGO PINHEIRO', chegada: '25/01/2026', partida: '27/01/2026', diarias: 2, valor_diaria: 540, iss: 54, total_diarias: 1134, extras: 314.6, carta_credito: null, transfer: 287.18 },
    { nome: 'FERNANDO LUIZ TORRES GOMES', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 10.9, carta_credito: null, transfer: 411.19 },
    { nome: 'FLAVIA BITTAR BRITTO ARANTES', chegada: '25/01/2026', partida: '27/01/2026', diarias: 2, valor_diaria: 540, iss: 54, total_diarias: 1134, extras: 132, carta_credito: null, transfer: 511.4 },
    { nome: 'GINA ELIZABETH MORENO GORDON', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 178.2, carta_credito: null, transfer: 183.86 },
    { nome: 'GISELE MEINERZ', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 62.5, carta_credito: null, transfer: 364.99 },
    { nome: 'GRACIELLY DE SOUZA PANTANO', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 332.2, carta_credito: null, transfer: 398.49 },
    { nome: 'JHOYCE DE OLIVEIRA GERVÁSIO', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 145.09, carta_credito: 11.99, transfer: 364.99, observacao: '02 bebidas' },
    { nome: 'JULIA AILLON STOLARUCK', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 40.7, carta_credito: null, transfer: 364.99 },
    { nome: 'LUANA HEREK', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 0, carta_credito: null, transfer: 183.86 },
    { nome: 'MARIA JOSE ALVES TOSTES', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 201.3, carta_credito: null, transfer: 364.99 },
    { nome: 'MARIANA NAKABASHI MARCONDES GODOY', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 139.7, carta_credito: null, transfer: 569.36 },
    { nome: 'MARIANA SATIKO PASTORE SAITO', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 178.2, carta_credito: null, transfer: 183.86 },
    { nome: 'MAURO ESTEVES HERNANDES', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 333.1, carta_credito: 22, transfer: 398.49, observacao: '03 bebidas' },
    { nome: 'PAULO ROBERTO FERREIRA ROSSI', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 0, carta_credito: null, transfer: 183.86 },
    { nome: 'RAFAELA NOGA OLIVEIRA', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 172.6, carta_credito: 12.1, transfer: 183.86, observacao: '02 bebidas' },
    { nome: 'SIDNEY GOMES', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 176.99, carta_credito: null, transfer: null },
    { nome: 'TAIS DANTAS SARMENTO', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 201.76, carta_credito: null, transfer: null },
    { nome: 'VIRGÍNIA DO PERPÉTUO SOCORRO PENA BARSANTE', chegada: '25/01/2026', partida: '26/01/2026', diarias: 1, valor_diaria: 540, iss: 27, total_diarias: 567, extras: 179.19, carta_credito: 11.99, transfer: 241.61, observacao: '02 bebidas' },
    { nome: 'ALOISIO MARCHI DA ROCHA', chegada: null, partida: null, diarias: null, valor_diaria: null, iss: null, total_diarias: 1595.06, extras: null, carta_credito: null, transfer: null },
    { nome: 'ANDREA FERREIRA DA SILVA', chegada: null, partida: null, diarias: null, valor_diaria: null, iss: null, total_diarias: 484.69, extras: null, carta_credito: null, transfer: null },
    { nome: 'CARLA CRISTINA VICENTE', chegada: null, partida: null, diarias: null, valor_diaria: null, iss: null, total_diarias: 1595.06, extras: null, carta_credito: null, transfer: null },
    { nome: 'ELISA BRUNO TONELOTTI', chegada: null, partida: null, diarias: null, valor_diaria: null, iss: null, total_diarias: 2120.06, extras: null, carta_credito: null, transfer: null },
    { nome: 'JOSE FRANCISCO KERR SARAIVA', cargo: 'SPEAKER', chegada: null, partida: null, diarias: null, valor_diaria: null, iss: null, total_diarias: 1815.56, extras: null, carta_credito: null, transfer: null },
    { nome: 'MARIA LIGIA CISCON', chegada: null, partida: null, diarias: null, valor_diaria: null, iss: null, total_diarias: 1595.06, extras: null, carta_credito: null, transfer: null },
    { nome: 'RAPHAEL QUINTILIANO', chegada: null, partida: null, diarias: null, valor_diaria: null, iss: null, total_diarias: 1595.06, extras: null, carta_credito: null, transfer: null },
    { nome: 'TAIS DANTAS SARMENTO', chegada: null, partida: null, diarias: null, valor_diaria: null, iss: null, total_diarias: 241.61, extras: null, carta_credito: null, transfer: null },
    { nome: 'FABRICIO SOARES DUARTE', cargo: 'COORD', chegada: '24/01/2026', partida: '27/01/2026', diarias: 3, valor_diaria: 540, iss: 54, total_diarias: 1724, extras: 358.07, carta_credito: null, transfer: null, observacao: 'COBRADA 01 DIÁRIA DBL E 02 SGL' },
    { nome: 'WILLIAMS COSTA DA SILVA', cargo: 'COORD', chegada: '24/01/2026', partida: '25/01/2026', diarias: null, valor_diaria: null, iss: null, total_diarias: null, extras: null, carta_credito: null, transfer: null },
    { nome: 'WILLIAMS COSTA DA SILVA', cargo: 'COORD', chegada: '25/01/2026', partida: '27/01/2026', diarias: 2, valor_diaria: 540, iss: 54, total_diarias: 1134, extras: 377.89, carta_credito: 356.09, transfer: 21.8, observacao: 'COORD MUDOU DE APTO' },
  ],
  staffs: [
    { staff_id: 'STF-01', nome: 'FABRICIO SOARES DUARTE', cargo: 'COORD', cpf: '', diarias: 3, valor_diaria: 540, total_diarias: 1724, extras: 358.07, observacao: 'COBRADA 01 DIÁRIA DBL E 02 SGL' },
    { staff_id: 'STF-02', nome: 'WILLIAMS COSTA DA SILVA', cargo: 'COORD', cpf: '', diarias: 2, valor_diaria: 540, total_diarias: 1134, extras: 377.89, carta_credito: 356.09, transfer: 21.8, observacao: 'COORD MUDOU DE APTO' },
    { staff_id: 'STF-03', nome: 'JOSE FRANCISCO KERR SARAIVA', cargo: 'SPEAKER', cpf: '', diarias: null, valor_diaria: null, total_diarias: 1815.56, extras: null },
  ],
};

const normalizeName = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/\s+/g, ' ')
  .trim()
  .toUpperCase();

const AgencyHotelView = ({ selasData, initialStaffs = [] }) => {
  if (!selasData || !selasData.convidados) return null;

  const convidados = selasData.convidados;
  const elegiveis = convidados.filter(c => c.rsvp.includes('hospedagem'));
  const [nf, setNf] = useState(null);
  const [valorNf, setValorNf] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [comprovantePagamento, setComprovantePagamento] = useState(null);
  const [valorPago, setValorPago] = useState('');
  const [isPagamentoProcessing, setIsPagamentoProcessing] = useState(false);

  // Planilha de fechamento (simulada): extrai diarias/valores/consumos por HCP
  const [fechamentoSheet, setFechamentoSheet] = useState(null);
  const [fechamentoData, setFechamentoData] = useState(null);
  const [isFechamentoProcessing, setIsFechamentoProcessing] = useState(false);
  const fechamentoRows = fechamentoData?.linhas || [];

  const eligibleRows = useMemo(() => {
    const buckets = new Map();
    fechamentoRows.forEach((row) => {
      const key = normalizeName(row.nome);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(row);
    });

    return elegiveis.map((c) => {
      const key = normalizeName(c.nome);
      const list = buckets.get(key) || [];
      const row = list.shift() || null;
      buckets.set(key, list);
      return { convidado: c, fechamento: row };
    });
  }, [fechamentoRows, elegiveis]);

  const staffRows = useMemo(() => {
    const buckets = new Map();
    fechamentoRows.forEach((row) => {
      const key = normalizeName(row.nome);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(row);
    });

    elegiveis.forEach((c) => {
      const key = normalizeName(c.nome);
      const list = buckets.get(key) || [];
      list.shift();
      buckets.set(key, list);
    });

    const unmatched = [];
    buckets.forEach((list) => {
      list.forEach((row) => unmatched.push(row));
    });

    if (unmatched.length > 0) {
      return unmatched.map((row, idx) => ({
        staff_id: `OCR-${idx}`,
        nome: row.nome,
        cargo: row.cargo || '',
        chegada: row.chegada,
        partida: row.partida,
        diarias: row.diarias,
        valor_diaria: row.valor_diaria,
        total_diarias: row.total_diarias,
        extras: row.extras,
        carta_credito: row.carta_credito,
        transfer: row.transfer,
        observacao: row.observacao,
      }));
    }

    return (initialStaffs || []).map((s, idx) => ({
      staff_id: s.id || `STF-${idx}`,
      nome: s.nome || '',
      cpf: s.cpf || '',
      chegada: null,
      partida: null,
      diarias: null,
      valor_diaria: null,
      total_diarias: null,
      extras: null,
      carta_credito: null,
      transfer: null,
      observacao: null,
    }));
  }, [fechamentoRows, elegiveis, initialStaffs]);

  const handleUploadNf = async () => {
    setIsProcessing(true);
    try {
      // Mock de OCR: usa o engine para simular extração.
      const result = await extractNotaFiscal({ name: 'nf_hospedagem.pdf', type: 'nf' });
      const valorExtraido = result?.extracted?.valor_total;
      const numeroExtraido = result?.extracted?.numero_nf;

      setNf({ numero: numeroExtraido || 'NF-2026-0314', hotel: 'Laghetto Stilo SP', arquivo: 'nf_hospedagem.pdf', ocr: result });
      if (typeof valorExtraido === 'number') setValorNf(String(valorExtraido));
      else setValorNf('20400');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUploadComprovantePagamento = async () => {
    setIsPagamentoProcessing(true);
    try {
      const result = await extractComprovantePagamentoHotel({ name: 'comprovante_pagamento_hotel.pdf', type: 'pagamento' });
      const valorExtraido = result?.extracted?.valor_pago;

      setComprovantePagamento({
        hotel: result?.extracted?.hotel || 'Laghetto Stilo SP',
        arquivo: 'comprovante_pagamento_hotel.pdf',
        ocr: result,
      });
      if (typeof valorExtraido === 'number') setValorPago(String(valorExtraido));
      else setValorPago('20400');
    } finally {
      setIsPagamentoProcessing(false);
    }
  };

  const handleUploadFechamento = () => {
    setIsFechamentoProcessing(true);
    setTimeout(() => {
      setFechamentoSheet({ arquivo: 'fechamento_hospedagem.xlsx' });
      setFechamentoData(FECHAMENTO_MOCK);
      setIsFechamentoProcessing(false);
    }, 1700);
  };

  const baseRateioCount = elegiveis.length + staffRows.length;

  const rateioPerCapita = useMemo(() => {
    if (!valorNf || isNaN(valorNf) || baseRateioCount === 0) return 0;
    return Number(valorNf) / baseRateioCount;
  }, [valorNf, baseRateioCount]);

  const totaisFechamento = useMemo(() => {
    const linhas = fechamentoData?.linhas || [];
    const totalDiarias = linhas.reduce((acc, l) => acc + (Number(l.total_diarias) || 0), 0);
    const totalExtras = linhas.reduce((acc, l) => acc + (Number(l.extras) || 0), 0);
    return {
      totalDiarias,
      totalExtras,
      totalGeral: totalDiarias + totalExtras,
    };
  }, [fechamentoData]);

  const totaisHospedagem = useMemo(() => {
    const convidadosDiarias = eligibleRows.reduce((acc, item) => {
      const row = item.fechamento;
      if (!row) return acc;
      return acc + (Number(row.total_diarias) || 0) + (Number(row.extras) || 0);
    }, 0);

    const staffDiarias = staffRows.reduce((acc, l) => acc + (Number(l.total_diarias) || 0) + (Number(l.extras) || 0), 0);
    return {
      convidadosDiarias,
      staffDiarias,
      totalHospedagem: convidadosDiarias + staffDiarias,
    };
  }, [eligibleRows, staffRows]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <FormSection title="Hospedagem (Rateio via NF Fechada)" icon={Bed} type="blue">
          <p style={{ margin: '0 0 16px 0', fontSize: 13, color: COLORS.textSecondary }}>
            No início, o sistema calcula o <strong>rateio automático</strong> com base no valor da NF (via OCR) e no número de participantes (HCPs com RSVP + staffs).
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, alignItems: 'end', padding: 16, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
            <Field label="Valor Total da NF (R$)" value={valorNf} onChange={setValorNf} placeholder="Ex: 20400" />
            <button onClick={handleUploadNf} disabled={isProcessing} style={{ height: 40, background: nf ? COLORS.greenBg : COLORS.trueBlue05, border: `1px dashed ${nf ? COLORS.green : COLORS.trueBlue}`, borderRadius: 6, color: nf ? COLORS.green : COLORS.trueBlue, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s' }}>
              {isProcessing ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> : nf ? <Receipt size={16}/> : <Upload size={16} />}
              {isProcessing ? 'Processando OCR...' : nf ? nf.arquivo : 'Anexar NF Geral'}
            </button>
            <div style={{ padding: '8px 12px', background: COLORS.trueBlue05, borderRadius: 6, fontSize: 12, color: COLORS.trueBlue, fontWeight: 600 }}>
              Rateio: {rateioPerCapita > 0 ? rateioPerCapita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'} por participante ({baseRateioCount}).
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.textSecondary, marginTop: 4 }}>
                Base e apurações detalhadas ficam na planilha de fechamento.
              </div>
            </div>
          </div>

          <div style={{ marginTop: 14, padding: 16, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.ink }}>Comprovante de pagamento da agência ao hotel</div>
                <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>
                  Anexe o comprovante para registrar o valor efetivamente pago ao hotel via OCR.
                </div>
              </div>
              <button
                onClick={handleUploadComprovantePagamento}
                disabled={isPagamentoProcessing}
                style={{
                  height: 40,
                  background: comprovantePagamento ? COLORS.greenBg : COLORS.trueBlue05,
                  border: `1px dashed ${comprovantePagamento ? COLORS.green : COLORS.trueBlue}`,
                  borderRadius: 6,
                  color: comprovantePagamento ? COLORS.green : COLORS.trueBlue,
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
                {isPagamentoProcessing ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> : comprovantePagamento ? <CheckCircle2 size={16} /> : <Upload size={16} />}
                {isPagamentoProcessing ? 'Analisando comprovante...' : comprovantePagamento ? comprovantePagamento.arquivo : 'Anexar comprovante (PDF)'}
              </button>
            </div>

            <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, alignItems: 'end', padding: 16, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
              <Field label="Valor pago (R$)" value={valorPago} onChange={setValorPago} placeholder="Ex: 20400" />
              <div style={{ padding: '8px 12px', background: COLORS.trueBlue05, borderRadius: 6, fontSize: 12, color: COLORS.trueBlue, fontWeight: 600 }}>
                OCR do comprovante: {valorPago ? Number(valorPago).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.textSecondary, marginTop: 4 }}>
                  Valor efetivamente pago pela agência ao hotel.
                </div>
              </div>
              <div style={{ padding: '8px 12px', background: COLORS.greenBg, borderRadius: 6, fontSize: 12, color: COLORS.green, fontWeight: 700 }}>
                Status: {comprovantePagamento ? 'Comprovante anexado' : 'Aguardando anexo'}
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.textSecondary, marginTop: 4 }}>
                  Usado como conferência do valor da NF.
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 14, padding: 16, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.ink }}>Planilha de Fechamento da Hospedagem</div>
                <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>
                  Anexe a planilha de fechamento para extrair diárias e valores por HCP.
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

            {fechamentoData && (
              <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                <div style={{ padding: 12, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, background: COLORS.trueBlue05 }}>
                  <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total diárias</div>
                  <div style={{ marginTop: 4, fontSize: 16, fontWeight: 900, color: COLORS.ink }}>{totaisFechamento.totalDiarias.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                </div>
                <div style={{ padding: 12, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, background: COLORS.greenBg }}>
                  <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total extras</div>
                  <div style={{ marginTop: 4, fontSize: 16, fontWeight: 900, color: COLORS.green }}>{totaisFechamento.totalExtras.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                </div>
                <div style={{ padding: 12, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, background: COLORS.greenBg }}>
                  <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total geral OCR</div>
                  <div style={{ marginTop: 4, fontSize: 16, fontWeight: 900, color: COLORS.green }}>{totaisFechamento.totalGeral.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                </div>
              </div>
            )}
          </div>

        </FormSection>

        <FormSection title={`Convidados Elegíveis (${elegiveis.length})`} icon={Bed} type="white">
          <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                  <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>HCP (Nome / CPF)</th>
                  <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Chegada</th>
                  <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Partida</th>
                  <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Diárias</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Valor diária</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>ISS</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Total diárias</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Extras</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Total (HCP)</th>
                </tr>
              </thead>
              <tbody>
                {eligibleRows.map(({ convidado, fechamento }) => {
                  const diarias = fechamento?.diarias ?? null;
                  const valorDiaria = fechamento?.valor_diaria ?? null;
                  const iss = fechamento?.iss ?? null;
                  const totalDiarias = fechamento?.total_diarias ?? null;
                  const extras = fechamento?.extras ?? null;
                  const hasLinha = !!fechamento;
                  return (
                    <tr key={convidado.id} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                      <td style={{ padding: '12px 8px', fontSize: 13, fontWeight: 600, color: COLORS.ink }}>
                        {convidado.nome} <br/><span style={{ fontSize: 11, fontWeight: 400, color: COLORS.textSecondary }}>{convidado.cpf}</span>
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 12, color: COLORS.textSecondary }}>{fechamento?.chegada || '--'}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 12, color: COLORS.textSecondary }}>{fechamento?.partida || '--'}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 13, fontWeight: 800, color: hasLinha ? COLORS.ink : COLORS.textTertiary }}>
                        {diarias ?? '--'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 700, color: hasLinha ? COLORS.textSecondary : COLORS.textTertiary }}>
                        {valorDiaria != null ? valorDiaria.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 700, color: hasLinha ? COLORS.textSecondary : COLORS.textTertiary }}>
                        {iss != null ? iss.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 800, color: hasLinha ? COLORS.trueBlue : COLORS.textTertiary }}>
                        {totalDiarias != null ? totalDiarias.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 800, color: hasLinha ? COLORS.green : COLORS.textTertiary }}>
                        {extras != null ? extras.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 14, fontWeight: 900, color: hasLinha ? COLORS.green : COLORS.textTertiary }}>
                        {hasLinha ? ((Number(totalDiarias) || 0) + (Number(extras) || 0)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </FormSection>

        <FormSection title={`Staffs (fora do RSVP) (${staffRows.length})`} icon={Bed} type="white">
          <p style={{ margin: '0 0 14px 0', fontSize: 13, color: COLORS.textSecondary }}>
            Staffs não constam no RSVP, mas entram no cálculo do rateio da hospedagem.
          </p>
          {!fechamentoData && (
            <div style={{ marginBottom: 12, padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}`, fontSize: 12, color: COLORS.textSecondary }}>
              Anexe e analise a <strong>planilha de fechamento</strong> para carregar a lista completa de staffs.
            </div>
          )}
          <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                  <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Staff (Nome)</th>
                  <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Chegada</th>
                  <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Partida</th>
                  <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Diárias</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Valor diária</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>ISS</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Total</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Extras</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Carta Crédito</th>
                  <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Transfer</th>
                </tr>
              </thead>
              <tbody>
                {staffRows.map((s) => {
                  return (
                    <tr key={s.staff_id || s.id} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                      <td style={{ padding: '12px 8px', fontSize: 13, fontWeight: 700, color: COLORS.ink }}>
                        {s.cargo ? `${s.cargo} ` : ''}{s.nome}
                        {s.observacao ? <><br /><span style={{ fontSize: 11, fontWeight: 400, color: COLORS.textSecondary }}>{s.observacao}</span></> : null}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 12, color: COLORS.textSecondary }}>{s.chegada || '--'}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 12, color: COLORS.textSecondary }}>{s.partida || '--'}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'center', fontSize: 13, fontWeight: 800, color: s.diarias != null ? COLORS.ink : COLORS.textTertiary }}>{s.diarias ?? '--'}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 700, color: s.valor_diaria != null ? COLORS.textSecondary : COLORS.textTertiary }}>
                        {s.valor_diaria != null ? Number(s.valor_diaria).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 700, color: s.iss != null ? COLORS.textSecondary : COLORS.textTertiary }}>
                        {s.iss != null ? Number(s.iss).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 800, color: s.total_diarias != null ? COLORS.trueBlue : COLORS.textTertiary }}>
                        {s.total_diarias != null ? Number(s.total_diarias).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 800, color: s.extras != null ? COLORS.green : COLORS.textTertiary }}>
                        {s.extras != null ? Number(s.extras).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 800, color: s.carta_credito != null ? COLORS.green : COLORS.textTertiary }}>
                        {s.carta_credito != null ? Number(s.carta_credito).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: 13, fontWeight: 800, color: s.transfer != null ? COLORS.green : COLORS.textTertiary }}>
                        {s.transfer != null ? Number(s.transfer).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                      </td>
                    </tr>
                  );
                })}
                {staffRows.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ padding: '16px 8px', fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' }}>
                      Nenhum staff carregado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </FormSection>

        <FormSection title="Fechamento Financeiro — Hospedagem" icon={Receipt} type="green">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <div style={{ padding: 16, background: COLORS.snowWhite, borderRadius: 10, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hospedagem convidados</div>
              <div style={{ marginTop: 6, fontSize: 18, fontWeight: 900, color: COLORS.ink }}>
                {totaisHospedagem.convidadosDiarias.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </div>
              <div style={{ marginTop: 6, fontSize: 12, color: COLORS.textSecondary }}>
                Somente diárias (sem extras)
              </div>
            </div>

            <div style={{ padding: 16, background: COLORS.snowWhite, borderRadius: 10, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hospedagem staffs</div>
              <div style={{ marginTop: 6, fontSize: 18, fontWeight: 900, color: COLORS.ink }}>
                {totaisHospedagem.staffDiarias.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </div>
              <div style={{ marginTop: 6, fontSize: 12, color: COLORS.textSecondary }}>
                Somente diárias (sem extras)
              </div>
            </div>

            <div style={{ padding: 16, background: COLORS.greenBg, borderRadius: 10, border: `1px solid ${COLORS.greenBorder}` }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total a cobrar (NN)</div>
              <div style={{ marginTop: 6, fontSize: 22, fontWeight: 900, color: COLORS.green }}>
                {totaisHospedagem.totalHospedagem.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </div>
              <div style={{ marginTop: 6, fontSize: 12, color: COLORS.textSecondary }}>
                Diárias de convidados + staffs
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'sticky', top: 24 }}>
        <div style={{ padding: 24, background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 16px 0', color: COLORS.ink }}>Auditoria em Tempo Real</h3>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <li style={{ display: 'flex', gap: 8, fontSize: 12, color: COLORS.textSecondary }}><AlertCircle size={14} color={nf ? COLORS.green : COLORS.red}/> NF Anexada</li>
            <li style={{ display: 'flex', gap: 8, fontSize: 12, color: COLORS.textSecondary }}><AlertCircle size={14} color={valorNf > 0 ? COLORS.green : COLORS.red}/> Valor Preenchido</li>
            <li style={{ display: 'flex', gap: 8, fontSize: 12, color: COLORS.textSecondary }}><AlertCircle size={14} color={COLORS.green}/> Denominador Correto ({elegiveis.length})</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AgencyHotelView;
