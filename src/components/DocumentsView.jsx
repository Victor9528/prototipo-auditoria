import React, { useState } from 'react';
import { COLORS, fontStack } from '../styles/theme';
import { Plane, Hotel, UtensilsCrossed, Truck, FileText, Users, CreditCard, CheckCircle2, AlertCircle, Download, ChevronRight, FolderOpen, Search, Filter } from 'lucide-react';
import SectionHeader from './SectionHeader';

const categories = [
  { id: 'aereo', label: 'Aéreo', icon: Plane, description: 'Bilhetes aéreos por HCP' },
  { id: 'hospedagem', label: 'Hospedagem', icon: Hotel, description: 'Rooming list e vouchers' },
  { id: 'alimentacao', label: 'Alimentação', icon: UtensilsCrossed, description: 'Cupons individuais e notas' },
  { id: 'refeicoes_extras', label: 'Refeições extras', icon: UtensilsCrossed, description: 'Cobrações fora do pacote' },
  { id: 'transfer', label: 'Transfer', icon: Truck, description: 'Receptivo e PAP' },
  { id: 'lista_presenca', label: 'Lista de presença', icon: Users, description: 'EDC e assinaturas' },
  { id: 'notas_fiscais', label: 'Notas fiscais', icon: FileText, description: 'NFs da agência e hotel' },
  { id: 'cupons_fiscais', label: 'Cupons fiscais', icon: FileText, description: 'Cupons individuais de consumo' },
  { id: 'folha_rosto', label: 'Folha de rosto', icon: FileText, description: 'Resumo do fechamento' },
  { id: 'justificativas', label: 'Justificativas', icon: FileText, description: 'Justificativas das exceções' },
  { id: 'notas_credito', label: 'Notas de crédito', icon: CreditCard, description: 'Abatimentos e devoluções' },
  { id: 'outros', label: 'Outros documentos', icon: FolderOpen, description: 'Slides, fotos, aprovações' },
];

const mockDocuments = {
  aero: [
    { id: 'BIL-001', nome: 'Bilhete_CARLOS_SILVA_GIG-GRU.pdf', hcp: 'Carlos Eduardo Silva', data: '2026-01-20', tipo: 'PDF', tamanho: '124 KB', status: 'ok' },
    { id: 'BIL-002', nome: 'Bilhete_ALBERTO_FONSECA_BSB-GRU.pdf', hcp: 'Alberto Fonseca', data: '2026-01-18', tipo: 'PDF', tamanho: '98 KB', status: 'ok' },
    { id: 'BIL-003', nome: 'Bilhete_ANA_B_SSA-GRU.pdf', hcp: 'Ana B. dos Santos', data: '2026-01-19', tipo: 'PDF', tamanho: '102 KB', status: 'ok' },
    { id: 'BIL-004', nome: 'Bilhete_AMANDA_CWB-GRU.pdf', hcp: 'Amanda Soprane', data: '2026-01-15', tipo: 'PDF', tamanho: '115 KB', status: 'ok' },
    { id: 'BIL-005', nome: 'Bilhete_JULIA_POA-GRU.pdf', hcp: 'Julia Stolaruck', data: '2026-01-17', tipo: 'PDF', tamanho: '108 KB', status: 'ok' },
  ],
  hospedagem: [
    { id: 'RL-001', nome: 'Rooming_List_Hotel_Tivoli.pdf', hcp: null, data: '2026-01-28', tipo: 'PDF', tamanho: '245 KB', status: 'ok' },
    { id: 'VCH-001', nome: 'Voucher_Hospedagem_24quartos.pdf', hcp: null, data: '2026-01-28', tipo: 'PDF', tamanho: '189 KB', status: 'ok' },
    { id: 'REL-001', nome: 'Relatorio_Gerencial_Hotel.pdf', hcp: null, data: '2026-01-30', tipo: 'PDF', tamanho: '312 KB', status: 'ok' },
  ],
  alimentacao: [
    { id: 'CUP-001', nome: 'Cupom_Quarto304_Almoco.pdf', hcp: 'Maria Aparecida Souza', data: '2026-01-26', tipo: 'PDF', tamanho: '88 KB', status: 'flag' },
    { id: 'CUP-002', nome: 'Cupom_Quarto412_Jantar.pdf', hcp: 'Pedro Henrique Pereira', data: '2026-01-26', tipo: 'PDF', tamanho: '76 KB', status: 'ok' },
    { id: 'CUP-003', nome: 'Cupom_Quarto412_Frigobar.pdf', hcp: 'Pedro Henrique Pereira', data: '2026-01-27', tipo: 'PDF', tamanho: '45 KB', status: 'flag' },
    { id: 'CUP-004', nome: 'Cupom_Quarto501_Jantar.pdf', hcp: 'Fernando Augusto Costa', data: '2026-01-26', tipo: 'PDF', tamanho: '82 KB', status: 'ok' },
    { id: 'REL-ALIM', nome: 'Relatorio_Consumo_Restaurante.pdf', hcp: null, data: '2026-01-30', tipo: 'PDF', tamanho: '156 KB', status: 'ok' },
  ],
  transfer: [
    { id: 'TRN-001', nome: 'Lista_Transfers_Receptivos.pdf', hcp: null, data: '2026-01-26', tipo: 'PDF', tamanho: '92 KB', status: 'ok' },
    { id: 'TRN-002', nome: 'Lista_Transfers_PAP.pdf', hcp: null, data: '2026-01-26', tipo: 'PDF', tamanho: '78 KB', status: 'ok' },
  ],
  lista_presenca: [
    { id: 'LP-001', nome: 'Lista_Presenca_EDC_Assinada.pdf', hcp: null, data: '2026-01-26', tipo: 'PDF', tamanho: '201 KB', status: 'ok' },
    { id: 'RSVP-001', nome: 'Relatorio_RSVP_38convidados.pdf', hcp: null, data: '2026-01-25', tipo: 'PDF', tamanho: '134 KB', status: 'ok' },
  ],
  notas_fiscais: [
    { id: 'NF-001', nome: 'NF_LTN_Logistica_R$423500.pdf', hcp: null, data: '2026-02-05', tipo: 'PDF', tamanho: '445 KB', status: 'ok' },
    { id: 'NF-002', nome: 'NF_Hotel_Tivoli_R$55000.pdf', hcp: null, data: '2026-02-02', tipo: 'PDF', tamanho: '189 KB', status: 'ok' },
  ],
  cupons_fiscais: [
    { id: 'CF-001', nome: 'Cupom_Fiscal_Restaurante_Quarto304.pdf', hcp: 'Maria Aparecida Souza', data: '2026-01-26', tipo: 'PDF', tamanho: '67 KB', status: 'ok' },
    { id: 'CF-002', nome: 'Cupom_Fiscal_Restaurante_Quarto412.pdf', hcp: 'Pedro Henrique Pereira', data: '2026-01-26', tipo: 'PDF', tamanho: '71 KB', status: 'ok' },
    { id: 'CF-003', nome: 'Cupom_Fiscal_Restaurante_Quarto501.pdf', hcp: 'Fernando Augusto Costa', data: '2026-01-26', tipo: 'PDF', tamanho: '69 KB', status: 'ok' },
  ],
  folha_rosto: [
    { id: 'FR-001', nome: 'Folha_Rosto_Fechamento_ZEUS.pdf', hcp: null, data: '2026-02-05', tipo: 'PDF', tamanho: '298 KB', status: 'ok' },
  ],
  justificativas: [
    { id: 'JUS-001', nome: 'Justificativa_CUP001_Cover.pdf', hcp: 'Maria Aparecida Souza', data: '2026-01-30', tipo: 'PDF', tamanho: '56 KB', status: 'pendente' },
    { id: 'JUS-002', nome: 'Justificativa_Alcool_Almoco.pdf', hcp: 'Maria Aparecida Souza', data: '2026-01-30', tipo: 'PDF', tamanho: '48 KB', status: 'pendente' },
  ],
  notas_credito: [],
  refeicoes_extras: [
    { id: 'RE-001', nome: 'Refeicao_Extra_Jantar_Julia.pdf', hcp: 'Julia Stolaruck', data: '2026-01-26', tipo: 'PDF', tamanho: '62 KB', status: 'ok' },
  ],
  outros: [
    { id: 'OT-001', nome: 'Agenda_Evento_ZEUS.pdf', hcp: null, data: '2026-01-15', tipo: 'PDF', tamanho: '178 KB', status: 'ok' },
    { id: 'OT-002', nome: 'Aprovacao_Medical_Email.pdf', hcp: null, data: '2026-01-10', tipo: 'PDF', tamanho: '89 KB', status: 'flag' },
  ],
};

const statusColors = {
  ok: { bg: COLORS.greenBg, color: COLORS.green, label: 'Conferido', icon: CheckCircle2 },
  flag: { bg: COLORS.amberBg, color: COLORS.amber, label: 'Com flag', icon: AlertCircle },
  pendente: { bg: COLORS.redBg, color: COLORS.red, label: 'Pendente', icon: AlertCircle },
};

const DocCard = ({ doc }) => {
  const s = statusColors[doc.status];
  const StatusIcon = s.icon;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '12px 16px', background: COLORS.snowWhite,
      border: `1px solid ${COLORS.borderSoft}`, borderRadius: 6,
      marginBottom: 6, cursor: 'pointer',
      transition: 'all 0.15s ease',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = COLORS.trueBlue}
      onMouseLeave={e => e.currentTarget.style.borderColor = COLORS.borderSoft}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
        <FileText size={16} color={COLORS.trueBlue} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.ink, marginBottom: 2 }}>{doc.nome}</div>
          <div style={{ fontSize: 11, color: COLORS.textTertiary }}>
            {doc.hcp ? `${doc.hcp} · ` : ''}{doc.tipo} · {doc.tamanho}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 10, background: s.bg, color: s.color, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
          <StatusIcon size={10} /> {s.label}
        </span>
        <Download size={14} color={COLORS.textTertiary} />
      </div>
    </div>
  );
};

const CategorySection = ({ cat, documents }) => {
  const Icon = cat.icon;
  const received = documents.length;
  const withFlags = documents.filter(d => d.status === 'flag').length;
  const pending = documents.filter(d => d.status === 'pendente').length;
  const status = pending > 0 ? 'missing' : withFlags > 0 ? 'partial' : 'ok';
  const s = statusColors[status];

  return (
    <div style={{ background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`, borderRadius: 8, marginBottom: 16, overflow: 'hidden' }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px', borderBottom: `1px solid ${COLORS.borderSoft}`,
        background: COLORS.trueBlue05
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 6, background: COLORS.snowWhite, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={18} color={COLORS.trueBlue} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.ink }}>{cat.label}</div>
            <div style={{ fontSize: 11, color: COLORS.textTertiary }}>{cat.description}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 12, color: COLORS.textSecondary }}>{received} documento{received !== 1 ? 's' : ''}</span>
          {withFlags > 0 && <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: COLORS.amberBg, color: COLORS.amber, fontWeight: 600 }}>{withFlags} com flag</span>}
          {pending > 0 && <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: COLORS.redBg, color: COLORS.red, fontWeight: 600 }}>{pending} pendente</span>}
          <ChevronRight size={16} color={COLORS.textTertiary} />
        </div>
      </div>
      <div style={{ padding: 16 }}>
        {documents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 24, color: COLORS.textTertiary, fontSize: 13 }}>
            Nenhum documento nesta categoria
          </div>
        ) : (
          documents.map(doc => <DocCard key={doc.id} doc={doc} />)
        )}
      </div>
    </div>
  );
};

const DocumentsView = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('todos');

  const filteredCategories = categories.map(cat => ({
    ...cat,
    documents: (mockDocuments[cat.id] || []).filter(doc => {
      if (filter === 'flags' && doc.status !== 'flag') return false;
      if (filter === 'pendentes' && doc.status !== 'pendente') return false;
      if (search && !doc.nome.toLowerCase().includes(search.toLowerCase()) && !doc.hcp?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
  })).filter(cat => cat.documents.length > 0);

  const totalDocs = Object.values(mockDocuments).flat().length;
  const totalFlags = Object.values(mockDocuments).flat().filter(d => d.status === 'flag').length;
  const totalPending = Object.values(mockDocuments).flat().filter(d => d.status === 'pendente').length;

  return (
    <div>
      <SectionHeader
        title="Documentos Organizados por Categoria"
        subtitle="Acesse todos os documentos enviados pela agência"
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total de documentos', value: totalDocs, color: COLORS.trueBlue, bg: COLORS.trueBlue05 },
          { label: 'Conferidos', value: totalDocs - totalFlags - totalPending, color: COLORS.green, bg: COLORS.greenBg },
          { label: 'Com flags', value: totalFlags, color: COLORS.amber, bg: COLORS.amberBg },
          { label: 'Pendentes', value: totalPending, color: COLORS.red, bg: COLORS.redBg },
        ].map(kpi => (
          <div key={kpi.label} style={{ padding: 16, background: kpi.bg, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: kpi.color }}>{kpi.value}</div>
            <div style={{ fontSize: 11, color: kpi.color, fontWeight: 600 }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={16} color={COLORS.textTertiary} style={{ position: 'absolute', left: 12, top: 12 }} />
          <input
            type="text"
            placeholder="Buscar documento por nome ou HCP..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '10px 12px 10px 40px', border: `1px solid ${COLORS.borderSoft}`,
              borderRadius: 6, fontSize: 13, fontFamily: fontStack, outline: 'none', background: COLORS.snowWhite
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['todos', 'flags', 'pendentes'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '8px 16px', border: `1px solid ${filter === f ? COLORS.trueBlue : COLORS.borderSoft}`,
                borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                background: filter === f ? COLORS.trueBlue : COLORS.snowWhite,
                color: filter === f ? COLORS.snowWhite : COLORS.textSecondary,
                fontFamily: fontStack
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filteredCategories.map(cat => (
        <CategorySection key={cat.id} cat={cat} documents={cat.documents} />
      ))}

      {filteredCategories.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60, background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
          <FolderOpen size={48} color={COLORS.textTertiary} style={{ marginBottom: 16 }} />
          <div style={{ fontSize: 16, fontWeight: 600, color: COLORS.textSecondary }}>Nenhum documento encontrado</div>
          <div style={{ fontSize: 13, color: COLORS.textTertiary, marginTop: 4 }}>Tente ajustar os filtros de busca.</div>
        </div>
      )}
    </div>
  );
};

export default DocumentsView;