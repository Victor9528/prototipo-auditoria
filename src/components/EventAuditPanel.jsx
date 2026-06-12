import React, { useState, useMemo } from 'react';
import { COLORS, fontStack } from '../styles/theme';
import {
  AlertTriangle, AlertCircle, CheckCircle2, FileText, DollarSign,
  Calendar, Users, Building2, Package, TrendingUp,
  Plane, Hotel, UtensilsCrossed, Truck, Receipt, CreditCard,
  ShieldCheck, Clock, FolderOpen, ChevronDown, X
} from 'lucide-react';
import StatusDot from './StatusDot';
import FlagChat from './auditor/FlagChat';
import SectionHeader from './SectionHeader';

const ACTIONS = [
  { id: 'aprovar', label: 'Aprovar justificativa', icon: CheckCircle2, color: '#166534', bg: '#F0FDF4' },
  { id: 'esclarecimento', label: 'Solicitar mais informacoes', icon: CheckCircle2, color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
  { id: 'pedir_documento', label: 'Solicitar novo documento', icon: FileText, color: '#7C3AED', bg: '#F5F3FF' },
  { id: 'pergunta_agencia', label: 'Enviar pergunta para agencia', icon: CheckCircle2, color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
  { id: 'ajuste_valor', label: 'Solicitar ajuste de valor', icon: DollarSign, color: COLORS.amber, bg: COLORS.amberBg },
  { id: 'nota_credito', label: 'Solicitar nota de credito', icon: CreditCard, color: '#7C3AED', bg: '#F5F3FF' },
  { id: 'rejeitar', label: 'Rejeitar cobranca', icon: X, color: COLORS.red, bg: COLORS.redBg },
  { id: 'aprovar_pagamento', label: 'Aprovar para pagamento', icon: CheckCircle2, color: '#166534', bg: '#F0FDF4' },
];

const FlagRowInline = ({ flag, tratamentoStates, onTreat, eventId }) => {
  const [showActions, setShowActions] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
  const [formData, setFormData] = useState({ justificativa: '', valor: '', descricao: '' });
  const [showChat, setShowChat] = useState(false);

  const key = `${eventId}::${flag.id}`;
  const treatmentState = tratamentoStates?.[key];
  const isTreated = !!treatmentState;
  const treatmentAction = isTreated ? ACTIONS.find(a => a.id === treatmentState.action) : null;

  const color = flag.gravidade === 'vermelho' ? COLORS.red : COLORS.amber;
  const bg = flag.gravidade === 'vermelho' ? COLORS.redBg : COLORS.amberBg;

  const handleSubmit = () => {
    if (!activeAction) return;
    const payload = {};
    const needsJust = ['aprovar', 'esclarecimento', 'pedir_documento', 'pergunta_agencia', 'ajuste_valor', 'rejeitar', 'aprovar_pagamento'];
    if (needsJust.includes(activeAction)) payload.justificativa = formData.justificativa;
    if (['nota_credito', 'ajuste_valor'].includes(activeAction)) { payload.valor = Number(formData.valor); payload.descricao = formData.descricao; }
    onTreat(eventId, flag.id, activeAction, payload);
    setActiveAction(null);
    setFormData({ justificativa: '', valor: '', descricao: '' });
  };

  return (
    <div style={{ marginBottom: 2 }}>
      <div style={{
        display: 'grid', gridTemplateColumns: '20px 1fr auto', gap: 12, alignItems: 'flex-start',
        padding: '14px 16px', background: isTreated ? COLORS.snowWhite : bg,
        borderBottom: `1px solid ${COLORS.borderSoft}`,
        borderLeft: `3px solid ${isTreated ? COLORS.green : color}`
      }}>
        <StatusDot status={isTreated ? 'verde' : flag.gravidade} size={8} />

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, color: COLORS.textTertiary, fontWeight: 600 }}>{flag.id} · {flag.aspecto}</span>
            {isTreated && (
              <span style={{ fontSize: 10, padding: '1px 7px', borderRadius: 8, background: treatmentAction?.bg, color: treatmentAction?.color, fontWeight: 700 }}>
                {treatmentAction?.label}
              </span>
            )}
          </div>
          <div style={{ fontSize: 13, color: COLORS.ink, lineHeight: 1.5 }}>{flag.descricao}</div>
          {flag.evidencia && <div style={{ fontSize: 11, color: COLORS.textTertiary, marginTop: 4 }}>Evidencia: {flag.evidencia}</div>}
          {isTreated && treatmentState?.justificativa && (
            <div style={{ marginTop: 6, padding: '6px 10px', background: COLORS.trueBlue05, borderRadius: 4, fontSize: 11, color: COLORS.trueBlue, fontStyle: 'italic' }}>
              "{treatmentState.justificativa}"
            </div>
          )}
          <button onClick={() => setShowChat(!showChat)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: COLORS.trueBlue, fontWeight: 600, padding: '4px 0', display: 'flex', alignItems: 'center', gap: 4, marginTop: 8 }}>
            {showChat ? 'Ocultar' : 'Ver tratativa'}
          </button>
          {showChat && <FlagChat flagId={flag.id} messages={[]} status="aberta" onSendMessage={() => {}} />}
        </div>

        {!isTreated && (
          <div style={{ position: 'relative' }}>
            <button onClick={() => setShowActions(!showActions)} style={{
              padding: '5px 10px', background: COLORS.snowWhite, color: COLORS.trueBlue,
              border: `1px solid ${COLORS.trueBlue}`, borderRadius: 4, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: fontStack, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4
            }}>
              Tratar <ChevronDown size={10} />
            </button>
            {showActions && (
              <div style={{
                position: 'absolute', top: '100%', right: 0, marginTop: 4, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`,
                borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 100, width: 220, overflow: 'hidden'
              }}>
                {ACTIONS.map(act => (
                  <button key={act.id} onClick={() => { setActiveAction(act.id); setShowActions(false); }}
                    style={{ width: '100%', padding: '8px 14px', background: 'none', border: 'none', borderBottom: `1px solid ${COLORS.borderSoft}`,
                      display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, color: act.color, fontFamily: fontStack, textAlign: 'left' }}>
                    <act.icon size={13} /> {act.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {activeAction && (
        <div style={{ padding: '12px 16px 12px 48px', background: COLORS.trueBlue05, borderBottom: `1px solid ${COLORS.borderSoft}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: ACTIONS.find(a => a.id === activeAction)?.color }}>
              {ACTIONS.find(a => a.id === activeAction)?.label}
            </span>
            <button onClick={() => setActiveAction(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={14} color={COLORS.textTertiary} /></button>
          </div>
          {['nota_credito', 'ajuste_valor'].includes(activeAction) ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeAction === 'ajuste_valor' && <input type="number" placeholder="Novo valor (R$)" value={formData.valor} onChange={e => setFormData({...formData, valor: e.target.value})} style={{ padding: '6px 10px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 12, fontFamily: fontStack, outline: 'none' }} />}
              <input placeholder="Descricao..." value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} style={{ padding: '6px 10px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 12, fontFamily: fontStack, outline: 'none' }} />
            </div>
          ) : (
            <textarea placeholder="Justificativa..." value={formData.justificativa} onChange={e => setFormData({...formData, justificativa: e.target.value})}
              style={{ width: '100%', padding: '6px 10px', border: `1px solid ${COLORS.borderMid}`, borderRadius: 4, fontSize: 12, fontFamily: fontStack, outline: 'none', minHeight: 50, resize: 'vertical' }} />
          )}
          <button onClick={handleSubmit} style={{ marginTop: 8, padding: '6px 16px', background: ACTIONS.find(a => a.id === activeAction)?.color, color: COLORS.snowWhite, border: 'none', borderRadius: 4, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: fontStack }}>
            Confirmar
          </button>
        </div>
      )}
    </div>
  );
};

const AttachmentCheckRow = ({ icon: Icon, label, received, total, status }) => {
  const color = status === 'ok' ? COLORS.green : status === 'missing' ? COLORS.red : COLORS.amber;
  const bg = status === 'ok' ? COLORS.greenBg : status === 'missing' ? COLORS.redBg : COLORS.amberBg;
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 6, marginBottom: 5 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Icon size={14} color={COLORS.trueBlue} />
        <span style={{ fontSize: 12, color: COLORS.ink }}>{label}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 11, color: COLORS.textSecondary }}>{received}/{total}</span>
        {status === 'ok' && <CheckCircle2 size={12} color={COLORS.green} />}
        {status === 'missing' && <AlertCircle size={12} color={COLORS.red} />}
        {status === 'partial' && <AlertTriangle size={12} color={COLORS.amber} />}
      </div>
    </div>
  );
};

const FlagCounterBar = ({ flags }) => {
  const red = flags.filter(f => f.gravidade === 'vermelho').length;
  const amber = flags.filter(f => f.gravidade === 'amarelo').length;
  const treated = flags.filter(f => false).length;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
      {[
        { label: 'Criticos', count: red, color: COLORS.red, bg: COLORS.redBg, icon: AlertCircle },
        { label: 'Atencao', count: amber, color: COLORS.amber, bg: COLORS.amberBg, icon: AlertTriangle },
        { label: 'Conformes', count: flags.length - red - amber, color: COLORS.green, bg: COLORS.greenBg, icon: CheckCircle2 },
      ].map(k => (
        <div key={k.label} style={{ padding: 12, background: k.bg, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, display: 'flex', alignItems: 'center', gap: 10, borderLeft: `4px solid ${k.color}` }}>
          <k.icon size={18} color={k.color} />
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.count}</div>
            <div style={{ fontSize: 10, color: k.color, fontWeight: 600 }}>{k.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

const PreEventoSection = ({ evento, flags, tratamentoStates, onTreat }) => {
  const preFlags = flags.filter(f => ['PRE', 'A01', 'A02', 'A03', 'A07', 'A09', 'B01', 'B02', 'A04b'].some(p => f.aspecto?.startsWith(p) || f.id?.startsWith(p)));
  const eventId = evento?.selas_id || '183604';

  const rules = [
    { id: 'A01', title: 'Proposito e justificativa do evento', category: 'Compliance', status: 'pending', desc: 'Campo justificativa + e-mail do requisitante anexado' },
    { id: 'A02', title: 'Criterio de elegibilidade dos convidados', category: 'Compliance', status: 'warning', desc: 'Justificativa cientifica por HCP + CV eletronico valido (< 2 anos)' },
    { id: 'A03', title: 'Local e espaco do evento', category: 'Anti-luxo', status: 'warning', desc: 'Pesquisa de local + validacao juridica anti-luxo' },
    { id: 'A07', title: 'Conteudo cientifico da agenda (>= 75%)', category: 'Medical', status: 'warning', desc: 'Agenda com >= 75% conteudo cientifico + e-mail aprovacao Medical' },
    { id: 'A09', title: 'Prova de execucao', category: 'Compliance', status: 'pending', desc: 'Lista de presenca + fotos + slides + ata' },
  ];

  const preFlagsFromRules = preFlags;

  return (
    <div>
      <FlagCounterBar flags={preFlagsFromRules} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Regras de Compliance</h3>
          {rules.map(r => {
            const flag = preFlagsFromRules.find(f => f.id?.includes(r.id));
            const color = r.status === 'ok' ? COLORS.green : r.status === 'warning' ? COLORS.amber : COLORS.red;
            const bg = r.status === 'ok' ? COLORS.greenBg : r.status === 'warning' ? COLORS.amberBg : COLORS.redBg;
            return (
              <div key={r.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px', background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 6, marginBottom: 6, borderLeft: `4px solid ${color}` }}>
                {r.status === 'ok' ? <CheckCircle2 size={14} color={color} /> : r.status === 'warning' ? <AlertTriangle size={14} color={color} /> : <Clock size={14} color={color} />}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.textTertiary }}>{r.id}</span>
                    <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 8, background: bg, color, fontWeight: 600 }}>{r.category}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.ink }}>{r.title}</div>
                  <div style={{ fontSize: 11, color: COLORS.textSecondary }}>{r.desc}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Documentos de Pre-evento</h3>
          <AttachmentCheckRow icon={FileText} label="Justificativa do evento" received={1} total={1} status="ok" />
          <AttachmentCheckRow icon={Users} label="CVs dos HCPs" received={4} total={5} status="partial" />
          <AttachmentCheckRow icon={Building2} label="Pesquisa de local" received={1} total={1} status="ok" />
          <AttachmentCheckRow icon={ShieldCheck} label="Validacao anti-luxo" received={0} total={1} status="missing" />
          <AttachmentCheckRow icon={Calendar} label="Agenda cientifica" received={1} total={1} status="ok" />
          <AttachmentCheckRow icon={FileText} label="Aprovacao Medical" received={0} total={1} status="missing" />

          <h3 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 16, marginBottom: 10 }}>Flags de Pre-evento</h3>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, overflow: 'hidden' }}>
            {preFlagsFromRules.length > 0 ? preFlagsFromRules.map((flag) => (
              <FlagRowInline key={flag.id} flag={flag} tratamentoStates={tratamentoStates} onTreat={onTreat} eventId={eventId} />
            )) : (
              <div style={{ padding: 20, textAlign: 'center', color: COLORS.textTertiary, fontSize: 13 }}>
                Nenhuma flag identificada ainda.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const PosEventoSection = ({ evento, flags, tratamentoStates, onTreat }) => {
  const postFlags = flags.filter(f => ['A04', 'A04b', 'A05', 'A05b', 'A05c', 'A06', 'A06b', 'A08', 'C01', 'C02'].some(p => f.aspecto?.startsWith(p) || f.id?.startsWith(p)));
  const eventId = evento?.selas_id || '183604';

  const defaultPostFlags = postFlags;

  const categories = [
    { icon: Plane, label: 'Aereo', valor: 7840.94, budget: 10000 },
    { icon: Hotel, label: 'Hospedagem', valor: 4734.00, budget: 5000 },
    { icon: UtensilsCrossed, label: 'Alimentacao', valor: 604.00, budget: 1800 },
    { icon: Truck, label: 'Transfer', valor: 18829.65, budget: 20000 },
    { icon: Building2, label: 'Espaco + coffee', valor: 55000.00, budget: 60000 },
  ];

  const valorSubmetido = evento?.valor_submetido || 548500;
  const valorPO = evento?.po_valor || 520000;
  const valorGlosado = 28500;
  const valorFinal = valorSubmetido - valorGlosado;

  return (
    <div>
      <FlagCounterBar flags={defaultPostFlags} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Submetido', value: `R$ ${valorSubmetido.toLocaleString('pt-BR')}`, color: COLORS.ink, bg: COLORS.snowWhite },
          { label: 'Valor PO', value: `R$ ${valorPO.toLocaleString('pt-BR')}`, color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
          { label: 'Glosado', value: `-R$ ${valorGlosado.toLocaleString('pt-BR')}`, color: COLORS.red, bg: COLORS.redBg },
          { label: 'Final', value: `R$ ${valorFinal.toLocaleString('pt-BR')}`, color: COLORS.green, bg: COLORS.greenBg },
        ].map(k => (
          <div key={k.label} style={{ padding: 14, background: k.bg, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: k.color }}>{k.value}</div>
            <div style={{ fontSize: 10, color: k.color, fontWeight: 600, marginTop: 4 }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Custos por Categoria</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {categories.map(cat => {
              const used = (cat.valor / cat.budget * 100).toFixed(0);
              const color = used > 100 ? COLORS.red : used > 90 ? COLORS.amber : COLORS.green;
              return (
                <div key={cat.label} style={{ padding: 12, background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <cat.icon size={13} color={COLORS.trueBlue} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.ink }}>{cat.label}</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.ink }}>R$ {cat.valor.toLocaleString('pt-BR')}</div>
                  <div style={{ height: 4, background: COLORS.borderSoft, borderRadius: 2, overflow: 'hidden', marginTop: 6 }}>
                    <div style={{ width: `${Math.min(Number(used), 100)}%`, height: '100%', background: color, borderRadius: 2 }} />
                  </div>
                  <div style={{ fontSize: 10, color, fontWeight: 600, marginTop: 4, textAlign: 'right' }}>{used}% do budget</div>
                </div>
              );
            })}
          </div>

          <h3 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 16, marginBottom: 10 }}>Notas Fiscais</h3>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 14 }}>
            {[
              { id: 'NF-001', forn: 'LTN Eventos', valor: 423500 },
              { id: 'NF-002', forn: 'Hotel Tivoli', valor: 55000 },
              { id: 'NF-003', forn: 'RESTAURANTE ABC', valor: 4724.50 },
            ].map(nf => (
              <div key={nf.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{nf.id}</div>
                  <div style={{ fontSize: 11, color: COLORS.textTertiary }}>{nf.forn}</div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>R$ {nf.valor.toLocaleString()}</div>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, marginTop: 4 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue }}>Total NF</span>
              <span style={{ fontSize: 14, fontWeight: 800, color: COLORS.trueBlue }}>R$ 483.224,50</span>
            </div>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Flags de Pos-evento</h3>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, overflow: 'hidden' }}>
            {defaultPostFlags.length > 0 ? defaultPostFlags.map((flag) => (
              <FlagRowInline key={flag.id} flag={flag} tratamentoStates={tratamentoStates} onTreat={onTreat} eventId={eventId} />
            )) : (
              <div style={{ padding: 20, textAlign: 'center', color: COLORS.textTertiary, fontSize: 13 }}>
                Nenhuma flag identificada ainda.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const FechamentoSection = ({ evento, flags, onGenerateFolhaDeRosto }) => {
  const totalFlags = flags.length;
  const redFlags = flags.filter(f => f.gravidade === 'vermelho').length;
  const amberFlags = flags.filter(f => f.gravidade === 'amarelo').length;

  const valorSubmetido = evento?.valor_submetido || 548500;
  const valorPO = evento?.po_valor || 520000;
  const valorGlosado = 28500;
  const fee = 16990.34;
  const valorFinal = valorSubmetido - valorGlosado;
  const valorPagar = valorFinal + fee;

  const attachments = [
    { icon: FileText, label: 'Nota fiscal da agencia', status: 'ok', received: 2, total: 2 },
    { icon: Plane, label: 'Bilhetes aereos (OCR validado)', status: 'ok', received: 6, total: 6 },
    { icon: Hotel, label: 'Vouchers de hospedagem', status: 'partial', received: 23, total: 24 },
    { icon: Truck, label: 'Vouchers de transfer', status: 'ok', received: 22, total: 22 },
    { icon: UtensilsCrossed, label: 'Cupons fiscais / NF restauracao', status: 'partial', received: 3, total: 4 },
    { icon: Users, label: 'Lista de presenca', status: 'ok', received: 1, total: 1 },
    { icon: FileText, label: 'Working Paper gerado', status: 'ok', received: 1, total: 1 },
    { icon: FolderOpen, label: 'Pasta perfeita completa', status: 'ok', received: 1, total: 1 },
  ];

  const missing = attachments.filter(a => a.status !== 'ok');
  const ready = missing.length === 0;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total de flags', value: totalFlags, color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
          { label: 'Criticos', value: redFlags, color: COLORS.red, bg: COLORS.redBg },
          { label: 'Atencao', value: amberFlags, color: COLORS.amber, bg: COLORS.amberBg },
        ].map(k => (
          <div key={k.label} style={{ padding: 14, background: k.bg, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: k.color }}>{k.value}</div>
            <div style={{ fontSize: 11, color: k.color, fontWeight: 600 }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
            <DollarSign size={13} style={{ display: 'inline', marginRight: 4 }} /> Demonstrativo de Valores
          </h3>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 18 }}>
            {[
              { label: 'Valor submetido', value: `R$ ${valorSubmetido.toLocaleString('pt-BR')}`, color: COLORS.ink },
              { label: 'Glosas identificadas', value: `-R$ ${valorGlosado.toLocaleString('pt-BR')}`, color: COLORS.red },
              { label: 'Valor liquido', value: `R$ ${valorFinal.toLocaleString('pt-BR')}`, color: COLORS.green },
              { label: 'Fee da agencia', value: `R$ ${fee.toLocaleString('pt-BR')}`, color: COLORS.ink },
            ].map((row, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: idx < 3 ? `1px solid ${COLORS.borderSoft}` : 'none', fontSize: 13 }}>
                <span style={{ color: COLORS.textSecondary }}>{row.label}</span>
                <span style={{ color: row.color, fontWeight: 600 }}>{row.value}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, fontSize: 15, fontWeight: 800 }}>
              <span style={{ color: COLORS.trueBlue }}>Valor a pagar</span>
              <span style={{ color: COLORS.trueBlue }}>R$ {valorPagar.toLocaleString('pt-BR')}</span>
            </div>
          </div>

          <div style={{ marginTop: 14, background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 14 }}>
            <h4 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, marginBottom: 8 }}>Conciliacao com BETA SELAS</h4>
            {[
              { label: 'BETA Total', value: 'R$ 543.224,50' },
              { label: 'Rateio NN', value: 'R$ 478.500,00' },
              { label: 'Diferenca', value: 'R$ 0,00 (conferido)', color: COLORS.green },
            ].map((row, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4, color: row.color || COLORS.textSecondary, fontWeight: idx === 2 ? 700 : 400 }}>
                <span>{row.label}</span>
                <span>{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
            Anexos para Pagamento
          </h3>
          {attachments.map(a => (
            <AttachmentCheckRow key={a.label} icon={a.icon} label={a.label} received={a.received} total={a.total} status={a.status} />
          ))}

          {missing.length > 0 && (
            <div style={{ marginTop: 12, padding: 12, background: COLORS.amberBg, border: `1px solid ${COLORS.amberBorder}`, borderRadius: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.amber, marginBottom: 6 }}>Documentos pendentes:</div>
              {missing.map(m => (
                <div key={m.label} style={{ fontSize: 11, color: COLORS.amber, marginBottom: 2 }}>
                  - {m.label}: {m.received}/{m.total} anexado{m.total > 1 ? 's' : ''}
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: 16, padding: 14, background: ready ? COLORS.greenBg : COLORS.amberBg, border: `1px solid ${ready ? COLORS.greenBorder : COLORS.amberBorder}`, borderRadius: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              {ready ? <CheckCircle2 size={16} color={COLORS.green} /> : <AlertTriangle size={16} color={ready ? COLORS.green : COLORS.amber} />}
              <span style={{ fontSize: 13, fontWeight: 700, color: ready ? COLORS.green : COLORS.amber }}>
                {ready ? 'Pasta completa - pronta para envio' : `${missing.length} documento(s) pendente(s)`}
              </span>
            </div>
            <div style={{ fontSize: 12, color: ready ? COLORS.green : COLORS.textSecondary }}>
              {ready ? 'Todos os anexos necessarios estao presentes.' : 'Aguarde o upload dos documentos pendentes.'}
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onGenerateFolhaDeRosto}
          style={{
            padding: '14px 22px',
            background: COLORS.trueBlue,
            color: COLORS.snowWhite,
            border: 'none',
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: fontStack,
            boxShadow: '0 4px 16px rgba(0, 25, 101, 0.2)',
          }}
        >
          Gerar folha de rosto e encaminhar para pagamento
        </button>
      </div>
    </div>
  );
};

const EventAuditPanel = ({ evento, flags, flagStates = {}, onTreatFlag, onGenerateFolhaDeRosto }) => {
  const [subTab, setSubTab] = useState('pre-evento');

  const subTabs = [
    { id: 'pre-evento', label: 'Pre-evento', icon: Clock },
    { id: 'pos-evento', label: 'Pos-evento', icon: TrendingUp },
    { id: 'fechamento', label: 'Fechamento', icon: FolderOpen },
  ];

  return (
    <div>
      <SectionHeader
        title="Auditoria do Evento"
        subtitle={`${evento?.titulo || 'Evento'} - SELAS ${evento?.selas_id || ''}`}
      />

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
        {subTabs.map(tab => {
          const Icon = tab.icon;
          const isActive = subTab === tab.id;
          return (
            <button key={tab.id} onClick={() => setSubTab(tab.id)} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px',
              background: isActive ? COLORS.trueBlue : COLORS.snowWhite,
              color: isActive ? COLORS.snowWhite : COLORS.textSecondary,
              border: `1px solid ${isActive ? COLORS.trueBlue : COLORS.borderSoft}`,
              borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap',
              fontFamily: fontStack, transition: 'all 0.2s'
            }}>
              <Icon size={15} /> {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === 'pre-evento' && <PreEventoSection evento={evento} flags={flags} tratamentoStates={flagStates} onTreat={onTreatFlag} />}
      {subTab === 'pos-evento' && <PosEventoSection evento={evento} flags={flags} tratamentoStates={flagStates} onTreat={onTreatFlag} />}
      {subTab === 'fechamento' && <FechamentoSection evento={evento} flags={flags} onGenerateFolhaDeRosto={onGenerateFolhaDeRosto} />}
    </div>
  );
};

export default EventAuditPanel;
