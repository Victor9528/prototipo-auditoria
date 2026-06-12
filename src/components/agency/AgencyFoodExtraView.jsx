import React, { useMemo, useState } from 'react';
import { COLORS } from '../../styles/theme';
import { FormSection } from '../AgencyAirView';
import { Coffee, Receipt, Upload, Trash2, RefreshCw, CheckCircle2 } from 'lucide-react';
import { extractRelatorioHotelAB } from '../../engine/ocrEngine';

const ALCOHOL_LIMIT_PER_HCP = 2;
const WINE_LIMIT_PER_HCP = 0.5;
const CONSUMO_LIMIT_PER_HCP = 280;

const isLongneck = (descricao = '') => /longneck|cerveja|chope|beer/i.test(descricao);
const isWine = (descricao = '') => /vinho|cabernet|merlot|sauvignon/i.test(descricao);
const isCouvert = (descricao = '', flag = '') => flag === 'cover' || /couvert|cover/i.test(descricao);

const buildMockCupomForRow = (rowId, row) => {
  const base = {
    success: true,
    confidence: 0.88,
    processingTimeMs: 1380,
    extracted: {
      estabelecimento: 'Hotel Tivoli Mofarrej — Restaurante',
      quarto: 304,
      data: row?.data || '2026-01-25',
      tipo_refeicao: 'almoco',
      itens: [],
      valor_total: Number(row?.valor_base) || 0,
      gorjeta_pct: 10,
      tem_alcool: false,
      valor_alcoolicos: 0,
      quantidade_itens: 0,
    },
    autoFlags: [],
  };

  if (rowId === 'AB-01') {
    base.extracted.itens = [
      { descricao: 'Almoco executivo', valor: 260.00 },
    ];
    base.extracted.valor_total = 260.00;
    base.extracted.quantidade_itens = 1;
    return base;
  }

  if (rowId === 'AB-02') {
    base.extracted.itens = [
      { descricao: 'Jantar pre-evento', valor: 300.00 },
    ];
    base.extracted.valor_total = 300.00;
    base.extracted.quantidade_itens = 1;
    return base;
  }

  if (rowId === 'AB-03') {
    base.extracted.itens = [
      { descricao: 'Prato principal', valor: 240.00 },
      { descricao: 'Couvert artistico', valor: 20.00, flag: 'cover' },
    ];
    base.extracted.valor_total = 260.00;
    base.extracted.quantidade_itens = 2;
    return base;
  }

  if (rowId === 'AB-04') {
    base.extracted.itens = [
      { descricao: 'Jantar networking', valor: 170.00 },
      { descricao: 'Longneck Heineken', valor: 30.00, flag: 'alcool', tipo_alcool: 'longneck', qtd: 3 },
      { descricao: 'Sobremesa', valor: 0.00 },
    ];
    base.extracted.valor_total = 260.00;
    base.extracted.tem_alcool = true;
    base.extracted.valor_alcoolicos = 90.00;
    base.extracted.quantidade_itens = 3;
    base.autoFlags = [
      { tipo: 'vermelho', descricao: 'Longnecks acima do limite por convidado' },
    ];
    return base;
  }

  return base;
};

const AgencyFoodExtraView = ({ selasData, onFlagsChange }) => {
  if (!selasData || !selasData.convidados) return null;

  const convidados = selasData.convidados;
  const elegiveis = convidados.filter(c => c.rsvp.includes('alimentacao'));

  const [reportSheet, setReportSheet] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [isReportProcessing, setIsReportProcessing] = useState(false);
  const [attachingRowId, setAttachingRowId] = useState(null);

  const handleUploadReport = async () => {
    setIsReportProcessing(true);
    try {
      const result = await extractRelatorioHotelAB({ name: 'relatorio_hotel_ab.xlsx', type: 'planilha_ab' });
      setReportSheet({ arquivo: 'relatorio_hotel_ab.xlsx', ocr: result });
      setReportData(result?.extracted || null);
    } finally {
      setIsReportProcessing(false);
    }
  };

  const handleAttachCupom = async (rowId) => {
    setAttachingRowId(rowId);
    try {
      const currentRow = (reportData?.rows || []).find(row => row.row_id === rowId);
      const result = buildMockCupomForRow(rowId, currentRow);
      const itens = result?.extracted?.itens || [];
      const alcoolItens = itens.filter(item => item.flag === 'alcool');
      const alcoolValor = alcoolItens.reduce((acc, item) => acc + ((Number(item.valor) || 0) * (Number(item.qtd) || 1)), 0);
      const alcoolQuantidade = alcoolItens.reduce((acc, item) => acc + (Number(item.qtd) || 1), 0);

      setReportData(prev => ({
        ...prev,
        rows: (prev?.rows || []).map(row => row.row_id === rowId ? {
          ...row,
          cupom_anexo: true,
          cupom_arquivo: `cupom_${rowId}.pdf`,
          cupom_ocr: result,
          cupom_data: result?.extracted?.data || row.data,
          cupom_valor_total: result?.extracted?.valor_total ?? row.valor_base,
          cupom_itens: itens,
          cupom_tem_alcool: alcoolItens.length > 0,
          cupom_valor_alcoolicos: alcoolValor,
          cupom_qtd_alcoolicos: alcoolQuantidade,
        } : row)
      }));
    } finally {
      setAttachingRowId(null);
    }
  };

  const handleRemoveCupom = (rowId) => {
    setReportData(prev => ({
      ...prev,
      rows: (prev?.rows || []).map(row => row.row_id === rowId ? {
        ...row,
        cupom_anexo: false,
        cupom_arquivo: null,
        cupom_ocr: null,
        cupom_data: '',
        cupom_valor_total: null,
        cupom_itens: [],
        cupom_tem_alcool: false,
        cupom_valor_alcoolicos: 0,
        cupom_qtd_alcoolicos: 0,
      } : row)
    }));
  };

  const rows = reportData?.rows || [];

  const rowsComFlags = useMemo(() => {
    return rows.map(row => {
      const itens = row.cupom_itens || [];
      const alcoholItems = itens.filter(item => item.flag === 'alcool');
      const alcoholUnits = alcoholItems.reduce((acc, item) => acc + (Number(item.qtd) || 1), 0);
      const longneckUnits = alcoholItems.reduce((acc, item) => acc + (isLongneck(item.descricao) ? (Number(item.qtd) || 1) : 0), 0);
      const wineUnits = alcoholItems.reduce((acc, item) => acc + (isWine(item.descricao) ? (Number(item.qtd) || 1) : 0), 0);
      const coverItems = itens.filter(item => isCouvert(item.descricao, item.flag));
      const coverValue = coverItems.reduce((acc, item) => acc + ((Number(item.valor) || 0) * (Number(item.qtd) || 1)), 0);
      const valorConsumido = Number(row.cupom_valor_total) || 0;
      const notaCreditoConsumo = Math.max(0, valorConsumido - CONSUMO_LIMIT_PER_HCP);
      const totalNotaCredito = notaCreditoConsumo + coverValue;

      const flags = [];
      if (valorConsumido > CONSUMO_LIMIT_PER_HCP) {
        flags.push({
          tipo: 'credito',
          titulo: 'Consumo acima do limite',
          detalhe: `Consumiu R$ ${valorConsumido.toFixed(2)}. Limite de R$ ${CONSUMO_LIMIT_PER_HCP.toFixed(2)}. Nota de crédito de R$ ${notaCreditoConsumo.toFixed(2)}.`,
          valor: notaCreditoConsumo,
        });
      }
      if (coverValue > 0) {
        flags.push({
          tipo: 'credito',
          titulo: 'Couvert artístico na nota',
          detalhe: `Couvert artístico de R$ ${coverValue.toFixed(2)} detectado. Deve gerar nota de crédito.`,
          valor: coverValue,
        });
      }
      if (longneckUnits > ALCOHOL_LIMIT_PER_HCP) {
        flags.push({
          tipo: 'alerta',
          titulo: 'Longnecks acima do limite',
          detalhe: `${longneckUnits} longnecks por convidado. Limite: ${ALCOHOL_LIMIT_PER_HCP}.`,
        });
      }
      if (wineUnits > WINE_LIMIT_PER_HCP) {
        flags.push({
          tipo: 'alerta',
          titulo: 'Vinho acima do limite',
          detalhe: `${wineUnits} unidade(s) de vinho por convidado. Limite: ${WINE_LIMIT_PER_HCP} garrafa por pessoa.`,
        });
      }

      return {
        ...row,
        cupom_alcool_unidades: alcoholUnits,
        cupom_longneck_unidades: longneckUnits,
        cupom_vinho_unidades: wineUnits,
        cupom_couvert_valor: coverValue,
        cupom_nota_credito: totalNotaCredito,
        cupom_flags: flags,
      };
    });
  }, [rows]);

  const totals = useMemo(() => {
    const totalBase = Number(reportData?.total_base) || rowsComFlags.reduce((acc, row) => acc + (Number(row.valor_base) || 0), 0);
    const totalCupons = rowsComFlags.reduce((acc, row) => acc + (Number(row.cupom_valor_total) || 0), 0);
    const totalAlcoholValue = rowsComFlags.reduce((acc, row) => acc + (Number(row.cupom_valor_alcoolicos) || 0), 0);
    const totalAlcoholUnits = rowsComFlags.reduce((acc, row) => acc + (Number(row.cupom_alcool_unidades) || 0), 0);
    const totalPeople = rowsComFlags.length || elegiveis.length || 1;
    const totalLongnecks = rowsComFlags.reduce((acc, row) => acc + (Number(row.cupom_longneck_unidades) || 0), 0);
    const totalWine = rowsComFlags.reduce((acc, row) => acc + (Number(row.cupom_vinho_unidades) || 0), 0);
    const totalCouvert = rowsComFlags.reduce((acc, row) => acc + (Number(row.cupom_couvert_valor) || 0), 0);
    const totalNoteCredit = rowsComFlags.reduce((acc, row) => acc + (Number(row.cupom_nota_credito) || 0), 0);
    const pendingRows = rowsComFlags.filter(row => !row.cupom_anexo).length;
    const avgAlcoholPerPerson = totalPeople > 0 ? totalAlcoholUnits / totalPeople : 0;
    const avgLongnecksPerPerson = totalPeople > 0 ? totalLongnecks / totalPeople : 0;
    const avgWinePerPerson = totalPeople > 0 ? totalWine / totalPeople : 0;

    const alcoholByHcp = rowsComFlags.reduce((acc, row) => {
      const key = row.hcp_id || row.nome;
      if (!acc[key]) {
        acc[key] = { hcp_id: row.hcp_id, nome: row.nome, valor: 0, qtd: 0 };
      }
      acc[key].valor += Number(row.cupom_valor_alcoolicos) || 0;
      acc[key].qtd += Number(row.cupom_alcool_unidades) || 0;
      return acc;
    }, {});

    return {
      totalBase,
      totalCupons,
      totalAlcoholValue,
      totalAlcoholUnits,
      totalPeople,
      avgAlcoholPerPerson,
      avgLongnecksPerPerson,
      avgWinePerPerson,
      totalLongnecks,
      totalWine,
      totalCouvert,
      totalNoteCredit,
      pendingRows,
      alcoholByHcp: Object.values(alcoholByHcp),
    };
  }, [reportData, rowsComFlags, elegiveis.length]);

  const agencyFlags = useMemo(() => rowsComFlags.flatMap((row, rowIndex) => (
    (row.cupom_flags || []).map((flag, flagIndex) => ({
      id: `AB-${row.row_id || row.hcp_id || row.nome || rowIndex}-${flagIndex}`,
      aspecto: flag.tipo === 'credito' ? 'A05b' : 'A05c',
      gravidade: flag.tipo === 'credito' ? 'vermelho' : 'amarelo',
      descricao: `${row.nome}: ${flag.titulo}`,
      evidencia: row.cupom_arquivo || row.nome || null,
    }))
  )), [rowsComFlags]);

  React.useEffect(() => {
    onFlagsChange && onFlagsChange(agencyFlags);
  }, [agencyFlags, onFlagsChange]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <FormSection title="A&B Extras / Cupons Fiscais" icon={Coffee} type="blue">
        <p style={{ margin: '0 0 16px 0', fontSize: 13, color: COLORS.textSecondary }}>
          Anexe a planilha de relatório do hotel como base de cobrança. Cada linha precisa de um cupom fiscal com OCR de valor, data e itens consumidos.
        </p>

        <div style={{ marginBottom: 16, padding: 16, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.ink }}>Planilha de relatório do hotel</div>
              <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>
                O valor base vem do Excel. A linha fica pendente até anexar o cupom fiscal.
              </div>
            </div>
            <button
              onClick={handleUploadReport}
              disabled={isReportProcessing}
              style={{
                height: 40,
                background: reportSheet ? COLORS.greenBg : COLORS.trueBlue05,
                border: `1px dashed ${reportSheet ? COLORS.green : COLORS.trueBlue}`,
                borderRadius: 6,
                color: reportSheet ? COLORS.green : COLORS.trueBlue,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                minWidth: 260
              }}
            >
              {isReportProcessing ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> : reportSheet ? <CheckCircle2 size={16} /> : <Upload size={16} />}
              {isReportProcessing ? 'Lendo planilha...' : reportSheet ? reportSheet.arquivo : 'Anexar planilha do hotel'}
            </button>
          </div>

          <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            <div style={{ padding: 12, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, background: COLORS.trueBlue05 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Base do Excel</div>
              <div style={{ marginTop: 4, fontSize: 16, fontWeight: 900, color: COLORS.ink }}>{totals.totalBase.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, background: COLORS.trueBlue05 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Linhas sem cupom</div>
              <div style={{ marginTop: 4, fontSize: 16, fontWeight: 900, color: COLORS.red }}>{totals.pendingRows}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, background: COLORS.greenBg }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Cupom OCR total</div>
              <div style={{ marginTop: 4, fontSize: 16, fontWeight: 900, color: COLORS.green }}>{totals.totalCupons.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            </div>
          </div>
        </div>

        <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1120 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Linha / HCP</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Descrição</th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Data</th>
                <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Base Excel</th>
                <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Cupom OCR</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Itens consumidos</th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Status</th>
                <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Ação</th>
              </tr>
            </thead>
            <tbody>
              {rowsComFlags.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '18px 8px', fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' }}>
                    Anexe a planilha do hotel para carregar as linhas de cobrança.
                  </td>
                </tr>
              ) : rowsComFlags.map(row => {
                const itens = row.cupom_itens || [];
                return (
                  <tr key={row.row_id} style={{ borderBottom: `1px solid ${COLORS.borderSoft}`, verticalAlign: 'top' }}>
                    <td style={{ padding: '14px 8px', fontSize: 13, fontWeight: 700, color: COLORS.ink }}>
                      {row.row_id}<br/><span style={{ fontSize: 11, color: COLORS.textSecondary }}>{row.hcp_id} · {row.nome}</span>
                    </td>
                    <td style={{ padding: '14px 8px', fontSize: 13, color: COLORS.textSecondary }}>{row.descricao}</td>
                    <td style={{ padding: '14px 8px', textAlign: 'center', fontSize: 13, color: COLORS.textSecondary }}>{row.data}</td>
                    <td style={{ padding: '14px 8px', textAlign: 'right', fontSize: 13, fontWeight: 700, color: COLORS.trueBlue }}>{Number(row.valor_base).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td style={{ padding: '14px 8px', textAlign: 'right', fontSize: 13, fontWeight: 700, color: row.cupom_anexo ? COLORS.green : COLORS.textTertiary }}>
                      {row.cupom_anexo ? Number(row.cupom_valor_total || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'}
                    </td>
                    <td style={{ padding: '14px 8px', fontSize: 12, color: COLORS.textSecondary }}>
                      {itens.length > 0 ? itens.map(item => item.descricao).join(', ') : 'Aguardando OCR do cupom'}
                    </td>
                    <td style={{ padding: '14px 8px', textAlign: 'center' }}>
                      {row.cupom_anexo ? (
                        <span style={{ padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 700, background: COLORS.greenBg, color: COLORS.green }}>Cupom OK</span>
                      ) : (
                        <span style={{ padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 700, background: COLORS.redBg, color: COLORS.red }}>Obrigatório</span>
                      )}
                      {row.cupom_tem_alcool && (
                        <div style={{ marginTop: 6, fontSize: 11, color: COLORS.amber, fontWeight: 700 }}>Álcool detectado</div>
                      )}
                      {row.cupom_flags?.length > 0 && (
                        <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {row.cupom_flags.map((flag, idx) => (
                            <span key={`${row.row_id}-flag-${idx}`} style={{ padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700, background: flag.tipo === 'credito' ? COLORS.redBg : COLORS.amberBg, color: flag.tipo === 'credito' ? COLORS.red : COLORS.amber }}>
                              {flag.titulo}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '14px 8px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        onClick={() => handleAttachCupom(row.row_id)}
                        disabled={attachingRowId === row.row_id}
                        style={{
                          padding: '6px 10px',
                          background: row.cupom_anexo ? COLORS.greenBg : COLORS.trueBlue05,
                          color: row.cupom_anexo ? COLORS.green : COLORS.trueBlue,
                          border: `1px dashed ${row.cupom_anexo ? COLORS.green : COLORS.trueBlue}`,
                          borderRadius: 4,
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          marginRight: 8
                        }}
                      >
                        {attachingRowId === row.row_id ? <RefreshCw size={12} style={{ animation: 'spin 1s linear infinite' }} /> : row.cupom_anexo ? <CheckCircle2 size={12} /> : <Receipt size={12} />}
                        {attachingRowId === row.row_id ? 'OCR...' : row.cupom_anexo ? 'Reprocessar' : 'Anexar cupom'}
                      </button>
                      {row.cupom_anexo && (
                        <button onClick={() => handleRemoveCupom(row.row_id)} style={{ background: 'none', border: 'none', color: COLORS.red, cursor: 'pointer', padding: 6 }}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ padding: 16, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 900, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Somatório de bebidas alcoólicas</div>
              <div style={{ marginTop: 6, fontSize: 18, fontWeight: 900, color: COLORS.ink }}>{totals.totalAlcoholValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
              <div style={{ marginTop: 4, fontSize: 12, color: COLORS.textSecondary }}>Usado para rateio e conferência das regras por HCP.</div>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 900, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Controle por HCP</div>
              <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {totals.alcoholByHcp.length === 0 ? (
                  <div style={{ fontSize: 12, color: COLORS.textSecondary }}>Nenhum álcool detectado ainda.</div>
                ) : totals.alcoholByHcp.map(item => {
                  const overLimit = item.qtd > ALCOHOL_LIMIT_PER_HCP;
                  return (
                    <div key={item.hcp_id || item.nome} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '8px 10px', borderRadius: 6, background: overLimit ? COLORS.redBg : COLORS.trueBlue05 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.ink }}>{item.nome}</div>
                      <div style={{ fontSize: 12, fontWeight: 800, color: overLimit ? COLORS.red : COLORS.green }}>
                        {item.qtd} item(s) · {item.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} {overLimit ? `· acima de ${ALCOHOL_LIMIT_PER_HCP}` : `· limite ${ALCOHOL_LIMIT_PER_HCP}`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Quantidade de álcool</div>
              <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.ink }}>{totals.totalAlcoholUnits}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Quantidade de pessoas</div>
              <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.ink }}>{totals.totalPeople}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Média longnecks/pessoa</div>
              <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: totals.avgLongnecksPerPerson > ALCOHOL_LIMIT_PER_HCP ? COLORS.red : COLORS.ink }}>{totals.avgLongnecksPerPerson.toFixed(2)}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Média vinho/pessoa</div>
              <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: totals.avgWinePerPerson > WINE_LIMIT_PER_HCP ? COLORS.red : COLORS.ink }}>{totals.avgWinePerPerson.toFixed(2)}</div>
            </div>
          </div>

          <div style={{ marginTop: 12, fontSize: 12, color: COLORS.textSecondary }}>
            Regra: acima de {ALCOHOL_LIMIT_PER_HCP} longnecks por pessoa ou {WINE_LIMIT_PER_HCP} garrafa de vinho por pessoa gera flag.
          </div>

          <div style={{ marginTop: 12, padding: 12, background: totals.totalNoteCredit > 0 ? COLORS.redBg : COLORS.greenBg, border: `1px solid ${totals.totalNoteCredit > 0 ? COLORS.redBorder : COLORS.greenBorder}`, borderRadius: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Somatório de notas de crédito</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: totals.totalNoteCredit > 0 ? COLORS.red : COLORS.green }}>{totals.totalNoteCredit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            <div style={{ marginTop: 4, fontSize: 12, color: COLORS.textSecondary }}>
              Consumo acima do limite + couvert artístico.
            </div>
          </div>
        </div>
      </FormSection>
    </div>
  );
};

export default AgencyFoodExtraView;
