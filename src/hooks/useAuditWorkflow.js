import { useMemo, useCallback } from 'react';
import { MOCK_EVENTS } from '../data/mockEvents';
import { usePersistentState } from './usePersistentState';

export const useAuditWorkflow = () => {
  const buildDefaultState = () => {
    const eventStates = {};

    MOCK_EVENTS.forEach((ev) => {
      if (ev.selas_id === '183604') {
        eventStates[ev.selas_id] = { status: 'em_auditoria', submittedAt: '2026-02-10T14:30:00' };
      }
      if (ev.selas_id === '184201') {
        eventStates[ev.selas_id] = { status: 'aguardando_revisao', submittedAt: '2026-03-20T09:15:00' };
      }
    });

    return {
      eventStates,
      flagStates: {},
      agencyFlags: {},
      agencyNotifications: [],
      creditNotes: {},
      betaSelasStates: {},
      activeAuditEvent: null,
      agencySubmissions: {},
    };
  };

  const [state, setState, resetState] = usePersistentState('auditflow:workflow', buildDefaultState);

  const updateSlice = useCallback((slice, updater) => {
    setState((prev) => {
      const current = prev?.[slice] || {};
      return {
        ...prev,
        [slice]: typeof updater === 'function' ? updater(current) : updater,
      };
    });
  }, [setState]);

  const setEventStates = useCallback((updater) => updateSlice('eventStates', updater), [updateSlice]);
  const setFlagStates = useCallback((updater) => updateSlice('flagStates', updater), [updateSlice]);
  const setAgencyFlags = useCallback((updater) => updateSlice('agencyFlags', updater), [updateSlice]);
  const setAgencyNotifications = useCallback((updater) => updateSlice('agencyNotifications', updater), [updateSlice]);
  const setCreditNotes = useCallback((updater) => updateSlice('creditNotes', updater), [updateSlice]);
  const setBetaSelasStates = useCallback((updater) => updateSlice('betaSelasStates', updater), [updateSlice]);
  const setAgencySubmissions = useCallback((updater) => updateSlice('agencySubmissions', updater), [updateSlice]);

  const setActiveAuditEvent = useCallback((updater) => {
    setState((prev) => ({
      ...prev,
      activeAuditEvent: typeof updater === 'function' ? updater(prev?.activeAuditEvent) : updater,
    }));
  }, [setState]);

  const respondToFlag = useCallback((eventId, flagId, responseText) => {
    const key = `${eventId}::${flagId}`;
    setFlagStates((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || {}),
        agencyResponse: {
          text: responseText,
          respondedAt: new Date().toISOString(),
          respondedBy: 'AGENCY',
        },
      },
    }));

    setAgencyNotifications((prev) => prev.map((notif) => (
      notif.selas_id === eventId && notif.flag?.id === flagId
        ? { ...notif, status: 'respondida', agencyResponse: responseText, respondedAt: new Date().toISOString() }
        : notif
    )));
  }, [setAgencyNotifications, setFlagStates]);

  const submitEvent = useCallback((selasId, payload = {}) => {
    setAgencySubmissions((prev) => ({
      ...prev,
      [selasId]: {
        ...(prev[selasId] || {}),
        ...payload,
        submittedAt: new Date().toISOString(),
      },
    }));
    setEventStates((prev) => ({
      ...prev,
      [selasId]: {
        status: 'aguardando_revisao',
        submittedAt: new Date().toISOString(),
      },
    }));
  }, [setAgencySubmissions, setEventStates]);

  const updateAgencyFlags = useCallback((eventId, flags = []) => {
    if (!eventId) return;
    setAgencyFlags((prev) => ({
      ...prev,
      [eventId]: flags,
    }));
  }, [setAgencyFlags]);

  const openEventForAudit = useCallback((selasId) => {
    setActiveAuditEvent(selasId);
    setEventStates((prev) => ({
      ...prev,
      [selasId]: { ...prev[selasId], status: 'em_auditoria' },
    }));
  }, [setActiveAuditEvent, setEventStates]);

  const treatFlag = useCallback((eventId, flagId, action, payload = {}) => {
    const key = `${eventId}::${flagId}`;
    setFlagStates((prev) => ({
      ...prev,
      [key]: {
        action,
        ...(payload?._meta || {}),
        ...payload,
        treatedAt: new Date().toISOString(),
        treatedBy: 'WPQU',
      },
    }));

    setAgencyNotifications((prev) => {
      const nextItem = {
        id: `NTF::${eventId}::${flagId}`,
        status: 'pendente_resposta',
        selas_id: eventId,
        titulo: `Tratativa pendente: ${flagId}`,
        mensagem: payload.justificativa || 'O auditor solicitou retorno sobre esta flag.',
        pergunta_auditor: payload.justificativa || null,
        flag: { id: flagId, aspecto: payload.aspecto || 'A04', gravidade: 'amarelo', descricao: payload.flagDescricao || 'Flag', evidencia: payload.evidencia || null },
        tratativas: [action],
        data: new Date(payload.treatedAt || Date.now()).toLocaleString('pt-BR'),
        data_evento: null,
        local: null,
      };

      const withoutCurrent = prev.filter((notif) => notif.id !== nextItem.id);
      return [nextItem, ...withoutCurrent];
    });

    if (action === 'nota_credito' && payload.valor) {
      setCreditNotes((prev) => ({
        ...prev,
        [eventId]: [
          ...(prev[eventId] || []),
          {
            id: `NC-${Date.now()}`,
            flagId,
            valor: payload.valor,
            descricao: payload.descricao || '',
            evidencia: payload.evidencia || '',
            criadoEm: new Date().toISOString(),
          },
        ],
      }));
    }
  }, [setAgencyNotifications, setCreditNotes, setFlagStates]);

  const approveBetaSelas = useCallback((eventId, overrides = []) => {
    setBetaSelasStates((prev) => ({
      ...prev,
      [eventId]: {
        approved: true,
        approvedAt: new Date().toISOString(),
        approvedBy: 'WPQU',
        overrides,
      },
    }));
  }, [setBetaSelasStates]);

  const finalizeAudit = useCallback((eventId) => {
    setEventStates((prev) => ({
      ...prev,
      [eventId]: { ...prev[eventId], status: 'finalizado', finalizedAt: new Date().toISOString() },
    }));
  }, [setEventStates]);

  const getFinalizationStatus = useCallback((eventId, flags) => {
    const redFlags = flags.filter((f) => f.gravidade === 'vermelho');
    const amberFlags = flags.filter((f) => f.gravidade === 'amarelo');

    const redResolved = redFlags.every((f) => {
      const current = state.flagStates[`${eventId}::${f.id}`];
      return current && ['aprovar', 'excecao', 'nota_credito', 'rejeitar'].includes(current.action);
    });

    const amberResolved = amberFlags.every((f) => {
      const current = state.flagStates[`${eventId}::${f.id}`];
      return current && current.action;
    });

    const betaApproved = state.betaSelasStates[eventId]?.approved === true;

    return {
      redTotal: redFlags.length,
      redResolved: redFlags.filter((f) => state.flagStates[`${eventId}::${f.id}`]?.action).length,
      amberTotal: amberFlags.length,
      amberResolved: amberFlags.filter((f) => state.flagStates[`${eventId}::${f.id}`]?.action).length,
      betaApproved,
      canFinalize: redResolved && amberResolved && betaApproved,
    };
  }, [state.flagStates, state.betaSelasStates]);

  const inboxEvents = useMemo(() => {
    return MOCK_EVENTS
      .filter((ev) => state.eventStates[ev.selas_id])
      .map((ev) => ({
        ...ev,
        workflowStatus: state.eventStates[ev.selas_id]?.status,
        submittedAt: state.eventStates[ev.selas_id]?.submittedAt,
      }))
      .sort((a, b) => {
        const order = { aguardando_revisao: 0, em_auditoria: 1, finalizado: 2 };
        return (order[a.workflowStatus] ?? 9) - (order[b.workflowStatus] ?? 9);
      });
  }, [state.eventStates]);

  const getCreditNotesTotal = useCallback((eventId) => {
    const notes = state.creditNotes[eventId] || [];
    return {
      count: notes.length,
      total: notes.reduce((sum, n) => sum + n.valor, 0),
      notes,
    };
  }, [state.creditNotes]);

  const resetWorkflow = useCallback(() => {
    resetState();
  }, [resetState]);

  return {
    eventStates: state.eventStates,
    flagStates: state.flagStates,
    agencyFlags: state.agencyFlags,
    agencyNotifications: state.agencyNotifications,
    activeAuditEvent: state.activeAuditEvent,
    inboxEvents,
    agencySubmissions: state.agencySubmissions,
    submitEvent,
    respondToFlag,
    openEventForAudit,
    setActiveAuditEvent,
    treatFlag,
    approveBetaSelas,
    finalizeAudit,
    getFinalizationStatus,
    getCreditNotesTotal,
    updateAgencyFlags,
    betaSelasStates: state.betaSelasStates,
    creditNotes: state.creditNotes,
    resetWorkflow,
  };
};
