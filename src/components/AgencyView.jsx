import React, { useEffect } from 'react';
import { COLORS } from '../styles/theme';
import { Plane, Bed, Building2, Info, ShieldCheck, FileCheck } from 'lucide-react';
import { FormSection, Field } from './AgencyAirView';
import { getEventById } from '../data/mockEvents';
import { usePersistentState } from '../hooks/usePersistentState';

// Agency sub-views
import EventSelector from './agency/EventSelector';
import PreSubmissionReview from './agency/PreSubmissionReview';
import SubmissionConfirmation from './agency/SubmissionConfirmation';
import AgencyContextoUnificadoView from './agency/AgencyContextoUnificadoView';

// Novas abas logísticas
import AgencyPresenceView from './agency/AgencyPresenceView';
import AgencyAirView from './AgencyAirView';
import AgencyHotelView from './agency/AgencyHotelView';
import AgencyFoodEventView from './agency/AgencyFoodEventView';
import PharmaComplianceView from './agency/PharmaComplianceView';
import AgencyTransferView from './agency/AgencyTransferView';

// Abas de fechamento
import AgencyTransparenciaView from './agency/AgencyTransparenciaView';
import AgencyFolhasView from './agency/AgencyFolhasView';

const AgencyView = ({ onSubmitEvent, onAgencyFlagsChange, initialSelasId = null, initialSubTab = null, createBlankEvent = false }) => {
  // Flow: select → fill → review → confirmed
  const storageScope = createBlankEvent ? 'blank' : (initialSelasId || 'default');
  const [step, setStep] = usePersistentState(`auditflow:agency:${storageScope}:step`, () => (createBlankEvent ? 'fill' : 'select'));
  const [selectedEvent, setSelectedEvent] = usePersistentState(`auditflow:agency:${storageScope}:selectedEvent`, null);
  const [subTab, setSubTab] = usePersistentState(`auditflow:agency:${storageScope}:subTab`, () => initialSubTab || 'contexto');
  const [ticketJustifications, setTicketJustifications] = usePersistentState(`auditflow:agency:${storageScope}:ticketJustifications`, {});
  const [aereoFindings, setAereoFindings] = usePersistentState(`auditflow:agency:${storageScope}:aereoFindings`, []);
  const [foodEventFlags, setFoodEventFlags] = usePersistentState(`auditflow:agency:${storageScope}:foodEventFlags`, []);
  const [foodExtraFlags, setFoodExtraFlags] = usePersistentState(`auditflow:agency:${storageScope}:foodExtraFlags`, []);
  const [staffs, setStaffs] = usePersistentState(`auditflow:agency:${storageScope}:staffs`, []);
  const [draftHeader, setDraftHeader] = usePersistentState(`auditflow:agency:${storageScope}:draftHeader`, () => ({
    id: '',
    po_num: '',
    cc: '',
    nome: '',
    tipo: '',
    datas: '',
    agencia_razao: '',
    agencia_cnpj: '',
    agencia_coordenador: '',
    local: '',
  }));
  const [draftPo, setDraftPo] = usePersistentState(`auditflow:agency:${storageScope}:draftPo`, () => ({
    valor: '',
    adiantamento: '',
    credito: '',
    observacao: '',
  }));

  const normalizeAgencyFlag = (flag = {}) => ({
    id: flag.id || flag.findingId || `${flag.aspecto || flag.type || flag.tipo || 'flag'}::${flag.descricao || flag.detail || flag.justificativaAgencia || ''}`,
    aspecto: flag.aspecto || (String(flag.findingId || '').startsWith('A04') ? 'A04' : 'A05b'),
    gravidade: flag.gravidade || (flag.type === 'credit_note' || flag.tipo === 'credito' ? 'vermelho' : 'amarelo'),
    descricao: flag.descricao || flag.detail || flag.titulo || flag.justificativaAgencia || 'Flag identificada',
    evidencia: flag.evidencia || flag.ticketIdOriginal || flag.receipt_id || null,
  });

  const mergedAgencyFlags = React.useMemo(() => {
    const map = new Map();
    [...aereoFindings, ...foodEventFlags, ...foodExtraFlags].map(normalizeAgencyFlag).forEach((flag) => {
      if (!flag.id) return;
      if (!map.has(flag.id)) map.set(flag.id, flag);
    });
    return [...map.values()];
  }, [aereoFindings, foodEventFlags, foodExtraFlags]);

  // Quando vem do clique na inbox, abre direto o evento.
  useEffect(() => {
    if (createBlankEvent) {
      setSelectedEvent(null);
      setStep('fill');
      setSubTab(initialSubTab || 'contexto');
      setDraftHeader({
        id: '',
        po_num: '',
        cc: '',
        nome: '',
        tipo: '',
        datas: '',
        agencia_razao: '',
        agencia_cnpj: '',
        agencia_coordenador: '',
        local: '',
      });
      setDraftPo({ valor: '', adiantamento: '', credito: '', observacao: '' });
      setStaffs([]);
      setTicketJustifications({});
      setAereoFindings([]);
      setFoodEventFlags([]);
      setFoodExtraFlags([]);
      return;
    }

    if (!initialSelasId) return;
    const ev = getEventById(initialSelasId);
    if (!ev) return;
    setSelectedEvent(ev);
    setStep('fill');
    setSubTab(initialSubTab || 'contexto');
  }, [initialSelasId, initialSubTab, createBlankEvent]);

  useEffect(() => {
    if (!selectedEvent?.selas_id || !onAgencyFlagsChange) return;
    onAgencyFlagsChange(selectedEvent.selas_id, mergedAgencyFlags);
  }, [selectedEvent?.selas_id, mergedAgencyFlags, onAgencyFlagsChange]);

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setStep('fill');
    setSubTab('contexto');
  };

  const handleGoToReview = () => {
    setStep('review');
  };

  const handleSubmit = (justifications) => {
    if (!selectedEvent && createBlankEvent) return;
    onSubmitEvent && onSubmitEvent(selectedEvent.selas_id, { aereoFindings: mergedAgencyFlags, flags: mergedAgencyFlags });
    setStep('confirmed');
  };

  const handleNewEvent = () => {
    setSelectedEvent(null);
    setStep('select');
    setSubTab('contexto');
  };

  const normalizeRsvpStatus = (row = {}) => {
    const value = String(row.status || '').trim();
    if (/declin|cancel|não compare|nao compare|patrocinio declin/i.test(value)) return 'Declinado';
    if (/confirm|bilhete emitido|transfer/i.test(value)) return 'Confirmado';
    return 'Pendente';
  };

  const normalizeRsvpServices = (row = {}) => {
    const services = String(row.servicos || '').toLowerCase();
    return [
      ...(services.includes('passagem aérea') || services.includes('aérea') || services.includes('bilhete') ? ['aereo'] : []),
      ...(services.includes('hospedagem') ? ['hospedagem'] : []),
      ...(services.includes('transfer') ? ['transfer'] : []),
      ...((services.includes('alimentação') || services.includes('alimentacao') || services.includes('a&b')) ? ['alimentacao'] : []),
    ];
  };

  const normalizeRsvpParticipant = (row = {}, idx = 0) => {
    const status = normalizeRsvpStatus(row);
    return {
      id: String(row.cpf || row.crm || row.contato || idx),
      nome: row.contato || row.nome || 'HCP',
      tipo: row.tipo_convite || row.tipo || 'HCP',
      status,
      rsvp: normalizeRsvpServices(row),
      assinouLista: Boolean(row.assinouLista ?? row.presente ?? row.presenca ?? (status === 'Confirmado')),
      cpf: row.cpf || '',
      crm: row.crm || '',
    };
  };

  // Shared data for sub-views
  const selasData = selectedEvent ? {
    id: selectedEvent.selas_id,
    agencia_id: selectedEvent.internal_id,
    po_num: selectedEvent.po_numero,
    cc: selectedEvent.centro_custo,
    nome: selectedEvent.titulo,
    tipo: selectedEvent.tipo,
    datas: selectedEvent.data_inicio === selectedEvent.data_fim 
      ? selectedEvent.data_inicio 
      : `${selectedEvent.data_inicio} a ${selectedEvent.data_fim}`,
    local: `${selectedEvent.local.nome} — ${selectedEvent.local.cidade}, ${selectedEvent.local.uf}`,
    solicitante: selectedEvent.solicitante,
    autorizador: selectedEvent.autorizador,
    requisitor: selectedEvent.requisitor,
    valor_po: selectedEvent.po_valor,
    rsvpRows: selectedEvent.rsvp_rows || [],
    convidados: (selectedEvent.rsvp_rows || []).map((row, idx) => normalizeRsvpParticipant(row, idx))
  } : {};

  const agencyProfile = selectedEvent ? {
    razao: selectedEvent.agencia.nome,
    cnpj: selectedEvent.agencia.cnpj,
    banco: "Itaú (341)",
    coordenador: selectedEvent.agencia.coordenador,
  } : {};

  const poDetails = selectedEvent?.po_details || {};
  const handleTicketJustificationsChange = React.useCallback((j) => setTicketJustifications(j), [setTicketJustifications]);
  const handleAereoFindingsChange = React.useCallback((f) => setAereoFindings(f), [setAereoFindings]);
  const handleFoodEventFlagsChange = React.useCallback((flags) => setFoodEventFlags(flags), [setFoodEventFlags]);
  const handleFoodExtraFlagsChange = React.useCallback((flags) => setFoodExtraFlags(flags), [setFoodExtraFlags]);

  const formatDateBR = (value) => {
    if (!value) return '';
    const [year, month, day] = String(value).split('-');
    if (!year || !month || !day) return String(value);
    return `${Number(day)}/${Number(month)}/${year}`;
  };

  const isDraftMode = createBlankEvent && !selectedEvent;

  // --- STEP: Select ---
  if (step === 'select') {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 100 }}>
        <EventSelector onSelectEvent={handleSelectEvent} />
      </div>
    );
  }

  // --- STEP: Review ---
  if (step === 'review') {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 100 }}>
        <PreSubmissionReview event={selectedEvent} onSubmit={handleSubmit} onBack={() => setStep('fill')} ticketJustifications={ticketJustifications} />
      </div>
    );
  }

  // --- STEP: Confirmed ---
  if (step === 'confirmed') {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 100 }}>
        <SubmissionConfirmation event={selectedEvent} onNewEvent={handleNewEvent} />
      </div>
    );
  }

  // --- STEP: Fill (Aéreo/Terrestre) ---
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 100 }}>
      
      {/* Dados Fixos do Evento e Agência */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
        <FormSection title="1. Identificação do evento" icon={Info} type="blue">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 20 }}>
            <Field label="Nome do Evento" value={isDraftMode ? draftHeader.nome : (selectedEvent?.titulo || selasData.nome)} onChange={isDraftMode ? (v) => setDraftHeader(prev => ({ ...prev, nome: v })) : undefined} placeholder={isDraftMode ? 'Digite o nome do evento' : undefined} type={isDraftMode ? 'white' : 'white'} readOnly={!isDraftMode} />
            <Field label="Nº Evento Agência" value={isDraftMode ? draftHeader.id : (selectedEvent?.selas_id || selasData.id)} onChange={isDraftMode ? (v) => setDraftHeader(prev => ({ ...prev, id: v })) : undefined} placeholder={isDraftMode ? 'Digite o Nº do evento' : undefined} type={isDraftMode ? 'white' : 'white'} readOnly={!isDraftMode} />
            <Field label="Nº Evento Selas" value={isDraftMode ? draftHeader.po_num : (selectedEvent?.internal_id || selasData.agencia_id || '—')} onChange={isDraftMode ? (v) => setDraftHeader(prev => ({ ...prev, po_num: v })) : undefined} placeholder={isDraftMode ? 'Digite o Nº SELAS' : undefined} type={isDraftMode ? 'white' : 'white'} readOnly={!isDraftMode} />
            <Field label="PO" value={isDraftMode ? draftHeader.cc : (selectedEvent?.po_numero || selasData.po_num)} onChange={isDraftMode ? (v) => setDraftHeader(prev => ({ ...prev, cc: v })) : undefined} placeholder={isDraftMode ? 'Digite a PO' : undefined} type={isDraftMode ? 'white' : 'white'} readOnly={!isDraftMode} />
            <Field label="Data início Evento" value={isDraftMode ? draftHeader.datas : formatDateBR(selectedEvent?.data_inicio)} onChange={isDraftMode ? (v) => setDraftHeader(prev => ({ ...prev, datas: v })) : undefined} placeholder={isDraftMode ? 'Ex: 26/1/2026' : undefined} type={isDraftMode ? 'white' : 'white'} readOnly={!isDraftMode} />
            <Field label="Data término Evento" value={isDraftMode ? draftHeader.datas : formatDateBR(selectedEvent?.data_fim)} onChange={isDraftMode ? (v) => setDraftHeader(prev => ({ ...prev, datas: v })) : undefined} placeholder={isDraftMode ? 'Ex: 26/1/2026' : undefined} type={isDraftMode ? 'white' : 'white'} readOnly={!isDraftMode} />
            <Field label="Consultor Agência" value={isDraftMode ? draftHeader.agencia_coordenador : (selectedEvent?.agencia?.coordenador || agencyProfile.coordenador)} onChange={isDraftMode ? (v) => setDraftHeader(prev => ({ ...prev, agencia_coordenador: v })) : undefined} placeholder={isDraftMode ? 'Digite o consultor' : undefined} type={isDraftMode ? 'white' : 'white'} readOnly={!isDraftMode} />
            <Field label="Solicitante Responsável NN" value={isDraftMode ? draftHeader.agencia_razao : (selectedEvent?.solicitante || selasData.solicitante || '—')} onChange={isDraftMode ? (v) => setDraftHeader(prev => ({ ...prev, agencia_razao: v })) : undefined} placeholder={isDraftMode ? 'Digite o solicitante' : undefined} type={isDraftMode ? 'white' : 'white'} readOnly={!isDraftMode} />
            <Field label="Nome Autorizador NN" value={isDraftMode ? draftHeader.agencia_cnpj : (selectedEvent?.autorizador || selasData.autorizador || '—')} onChange={isDraftMode ? (v) => setDraftHeader(prev => ({ ...prev, agencia_cnpj: v })) : undefined} placeholder={isDraftMode ? 'Digite o autorizador' : undefined} type={isDraftMode ? 'white' : 'white'} readOnly={!isDraftMode} />
          </div>
        </FormSection>
        <FormSection title="2. Dados da Agência" icon={Building2} type="blue">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ gridColumn: 'span 2' }}>
              {isDraftMode ? (
                <Field label="Razão Social" value={draftHeader.agencia_razao} onChange={(v) => setDraftHeader(prev => ({ ...prev, agencia_razao: v }))} placeholder="Digite a razão social" />
              ) : (
                <Field label="Razão Social" value={agencyProfile.razao} type="blue" />
              )}
            </div>
            {isDraftMode ? (
              <Field label="CNPJ" value={draftHeader.agencia_cnpj} onChange={(v) => setDraftHeader(prev => ({ ...prev, agencia_cnpj: v }))} placeholder="Digite o CNPJ" />
            ) : (
              <Field label="CNPJ" value={agencyProfile.cnpj} type="blue" />
            )}
            {isDraftMode ? (
              <Field label="Coordenador" value={draftHeader.agencia_coordenador} onChange={(v) => setDraftHeader(prev => ({ ...prev, agencia_coordenador: v }))} placeholder="Digite o coordenador" />
            ) : (
              <Field label="Coordenador" value={agencyProfile.coordenador} type="blue" />
            )}
          </div>
        </FormSection>
      </div>

      <FormSection title="3. Dados da PO" icon={FileCheck} type="blue">
        {isDraftMode ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
            <Field label="Valor da PO (R$)" value={draftPo.valor} onChange={(v) => setDraftPo(prev => ({ ...prev, valor: v }))} placeholder="Digite o valor da PO" />
            <Field label="Houve adiantamento?" value={draftPo.adiantamento} onChange={(v) => setDraftPo(prev => ({ ...prev, adiantamento: v }))} placeholder="Sim / Não" />
            <Field label="Crédito / abatimento (R$)" value={draftPo.credito} onChange={(v) => setDraftPo(prev => ({ ...prev, credito: v }))} placeholder="Digite o crédito" />
            <Field label="Observação" value={draftPo.observacao} onChange={(v) => setDraftPo(prev => ({ ...prev, observacao: v }))} placeholder="Ex: PO aberta sem adiantamento" />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            <Field label="PO NUMBER" value={poDetails.number || selasData.po_num || '—'} type="blue" />
            <Field label="DATE" value={poDetails.date || '—'} type="blue" />
            <div style={{ gridColumn: 'span 2' }}>
              <Field label="Supplier" value={poDetails.supplier || selectedEvent?.agencia?.nome || '—'} type="blue" />
            </div>
            <Field label="End user information" value={poDetails.end_user_information || '—'} type="blue" />
            <Field label="Terms of Payment" value={poDetails.payment_terms || '—'} type="blue" />
            <Field label="Email" value={poDetails.contact_email || '—'} type="blue" />
          </div>
        )}
      </FormSection>

{/* Navegação por Abas (9 etapas logísticas + 2 fechamento) */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, overflowX: 'auto', paddingBottom: 8 }}>
        {(() => {
          const isCongresso = selectedEvent && selectedEvent.tipo === 'CongressoNacional';
          const tabs = isCongresso ? [
            { id: 'contexto', label: '1. Contexto' },
            { id: 'espacos', label: '2. Espaços e Logística' },
            { id: 'hcps', label: '3. HCPs e Taxas' },
            { id: 'aereo', label: '4. Aéreo' },
            { id: 'hotel', label: '5. Hospedagem' },
            { id: 'food', label: '6. Alimentação' },
            { id: 'transfer', label: '7. Transfer' },
            { id: 'reembolsos', label: '8. Reembolsos' },
            { id: 'seguro_viagem', label: '9. Seguro Viagem' },
            { id: 'transparencia', label: '10. Transparência' },
            { id: 'fechamento', label: '11. Fechamento' }
          ] : [
            { id: 'contexto', label: '1. RSVP e Presença' },
            { id: 'aereo', label: '2. Aéreo' },
            { id: 'hotel', label: '3. Hospedagem' },
            { id: 'food_event', label: '4. A&B Evento' },
             { id: 'food_extra', label: '5. Receipts' },
            { id: 'transfer', label: '6. Transfer' },
            { id: 'reembolsos', label: '7. Reembolsos' },
            { id: 'seguro_viagem', label: '8. Seguro Viagem' },
            { id: 'transparencia', label: '9. Transparência' },
            { id: 'folhas', label: '10. Fechamento' }
          ];
          return tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              style={{
                padding: '8px 16px',
                background: subTab === tab.id ? COLORS.trueBlue : COLORS.snowWhite,
                color: subTab === tab.id ? COLORS.snowWhite : COLORS.textSecondary,
                border: `1px solid ${subTab === tab.id ? COLORS.trueBlue : COLORS.borderSoft}`,
                borderRadius: 20,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s'
              }}
            >
              {tab.label}
            </button>
          ));
        })()}
      </div>

      {subTab === 'contexto' && (
        <AgencyContextoUnificadoView
          selasData={selasData}
          showPresence={selasData.tipo !== 'CongressoNacional'}
          staffs={staffs}
          onStaffsChange={setStaffs}
          draftMode={!selectedEvent}
          draftHeader={draftHeader}
          onDraftHeaderChange={setDraftHeader}
        />
      )}
      {subTab === 'espacos' && (
        <div style={{ padding: 24, background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 16px' }}>Espaços e Logística do Congresso</h3>
          <p style={{ color: COLORS.textSecondary, fontSize: 13 }}>Congresso não possui lista de presença individual. A presença é controlada via credenciamento e taxa de inscrição.</p>
        </div>
      )}
      {subTab === 'hcps' && (
        <div style={{ padding: 24, background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 16px' }}>HCPs Patrocinados e Taxas de Inscrição</h3>
          <p style={{ color: COLORS.textSecondary, fontSize: 13 }}>Congresso: gestão de taxas de inscrição e pagamentos de palestrantes.</p>
        </div>
      )}
      {subTab === 'aereo' && (
        <AgencyAirView
          selasData={selasData}
          agencyProfile={agencyProfile}
          onTicketJustificationsChange={handleTicketJustificationsChange}
          onAereoFindingsChange={handleAereoFindingsChange}
        />
      )}
      {subTab === 'hotel' && <AgencyHotelView selasData={selasData} agencyProfile={agencyProfile} initialStaffs={staffs} />}
      {subTab === 'food_event' && <AgencyFoodEventView selasData={selasData} agencyProfile={agencyProfile} onFlagsChange={handleFoodEventFlagsChange} />}
      {subTab === 'food_extra' && <PharmaComplianceView selasData={selasData} onFlagsChange={handleFoodExtraFlagsChange} />}
      {subTab === 'food' && <AgencyFoodEventView selasData={selasData} agencyProfile={agencyProfile} onFlagsChange={handleFoodEventFlagsChange} />}
      {subTab === 'transfer' && <AgencyTransferView selasData={selasData} agencyProfile={agencyProfile} initialStaffs={staffs} />}
      {subTab === 'reembolsos' && (
        <div style={{ padding: 24, background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 16px' }}>Reembolsos</h3>
          <p style={{ color: COLORS.textSecondary, fontSize: 13, margin: 0 }}>
            Consolidação de despesas elegíveis para reembolso e glosa.
          </p>
        </div>
      )}
      {subTab === 'seguro_viagem' && (
        <div style={{ padding: 24, background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 16px' }}>Seguro Viagem</h3>
          <p style={{ color: COLORS.textSecondary, fontSize: 13, margin: 0 }}>
            Controle de apólices, vigência e cobertura por participante.
          </p>
        </div>
      )}
      {subTab === 'transparencia' && <AgencyTransparenciaView />}
      {subTab === 'fechamento' && <AgencyFolhasView handleGoToReview={handleGoToReview} selasData={selasData} />}
      {subTab === 'folhas' && <AgencyFolhasView handleGoToReview={handleGoToReview} selasData={selasData} />}
    </div>
  );
};

export default AgencyView;
