import React, { useMemo, useState } from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { Inbox, Bell, Clock, CheckCircle2, AlertTriangle, MessageSquare, FileText, Send, ArrowRight, Calendar, MapPin, Search, UploadCloud } from 'lucide-react';
import { MOCK_EVENTS } from '../../data/mockEvents';

const statusConfig = {
  pendente_resposta: { label: 'Aguardando sua resposta', color: COLORS.red, bg: COLORS.redBg, icon: AlertTriangle, category: 'acao' },
  aguardando_documento: { label: 'Documento solicitado', color: COLORS.amber, bg: COLORS.amberBg, icon: FileText, category: 'acao' },
  aguardando_esclarecimento: { label: 'Esclarecimento pendente', color: COLORS.amber, bg: COLORS.amberBg, icon: MessageSquare, category: 'acao' },
  aguardando_ajuste: { label: 'Ajuste de valor', color: COLORS.amber, bg: COLORS.amberBg, icon: Clock, category: 'acao' },
  nota_credito_solicitada: { label: 'Nota de credito solicitada', color: '#7C3AED', bg: '#F5F3FF', icon: FileText, category: 'acao' },

  em_analise: { label: 'Em analise pelo auditor', color: COLORS.trueBlue, bg: COLORS.trueBlue05, icon: Clock, category: 'progresso' },
  aprovado_pagamento: { label: 'Aprovado para pagamento', color: '#166534', bg: '#F0FDF4', icon: CheckCircle2, category: 'resolvido' },
  pago: { label: 'Pago', color: '#166534', bg: '#F0FDF4', icon: CheckCircle2, category: 'resolvido' },
  reprovado: { label: 'Reprovado / Devolvido', color: COLORS.red, bg: COLORS.redBg, icon: AlertTriangle, category: 'resolvido' },
  encerrado: { label: 'Encerrado', color: '#166534', bg: '#F0FDF4', icon: CheckCircle2, category: 'resolvido' },
};

const NotificationCard = ({ notif, onOpen }) => {
  const cfg = statusConfig[notif.status] || statusConfig.em_analise;
  const StatusIcon = cfg.icon;

  return (
    <div onClick={() => onOpen(notif)}
      style={{
        background: COLORS.snowWhite,
        border: `1px solid ${COLORS.borderSoft}`,
        borderRadius: 12,
        padding: 20,
        marginBottom: 12,
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        borderLeft: `4px solid ${cfg.color}`,
      }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 10, background: cfg.bg, color: cfg.color, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
            <StatusIcon size={11} /> {cfg.label}
          </span>
          <span style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 600 }}>SELAS {notif.selas_id}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {cfg.category === 'acao' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: COLORS.red, fontWeight: 700, background: COLORS.redBg, padding: '4px 10px', borderRadius: 6 }}>
              <Bell size={12} /> Responda
            </div>
          )}
          <span style={{ fontSize: 11, color: COLORS.textTertiary }}>{notif.data}</span>
          <ArrowRight size={16} color={COLORS.textTertiary} />
        </div>
      </div>

      <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink, margin: '0 0 8px' }}>{notif.titulo}</h3>
      {notif.evento_titulo && (
        <div style={{ fontSize: 12, color: COLORS.textTertiary, fontWeight: 700, marginBottom: 8 }}>
          Evento: {notif.evento_titulo}
        </div>
      )}
      <p style={{ fontSize: 12, color: COLORS.textSecondary, margin: '0 0 12px', lineHeight: 1.5 }}>{notif.mensagem}</p>

      {notif.tratativas && notif.tratativas.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          {notif.tratativas.map((t, i) => (
            <span key={i} style={{ fontSize: 10, padding: '2px 8px', borderRadius: 8, background: COLORS.trueBlue05, color: COLORS.trueBlue, fontWeight: 600 }}>
              {t}
            </span>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTop: `1px solid ${COLORS.borderSoft}`, fontSize: 11, color: COLORS.textTertiary }}>
        <span><MapPin size={10} /> {notif.local}</span>
        <span><Calendar size={10} /> {notif.data_evento}</span>
      </div>
    </div>
  );
};

const TreatmentDetailPanel = ({ notif, onBack, onRespond }) => {
  const [response, setResponse] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const cfg = statusConfig[notif.status] || statusConfig.em_analise;

  const handleSubmit = () => {
    if (!response.trim()) return;
    setSubmitted(true);
    onRespond && onRespond(notif.id, response);
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: COLORS.trueBlue, fontWeight: 600, marginBottom: 24, padding: '8px 0', fontFamily: fontStack }}>
        ← Voltar para inbox
      </button>

      <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 12, padding: 28, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingBottom: 16, borderBottom: `1px solid ${COLORS.borderSoft}` }}>
          <span style={{ fontSize: 11, padding: '4px 12px', borderRadius: 10, background: cfg.bg, color: cfg.color, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
            {cfg.label}
          </span>
          <span style={{ fontSize: 13, color: COLORS.textTertiary, fontWeight: 600 }}>SELAS {notif.selas_id}</span>
        </div>

        <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.ink, margin: '0 0 8px' }}>{notif.titulo}</h2>
        <p style={{ fontSize: 14, color: COLORS.textSecondary, margin: '0 0 20px', lineHeight: 1.6 }}>{notif.mensagem}</p>

        <div style={{ background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <h4 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Flag identificada</h4>
          <div style={{ fontSize: 13, color: COLORS.ink }}>
            <strong>{notif.flag?.id}</strong> · {notif.flag?.aspecto} · {notif.flag?.gravidade === 'vermelho' ? 'Critica' : 'Atencao'}
          </div>
          <div style={{ fontSize: 13, color: COLORS.ink, marginTop: 4 }}>{notif.flag?.descricao}</div>
          {notif.flag?.evidencia && (
            <div style={{ fontSize: 11, color: COLORS.textTertiary, marginTop: 4 }}>Evidencia: {notif.flag.evidencia}</div>
          )}
        </div>

        {notif.pergunta_auditor && (
          <div style={{ background: COLORS.amberBg, border: `1px solid ${COLORS.amberBorder}`, borderRadius: 8, padding: 16, marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', marginBottom: 8 }}>
              <MessageSquare size={14} color={COLORS.amber} style={{ marginTop: 2 }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.amber, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pergunta do auditor</span>
            </div>
            <p style={{ fontSize: 13, color: COLORS.ink, margin: 0, fontStyle: 'italic' }}>"{notif.pergunta_auditor}"</p>
          </div>
        )}

        {!submitted ? (
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: COLORS.ink, display: 'block', marginBottom: 8 }}>Sua resposta</label>
            <textarea
              value={response}
              onChange={e => setResponse(e.target.value)}
              placeholder="Digite sua resposta, justificativa ou informacao adicional..."
              style={{
                width: '100%', minHeight: 120, padding: '12px 14px',
                border: `1px solid ${COLORS.borderMid}`, borderRadius: 8, fontSize: 13,
                fontFamily: fontStack, outline: 'none', resize: 'vertical',
                color: COLORS.ink
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
              <button style={{ padding: '10px 20px', background: 'none', color: COLORS.textSecondary, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: fontStack }}>
                Cancelar
              </button>
              <button onClick={handleSubmit} disabled={!response.trim()} style={{ padding: '10px 20px', background: response.trim() ? COLORS.trueBlue : COLORS.borderSoft, color: COLORS.snowWhite, border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: response.trim() ? 'pointer' : 'not-allowed', fontFamily: fontStack }}>
                <Send size={13} style={{ display: 'inline', marginRight: 6 }} /> Enviar resposta
              </button>
            </div>
          </div>
        ) : (
          <div style={{ background: COLORS.greenBg, border: `1px solid ${COLORS.greenBorder}`, borderRadius: 8, padding: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 size={20} color={COLORS.green} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.green }}>Resposta enviada com sucesso</div>
              <div style={{ fontSize: 12, color: COLORS.textSecondary }}>O auditor sera notificado sobre sua resposta.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const AgencyInbox = ({ onSelectEvent, onOpenTratativa, onBackToInbox, notifications: notificationsProp = null, onRespondNotification, onCreateNewEvent }) => {
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const eventsById = useMemo(() => {
    const m = {};
    for (const ev of MOCK_EVENTS) m[ev.selas_id] = ev;
    return m;
  }, []);

  const getTargetSubTabForNotif = (notif) => {
    const asp = notif?.flag?.aspecto;
    // Mapeamento simples para levar o usuario direto ao ponto mais provavel de ajuste.
    if (asp === 'A04b') return 'hotel';
    if (asp === 'A04') return 'aereo';
    if (asp === 'A05b' || asp === 'A05c') return 'food_event';
    return 'folhas';
  };

  const notificationsRaw = Array.isArray(notificationsProp) ? notificationsProp : [];

  const notificationsEnriched = notificationsRaw.map(n => ({
    ...n,
    evento_titulo: eventsById[n.selas_id]?.titulo || null,
  }));

  if (selectedNotif) {
    return (
      <TreatmentDetailPanel
        notif={selectedNotif}
        onBack={() => setSelectedNotif(null)}
        onRespond={(id, resp) => {
          if (onRespondNotification) onRespondNotification(selectedNotif, resp);
          else console.log('Response:', id, resp);
        }}
      />
    );
  }

  const acao = notificationsEnriched.filter(n => statusConfig[n.status]?.category === 'acao');
  const progresso = notificationsEnriched.filter(n => statusConfig[n.status]?.category === 'progresso');
  const resolvido = notificationsEnriched.filter(n => statusConfig[n.status]?.category === 'resolvido');

  const pendingEvents = MOCK_EVENTS.map(e => ({
    selas_id: e.selas_id,
    titulo: e.titulo,
    data_evento: e.data_inicio,
    local: e.local ? `${e.local.nome} - ${e.local.cidade}/${e.local.uf}` : 'Local a definir',
    status: 'pendente_envio'
  }));

  const filteredEvents = pendingEvents.filter(e => 
    e.selas_id.includes(searchTerm) || e.titulo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: COLORS.ink, margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Inbox size={24} color={COLORS.trueBlue} /> Portal da Agencia
          </h1>
          <p style={{ fontSize: 14, color: COLORS.textSecondary, margin: 0 }}>
            Envie documentos de eventos realizados ou trate pendencias da auditoria.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => onCreateNewEvent && onCreateNewEvent()}
            style={{
              padding: '10px 14px',
              background: COLORS.snowWhite,
              color: COLORS.trueBlue,
              border: `1px solid ${COLORS.trueBlue}`,
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: fontStack,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              whiteSpace: 'nowrap'
            }}
          >
            <UploadCloud size={16} /> Novo evento
          </button>
        </div>
      </div>

      <div style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.ink, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <UploadCloud size={20} color={COLORS.trueBlue} />
          Eventos Pendentes de Envio
        </h2>
        
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <Search size={18} color={COLORS.textTertiary} style={{ position: 'absolute', left: 16, top: 14 }} />
          <input 
            type="text" 
            placeholder="Buscar por ID Celas ou Nome do Evento..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '12px 16px 12px 42px', 
              borderRadius: 8, 
              border: `1px solid ${COLORS.borderSoft}`,
              fontSize: 14,
              fontFamily: fontStack,
              outline: 'none',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              boxSizing: 'border-box'
            }} 
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
          {filteredEvents.map(evento => (
            <div 
              key={evento.selas_id}
              onClick={() => onSelectEvent(evento.selas_id)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '16px 24px',
                background: COLORS.snowWhite,
                border: `1px solid ${COLORS.borderSoft}`,
                borderRadius: 8,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = COLORS.trueBlue; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.borderSoft; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, background: COLORS.trueBlue05, padding: '2px 8px', borderRadius: 4 }}>
                    SELAS {evento.selas_id}
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 700, color: COLORS.ink }}>{evento.titulo}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12, color: COLORS.textTertiary }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={12} /> {evento.data_evento}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} /> {evento.local}</span>
                </div>
              </div>
              <div>
                <button style={{
                  padding: '8px 16px',
                  background: COLORS.trueBlue,
                  color: COLORS.snowWhite,
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: fontStack
                }}>
                  <UploadCloud size={14} /> Enviar Documentos
                </button>
              </div>
            </div>
          ))}
          {filteredEvents.length === 0 && (
            <div style={{ padding: 24, textAlign: 'center', color: COLORS.textSecondary, background: COLORS.snowWhite, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}` }}>
              Nenhum evento pendente encontrado.
            </div>
          )}
        </div>
      </div>

      <hr style={{ border: 'none', borderTop: `1px solid ${COLORS.borderSoft}`, margin: '40px 0' }} />

      <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.ink, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Bell size={20} color={COLORS.red} />
        Tratativas da Auditoria
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Requer atencao', value: acao.length, color: COLORS.red, bg: COLORS.redBg },
          { label: 'Em analise', value: progresso.length, color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
          { label: 'Documento solicitado', value: notificationsEnriched.filter(n => n.status === 'aguardando_documento').length, color: COLORS.amber, bg: COLORS.amberBg },
          { label: 'Concluidos', value: resolvido.length, color: '#166534', bg: '#F0FDF4' },
        ].map(kpi => (
          <div key={kpi.label} style={{ padding: 20, background: kpi.bg, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: kpi.color }}>{kpi.value}</div>
            <div style={{ fontSize: 12, color: kpi.color, fontWeight: 600 }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      {acao.length > 0 ? (
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `2px solid ${COLORS.red}` }}>
            <Bell size={18} color={COLORS.red} />
            <h2 style={{ fontSize: 16, fontWeight: 700, color: COLORS.red, margin: 0 }}>Requer sua atencao ({acao.length})</h2>
          </div>
          {acao.map(n => (
            <NotificationCard
              key={n.id}
              notif={n}
              onOpen={(notif) => {
                if (onOpenTratativa) {
                  onOpenTratativa({ selasId: notif.selas_id, subTab: getTargetSubTabForNotif(notif) });
                  return;
                }
                setSelectedNotif(notif);
              }}
            />
          ))}
        </div>
      ) : (
        <div style={{ marginBottom: 32, padding: 24, background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}`, textAlign: 'center', color: COLORS.textTertiary }}>
          Nenhuma notificação de tratativa ainda.
        </div>
      )}

      {progresso.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `2px solid ${COLORS.trueBlue}` }}>
            <Clock size={18} color={COLORS.trueBlue} />
            <h2 style={{ fontSize: 16, fontWeight: 700, color: COLORS.trueBlue, margin: 0 }}>Em analise ({progresso.length})</h2>
          </div>
          {progresso.map(n => (
            <NotificationCard
              key={n.id}
              notif={n}
              onOpen={(notif) => {
                if (onOpenTratativa) {
                  onOpenTratativa({ selasId: notif.selas_id, subTab: getTargetSubTabForNotif(notif) });
                  return;
                }
                setSelectedNotif(notif);
              }}
            />
          ))}
        </div>
      )}

      {resolvido.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `2px solid #166534` }}>
            <CheckCircle2 size={18} color="#166534" />
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#166534', margin: 0 }}>Historico ({resolvido.length})</h2>
          </div>
          {resolvido.map(n => (
            <NotificationCard
              key={n.id}
              notif={n}
              onOpen={(notif) => {
                if (onOpenTratativa) {
                  onOpenTratativa({ selasId: notif.selas_id, subTab: getTargetSubTabForNotif(notif) });
                  return;
                }
                setSelectedNotif(notif);
              }}
            />
          ))}
        </div>
      )}

      {notificationsEnriched.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60, background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
          <Inbox size={48} color={COLORS.textTertiary} style={{ marginBottom: 16 }} />
          <div style={{ fontSize: 16, fontWeight: 600, color: COLORS.textSecondary }}>Nenhuma notificacao</div>
          <div style={{ fontSize: 13, color: COLORS.textTertiary, marginTop: 4 }}>Notificacoes do auditor aparecerao aqui.</div>
        </div>
      )}
    </div>
  );
};

export default AgencyInbox;
