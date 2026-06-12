import React from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { Inbox, Clock, PlayCircle, CheckCircle2, MapPin, Users, Banknote, ArrowRight, AlertTriangle, Calendar, FileText, Send, Building2, User, Package, Bell } from 'lucide-react';

const statusConfig = {
  realizado: { label: 'Realizado', color: COLORS.textSecondary, bg: COLORS.borderLight, icon: CheckCircle2, category: 'resolvido' },
  auditado: { label: 'Auditado', color: '#166534', bg: '#F0FDF4', icon: CheckCircle2, category: 'resolvido' },
  aprovado: { label: 'Aprovado', color: '#166534', bg: '#F0FDF4', icon: CheckCircle2, category: 'resolvido' },
  enviado_pagamento: { label: 'Enviado para pagamento', color: '#166534', bg: '#F0FDF4', icon: Send, category: 'resolvido' },
  pago: { label: 'Pago', color: '#166534', bg: '#F0FDF4', icon: CheckCircle2, category: 'resolvido' },
  encerrado: { label: 'Encerrado', color: '#166534', bg: '#F0FDF4', icon: CheckCircle2, category: 'resolvido' },

  aguardando_realizacao: { label: 'Aguardando realização', color: COLORS.textSecondary, bg: COLORS.borderLight, icon: Calendar, category: 'nao_ocorrido' },
  pre_evento_revisao: { label: 'Pré-evento em revisão', color: COLORS.trueBlue, bg: COLORS.trueBlue05, icon: Clock, category: 'nao_ocorrido' },
  pendencia_compliance: { label: 'Pendência de compliance', color: COLORS.amber, bg: COLORS.amberBg, icon: AlertTriangle, category: 'nao_ocorrido' },
  aguardando_local: { label: 'Aguardando definição de local', color: COLORS.amber, bg: COLORS.amberBg, icon: MapPin, category: 'nao_ocorrido' },
  aguardando_pauta: { label: 'Aguardando pauta', color: COLORS.amber, bg: COLORS.amberBg, icon: Calendar, category: 'nao_ocorrido' },
  aguardando_aprovacao_previa: { label: 'Aguardando aprovação prévia', color: COLORS.amber, bg: COLORS.amberBg, icon: Clock, category: 'nao_ocorrido' },

  documentos_recebidos: { label: 'Documentos recebidos', color: COLORS.trueBlue, bg: COLORS.trueBlue05, icon: FileText, category: 'documentos' },
  em_auditoria: { label: 'Em auditoria pelo requisitante', color: COLORS.trueBlue, bg: COLORS.trueBlue05, icon: PlayCircle, category: 'documentos' },
  flags_pendentes: { label: 'Com flags pendentes', color: COLORS.red, bg: COLORS.redBg, icon: AlertTriangle, category: 'documentos' },
  aguardando_resposta_agencia: { label: 'Aguardando resposta da agência', color: COLORS.amber, bg: COLORS.amberBg, icon: Clock, category: 'documentos' },
  aguardando_nota_credito: { label: 'Aguardando nota de crédito', color: COLORS.amber, bg: COLORS.amberBg, icon: Clock, category: 'documentos' },
  aprovado_pagamento: { label: 'Aprovado para pagamento', color: '#166534', bg: '#F0FDF4', icon: CheckCircle2, category: 'documentos' },
  reprovado: { label: 'Reprovado / Devolvido', color: COLORS.red, bg: COLORS.redBg, icon: AlertTriangle, category: 'documentos' },

  aguardando_revisao: { label: 'Aguardando revisão', color: COLORS.amber, bg: COLORS.amberBg, icon: Clock, category: 'documentos' },
  finalizado: { label: 'Finalizado', color: '#166534', bg: '#F0FDF4', icon: CheckCircle2, category: 'resolvido' },
};

const categoryConfig = {
  resolvido: { label: 'Resolvido', description: 'Eventos auditados e aprovados' },
  nao_ocorrido: { label: 'Não Ocorrido', description: 'Eventos agendados pendentes' },
  documentos: { label: 'Aguardando Auditoria', description: 'Eventos com documentos recebidos' },
};

const EventCard = ({ ev, onOpenEvent }) => {
  const cfg = statusConfig[ev.workflowStatus] || statusConfig.documentos_recebidos;
  const StatusIcon = cfg.icon;
  const flagsCount = ev.flags_count || 0;

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  return (
    <div
      onClick={() => onOpenEvent(ev.selas_id)}
      style={{
        background: COLORS.snowWhite,
        border: `1px solid ${COLORS.borderSoft}`,
        borderRadius: 12,
        padding: 24,
        marginBottom: 12,
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        borderLeft: `4px solid ${cfg.color}`,
      }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 10, background: cfg.bg, color: cfg.color, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              <StatusIcon size={12} /> {cfg.label}
            </span>
            <span style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 600 }}>ID {ev.selas_id}</span>
            <span style={{ fontSize: 11, color: COLORS.textSecondary }}>{ev.tipo_label}</span>
            {flagsCount > 0 && (
              <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: COLORS.redBg, color: COLORS.red, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                <AlertTriangle size={10} /> {flagsCount} flag{flagsCount > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.ink, margin: '0 0 10px' }}>{ev.titulo}</h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {['documentos_recebidos', 'flags_pendentes', 'aguardando_resposta_agencia'].includes(ev.workflowStatus) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: COLORS.amber, fontWeight: 600, background: COLORS.amberBg, padding: '6px 12px', borderRadius: 6 }}>
              <Bell size={14} /> Ação necessária
            </div>
          )}
          <ArrowRight size={20} color={COLORS.textTertiary} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Building2 size={11} /> Centro de custo
          </div>
          <div style={{ fontSize: 12, color: COLORS.ink, fontWeight: 600 }}>{ev.centro_custo}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <User size={11} /> Requisitante
          </div>
          <div style={{ fontSize: 12, color: COLORS.ink, fontWeight: 600 }}>{ev.requisitor}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Users size={11} /> Agência logística
          </div>
          <div style={{ fontSize: 12, color: COLORS.ink, fontWeight: 600 }}>{ev.agencia.nome}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Calendar size={11} /> Data do evento
          </div>
          <div style={{ fontSize: 12, color: COLORS.ink, fontWeight: 600 }}>{formatDate(ev.data_inicio)}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4 }}>Valor total submetido</div>
          <div style={{ fontSize: 14, color: COLORS.red, fontWeight: 700 }}>
            {ev.valor_submetido ? `R$ ${ev.valor_submetido.toLocaleString('pt-BR')}` : '—'}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4 }}>Docs enviados pela agência</div>
          <div style={{ fontSize: 12, color: COLORS.ink, fontWeight: 600 }}>{formatDate(ev.data_documentos_enviados) || 'Pendente'}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: COLORS.textTertiary, marginBottom: 4 }}>Próxima ação esperada</div>
          <div style={{ fontSize: 12, color: COLORS.trueBlue, fontWeight: 600 }}>{ev.proxima_acao}</div>
        </div>
      </div>

      <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between', fontSize: 11, color: COLORS.textTertiary }}>
        <span><MapPin size={11} /> {ev.local.nome} — {ev.local.cidade}/{ev.local.uf}</span>
        <span><Users size={11} /> {ev.n_convidados} convidados · {ev.n_confirmados} confirmados</span>
      </div>
    </div>
  );
};

const AuditorInbox = ({ events, onOpenEvent }) => {
  const getCategory = (status) => {
    const cfg = statusConfig[status];
    return cfg?.category || 'documentos';
  };

  const resolvido = events.filter(e => getCategory(e.workflowStatus) === 'resolvido');
  const naoOcorrido = events.filter(e => getCategory(e.workflowStatus) === 'nao_ocorrido');
  const documentos = events.filter(e => getCategory(e.workflowStatus) === 'documentos');

  const pending = documentos.filter(e => ['documentos_recebidos', 'flags_pendentes', 'aguardando_resposta_agencia'].includes(e.workflowStatus)).length;
  const inProgress = documentos.filter(e => e.workflowStatus === 'em_auditoria').length;
  const done = resolvido.length;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: COLORS.ink, margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Inbox size={24} color={COLORS.trueBlue} /> Inbox de Auditoria
          </h1>
          <p style={{ fontSize: 14, color: COLORS.textSecondary, margin: 0 }}>
            {events.length} eventos · {pending} pendentes · {inProgress} em auditoria
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Aguardando Auditoria', value: documentos.length, color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
          { label: 'Em Auditoria', value: inProgress, color: COLORS.amber, bg: COLORS.amberBg },
          { label: 'Pendentes de ação', value: pending, color: COLORS.red, bg: COLORS.redBg },
          { label: 'Resolvidos', value: done, color: '#166534', bg: '#F0FDF4' },
        ].map(kpi => (
          <div key={kpi.label} style={{ padding: 20, background: kpi.bg, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: kpi.color }}>{kpi.value}</div>
            <div style={{ fontSize: 12, color: kpi.color, fontWeight: 600 }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      {documentos.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `2px solid ${COLORS.trueBlue}` }}>
            <FileText size={18} color={COLORS.trueBlue} />
            <h2 style={{ fontSize: 16, fontWeight: 700, color: COLORS.trueBlue, margin: 0 }}>Aguardando Auditoria ({documentos.length})</h2>
          </div>
          {documentos.map(ev => <EventCard key={ev.selas_id} ev={ev} onOpenEvent={onOpenEvent} />)}
        </div>
      )}

      {naoOcorrido.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `2px solid ${COLORS.amber}` }}>
            <Calendar size={18} color={COLORS.amber} />
            <h2 style={{ fontSize: 16, fontWeight: 700, color: COLORS.amber, margin: 0 }}>Eventos Futuros ({naoOcorrido.length})</h2>
          </div>
          {naoOcorrido.map(ev => <EventCard key={ev.selas_id} ev={ev} onOpenEvent={onOpenEvent} />)}
        </div>
      )}

      {resolvido.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `2px solid #166534` }}>
            <CheckCircle2 size={18} color="#166534" />
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#166534', margin: 0 }}>Histórico ({resolvido.length})</h2>
          </div>
          {resolvido.map(ev => <EventCard key={ev.selas_id} ev={ev} onOpenEvent={onOpenEvent} />)}
        </div>
      )}

      {events.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60, background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
          <Inbox size={48} color={COLORS.textTertiary} style={{ marginBottom: 16 }} />
          <div style={{ fontSize: 16, fontWeight: 600, color: COLORS.textSecondary }}>Nenhum evento na inbox</div>
          <div style={{ fontSize: 13, color: COLORS.textTertiary, marginTop: 4 }}>Eventos submetidos pelas agências aparecerão aqui.</div>
        </div>
      )}
    </div>
  );
};

export default AuditorInbox;
