import React, { useMemo } from 'react';
import { COLORS } from '../../styles/theme';
import { FormSection } from '../AgencyAirView';
import { FileSpreadsheet, Receipt, Upload, Search, X, Users, ShieldAlert, Link2, ScanSearch, ChevronRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { extractRelatorioHotelAB, extractReceiptCompliance, extractCreditNoteOCR } from '../../engine/ocrEngine';
import { usePersistentState } from '../../hooks/usePersistentState';

const SPEND_LIMIT_PER_HCP = 280;
const ALCOHOL_LIMIT_PER_HCP = 2;
const WINE_LIMIT_PER_HCP = 0.5;

const isWine = (description = '') => /wine|vinho|cabernet|merlot|sauvignon/i.test(description);
const isLongneck = (description = '') => /beer|long neck|longneck|cerveja|drink|whisky|caipirinha/i.test(description);
const isNonCompliant = (description = '', flag = false) => flag || /cover|couvert|live music|entertainment/i.test(description);

const buildReferenceParticipants = (selasData, baseRows = []) => {
  const baseById = baseRows.reduce((acc, row) => {
    acc[row.hcp_id] = row;
    return acc;
  }, {});

  return (baseRows.length > 0 ? baseRows : selasData?.convidados || []).map((entry) => {
    const base = baseById[entry.hcp_id || entry.id] || {};
    const id = String(entry.hcp_id || entry.id || '');
    const name = entry.nome || entry.name || 'HCP';

    return {
      id,
      name,
      specialty: entry.tipo || entry.specialty || 'HCP',
      declared_amount: Number(base.valor_base || entry.valor_base || 0),
    };
  });
};

const deriveReceiptFlags = (receipt) => {
  const participants = receipt.participant_ids.length;
  const alcoholCount = receipt.alcohol_items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const longneckCount = receipt.alcohol_items.filter((item) => isLongneck(item.description)).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const wineCount = receipt.alcohol_items.filter((item) => isWine(item.description)).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const allocatedAmount = participants > 0 ? receipt.eligible_amount / participants : 0;
  const allocatedAlcohol = participants > 0 ? alcoholCount / participants : alcoholCount;
  const flags = [];
  const justifications = receipt.justifications || {};

  if (receipt.non_eligible_amount > 0) {
    flags.push({
      key: 'non_eligible',
      type: 'critical',
      label: 'Item nao elegivel',
      detail: `R$ ${receipt.non_eligible_amount.toFixed(2)} de couvert / entretenimento nao pode ser alocado.`,
      requiresJustification: false,
      resolved: receipt.credit_note_composed || false,
      justification: justifications.non_eligible || '',
    });
  }

  if (receipt.expected_total != null && Math.abs(receipt.total_amount - receipt.expected_total) > 0.01) {
    flags.push({
      key: 'mismatch',
      type: 'warning',
      label: 'Divergencia OCR x Excel',
      detail: `OCR R$ ${receipt.total_amount.toFixed(2)} vs Excel R$ ${receipt.expected_total.toFixed(2)}.`,
      requiresJustification: true,
      justification: justifications.mismatch || '',
    });
  }

  return {
    participants,
    alcoholCount,
    longneckCount,
    wineCount,
    allocatedAmount,
    allocatedAlcohol,
    flags,
    allJustified: flags.every((flag) => (flag.requiresJustification ? String(flag.justification || '').trim().length > 0 : true) && (flag.key !== 'non_eligible' || flag.resolved)),
  };
};

const buildReceiptRecord = ({ id, fileName, ocrResult, participantIds = [] }) => {
  const extracted = ocrResult?.extracted || {};
  const items = extracted.line_items || [];
  const alcoholItems = extracted.alcohol_items || items.filter((item) => item.is_alcohol || isWine(item.description) || isLongneck(item.description));
  const nonCompliantItems = items.filter((item) => isNonCompliant(item.description, item.is_non_compliant));
  const nonEligibleAmount = nonCompliantItems.reduce((sum, item) => sum + (Number(item.value) || 0) * (Number(item.quantity) || 1), 0);
  const totalAmount = Number(extracted.total_amount) || 0;
  const eligibleAmount = Math.max(totalAmount - nonEligibleAmount, 0);

  return {
    id,
    event_id: 'event-001',
    file_name: fileName,
    establishment: extracted.establishment || 'Receipt',
    date: extracted.date || '',
    total_amount: totalAmount,
    eligible_amount: eligibleAmount,
    non_eligible_amount: nonEligibleAmount,
    expected_total: Number(extracted.expected_total ?? totalAmount),
    ocr_text: extracted.ocr_text || '',
    has_alcohol: extracted.has_alcohol || alcoholItems.length > 0,
    has_cover_charge: extracted.has_cover_charge || nonCompliantItems.some((item) => /cover|couvert/i.test(item.description)),
    line_items: items,
    alcohol_items: alcoholItems,
    non_compliant_items: nonCompliantItems,
    taxes_tips: extracted.taxes_tips || [],
    participant_ids: participantIds,
    justifications: {},
    credit_note_composed: false,
    confirmed: false,
    confirmed_at: null,
    ocr_auto_flags: ocrResult?.autoFlags || [],
  };
};

const ParticipantAssignmentModal = ({ open, participants, search, selectedIds, onSearchChange, onToggle, onSave, onClose }) => {
  if (!open) return null;

  const filtered = participants.filter((participant) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [participant.id, participant.name, participant.specialty].some((field) => String(field || '').toLowerCase().includes(q));
  });

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: 'min(860px, 100%)', background: COLORS.snowWhite, borderRadius: 16, border: `1px solid ${COLORS.borderSoft}`, boxShadow: '0 24px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ padding: 20, borderBottom: `1px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink }}>Selecionar HCPs do recibo</div>
            <div style={{ fontSize: 12, color: COLORS.textSecondary }}>Escolha os participantes que consumiram neste cupom.</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.textTertiary }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: 20 }}>
          <div style={{ marginBottom: 14, position: 'relative' }}>
            <Search size={14} color={COLORS.textTertiary} style={{ position: 'absolute', left: 12, top: 12 }} />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar HCP por nome, id ou especialidade"
              style={{ width: '100%', padding: '10px 12px 10px 34px', borderRadius: 8, border: `1px solid ${COLORS.borderMid}`, fontSize: 13, fontFamily: 'inherit' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxHeight: 420, overflow: 'auto' }}>
            {filtered.map((participant) => {
              const checked = selectedIds.includes(participant.id);
              return (
                <label key={participant.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: 14, borderRadius: 10, border: `1px solid ${checked ? COLORS.trueBlue : COLORS.borderSoft}`, background: checked ? COLORS.trueBlue05 : COLORS.snowWhite, cursor: 'pointer' }}>
                  <input type="checkbox" checked={checked} onChange={() => onToggle(participant.id)} style={{ marginTop: 3 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.ink }}>{participant.name}</div>
                    <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 2 }}>{participant.id} · {participant.specialty}</div>
                    <div style={{ fontSize: 11, color: COLORS.textTertiary, marginTop: 4 }}>
                      {participant.declared_amount != null ? `Excel: R$ ${Number(participant.declared_amount).toFixed(2)}` : 'Sem valor no Excel'}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div style={{ padding: 20, borderTop: `1px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 12, color: COLORS.textSecondary }}>{selectedIds.length} participante(s) selecionado(s)</div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={onClose} style={{ padding: '10px 16px', borderRadius: 8, border: `1px solid ${COLORS.borderMid}`, background: COLORS.snowWhite, color: COLORS.textSecondary, fontWeight: 700, cursor: 'pointer' }}>Cancelar</button>
            <button onClick={onSave} style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: COLORS.trueBlue, color: COLORS.snowWhite, fontWeight: 700, cursor: 'pointer' }}>Confirmar seleção</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PharmaComplianceView = ({ selasData, onAdvance, onFlagsChange }) => {
  const storageKey = `auditflow:pharma:${selasData?.id || 'draft'}`;
  const [baseSheet, setBaseSheet] = usePersistentState(`${storageKey}:baseSheet`, null);
  const [receipts, setReceipts] = usePersistentState(`${storageKey}:receipts`, []);
  const [selectedReceiptId, setSelectedReceiptId] = usePersistentState(`${storageKey}:selectedReceiptId`, null);
  const [assignmentReceiptId, setAssignmentReceiptId] = usePersistentState(`${storageKey}:assignmentReceiptId`, null);
  const [assignmentSearch, setAssignmentSearch] = usePersistentState(`${storageKey}:assignmentSearch`, '');
  const [draftParticipantIds, setDraftParticipantIds] = usePersistentState(`${storageKey}:draftParticipantIds`, []);
  const [creditNoteAttachment, setCreditNoteAttachment] = usePersistentState(`${storageKey}:creditNoteAttachment`, null);
  const [showReceiptPicker, setShowReceiptPicker] = usePersistentState(`${storageKey}:showReceiptPicker`, false);
  const [tableJustifications, setTableJustifications] = usePersistentState(`${storageKey}:tableJustifications`, {});
  const [reviewedRows, setReviewedRows] = usePersistentState(`${storageKey}:reviewedRows`, {});

  const participants = useMemo(() => buildReferenceParticipants(selasData, baseSheet?.rows || []), [selasData, baseSheet]);
  const receiptsWithSummary = useMemo(() => receipts.map((receipt) => ({ ...receipt, ...deriveReceiptFlags(receipt) })), [receipts]);
  const selectedReceipt = selectedReceiptId ? receiptsWithSummary.find((receipt) => receipt.id === selectedReceiptId) || null : null;

  const creditNoteItems = useMemo(() => {
    return receiptsWithSummary.flatMap((receipt) => receipt.non_compliant_items.map((item, index) => ({
      id: `${receipt.id}-${index}`,
      receipt_id: receipt.id,
      establishment: receipt.establishment,
      description: item.description,
      value: Number(item.value) || 0,
      quantity: Number(item.quantity) || 1,
    })));
  }, [receiptsWithSummary]);

  const creditNoteTotal = useMemo(() => {
    return creditNoteItems.reduce((sum, item) => sum + (item.value * item.quantity), 0);
  }, [creditNoteItems]);

  const consolidatedRows = useMemo(() => {
    return participants.map((participant) => {
      const declaredAmount = Number(participant.declared_amount) || 0;
      const linked = receiptsWithSummary.filter((receipt) => receipt.confirmed && receipt.participant_ids.includes(participant.id));
      const pending = receiptsWithSummary.filter((receipt) => !receipt.confirmed && receipt.participant_ids.includes(participant.id));
      const confirmedAmount = linked.reduce((sum, receipt) => sum + (receipt.participant_ids.length > 0 ? receipt.eligible_amount / receipt.participant_ids.length : 0), 0);
      const confirmedAlcohol = linked.reduce((sum, receipt) => sum + (receipt.participant_ids.length > 0 ? receipt.alcoholCount / receipt.participant_ids.length : 0), 0);
      const confirmedLongneck = linked.reduce((sum, receipt) => sum + (receipt.participant_ids.length > 0 ? receipt.longneckCount / receipt.participant_ids.length : 0), 0);
      const confirmedWine = linked.reduce((sum, receipt) => sum + (receipt.participant_ids.length > 0 ? receipt.wineCount / receipt.participant_ids.length : 0), 0);
      const receiptFlags = linked.flatMap((receipt) => receipt.flags.filter((flag) => flag.key !== 'non_eligible' || !flag.resolved).map((flag) => flag.label));
      const difference = confirmedAmount - declaredAmount;

      const flags = [...new Set([
        ...receiptFlags,
        ...(confirmedAmount > declaredAmount ? [`Excesso de gasto em R$ ${difference.toFixed(2)}`] : []),
        ...(confirmedLongneck > ALCOHOL_LIMIT_PER_HCP ? [`Excesso de longneck (${confirmedLongneck.toFixed(2)})`] : []),
        ...(confirmedWine > WINE_LIMIT_PER_HCP ? [`Excesso de vinho (${confirmedWine.toFixed(2)})`] : []),
      ])];

      let status = 'Pendente';
      if (pending.length > 0) status = 'Em validação';
      if (confirmedAmount > 0 && flags.length > 0) status = 'Com flags';
      if (confirmedAmount > 0 && Math.abs(difference) > 0.01) status = 'Divergência';
      if (confirmedAmount > 0 && flags.length === 0 && Math.abs(difference) <= 0.01) status = 'Conforme';

      return {
        ...participant,
        declared_amount: declaredAmount,
        confirmed_amount: confirmedAmount,
        confirmed_alcohol: confirmedAlcohol,
        confirmed_longneck: confirmedLongneck,
        confirmed_wine: confirmedWine,
        difference,
        status,
        flags,
        linked_receipts: linked.map((receipt) => receipt.id),
        pending_receipts: pending.map((receipt) => receipt.id),
        review_justification: tableJustifications[participant.id] || '',
        reviewed: !!reviewedRows[participant.id],
      };
    });
  }, [participants, receiptsWithSummary, tableJustifications, reviewedRows]);

  const dashboard = useMemo(() => ({
    receipts: receiptsWithSummary.length,
    confirmed: receiptsWithSummary.filter((receipt) => receipt.confirmed).length,
    pending: receiptsWithSummary.filter((receipt) => !receipt.confirmed).length,
    flagged: consolidatedRows.filter((row) => row.flags.length > 0).length,
    totalDeclared: consolidatedRows.reduce((sum, row) => sum + row.declared_amount, 0),
    totalConfirmed: consolidatedRows.reduce((sum, row) => sum + row.confirmed_amount, 0),
    totalNonEligible: receiptsWithSummary.reduce((sum, receipt) => sum + receipt.non_eligible_amount, 0),
    totalEligible: receiptsWithSummary.reduce((sum, receipt) => sum + receipt.eligible_amount, 0),
  }), [receiptsWithSummary, consolidatedRows]);

  const agencyFlags = useMemo(() => consolidatedRows.flatMap((row) => (
    row.flags.map((flag, index) => ({
      id: `PH-${row.id}-${index}`,
      aspecto: 'A05b',
      gravidade: /excesso|diverg/i.test(flag) ? 'amarelo' : 'amarelo',
      descricao: `${row.name}: ${flag}`,
      evidencia: row.linked_receipts.join(', ') || null,
    }))
  )), [consolidatedRows]);

  React.useEffect(() => {
    onFlagsChange && onFlagsChange(agencyFlags);
  }, [agencyFlags, onFlagsChange]);

  const activeReceipt = receiptsWithSummary.find((receipt) => receipt.id === assignmentReceiptId) || selectedReceipt;

  const canProceed = !!baseSheet
    && receiptsWithSummary.length > 0
    && receiptsWithSummary.every((receipt) => receipt.confirmed)
    && receiptsWithSummary.every((receipt) => receipt.flags.every((flag) => (flag.key === 'non_eligible' ? flag.resolved : !flag.requiresJustification || String(flag.justification || '').trim().length > 0)))
    && (!creditNoteTotal || creditNoteAttachment?.matched === true);

  const uploadBaseSpreadsheet = async () => {
    const result = await extractRelatorioHotelAB({ name: 'base_evento.xlsx', type: 'base_spreadsheet' });
    setBaseSheet(result?.extracted || null);
  };

  const addReceipt = async (scenario) => {
    const nextIndex = receipts.length + 1;
    const fileName = `receipt_${scenario}_${String(nextIndex).padStart(2, '0')}.pdf`;
    const ocrResult = await extractReceiptCompliance({ name: fileName, type: scenario });

    const defaults = {
      compliant: participants.slice(0, 1).map((p) => p.id),
      cover: participants.slice(2, 3).map((p) => p.id),
      wine: participants.slice(1, 2).map((p) => p.id),
      longneck: participants.slice(3, 4).map((p) => p.id),
    };

    const receipt = buildReceiptRecord({
      id: `RCP-${String(nextIndex).padStart(3, '0')}`,
      fileName,
      ocrResult,
      participantIds: defaults[scenario] || [],
    });

    setReceipts((prev) => [...prev, receipt]);
    setSelectedReceiptId(receipt.id);
    setShowReceiptPicker(false);
  };

  const openAssignmentModal = (receipt) => {
    setAssignmentReceiptId(receipt.id);
    setDraftParticipantIds(receipt.participant_ids || []);
    setAssignmentSearch('');
  };

  const saveAssignment = () => {
    setReceipts((prev) => prev.map((receipt) => (receipt.id === assignmentReceiptId ? { ...receipt, participant_ids: draftParticipantIds } : receipt)));
    setAssignmentReceiptId(null);
  };

  const updateTableJustification = (hcpId, text) => {
    setTableJustifications((prev) => ({ ...prev, [hcpId]: text }));
  };

  const confirmTableReview = (hcpId) => {
    setReviewedRows((prev) => ({ ...prev, [hcpId]: true }));
  };

  const updateJustification = (receiptId, key, text) => {
    setReceipts((prev) => prev.map((receipt) => (receipt.id === receiptId ? { ...receipt, justifications: { ...(receipt.justifications || {}), [key]: text } } : receipt)));
  };

  const composeCreditNote = (receiptId) => {
    setReceipts((prev) => prev.map((receipt) => (receipt.id === receiptId ? {
      ...receipt,
      credit_note_composed: true,
      justifications: {
        ...(receipt.justifications || {}),
        non_eligible: 'Nota de crédito composta',
      },
    } : receipt)));
  };

  const attachCreditNote = async () => {
    const result = await extractCreditNoteOCR({
      name: `nota_credito_${String(creditNoteTotal).replace('.', '_')}.pdf`,
      expected_total: creditNoteTotal,
      type: 'credit_note',
    });

    setCreditNoteAttachment({
      file_name: 'nota_credito.pdf',
      ocr: result,
      expected_total: creditNoteTotal,
      total_amount: result?.extracted?.total_amount || 0,
      matched: Math.abs((result?.extracted?.total_amount || 0) - creditNoteTotal) <= 0.01,
    });
  };

  const confirmReceipt = (receiptId) => {
    const receipt = receiptsWithSummary.find((item) => item.id === receiptId);
    if (!receipt) return;
    if (receipt.participant_ids.length === 0) return;
    if (!receipt.flags.every((flag) => !flag.requiresJustification || String(flag.justification || '').trim().length > 0)) return;

    setReceipts((prev) => prev.map((item) => (item.id === receiptId ? { ...item, confirmed: true, confirmed_at: new Date().toISOString() } : item)));
    setSelectedReceiptId(receiptId);
    setShowReceiptPicker(false);
    setSelectedReceiptId(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <FormSection title="1. Upload da base do evento" icon={FileSpreadsheet} type="blue">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.ink }}>Planilha base do hotel</div>
            <div style={{ marginTop: 4, fontSize: 12, color: COLORS.textSecondary }}>Depois do upload, a consolidação já aparece com valor declarado e comprovado = 0.</div>
          </div>
          <button onClick={uploadBaseSpreadsheet} style={{ padding: '10px 14px', borderRadius: 8, border: 'none', background: COLORS.trueBlue, color: COLORS.snowWhite, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Upload size={14} /> Carregar Excel base
          </button>
        </div>

        {baseSheet && (
          <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            <div style={{ padding: 12, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Base carregada</div>
              <div style={{ marginTop: 4, fontSize: 15, fontWeight: 800, color: COLORS.ink }}>{baseSheet.hotel || 'Base do evento'}</div>
            </div>
            <div style={{ padding: 12, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>HCPs</div>
              <div style={{ marginTop: 4, fontSize: 15, fontWeight: 800, color: COLORS.ink }}>{participants.length}</div>
            </div>
            <div style={{ padding: 12, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Receita declarada</div>
              <div style={{ marginTop: 4, fontSize: 15, fontWeight: 800, color: COLORS.ink }}>{dashboard.totalDeclared.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            </div>
          </div>
        )}
      </FormSection>

      {baseSheet && (
      <FormSection title="2. Tabela de consolidação" icon={Link2} type="green">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
            <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Comprovado</div>
              <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.green }}>{dashboard.totalConfirmed.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Recibos</div>
              <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.ink }}>{dashboard.receipts}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Confirmados</div>
              <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.ink }}>{dashboard.confirmed}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Pendentes</div>
              <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.red }}>{dashboard.pending}</div>
            </div>
          </div>

          <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1080 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                  {['HCP', 'Declarado', 'Comprovado', 'Álcool', 'Status', 'Flags', 'Recibos'].map((header) => (
                    <th key={header} style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, color: COLORS.textTertiary, textTransform: 'uppercase' }}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {consolidatedRows.map((row) => (
                  <tr key={row.id} style={{ borderBottom: `1px solid ${COLORS.borderSoft}`, background: row.flags.length > 0 ? COLORS.amberBg : row.confirmed_amount > 0 && Math.abs(row.declared_amount - row.confirmed_amount) <= 0.01 ? COLORS.greenBg : '#F3F4F6' }}>
                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.ink }}>{row.name}</div>
                      <div style={{ fontSize: 11, color: COLORS.textTertiary }}>{row.id} · {row.specialty}</div>
                    </td>
                    <td style={{ padding: '12px 8px', fontSize: 13, fontWeight: 800 }}>{row.declared_amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td style={{ padding: '12px 8px', fontSize: 13, fontWeight: 800, color: row.confirmed_amount > 0 ? COLORS.green : COLORS.textSecondary }}>{row.confirmed_amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td style={{ padding: '12px 8px', fontSize: 13, fontWeight: 800, color: row.confirmed_alcohol > 0 ? COLORS.amber : COLORS.textSecondary }}>
                      {row.confirmed_alcohol.toFixed(2)}
                    </td>
                    <td style={{ padding: '12px 8px', fontSize: 12 }}>
                      <span style={{ padding: '2px 8px', borderRadius: 999, background: row.status === 'Conforme' ? COLORS.greenBg : row.status === 'Divergência' ? COLORS.redBg : row.status === 'Com flags' ? COLORS.amberBg : COLORS.trueBlue05, color: row.status === 'Conforme' ? COLORS.green : row.status === 'Divergência' ? COLORS.red : row.status === 'Com flags' ? COLORS.amber : COLORS.trueBlue, fontWeight: 800 }}>
                        {row.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px', fontSize: 12 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {row.flags.length > 0 ? row.flags.map((flag) => (
                          <span key={flag} style={{ padding: '2px 8px', borderRadius: 999, background: COLORS.amberBg, color: COLORS.amber, fontWeight: 800 }}>{flag}</span>
                        )) : <span style={{ color: COLORS.green, fontWeight: 800 }}>OK</span>}
                      </div>
                      {row.flags.length > 0 && (
                        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <textarea
                            value={row.review_justification}
                            onChange={(e) => updateTableJustification(row.id, e.target.value)}
                            placeholder="Justifique a flag deste HCP"
                            rows={2}
                            style={{ width: '100%', padding: 10, borderRadius: 8, border: `1px solid ${COLORS.borderMid}`, fontSize: 12, fontFamily: 'inherit', resize: 'vertical' }}
                          />
                          <button
                            onClick={() => confirmTableReview(row.id)}
                            disabled={!row.review_justification.trim()}
                            style={{ padding: '8px 12px', borderRadius: 8, border: 'none', background: row.review_justification.trim() ? COLORS.trueBlue : COLORS.textTertiary, color: COLORS.snowWhite, fontWeight: 800, cursor: row.review_justification.trim() ? 'pointer' : 'not-allowed', width: 'fit-content' }}
                          >
                            Confirmar revisão
                          </button>
                          {row.reviewed && (
                            <div style={{ fontSize: 11, color: COLORS.green, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <CheckCircle2 size={12} /> Revisão confirmada
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px 8px', fontSize: 12, color: COLORS.textSecondary }}>{row.linked_receipts.length > 0 ? row.linked_receipts.join(', ') : '--'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FormSection>
      )}

      <FormSection title="3. Anexar cupons fiscais" icon={Receipt} type="blue">
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowReceiptPicker((prev) => !prev)}
            style={{ width: '100%', padding: 16, borderRadius: 12, border: `1px dashed ${COLORS.trueBlue}`, background: COLORS.snowWhite, color: COLORS.trueBlue, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Upload size={16} />
              <span>Anexar cupom fiscal</span>
            </span>
            <span style={{ fontSize: 11, color: COLORS.textSecondary }}>Escolher exemplo OCR</span>
          </button>

          {showReceiptPicker && (
            <div style={{ marginTop: 10, padding: 12, borderRadius: 12, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, boxShadow: '0 8px 20px rgba(0,0,0,0.08)' }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase', marginBottom: 10 }}>Exemplos para OCR</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                {[
                  { key: 'compliant', label: 'Cupom limpo', hint: 'Sem flags' },
                  { key: 'cover', label: 'Couvert artistico', hint: 'Item nao compliant' },
                  { key: 'wine', label: 'Cupom com vinho', hint: 'Somatorio alcoólico' },
                  { key: 'longneck', label: 'Cupom com long neck', hint: 'Somatorio alcoólico' },
                ].map((scenario) => (
                  <button key={scenario.key} onClick={() => addReceipt(scenario.key)} style={{ padding: 14, borderRadius: 10, border: `1px solid ${COLORS.borderSoft}`, background: COLORS.trueBlue05, color: COLORS.ink, fontWeight: 700, cursor: 'pointer', textAlign: 'left' }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.trueBlue }}>{scenario.label}</div>
                    <div style={{ marginTop: 4, fontSize: 11, color: COLORS.textSecondary }}>{scenario.hint}</div>
                  </button>
                ))}
              </div>
              <div style={{ marginTop: 10, fontSize: 12, color: COLORS.textSecondary }}>
                Ao escolher um exemplo, o OCR simulado processa o cupom e preenche a revisao automaticamente.
              </div>
            </div>
          )}
        </div>

        <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Total elegível</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.green }}>{dashboard.totalEligible.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Nao elegivel</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.red }}>{dashboard.totalNonEligible.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Com flags</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.red }}>{dashboard.flagged}</div>
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Pode avancar</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: canProceed ? COLORS.green : COLORS.red }}>{canProceed ? 'Sim' : 'Nao'}</div>
          </div>
        </div>
      </FormSection>

      <FormSection title="4. Revisao do recibo" icon={ScanSearch} type="white">
        {!selectedReceipt ? (
          <div style={{ padding: 18, borderRadius: 10, background: COLORS.trueBlue05, color: COLORS.textSecondary, fontSize: 13 }}>Adicione um recibo para abrir a revisao OCR.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.ink }}>{selectedReceipt.establishment}</div>
                  <div style={{ fontSize: 12, color: COLORS.textSecondary }}>{selectedReceipt.file_name} · {selectedReceipt.date}</div>
                </div>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                    {['Descricao', 'Qtd', 'Valor', 'Tipo'].map((header) => <th key={header} style={{ textAlign: 'left', padding: '10px 8px', fontSize: 11, color: COLORS.textTertiary, textTransform: 'uppercase' }}>{header}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {selectedReceipt.line_items.map((item, index) => (
                    <tr key={`${selectedReceipt.id}-${index}`} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                      <td style={{ padding: '10px 8px', fontSize: 13, color: COLORS.ink }}>{item.description}</td>
                      <td style={{ padding: '10px 8px', fontSize: 13, color: COLORS.textSecondary }}>{item.quantity}</td>
                      <td style={{ padding: '10px 8px', fontSize: 13, color: COLORS.textSecondary }}>{Number(item.value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                      <td style={{ padding: '10px 8px', fontSize: 11 }}>
                        <span style={{ padding: '2px 8px', borderRadius: 999, background: item.is_non_compliant ? COLORS.redBg : item.is_alcohol ? COLORS.amberBg : COLORS.trueBlue05, color: item.is_non_compliant ? COLORS.red : item.is_alcohol ? COLORS.amber : COLORS.trueBlue, fontWeight: 800 }}>
                          {item.is_non_compliant ? 'Nao elegivel' : item.is_alcohol ? 'Alcool' : 'Elegivel'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button onClick={() => openAssignmentModal(selectedReceipt)} style={{ padding: '10px 14px', borderRadius: 8, border: 'none', background: COLORS.trueBlue, color: COLORS.snowWhite, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, width: 'fit-content' }}>
                  <Users size={14} /> Selecionar HCPs
                </button>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {selectedReceipt.participant_ids.length > 0 ? selectedReceipt.participant_ids.map((hcpId) => (
                    <span key={`${selectedReceipt.id}-${hcpId}`} style={{ padding: '4px 10px', borderRadius: 999, background: COLORS.trueBlue05, color: COLORS.trueBlue, fontSize: 12, fontWeight: 800 }}>
                      {participants.find((p) => p.id === hcpId)?.name || hcpId}
                    </span>
                  )) : (
                    <span style={{ fontSize: 12, color: COLORS.textSecondary }}>Nenhum HCP selecionado ainda.</span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: 14, borderRadius: 10, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Totais OCR</div>
                <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
                  <div>Total: <strong>{selectedReceipt.total_amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></div>
                  <div>Comprovado: <strong>{selectedReceipt.eligible_amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></div>
                  <div>Nao elegivel: <strong>{selectedReceipt.non_eligible_amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></div>
                  <div>Alcool: <strong>{selectedReceipt.alcoholCount}</strong></div>
                </div>
              </div>

              {selectedReceipt.ocr_auto_flags.length > 0 && (
                <div style={{ padding: 14, borderRadius: 10, background: COLORS.amberBg, border: `1px solid ${COLORS.amberBorder}` }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: COLORS.amber, textTransform: 'uppercase', marginBottom: 8 }}>Flags automáticas do OCR</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {selectedReceipt.ocr_auto_flags.map((flag, index) => (
                      <span key={`${selectedReceipt.id}-ocr-${index}`} style={{ padding: '2px 8px', borderRadius: 999, background: COLORS.snowWhite, color: COLORS.amber, fontSize: 11, fontWeight: 800 }}>
                        {flag.descricao}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selectedReceipt.flags.map((flag) => (
                  <div key={`${selectedReceipt.id}-${flag.key}`} style={{ padding: 12, borderRadius: 10, background: flag.type === 'critical' ? COLORS.redBg : COLORS.amberBg, border: `1px solid ${flag.type === 'critical' ? COLORS.redBorder : COLORS.amberBorder}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 800, color: flag.type === 'critical' ? COLORS.red : COLORS.amber }}>
                      <AlertTriangle size={14} /> {flag.label}
                    </div>
                    <div style={{ marginTop: 4, fontSize: 12, color: COLORS.ink }}>{flag.detail}</div>
                    {flag.key === 'non_eligible' && !flag.resolved && (
                      <button
                        onClick={() => composeCreditNote(selectedReceipt.id)}
                        style={{ marginTop: 10, padding: '8px 12px', borderRadius: 8, border: 'none', background: COLORS.trueBlue, color: COLORS.snowWhite, fontWeight: 800, cursor: 'pointer' }}
                      >
                        Compor nota de crédito
                      </button>
                    )}
                    {flag.key === 'non_eligible' && flag.resolved && (
                      <div style={{ marginTop: 10, fontSize: 12, color: COLORS.green, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <CheckCircle2 size={14} /> Flag resolvida com nota de crédito
                      </div>
                    )}
                    <textarea
                      value={flag.justification}
                      onChange={(e) => updateJustification(selectedReceipt.id, flag.key, e.target.value)}
                      placeholder="Justificativa obrigatoria"
                      rows={3}
                      style={{ width: '100%', marginTop: 10, padding: 10, borderRadius: 8, border: `1px solid ${COLORS.borderMid}`, fontSize: 13, fontFamily: 'inherit', resize: 'vertical' }}
                    />
                  </div>
                ))}
                {selectedReceipt.flags.length === 0 && (
                  <div style={{ padding: 12, borderRadius: 10, background: COLORS.greenBg, color: COLORS.green, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle2 size={14} /> Recibo sem pendencias.
                  </div>
                )}
              </div>

              <button
                onClick={() => confirmReceipt(selectedReceipt.id)}
                disabled={selectedReceipt.participant_ids.length === 0 || !selectedReceipt.allJustified || selectedReceipt.confirmed}
                style={{ padding: '12px 16px', borderRadius: 8, border: 'none', background: (selectedReceipt.participant_ids.length === 0 || !selectedReceipt.allJustified || selectedReceipt.confirmed) ? COLORS.textTertiary : COLORS.trueBlue, color: COLORS.snowWhite, fontWeight: 800, cursor: (selectedReceipt.participant_ids.length === 0 || !selectedReceipt.allJustified || selectedReceipt.confirmed) ? 'not-allowed' : 'pointer' }}
              >
                {selectedReceipt.confirmed ? 'Cupom confirmado' : 'Confirmar cupom'}
              </button>
            </div>
          </div>
        )}
      </FormSection>

      <FormSection title="5. Recibos enviados" icon={Receipt} type="white">
        {receiptsWithSummary.length === 0 ? (
          <div style={{ padding: 16, borderRadius: 10, background: COLORS.greenBg, color: COLORS.green, fontWeight: 800 }}>Nenhum recibo enviado.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {receiptsWithSummary.map((receipt) => (
              <button key={receipt.id} onClick={() => setSelectedReceiptId(receipt.id)} style={{ textAlign: 'left', padding: 14, borderRadius: 10, border: `1px solid ${COLORS.borderSoft}`, background: COLORS.snowWhite, cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.ink }}>{receipt.id}</div>
                    <div style={{ fontSize: 11, color: COLORS.textSecondary }}>{receipt.establishment}</div>
                  </div>
                  <ChevronRight size={16} color={COLORS.textTertiary} />
                </div>
                <div style={{ marginTop: 10, fontSize: 12, color: COLORS.textSecondary }}>
                  Participantes: {receipt.participant_ids.length} · Flags: {receipt.flags.length} · Status: {receipt.confirmed ? 'Confirmado' : 'Aguardando confirmacao'}
                </div>
              </button>
            ))}
          </div>
        )}
      </FormSection>

      <FormSection title="6. Nota de crédito" icon={ShieldAlert} type="white">
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.ink, marginBottom: 10 }}>Itens não compliant que geram nota</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {creditNoteItems.length === 0 ? (
                <div style={{ padding: 12, borderRadius: 10, background: COLORS.greenBg, color: COLORS.green, fontWeight: 800 }}>Nenhum item não compliant identificado.</div>
              ) : creditNoteItems.map((item) => (
                <div key={item.id} style={{ padding: 12, borderRadius: 10, background: COLORS.redBg, border: `1px solid ${COLORS.redBorder}` }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: COLORS.red }}>{item.description}</div>
                  <div style={{ marginTop: 4, fontSize: 12, color: COLORS.ink }}>{item.establishment} · {item.receipt_id}</div>
                  <div style={{ marginTop: 4, fontSize: 12, color: COLORS.textSecondary }}>
                    Valor da nota: <strong>R$ {(item.value * item.quantity).toFixed(2)}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Valor total da nota</div>
              <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.red }}>{creditNoteTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            </div>

            <button onClick={attachCreditNote} disabled={creditNoteTotal <= 0} style={{ padding: '12px 16px', borderRadius: 8, border: 'none', background: creditNoteTotal > 0 ? COLORS.trueBlue : COLORS.textTertiary, color: COLORS.snowWhite, fontWeight: 800, cursor: creditNoteTotal > 0 ? 'pointer' : 'not-allowed' }}>
              Anexar nota de crédito
            </button>

            {creditNoteAttachment && (
              <div style={{ padding: 12, borderRadius: 10, background: creditNoteAttachment.matched ? COLORS.greenBg : COLORS.redBg, border: `1px solid ${creditNoteAttachment.matched ? COLORS.greenBorder : COLORS.redBorder}` }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: creditNoteAttachment.matched ? COLORS.green : COLORS.red }}>
                  {creditNoteAttachment.matched ? 'OCR bateu com o valor esperado' : 'OCR nao bateu com o valor esperado'}
                </div>
                <div style={{ marginTop: 4, fontSize: 12, color: COLORS.ink }}>
                  OCR: {creditNoteAttachment.total_amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </div>
              </div>
            )}
          </div>
        </div>
      </FormSection>

      <FormSection title="7. Dashboard final" icon={ShieldAlert} type="white">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Alocacao total</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900 }}>{dashboard.totalConfirmed.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>HCPs com recibo</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900 }}>{consolidatedRows.filter((row) => row.linked_receipts.length > 0).length}</div>
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Flags abertas</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: COLORS.red }}>{receiptsWithSummary.filter((receipt) => !receipt.allJustified).length}</div>
          </div>
          <div style={{ padding: 12, borderRadius: 8, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 800, textTransform: 'uppercase' }}>Pode avancar</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 900, color: canProceed ? COLORS.green : COLORS.red }}>{canProceed ? 'Sim' : 'Nao'}</div>
          </div>
        </div>

        <div style={{ marginTop: 16, padding: 14, borderRadius: 10, background: canProceed ? COLORS.greenBg : COLORS.amberBg, border: `1px solid ${canProceed ? COLORS.greenBorder : COLORS.amberBorder}` }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: canProceed ? COLORS.green : COLORS.amber }}>
            {canProceed ? 'Tudo concluido. O usuario pode avancar.' : 'Bloqueado. Confirme todos os cupons e preencha as justificativas obrigatorias.'}
          </div>
        </div>

        <button
          onClick={() => canProceed && onAdvance && onAdvance()}
          disabled={!canProceed}
          style={{ marginTop: 14, padding: '12px 16px', borderRadius: 8, border: 'none', background: canProceed ? COLORS.trueBlue : COLORS.textTertiary, color: COLORS.snowWhite, fontWeight: 800, cursor: canProceed ? 'pointer' : 'not-allowed' }}
        >
          Avancar para a proxima etapa
        </button>
      </FormSection>

      <ParticipantAssignmentModal
        open={!!assignmentReceiptId && !!activeReceipt}
        participants={participants.filter((participant) => {
          const q = assignmentSearch.trim().toLowerCase();
          if (!q) return true;
          return [participant.id, participant.name, participant.specialty].some((field) => String(field || '').toLowerCase().includes(q));
        })}
        search={assignmentSearch}
        selectedIds={draftParticipantIds}
        onSearchChange={setAssignmentSearch}
        onToggle={(hcpId) => setDraftParticipantIds((prev) => (prev.includes(hcpId) ? prev.filter((id) => id !== hcpId) : [...prev, hcpId]))}
        onSave={saveAssignment}
        onClose={() => setAssignmentReceiptId(null)}
      />
    </div>
  );
};

export default PharmaComplianceView;
