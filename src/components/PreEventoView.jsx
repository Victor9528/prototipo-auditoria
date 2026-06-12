import React from 'react';
import { COLORS, fontStack } from '../styles/theme';
import { ShieldCheck, Clock, AlertTriangle, CheckCircle2, Calendar, FileText } from 'lucide-react';
import SectionHeader from './SectionHeader';
import FlagRowInline from './FlagRowInline';

const RuleCard = ({ rule }) => {
  const Icon = rule.status === 'ok' ? CheckCircle2 : rule.status === 'warning' ? AlertTriangle : Clock;
  const bg = rule.status === 'ok' ? COLORS.greenBg : rule.status === 'warning' ? COLORS.amberBg : COLORS.trueBlue05;
  const color = rule.status === 'ok' ? COLORS.green : rule.status === 'warning' ? COLORS.amber : COLORS.trueBlue;

  return (
    <div style={{
      padding: 16, background: COLORS.snowWhite,
      border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, marginBottom: 12,
      borderLeft: `4px solid ${color}`
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Icon size={16} color={color} />
          <span style={{ fontSize: 12, color: COLORS.textTertiary, fontWeight: 600 }}>{rule.id}</span>
          <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: bg, color, fontWeight: 600 }}>
            {rule.category}
          </span>
        </div>
        <span style={{ fontSize: 11, color: COLORS.textTertiary }}>{rule.responsible}</span>
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.ink, marginBottom: 6 }}>{rule.title}</div>
      <div style={{ fontSize: 12, color: COLORS.textSecondary, marginBottom: 10 }}>{rule.description}</div>
      {rule.evidence && (
        <div style={{ fontSize: 11, color: COLORS.textTertiary }}>
          <strong>Evidencia:</strong> {rule.evidence}
        </div>
      )}
      {rule.issue && (
        <div style={{ marginTop: 8, padding: '8px 12px', background: bg, borderRadius: 4, fontSize: 12, color }}>
          {rule.issue}
        </div>
      )}
    </div>
  );
};

const PreEventoView = ({ evento, aspects, flags = [], flagStates = {}, onTreatFlag }) => {
  const eventId = evento?.selas_id || '183604';
  const rules = [
    { id: 'A01', title: 'Proposito e justificativa do evento', category: 'Compliance', status: 'pending', responsible: 'Coordenacao', description: 'Campo justificativa preenchido + e-mail do requisitante anexado', evidence: 'Campo justificativa no SELAS vazio', issue: 'Pendente - Justificativa nao documentada no sistema' },
    { id: 'A02', title: 'Criterio de elegibilidade dos convidados', category: 'Compliance', status: 'warning', responsible: 'Coordenacao', description: 'Justificativa cientifica por HCP + CV Eletronico valido (< 2 anos)', evidence: '4 de 5 HCPs com justificativa e CV valido', issue: '1 HCP com CV expirado (Dr. Fernando Costa)' },
    { id: 'A03', title: 'Local e espaco do evento', category: 'Anti-luxo', status: 'warning', responsible: 'Coordenacao', description: 'Print de pesquisa de local + validacao juridica anti-luxo', evidence: 'Validacao anti-luxo nao arquivada', issue: 'Validacao anti-luxo pendente' },
    { id: 'A07', title: 'Conteudo cientifico da agenda (>= 75%)', category: 'Medical', status: 'warning', responsible: 'Coordenacao', description: 'Agenda com >= 75% conteudo cientifico + e-mail aprovacao Medical', evidence: '72% de conteudo cientifico', issue: 'Agenda com 72% - abaixo do minimo de 75%' },
    { id: 'A09', title: 'Prova de execucao', category: 'Compliance', status: 'pending', responsible: 'Coordenacao', description: 'Lista de presencia + fotos + slides + ata', evidence: null, issue: 'Pendente - Fotos, slides e ata nao arquivados' },
  ];

  const preFlags = flags.filter(f => ['PRE', 'A01', 'A02', 'A03', 'A07', 'A09', 'A04b', 'B01', 'B02'].some(p => f.aspecto?.startsWith(p) || f.id?.startsWith(p)));
  const mockPreFlags = preFlags.length > 0 ? preFlags : [
    { id: 'PRE-01', aspecto: 'A04b', gravidade: 'vermelho', descricao: 'Voucher de hospedagem #24 nao anexado', evidencia: 'Documento ausente na pasta' },
    { id: 'PRE-02', aspecto: 'A05b', gravidade: 'amarelo', descricao: 'Per capita HCP AMANDA SOPRANE R$ 260 (acima de R$ 180)', evidencia: 'Excedeu limite por categoria' },
  ];

  const ok = rules.filter(r => r.status === 'ok').length;
  const warning = rules.filter(r => r.status === 'warning').length;
  const pending = rules.filter(r => r.status === 'pending').length;

  return (
    <div>
      <SectionHeader
        title="Pre-evento - Regras de Compliance"
        subtitle="Verificacoes antes da realizacao do evento"
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Conformidades', value: ok, color: COLORS.green, bg: COLORS.greenBg },
          { label: 'Atencao', value: warning, color: COLORS.amber, bg: COLORS.amberBg },
          { label: 'Pendentes', value: pending, color: COLORS.red, bg: COLORS.redBg },
        ].map(kpi => (
          <div key={kpi.label} style={{ padding: 20, background: kpi.bg, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}`, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: kpi.color }}>{kpi.value}</div>
            <div style={{ fontSize: 12, color: kpi.color, fontWeight: 600 }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
        <div>
          {rules.map(rule => <RuleCard key={rule.id} rule={rule} />)}

          {mockPreFlags.length > 0 && (
            <>
              <h3 style={{ fontSize: 12, fontWeight: 700, color: COLORS.trueBlue, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10, marginTop: 16, display: 'flex', alignItems: 'center', gap: 4 }}>
                <AlertTriangle size={13} /> Flags de Pre-evento ({mockPreFlags.length})
              </h3>
              <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, overflow: 'hidden' }}>
                {mockPreFlags.map((flag, idx) => (
                  <FlagRowInline key={flag.id} flag={flag} tratamentoStates={flagStates} onTreat={onTreatFlag} eventId={eventId} />
                ))}
              </div>
            </>
          )}
        </div>

        <div>
          <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 20, marginBottom: 16 }}>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={14} /> Checklist de Pre-evento
            </h4>
            <div style={{ fontSize: 12, color: COLORS.textSecondary }}>
              <div style={{ padding: '8px 0', borderBottom: `1px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between' }}>
                <span>Definicao de pauta</span>
                <CheckCircle2 size={14} color={COLORS.green} />
              </div>
              <div style={{ padding: '8px 0', borderBottom: `1px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between' }}>
                <span>Convites enviados</span>
                <CheckCircle2 size={14} color={COLORS.green} />
              </div>
              <div style={{ padding: '8px 0', borderBottom: `1px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between' }}>
                <span>Aprovacao Medical</span>
                <AlertTriangle size={14} color={COLORS.amber} />
              </div>
              <div style={{ padding: '8px 0', borderBottom: `1px solid ${COLORS.borderSoft}`, display: 'flex', justifyContent: 'space-between' }}>
                <span>Validacao anti-luxo</span>
                <Clock size={14} color={COLORS.textTertiary} />
              </div>
              <div style={{ padding: '8px 0', display: 'flex', justifyContent: 'space-between' }}>
                <span>Sala/projecao reservada</span>
                <CheckCircle2 size={14} color={COLORS.green} />
              </div>
            </div>
          </div>

          <div style={{ background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, padding: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: COLORS.trueBlue, margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={14} /> Status Geral
            </h4>
            <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.amber }}>Pendencia de compliance</div>
            <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 4 }}>
              3 itens precisam ser resolvidos antes do evento.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreEventoView;