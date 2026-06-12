import React from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { FormSection } from '../AgencyAirView';
import { ShieldCheck, Users, UserCheck, AlertTriangle, Plus, Trash2, Mail, Upload, RefreshCw, CheckCircle2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const normalized = String(status || '').trim();
  const config = {
    Confirmado: { bg: COLORS.greenBg, color: COLORS.green, label: 'Confirmado' },
    Declinado: { bg: COLORS.redBg, color: COLORS.red, label: 'Declinado' },
    Pendente: { bg: COLORS.borderSoft, color: COLORS.textSecondary, label: 'Pendente' },
  };
  const resolved = /declin|cancel|não compare|nao compare|patrocinio declin/i.test(normalized)
    ? 'Declinado'
    : /confirm|bilhete emitido|transfer/i.test(normalized)
      ? 'Confirmado'
      : 'Pendente';
  const c = config[resolved];

  return (
    <span style={{
      padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 700,
      background: c.bg, color: c.color, display: 'inline-flex', alignItems: 'center', gap: 6
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.color, display: 'inline-block' }} />
      {c.label}
    </span>
  );
};

const ServiceTick = ({ active }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 20, height: 20, borderRadius: 6, background: active ? COLORS.greenBg : COLORS.borderSoft, color: active ? COLORS.green : COLORS.textTertiary, fontWeight: 800, fontSize: 12 }}>
    {active ? '✓' : '—'}
  </span>
);

const statusRank = (status = '') => {
  const value = String(status || '').trim();
  if (value === 'Confirmado') return 0;
  if (value === 'Pendente') return 1;
  if (value === 'Declinado') return 2;
  return 3;
};

const hasService = (row, term) => String(row?.servicos || '').toLowerCase().includes(term);

const SortButton = ({ active, direction, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Ordenar coluna"
    style={{
      marginLeft: 6,
      border: 'none',
      background: active ? COLORS.trueBlue05 : 'transparent',
      color: active ? COLORS.trueBlue : COLORS.textTertiary,
      borderRadius: 6,
      padding: 4,
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {active ? (direction === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={12} />}
  </button>
);

const LogisticaBadge = ({ active }) => (
  <span style={{
    display: 'inline-block', width: 24, height: 24, borderRadius: 4,
    background: active ? COLORS.greenBg : COLORS.borderSoft,
    color: active ? COLORS.green : COLORS.textTertiary,
    fontSize: 12, textAlign: 'center', lineHeight: '24px',
  }}>
    {active ? '✓' : '—'}
  </span>
);

const PresenceBadge = ({ assinou, hora }) => {
  if (assinou) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: COLORS.trueBlue, fontWeight: 600, fontSize: 12 }}>
        <UserCheck size={14}/> Assinado {hora && `(${hora})`}
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: COLORS.textTertiary, fontSize: 12 }}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS.borderMid }} />
      Sem registro
    </div>
  );
};

const AuditFlag = ({ status, assinou }) => {
  if (status === 'Confirmado' && !assinou) {
    return (
      <span style={{ color: COLORS.amber, fontWeight: 600, fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
        <AlertTriangle size={12} /> No-Show
      </span>
    );
  }
  if (status !== 'Confirmado' && assinou) {
    return (
      <span style={{ color: COLORS.red, fontWeight: 600, fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
        <AlertTriangle size={12} /> Assinatura sem RSVP
      </span>
    );
  }
  if (status === 'Confirmado' && assinou) {
    return (
      <span style={{ color: COLORS.green, fontWeight: 600, fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
        <UserCheck size={12} /> Conforme
      </span>
    );
  }
  return (
    <span style={{ color: COLORS.textTertiary, fontSize: 11 }}>N/A</span>
  );
};

const AgencyContextoUnificadoView = ({ selasData, showPresence = true, staffs = [], onStaffsChange }) => {
  const [emailPdf, setEmailPdf] = React.useState(null);
  const [emailOcr, setEmailOcr] = React.useState(null);
  const [isEmailProcessing, setIsEmailProcessing] = React.useState(false);
  const [sortConfig, setSortConfig] = React.useState({ key: 'status', direction: 'asc' });

  const convidados = selasData?.rsvpRows || selasData?.convidados || [];
  const statusLabel = (row) => {
    const status = String(row?.status || '').trim();
    if (/declin|cancel|não compare|nao compare|patrocinio declin/i.test(status)) return 'Declinado';
    if (/confirm|bilhete emitido|transfer/i.test(status)) return 'Confirmado';
    return 'Pendente';
  };
  const conforme = convidados.filter((c) => statusLabel(c) === 'Confirmado');
  const noShows = convidados.filter((c) => statusLabel(c) === 'Pendente');
  const surpriseGuests = convidados.filter((c) => statusLabel(c) === 'Declinado');
  const convidadosOrdenados = React.useMemo(() => {
    const dir = sortConfig.direction === 'asc' ? 1 : -1;
    const byText = (a, b, getter) => String(getter(a) || '').localeCompare(String(getter(b) || ''), 'pt-BR');

    return [...convidados].sort((a, b) => {
      let diff = 0;

      switch (sortConfig.key) {
        case 'tipo':
          diff = byText(a, b, (row) => row.tipo_convite || row.tipo || '');
          break;
        case 'originador':
          diff = byText(a, b, (row) => row.originador || '');
          break;
        case 'contato':
          diff = byText(a, b, (row) => row.contato || row.nome || '');
          break;
        case 'status':
          diff = statusRank(statusLabel(a)) - statusRank(statusLabel(b));
          if (diff === 0) diff = byText(a, b, (row) => row.contato || row.nome || '');
          break;
        case 'aereo':
          diff = Number(hasService(a, 'aérea') || hasService(a, 'passagem aérea') || hasService(a, 'bilhete')) - Number(hasService(b, 'aérea') || hasService(b, 'passagem aérea') || hasService(b, 'bilhete'));
          break;
        case 'hospedagem':
          diff = Number(hasService(a, 'hospedagem')) - Number(hasService(b, 'hospedagem'));
          break;
        case 'transfer':
          diff = Number(hasService(a, 'transfer')) - Number(hasService(b, 'transfer'));
          break;
        case 'crm':
          diff = byText(a, b, (row) => row.crm || '');
          break;
        case 'cpf':
          diff = byText(a, b, (row) => row.cpf || '');
          break;
        default:
          diff = statusRank(statusLabel(a)) - statusRank(statusLabel(b));
          break;
      }

      return diff === 0 ? byText(a, b, (row) => row.contato || row.nome || '') : diff * dir;
    });
  }, [convidados, sortConfig]);

  const toggleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleUploadEmailPdf = () => {
    setIsEmailProcessing(true);
    setTimeout(() => {
      setEmailPdf({ arquivo: 'emails_aprovacao_orcamento_rsvp.pdf' });
      setEmailOcr({
        assunto: `[Aprovacao] Orcamento RSVP — ${selasData?.nome || 'Evento'}`,
        participantes: {
          coordenadora: 'coordenadora.nn@novonordisk.com',
          agencia: 'atendimento@agencia.com.br'
        },
        mensagens: [
          {
            de: 'atendimento@agencia.com.br',
            para: 'coordenadora.nn@novonordisk.com',
            data: '08/01/2026 10:12',
            corpo: 'Segue orcamento para aprovacao da estrutura do RSVP no portal. Favor confirmar aprovacao para prosseguirmos com a inscricao do evento.'
          },
          {
            de: 'coordenadora.nn@novonordisk.com',
            para: 'atendimento@agencia.com.br',
            data: '08/01/2026 11:03',
            corpo: 'Aprovado conforme orcamento enviado. Podem prosseguir com a montagem do evento e abertura dos campos de RSVP. Obrigada.'
          }
        ],
        resumo_extracao: {
          hotel: 'Portal da Agência',
          quartos: 0,
          noites: 0,
          valor_total: 0,
          aprovacao_detectada: true
        }
      });
      setIsEmailProcessing(false);
    }, 1600);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        <div style={{ padding: '16px', background: COLORS.greenBg, borderRadius: 8, border: `1px solid ${COLORS.greenBorder}` }}>
          <div style={{ color: COLORS.green, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <UserCheck size={14}/> Confirmados
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.ink }}>{conforme.length}</div>
          <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 4 }}>RSVP Confirmado</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: 0 }}>
          <div style={{ padding: '14px', background: COLORS.amberBg, borderRadius: 8, border: `1px solid ${COLORS.amberBorder}` }}>
            <div style={{ color: COLORS.amber, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={12}/> No-Show
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.ink }}>{noShows.length}</div>
          </div>
          <div style={{ padding: '14px', background: COLORS.redBg, borderRadius: 8, border: `1px solid ${COLORS.redBorder}` }}>
            <div style={{ color: COLORS.red, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={12}/> Cancelados
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.ink }}>{surpriseGuests.length}</div>
          </div>
        </div>
      </div>

      <FormSection title="OCR de Aprovação por E-mail (PDF)" icon={Mail} type="blue">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: COLORS.trueBlue05, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mail size={16} color={COLORS.trueBlue} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.ink }}>OCR de Aprovação por E-mail (PDF)</div>
              <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>
                Anexe a troca de e-mails que aprova a abertura do evento e o preenchimento do RSVP.
              </div>
            </div>
          </div>
          <button
            onClick={handleUploadEmailPdf}
            disabled={isEmailProcessing}
            style={{
              height: 40,
              background: emailOcr?.resumo_extracao?.aprovacao_detectada ? COLORS.greenBg : COLORS.trueBlue05,
              border: `1px dashed ${emailOcr?.resumo_extracao?.aprovacao_detectada ? COLORS.green : COLORS.trueBlue}`,
              borderRadius: 6,
              color: emailOcr?.resumo_extracao?.aprovacao_detectada ? COLORS.green : COLORS.trueBlue,
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            {isEmailProcessing ? <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> : emailPdf ? <CheckCircle2 size={16} /> : <Upload size={16} />}
            {isEmailProcessing ? 'Processando OCR...' : emailPdf ? emailPdf.arquivo : 'Anexar PDF de e-mails'}
          </button>
        </div>

        {emailOcr && (
          <div style={{ marginTop: 14 }}>
            <div style={{ padding: '10px 12px', background: COLORS.trueBlue05, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}` }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Extração OCR (simulada)
              </div>
              <div style={{ marginTop: 8, fontSize: 12, color: COLORS.textSecondary, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div style={{ gridColumn: 'span 2' }}><strong>Assunto:</strong> {emailOcr.assunto}</div>
                <div><strong>Coordenadora:</strong> {emailOcr.participantes.coordenadora}</div>
                <div><strong>Agência:</strong> {emailOcr.participantes.agencia}</div>
                <div><strong>Hotel:</strong> {emailOcr.resumo_extracao.hotel}</div>
                <div><strong>Valor:</strong> {emailOcr.resumo_extracao.valor_total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
              </div>
            </div>

            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {emailOcr.mensagens.map((m, idx) => (
                <div key={idx} style={{ padding: 12, borderRadius: 10, border: `1px solid ${COLORS.borderSoft}`, background: COLORS.snowWhite }}>
                  <div style={{ fontSize: 11, color: COLORS.textTertiary, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span><strong>De:</strong> {m.de} · <strong>Para:</strong> {m.para}</span>
                    <span>{m.data}</span>
                  </div>
                  <div style={{ marginTop: 8, fontSize: 12, color: COLORS.ink, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                    {m.corpo}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </FormSection>

      <FormSection title={showPresence ? "RSVP e Registro de Presença via EDC (Sincronizado com SELAS)" : "Lista de RSVP — Congressistas Patrocinados"} icon={Users} type="blue">
        <div style={{ fontSize: 11, color: COLORS.textSecondary, marginBottom: 12 }}>
          {showPresence ? 'Dados pré-preenchidos via sincronização com SELAS. A agência não pode adicionar/remover HCPs.' : 'Lista de congressistas patrocinados via SELAS. Congresso não possui lista de presença individual.'}
        </div>
        <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1200 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                  TIPO CONVITE <SortButton active={sortConfig.key === 'tipo'} direction={sortConfig.direction} onClick={() => toggleSort('tipo')} />
                </th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                  ORIGINADOR DO CONVITE <SortButton active={sortConfig.key === 'originador'} direction={sortConfig.direction} onClick={() => toggleSort('originador')} />
                </th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                  CONTATO <SortButton active={sortConfig.key === 'contato'} direction={sortConfig.direction} onClick={() => toggleSort('contato')} />
                </th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                  Status <SortButton active={sortConfig.key === 'status'} direction={sortConfig.direction} onClick={() => toggleSort('status')} />
                </th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                  Aéreo <SortButton active={sortConfig.key === 'aereo'} direction={sortConfig.direction} onClick={() => toggleSort('aereo')} />
                </th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                  Hospedagem <SortButton active={sortConfig.key === 'hospedagem'} direction={sortConfig.direction} onClick={() => toggleSort('hospedagem')} />
                </th>
                <th style={{ textAlign: 'center', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                  Transfer <SortButton active={sortConfig.key === 'transfer'} direction={sortConfig.direction} onClick={() => toggleSort('transfer')} />
                </th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                  CRM <SortButton active={sortConfig.key === 'crm'} direction={sortConfig.direction} onClick={() => toggleSort('crm')} />
                </th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                  CPF <SortButton active={sortConfig.key === 'cpf'} direction={sortConfig.direction} onClick={() => toggleSort('cpf')} />
                </th>
              </tr>
            </thead>
            <tbody>
              {convidadosOrdenados.map((c, index) => {
                return (
                  <tr key={`${c.contato || c.nome || c.cpf || index}-${index}`} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                    <td style={{ padding: '10px 8px' }}>{c.tipo_convite || c.tipo || '—'}</td>
                    <td style={{ padding: '10px 8px' }}>{c.originador || '—'}</td>
                    <td style={{ padding: '10px 8px' }}>{c.contato || c.nome || '—'}</td>
                    <td style={{ padding: '10px 8px' }}>
                      {c.status ? <StatusBadge status={c.status} /> : <span style={{ color: COLORS.textTertiary }}>—</span>}
                    </td>
                    <td style={{ padding: '10px 8px', textAlign: 'center' }}><ServiceTick active={hasService(c, 'aérea') || hasService(c, 'passagem aérea') || hasService(c, 'bilhete')} /></td>
                    <td style={{ padding: '10px 8px', textAlign: 'center' }}><ServiceTick active={hasService(c, 'hospedagem')} /></td>
                    <td style={{ padding: '10px 8px', textAlign: 'center' }}><ServiceTick active={hasService(c, 'transfer')} /></td>
                    <td style={{ padding: '10px 8px' }}>{c.crm || '—'}</td>
                    <td style={{ padding: '10px 8px' }}>{c.cpf || '—'}</td>
                  </tr>
                );
              })}
              {convidados.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ padding: '18px 8px', textAlign: 'center', color: COLORS.textSecondary, fontSize: 13 }}>
                    Nenhum HCP informado ainda. Use este rascunho para montar o evento do zero.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 16, padding: '12px 16px', background: COLORS.trueBlue05, borderRadius: 6, fontSize: 12, color: COLORS.textSecondary }}>
          <strong>Total:</strong> {convidados.length} registros de RSVP · {conforme.length} Confirmado · {surpriseGuests.length} Declinado · {noShows.length} Pendente
        </div>
      </FormSection>

      <FormSection title="Staffs (informado pela agência)" icon={Users} type="white">
        <div style={{ fontSize: 12, color: COLORS.textSecondary, marginBottom: 12 }}>
          Esses staffs não constam no RSVP e serão usados para pré-preencher as abas de Hospedagem e Transfer.
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
          <button
            onClick={() => {
              const next = [...(staffs || []), { id: `STF-${Date.now()}`, nome: '', cpf: '' }];
              onStaffsChange && onStaffsChange(next);
            }}
            style={{ padding: '8px 12px', background: COLORS.trueBlue05, color: COLORS.trueBlue, border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Plus size={14} /> Adicionar staff
          </button>
        </div>

        <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase' }}>Nome</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 200 }}>CPF</th>
                <th style={{ textAlign: 'right', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', width: 80 }}>Ação</th>
              </tr>
            </thead>
            <tbody>
              {(staffs || []).map((s, idx) => (
                <tr key={s.id || idx} style={{ borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                  <td style={{ padding: '10px 8px' }}>
                    <input
                      value={s.nome}
                      onChange={(e) => {
                        const next = [...staffs];
                        next[idx] = { ...next[idx], nome: e.target.value };
                        onStaffsChange && onStaffsChange(next);
                      }}
                      placeholder="Nome do staff"
                      style={{ width: '100%', padding: '8px 10px', fontSize: 13, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 6, outline: 'none', fontFamily: fontStack }}
                    />
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <input
                      value={s.cpf}
                      onChange={(e) => {
                        const next = [...staffs];
                        next[idx] = { ...next[idx], cpf: e.target.value };
                        onStaffsChange && onStaffsChange(next);
                      }}
                      placeholder="CPF"
                      style={{ width: '100%', padding: '8px 10px', fontSize: 13, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 6, outline: 'none', fontFamily: fontStack }}
                    />
                  </td>
                  <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                    <button
                      onClick={() => {
                        const next = staffs.filter((_, i) => i !== idx);
                        onStaffsChange && onStaffsChange(next);
                      }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.red, padding: 6 }}
                      title="Remover"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {(staffs || []).length === 0 && (
                <tr>
                  <td colSpan={3} style={{ padding: '16px 8px', fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' }}>
                    Nenhum staff informado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </FormSection>
    </div>
  );
};

export default AgencyContextoUnificadoView;
