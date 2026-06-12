import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COLORS, fontStack } from './styles/theme';
import { useAuditData } from './hooks/useAuditData';
import { useAuditWorkflow } from './hooks/useAuditWorkflow';
import { usePersistentState, clearStorageByPrefix } from './hooks/usePersistentState';
import { getEventById } from './data/mockEvents';

// Components
import TopNavbar from './components/TopNavbar';
import Sidebar from './components/Sidebar';
import EventHeader from './components/EventHeader';
import KpiCard from './components/KpiCard';
import SectionHeader from './components/SectionHeader';
import FlagRow from './components/FlagRow';
import FlagRowInline from './components/FlagRowInline';

// Views - Agency
import AgencyView from './components/AgencyView';
import AgencyInbox from './components/agency/AgencyInbox';

// Views - Auditor
import PreEventoView from './components/PreEventoView';
import PosEventoView from './components/PosEventoView';
import HcpsView from './components/HcpsView';
import AuditorInbox from './components/auditor/AuditorInbox';
import EventAuditPanel from './components/EventAuditPanel';
import DocumentsView from './components/DocumentsView';
import FolhaDeRostoView from './components/FolhaDeRostoView';

// Icons
import { TrendingUp, Clock } from 'lucide-react';

const sanitizeBootstrapState = () => {
  if (typeof window === 'undefined' || !window.localStorage) return;

  try {
    const raw = window.localStorage.getItem('auditflow:app');
    if (!raw) return;

    const state = JSON.parse(raw);
    if (state?.activeView === 'folha-rosto') {
      clearStorageByPrefix('auditflow:');
    }
  } catch {
    clearStorageByPrefix('auditflow:');
  }
};

sanitizeBootstrapState();

class AgencyErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.red }}>Erro ao carregar Portal da Agencia</div>
          <div style={{ marginTop: 8, fontSize: 12, color: COLORS.textSecondary, whiteSpace: 'pre-wrap' }}>
            {String(this.state.error?.message || this.state.error || '')}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const OverviewView = ({ scenario, flags, onNavigate, flagStates, onTreatFlag }) => {
  const e = scenario.evento;
  const flagsRed = flags.filter(f => f.gravidade === 'vermelho').length;
  const flagsAmber = flags.filter(f => f.gravidade === 'amarelo').length;
  const aspectosOk = scenario.aspectos.filter(a => a.status === 'verde').length;
  const estouro_pct = ((e.valor_faturado - e.po_valor) / e.po_valor * 100).toFixed(2);
  const eventId = e.selas_id || '183604';

  return (
    <div>
      <SectionHeader 
        title="Visao geral da auditoria" 
        subtitle="Resumo executivo do evento" 
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        <KpiCard label="Aspectos" value={`${aspectosOk}/12`} sub="conformes" status="amarelo" />
        <KpiCard label="Alertas criticos" value={flagsRed} sub="exigem acao" status="vermelho" />
        <KpiCard label="Atencao" value={flagsAmber} sub="requerem revisao" status="amarelo" />
        <KpiCard label="Estouro de PO" value={`+${estouro_pct}%`} sub="R$ 28.500" status="vermelho" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
        <div onClick={() => onNavigate('pre-evento')} style={{
          background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`,
          borderRadius: 8, padding: 24, cursor: 'pointer',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <Clock size={20} color={COLORS.trueBlue} />
            <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.trueBlue, margin: 0 }}>Pre-evento - Regras de compliance</h3>
          </div>
          <div style={{ fontSize: 12, color: COLORS.textSecondary }}>
            Verificacao de compliance antes da realizacao
          </div>
        </div>
        <div onClick={() => onNavigate('pos-evento')} style={{
          background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`,
          borderRadius: 8, padding: 24, cursor: 'pointer',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <TrendingUp size={20} color={COLORS.trueBlue} />
            <h3 style={{ fontSize: 15, fontWeight: 600, color: COLORS.trueBlue, margin: 0 }}>Pos-evento - Fechamento financeiro</h3>
          </div>
          <div style={{ fontSize: 12, color: COLORS.textSecondary }}>
            Verificacao de valores e flags financeiras
          </div>
        </div>
      </div>

      <h3 style={{ fontSize: 13, fontWeight: 600, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 }}>
        Flags identificadas - Tratativas
      </h3>
      <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, overflow: 'hidden' }}>
        {flags.length > 0 ? flags.map((flag) => (
          <FlagRowInline
            key={flag.id}
            flag={flag}
            tratamentoStates={flagStates}
            onTreat={onTreatFlag}
            eventId={eventId}
          />
        )) : (
          <div style={{ padding: 24, textAlign: 'center', color: COLORS.textTertiary, fontSize: 13 }}>
            Nenhuma flag gerada ainda.
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APPLICATION
// ============================================================================

export default function App() {
  const [uiState, setUiState] = usePersistentState('auditflow:app', () => ({
    role: 'auditoria',
    activeView: 'inbox',
    agencyView: 'inbox',
    agencySelectedSelasId: null,
    agencyInitialSubTab: null,
    agencyCreateBlankEvent: false,
  }));
  const { scenario, loading, error } = useAuditData();
  const workflow = useAuditWorkflow();
  const activeAuditEventId = workflow.activeAuditEvent || scenario.evento?.selas_id || '183604';
  const liveAuditFlags = workflow.agencyFlags?.[activeAuditEventId] || [];
  const auditFlags = useMemo(() => {
    const merged = [...(scenario.flags || []), ...liveAuditFlags];
    const seen = new Set();
    return merged.filter((flag) => {
      const key = flag?.id || `${flag?.aspecto || ''}::${flag?.descricao || ''}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [scenario.flags, liveAuditFlags]);

  // Evento ativo no auditor (selecionado da inbox)
  const activeEvent = workflow.activeAuditEvent ? getEventById(workflow.activeAuditEvent) : null;

  const kpis = useMemo(() => {
    if (!scenario) return null;
    return {
      flags_total: auditFlags.length,
    };
  }, [scenario, auditFlags.length]);

  if (loading) return <div style={{ padding: 40, textAlign: 'center', fontFamily: fontStack }}>Carregando dados...</div>;
  if (error) return <div style={{ padding: 40, textAlign: 'center', color: COLORS.red, fontFamily: fontStack }}>Erro ao carregar dados.</div>;
  if (!scenario) return null;

  const handleOpenEvent = (selasId) => {
    workflow.openEventForAudit(selasId);
    setUiState((prev) => ({ ...prev, activeView: 'overview' }));
  };

  const setRole = (role) => setUiState((prev) => ({ ...prev, role }));
  const setActiveView = (activeView) => setUiState((prev) => ({ ...prev, activeView }));
  const setAgencyView = (agencyView) => setUiState((prev) => ({ ...prev, agencyView }));
  const setAgencySelectedSelasId = (agencySelectedSelasId) => setUiState((prev) => ({ ...prev, agencySelectedSelasId }));
  const setAgencyInitialSubTab = (agencyInitialSubTab) => setUiState((prev) => ({ ...prev, agencyInitialSubTab }));
  const setAgencyCreateBlankEvent = (agencyCreateBlankEvent) => setUiState((prev) => ({ ...prev, agencyCreateBlankEvent }));

  const handleBackToInbox = () => {
    workflow.setActiveAuditEvent(null);
    setActiveView('inbox');
  };

  const handleResetDemo = () => {
    clearStorageByPrefix('auditflow:');
    window.location.reload();
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', minHeight: '100vh',
      background: COLORS.trueBlue05, fontFamily: fontStack, color: COLORS.ink,
    }}>
      <TopNavbar currentRole={uiState.role} onRoleChange={(r) => { setRole(r); if (r === 'agencia') setAgencyView('inbox'); }} onResetDemo={handleResetDemo} />

      <div style={{ display: 'flex', flex: 1 }}>
        {uiState.role === 'auditoria' && (
          <Sidebar 
            active={uiState.activeView} 
            onChange={(view) => {
              if (view === 'inbox') handleBackToInbox();
              else setActiveView(view);
            }} 
            kpis={kpis} 
            eventId={activeEvent ? `SELAS ${activeEvent.selas_id}` : null}
            eventTitle={activeEvent?.titulo}
          />
        )}

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {uiState.role === 'auditoria' && uiState.activeView !== 'inbox' && <EventHeader evento={scenario.evento} />}

          <div style={{ padding: '32px 40px', flex: 1, position: 'relative' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${uiState.role}-${uiState.activeView}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {uiState.role === 'agencia' ? (
                   (() => (
                       <AgencyErrorBoundary>
                          {uiState.agencyView === 'inbox' ? (
                            <AgencyInbox
                       notifications={workflow.agencyNotifications}
                       onRespondNotification={(notif, responseText) => {
                        if (!notif?.selas_id || !notif?.flag?.id) return;
                        workflow.respondToFlag(notif.selas_id, notif.flag.id, responseText);
                      }}
                      onCreateNewEvent={() => {
                        setAgencySelectedSelasId(null);
                        setAgencyInitialSubTab(null);
                        setAgencyCreateBlankEvent(true);
                        setAgencyView('evento');
                      }}
                      onSelectEvent={(selasId) => {
                        setAgencySelectedSelasId(selasId);
                        setAgencyInitialSubTab(null);
                        setAgencyCreateBlankEvent(false);
                        setAgencyView('evento');
                      }}
                      onOpenTratativa={(payload) => {
                        // payload: { selasId, subTab }
                        setAgencySelectedSelasId(payload?.selasId || null);
                        setAgencyInitialSubTab(payload?.subTab || null);
                        setAgencyView('evento');
                      }}
                      onBackToInbox={() => setAgencyView('inbox')}
                    />
                          ) : (
                         <AgencyView
                                initialSelasId={uiState.agencySelectedSelasId}
                                initialSubTab={uiState.agencyInitialSubTab}
                                createBlankEvent={uiState.agencyCreateBlankEvent}
                                onAgencyFlagsChange={workflow.updateAgencyFlags}
                        onSubmitEvent={(selasId, payload) => {
                          workflow.submitEvent(selasId, payload);
                          setAgencySelectedSelasId(null);
                         setAgencyInitialSubTab(null);
                         setAgencyCreateBlankEvent(false);
                         setAgencyView('inbox');
                       }}
                     />
                          )}
                       </AgencyErrorBoundary>
                   ))()
                  ) : (
                  <>
                    {uiState.activeView === 'inbox' && (
                      <AuditorInbox events={workflow.inboxEvents} onOpenEvent={handleOpenEvent} />
                    )}
                      {uiState.activeView === 'overview' && <OverviewView scenario={scenario} flags={auditFlags} onNavigate={setActiveView} flagStates={workflow.flagStates} onTreatFlag={workflow.treatFlag} />}
                      {uiState.activeView === 'painel-auditoria' && (
                        (() => {
                          return (
                            <EventAuditPanel
                              evento={activeEvent || scenario.evento}
                               flags={auditFlags}
                               flagStates={workflow.flagStates}
                               onTreatFlag={workflow.treatFlag}
                               onGenerateFolhaDeRosto={() => setActiveView('folha-rosto')}
                            />
                         );
                       })()
                    )}
                    {uiState.activeView === 'documents' && <DocumentsView />}
                    {uiState.activeView === 'pre-evento' && (
                        <PreEventoView evento={activeEvent || scenario.evento} aspects={scenario.aspectos} flags={auditFlags} flagStates={workflow.flagStates} onTreatFlag={workflow.treatFlag} />
                     )}
                     {uiState.activeView === 'pos-evento' && (
                       <PosEventoView evento={activeEvent || scenario.evento} flags={auditFlags} flagStates={workflow.flagStates} onTreatFlag={workflow.treatFlag} />
                     )}
                    {uiState.activeView === 'hcps' && <HcpsView hcps={scenario.hcps} />}
                    {uiState.activeView === 'folha-rosto' && (
                      <FolhaDeRostoView
                        evento={activeEvent || scenario.evento}
                        flags={auditFlags}
                        creditNotesData={workflow.getCreditNotesTotal(workflow.activeAuditEvent || '183604')}
                      />
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
