import React, { useState, useMemo } from 'react';
import { COLORS, fontStack } from '../styles/theme';
import { 
  Building2, Plane, Receipt, CreditCard, 
  AlertCircle, CheckCircle2, Download, Plus, 
  Trash2, FileText, ArrowRight, Info, TrendingUp, FileCheck, ShieldCheck, Users, RefreshCw, AlertTriangle, X, ScanLine, Search
} from 'lucide-react';

export const FormSection = ({ title, icon: Icon, children, type = 'white', action }) => {
  const typeColors = {
    blue: COLORS.trueBlue05, 
    white: COLORS.snowWhite, 
    green: '#F0FDF4'         
  };

  return (
    <div style={{
      background: typeColors[type],
      border: `1px solid ${COLORS.borderSoft}`,
      borderRadius: 12,
      padding: 24,
      marginBottom: 24,
      transition: 'all 0.2s ease'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ 
            width: 32, height: 32, borderRadius: 8, 
            background: type === 'blue' ? COLORS.trueBlue10 : type === 'green' ? '#DCFCE7' : COLORS.trueBlue05,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Icon size={18} color={type === 'green' ? '#166534' : COLORS.trueBlue} />
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.ink, margin: 0 }}>{title}</h3>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
};

export const Field = ({ label, value, type = 'white', placeholder, onChange, prefix, readOnly }) => {
  const isReadOnly = type === 'blue' || type === 'green' || readOnly;
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ 
        fontSize: 12, 
        fontWeight: 600, 
        color: COLORS.textTertiary,
        display: 'flex',
        alignItems: 'center',
        gap: 4
      }}>
        {type === 'blue' && <div style={{ width: 6, height: 6, borderRadius: '50%', background: COLORS.trueBlue }} />}
        {type === 'green' && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />}
        {label}
      </label>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {prefix && (
          <span style={{ 
            position: 'absolute', left: 12, fontSize: 13, 
            color: COLORS.textTertiary, fontWeight: 600 
          }}>
            {prefix}
          </span>
        )}
        <input
          readOnly={isReadOnly}
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: `10px 12px 10px ${prefix ? '40' : '12'}px`,
            borderRadius: 6,
            border: `1px solid ${isReadOnly ? 'transparent' : COLORS.borderMid}`,
            background: isReadOnly ? 'rgba(0,0,0,0.03)' : COLORS.snowWhite,
            fontSize: 13,
            color: isReadOnly ? COLORS.textSecondary : COLORS.ink,
            fontFamily: fontStack,
            outline: 'none',
            cursor: isReadOnly ? 'default' : 'text'
          }}
        />
      </div>
    </div>
  );
};

const ComplianceTooltip = () => {
  const [show, setShow] = useState(false);
  
  const regras = [
    { icon: '📅', text: 'Diferença entre ida e volta: máximo 2 dias antes e 1 dia depois do evento', cor: 'neutro' },
    { icon: '✈️', text: 'Classe econômica obrigatória (executiva exige e-mail de aprovação)', cor: 'neutro' },
    { icon: '📍', text: 'Destino deve ser a cidade do evento ou cidade de origem do HCP', cor: 'neutro' },
    { icon: '🔄', text: 'Ida e volta devem ser para o mesmo local (mesma rota)', cor: 'neutro' },
    { icon: '📋', text: 'Aprovação prévia é obrigatória para primeirosVoos ou rotas alternativas', cor: 'neutro' },
    { icon: '💰', text: 'Tarifa acima do mercado exige justificativa formal', cor: 'neutro' },
    { icon: '⚠️', text: 'Bilhete com violação de regra bloqueia envio até justificativa anexada', cor: 'vermelho' },
  ];

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        style={{
          width: 24, height: 24, borderRadius: '50%', background: COLORS.amberBg,
          border: `1px solid ${COLORS.amberBorder}`, color: COLORS.amber,
          fontSize: 12, fontWeight: 800, cursor: 'help', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s'
        }}
      >
        i
      </button>
      {show && (
        <div style={{
          position: 'absolute', top: '100%', right: 0, marginTop: 8, width: 400,
          background: COLORS.snowWhite, border: `1px solid ${COLORS.amberBorder}`,
          borderRadius: 8, padding: 16, boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          zIndex: 1000, fontSize: 12, lineHeight: 1.6
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.amber, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} /> Regras de Compliance — Bilhetes Aéreos
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {regras.map((r, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <span style={{ fontSize: 14 }}>{r.icon}</span>
                <span style={{ color: r.cor === 'vermelho' ? COLORS.red : COLORS.ink }}>{r.text}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, padding: '10px 12px', background: COLORS.redBg, borderRadius: 6, fontSize: 11, color: COLORS.red }}>
            <strong>Importante:</strong> Bilhetes que violarem regras serão sinalizados com ⚠️. O envio só será liberado após anexar justificativa formal.
          </div>
        </div>
      )}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const configs = {
    'Confirmado': { bg: COLORS.greenBg, color: COLORS.green },
    'Cancelado': { bg: COLORS.redBg, color: COLORS.red },
    'Não compareceu': { bg: COLORS.amberBg, color: COLORS.amber },
    'Pendente': { bg: COLORS.trueBlue05, color: COLORS.trueBlue },
  };
  const c = configs[status] || { bg: COLORS.borderSoft, color: COLORS.textSecondary };
  return (
    <span style={{ padding: '2px 6px', borderRadius: 10, fontSize: 10, fontWeight: 700, background: c.bg, color: c.color }}>
      {status}
    </span>
  );
};

const FlagIndicator = ({ type, message }) => {
  const configs = {
    warning: { bg: COLORS.amberBg, color: COLORS.amber, icon: AlertCircle },
  };
  const c = configs.warning;
  const Icon = c.icon;
  return (
    <div style={{ 
      padding: '6px 10px', background: c.bg, borderRadius: 6, fontSize: 11, 
      color: c.color, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6
    }}>
      <Icon size={12} />
      {message}
    </div>
  );
};

const normalizeTicketName = (value = '') => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^A-Za-z\s]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
  .toUpperCase();

const parseBRDate = (value = '') => {
  const raw = String(value || '').trim();
  if (!raw) return null;
  const [day, month, year] = raw.includes('/') ? raw.split('/') : raw.split('-').reverse();
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return Number.isNaN(date.getTime()) ? null : date;
};

const daysBetween = (a, b) => {
  if (!a || !b) return null;
  const ms = b.getTime() - a.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
};

const getRouteCities = (route = '') => {
  const parts = String(route || '').split('/').map((part) => part.trim()).filter(Boolean);
  return { origin: parts[0] || '', destination: parts[parts.length - 1] || '' };
};

const SIMULATED_TICKET_OCR_ROWS = {
  'ANA BEATRIZ DOS SANTOS': { passageiro: 'SANTOS/ANA BEATRIZ', rota: 'NVT/CGH/GRU', embarque: '25/01/2026', retorno: '27/01/2026', antecedencia: 44, taxaEmbarque: 110.05, tarifaAplicada: 1063.62, vlrCartao: 1173.67, fee: 82.16, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '164121' },
  'DIEGO PINHEIRO': { passageiro: 'PINHEIRO/DIEGO', rota: 'NVT/CGH/NVT', embarque: '25/01/2026', retorno: '27/01/2026', antecedencia: 44, taxaEmbarque: 110.05, tarifaAplicada: 1063.62, vlrCartao: 1173.67, fee: 82.16, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '136430' },
  'GISELE MEINERZ': { passageiro: 'MEINERZ/GISELE', rota: 'POA/CGH/POA', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 44, taxaEmbarque: 121.60, tarifaAplicada: 917.02, vlrCartao: 1038.62, fee: 72.70, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '139080' },
  'AMANDA SOPRANE': { passageiro: 'DE ALMEIDA SOPRANE/AMANDA', rota: 'UDI/CGH/UDI', embarque: '25/01/2026', retorno: '29/01/2026', antecedencia: 40, taxaEmbarque: 105.02, tarifaAplicada: 1299.92, vlrCartao: 1404.94, fee: 98.35, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '128022' },
  'BEATRIZ PEREIRA DOS SANTOS': { passageiro: 'PEREIRA DOS SANTOS/BEATRIZ', rota: 'BSB/CGH/BSB', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 40, taxaEmbarque: 95.01, tarifaAplicada: 1126.57, vlrCartao: 1221.58, fee: 85.51, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '156311' },
  'CATARINA MESQUITA OBANDO': { passageiro: 'MESQUITA OBANDO/CATARINA', rota: 'BSB/CGH/BSB', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 40, taxaEmbarque: 95.01, tarifaAplicada: 1126.57, vlrCartao: 1221.58, fee: 85.51, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '174302' },
  'JHOYCE DE OLIVEIRA GERVASIO': { passageiro: 'DE OLIVEIRA GERVASIO/JHOYCE', rota: 'VIX/CGH/VIX', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 40, taxaEmbarque: 113.80, tarifaAplicada: 2374.92, vlrCartao: 2488.72, fee: 174.21, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '174301' },
  'LUANA HEREK': { passageiro: 'HEREK/LUANA', rota: 'CWB/CGH/CWB', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 40, taxaEmbarque: 108.86, tarifaAplicada: 764.82, vlrCartao: 873.68, fee: 61.16, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '164101' },
  'PAULO ROBERTO FERREIRA ROSSI': { passageiro: 'ROSSI/PAULO ROBERTO', rota: 'CWB/CGH/CWB', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 40, taxaEmbarque: 108.86, tarifaAplicada: 764.82, vlrCartao: 873.68, fee: 61.16, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '108455' },
  'RAFAELA NOGA OLIVEIRA': { passageiro: 'OLIVEIRA/RAFAELA', rota: 'CWB/CGH/CWB', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 40, taxaEmbarque: 108.86, tarifaAplicada: 764.82, vlrCartao: 873.68, fee: 61.16, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '174333' },
  'MARIANNA DEWAY ANDRADE DRACOULAKIS': { passageiro: 'DRACOULAKIS/MARIANNA', rota: 'SSA/CGH/SSA', embarque: '26/01/2026', retorno: '26/01/2026', antecedencia: 40, taxaEmbarque: 114.86, tarifaAplicada: 1453.04, vlrCartao: 1567.90, fee: 109.75, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '135028' },
  'ANDREA FERREIRA DA SILVA': { passageiro: 'FERREIRA DA SILVA/ANDREA', rota: 'CWB/CGH/CWB', embarque: '26/01/2026', retorno: '26/01/2026', antecedencia: 40, taxaEmbarque: 108.86, tarifaAplicada: 764.82, vlrCartao: 873.68, fee: 61.16, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '108549' },
  'JULIA AILLON STOLARUCK': { passageiro: 'AILLON STOLARUCK/JULIA', rota: 'POA/CGH/POA', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 39, taxaEmbarque: 121.60, tarifaAplicada: 1098.96, vlrCartao: 1220.56, fee: 85.44, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '174303' },
  'MARIANA NAKABASHI MARCONDES GODOY': { passageiro: 'MARCONDES GODOY/MARIANA', rota: 'SJP/CGH', embarque: '25/01/2026', retorno: '25/01/2026', antecedencia: 39, taxaEmbarque: 36.40, tarifaAplicada: 1958.86, vlrCartao: 1995.26, fee: 139.67, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '174307' },
  'MARIANA SATIKO PASTORE SAITO': { passageiro: 'PASTORE SAITO/MARIANA', rota: 'CWB/CGH/CWB', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 39, taxaEmbarque: 108.86, tarifaAplicada: 764.82, vlrCartao: 873.68, fee: 61.16, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '174308' },
  'ALBERTO FONSECA': { passageiro: 'FONSECA/ALBERTO', rota: 'BSB/CGH/BSB', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 38, taxaEmbarque: 95.01, tarifaAplicada: 1115.82, vlrCartao: 1210.83, fee: 84.76, tipoPassagem: 'Executiva', classe: 'Executiva', codigoEvento: '3741', codigoHcp: '104575' },
  'IARA MARTINS RESENDE': { passageiro: 'RESENDE/IARA', rota: 'UDI/GRU//CGH/UDI', embarque: '26/01/2026', retorno: '27/01/2026', antecedencia: 39, taxaEmbarque: 105.02, tarifaAplicada: 1062.62, vlrCartao: 1167.64, fee: 81.73, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '115815' },
  'SIDNEY GOMES DA SILVA': { passageiro: 'GOMES DA SILVA/SIDNEY', rota: 'SJP/CGH/SJP', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 38, taxaEmbarque: 98.54, tarifaAplicada: 1106.82, vlrCartao: 1205.36, fee: 84.38, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '135006' },
  'TAIS DANTAS SARMENTO': { passageiro: 'DANTAS SARMENTO/TAIS', rota: 'SSA/CGH/SSA', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 38, taxaEmbarque: 114.86, tarifaAplicada: 1801.78, vlrCartao: 1916.64, fee: 134.16, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '123148' },
  'LILIA NIGRO MAIA': { passageiro: 'NIGRO MAIA/LILIA', rota: 'SJP/CGH/SJP', embarque: '26/01/2026', retorno: '26/01/2026', antecedencia: 39, taxaEmbarque: 98.54, tarifaAplicada: 1528.02, vlrCartao: 1626.56, fee: 113.86, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '107470' },
  'MARCELO ARRUDA NAKAZONE': { passageiro: 'NAKAZONE/MARCELO', rota: 'SJP/CGH/SJP', embarque: '26/01/2026', retorno: '26/01/2026', antecedencia: 39, taxaEmbarque: 98.54, tarifaAplicada: 1696.32, vlrCartao: 1794.86, fee: 125.64, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '104757' },
  'GINA ELIZABETH MORENO GORDON': { passageiro: 'GORDON/GINA', rota: 'CWB/CGH/CWB', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 38, taxaEmbarque: 108.86, tarifaAplicada: 673.02, vlrCartao: 781.88, fee: 54.73, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '107146' },
  'MARIA JOSE ALVES TOSTES': { passageiro: 'TOSTES/MARIA JOSE', rota: 'CNF/CGH/CNF', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 38, taxaEmbarque: 95.70, tarifaAplicada: 826.02, vlrCartao: 921.72, fee: 64.52, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '135032' },
  'VIRGINIA DO PERPETUO SOCORRO PENA BARSANTE': { passageiro: 'BARSANTE/VIRGINIA', rota: 'SSA/CGH/SSA', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 38, taxaEmbarque: 114.86, tarifaAplicada: 1801.78, vlrCartao: 1916.64, fee: 134.16, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '164175' },
  'GRACIELLY DE SOUZA PANTANO': { passageiro: 'PANTANO/GRACIELLY', rota: 'SJP/CGH', embarque: '25/01/2026', retorno: '25/01/2026', antecedencia: 37, taxaEmbarque: 36.40, tarifaAplicada: 446.40, vlrCartao: 482.80, fee: 33.80, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '88704' },
  'MAURO ESTEVES HERNANDES': { passageiro: 'HERNANDES/MAURO', rota: 'SJP/CGH', embarque: '25/01/2026', retorno: '25/01/2026', antecedencia: 37, taxaEmbarque: 36.40, tarifaAplicada: 446.40, vlrCartao: 482.80, fee: 33.80, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '135022' },
  'FLAVIA BITTAR BRITTO ARANTES': { passageiro: 'ARANTES/FLAVIA', rota: 'UDI/GRU//CGH/UDI', embarque: '25/01/2026', retorno: '27/01/2026', antecedencia: 37, taxaEmbarque: 105.02, tarifaAplicada: 1016.82, vlrCartao: 1121.84, fee: 78.53, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '108453' },
  'FERNANDO LUIZ TORRES GOMES': { passageiro: 'GOMES/FERNANDO', rota: 'VIX/CGH/VIX', embarque: '26/01/2026', retorno: '26/01/2026', antecedencia: 38, taxaEmbarque: 113.80, tarifaAplicada: 1744.44, vlrCartao: 1858.24, fee: 130.08, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '128011' },
  'PAULA COSTA MERENCIO': { passageiro: 'COSTA/PAULA', rota: 'CWB/CGH/CWB', embarque: '25/01/2026', retorno: '26/01/2026', antecedencia: 38, taxaEmbarque: 108.86, tarifaAplicada: 764.82, vlrCartao: 873.68, fee: 61.16, tipoPassagem: 'HCP', codigoEvento: '3741', codigoHcp: '138387' },
};

const TicketMismatchRow = ({ ticket, matchedHCP }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
    background: COLORS.amberBg, border: `1px solid ${COLORS.amberBorder}`,
    borderRadius: 6, fontSize: 12, marginBottom: 6
  }}>
    <AlertTriangle size={14} color={COLORS.amber} />
    <div style={{ flex: 1 }}>
      <span style={{ fontWeight: 700, color: COLORS.ink }}>{ticket.nome_bilhete}</span>
      <span style={{ color: COLORS.textSecondary }}> ≠ </span>
      <span style={{ fontWeight: 700, color: COLORS.ink }}>{matchedHCP.nome}</span>
      <span style={{ color: COLORS.textSecondary }}> (HCP #{matchedHCP.id})</span>
    </div>
    <span style={{ padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700, background: COLORS.amberBg, color: COLORS.amber }}>
      Divergência no sobrenome
    </span>
  </div>
);

const TicketOcrPanel = ({ onSimulateOcr, onClose, isProcessing }) => {
  const mockFiles = [
    { id: 'f1', nome: 'bilhete_amanda_soprane.pdf', status: 'pendente' },
    { id: 'f2', nome: 'bilhete_aloisio_rocha.pdf', status: 'pendente' },
    { id: 'f3', nome: 'bilhete_daniel_santos.pdf', status: 'pendente' },
    { id: 'f4', nome: 'bilhete_jose_saraiva.pdf', status: 'pendente' },
    { id: 'f5', nome: 'bilhete_alberto_fonseca.pdf', status: 'pendente' },
    { id: 'f6', nome: 'bilhete_ana_santos.pdf', status: 'pendente' },
  ];
  return (
    <div style={{
      background: COLORS.trueBlue05, border: `1px solid ${COLORS.borderMid}`,
      borderRadius: 8, padding: 20, marginBottom: 16
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ScanLine size={18} color={COLORS.trueBlue} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>Upload de Bilhetes Aéreos</div>
            <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 2 }}>Anexe os bilhetes em PDF ou imagem para validação OCR</div>
          </div>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.textTertiary }}>
          <X size={18} />
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
        {mockFiles.map(f => (
          <div key={f.id} style={{
            padding: '12px', background: COLORS.snowWhite, border: `1px solid ${COLORS.borderSoft}`,
            borderRadius: 6, fontSize: 12, color: COLORS.textSecondary,
            display: 'flex', alignItems: 'center', gap: 8
          }}>
            <FileText size={14} color={COLORS.textTertiary} />
            {f.nome}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button style={{
          flex: 1, padding: '10px', background: COLORS.trueBlue, color: COLORS.snowWhite,
          border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: fontStack
        }} onClick={onSimulateOcr}>
          <ScanLine size={14} />
          {isProcessing ? 'Processando OCR...' : 'Simular Leitura OCR'}
        </button>
        <button style={{
          padding: '10px 16px', background: COLORS.snowWhite, color: COLORS.textSecondary,
          border: `1px solid ${COLORS.borderMid}`, borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: fontStack
        }} onClick={onClose}>
          Cancelar
        </button>
      </div>
    </div>
  );
};

const OcrResultsPanel = ({ results, ocrJustifications, onJustify, onCancel }) => {
  const nameMismatch = results.filter(r => r.mismatch_type === 'name');
  const pendingJustifications = nameMismatch.filter(r => !ocrJustifications[r.ticket_id]?.trim());
  const allJustified = pendingJustifications.length === 0;

  return (
    <div style={{
      background: nameMismatch.length > 0 ? COLORS.amberBg : COLORS.greenBg,
      border: `1px solid ${nameMismatch.length > 0 ? COLORS.amberBorder : COLORS.greenBorder}`,
      borderRadius: 8, padding: 20, marginBottom: 16
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CheckCircle2 size={18} color={nameMismatch.length > 0 ? COLORS.amber : COLORS.green} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>
              Resultado da Leitura OCR — {results.length} bilhete{results.length > 1 ? 's' : ''}
            </div>
            <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 2 }}>
              {nameMismatch.length > 0
                ? `${nameMismatch.length} discrepância${nameMismatch.length > 1 ? 's' : ''} de nome detectada${nameMismatch.length > 1 ? 's' : ''}`
                : 'Todos os bilhetes conferem com o RSVP'}
            </div>
          </div>
        </div>
        <div style={{ fontSize: 11, color: nameMismatch.length > 0 ? COLORS.amber : COLORS.green, fontWeight: 700 }}>
          {allJustified ? 'Todas justificadas' : `${pendingJustifications.length} pendente${pendingJustifications.length > 1 ? 's' : ''}`}
        </div>
      </div>

      {nameMismatch.length > 0 && (
        <div style={{ marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {nameMismatch.map(r => {
            const just = ocrJustifications[r.ticket_id] || '';
            const hasJust = just.trim().length > 0;
            return (
              <div key={r.ticket_id} style={{
                background: hasJust ? COLORS.greenBg : COLORS.snowWhite,
                border: `1px solid ${hasJust ? COLORS.greenBorder : COLORS.amberBorder}`,
                borderRadius: 6, padding: 14,
                borderLeft: `4px solid ${hasJust ? COLORS.green : COLORS.amber}`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.ink }}>{r.nome_bilhete}</div>
                    <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 2 }}>
                      HCP #{r.ticket_id}: <strong>{r.matched_hcp.nome}</strong>
                    </div>
                  </div>
                  <span style={{ padding: '2px 8px', borderRadius: 10, fontSize: 10, fontWeight: 700, background: COLORS.amberBg, color: COLORS.amber }}>
                    Divergencia no sobrenome
                  </span>
                </div>
                <div style={{ fontSize: 11, color: COLORS.red, marginBottom: 8 }}>
                  Detalhe: <em>{r.detail}</em>
                </div>
                <textarea
                  value={just}
                  onChange={(e) => onJustify(r.ticket_id, e.target.value)}
                  placeholder="Justifique esta divergencia para o auditor..."
                  rows={2}
                  style={{
                    width: '100%', padding: '8px 10px', borderRadius: 4,
                    border: `1px solid ${hasJust ? COLORS.greenBorder : COLORS.borderMid}`,
                    fontSize: 12, fontFamily: fontStack, resize: 'vertical',
                    outline: 'none', background: COLORS.snowWhite,
                    boxShadow: hasJust ? '0 0 0 2px #BBF7D0' : 'none'
                  }}
                />
                {hasJust && (
                  <div style={{ marginTop: 6, fontSize: 11, color: COLORS.green, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle2 size={11} /> Justificativa registrada
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ padding: '12px', background: COLORS.snowWhite, borderRadius: 6, marginBottom: 14, fontSize: 12, color: COLORS.textSecondary }}>
        O OCR detectou nome diferente do HCP no RSVP. Revise se o bilhete pertence a outro congressista ou se houve erro na emissão. Cada divergência exige justificativa.
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button
          style={{ flex: 1, padding: '10px', background: allJustified ? COLORS.trueBlue : COLORS.textTertiary, color: COLORS.snowWhite, border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: allJustified ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: fontStack, opacity: allJustified ? 1 : 0.6 }}
        >
          <CheckCircle2 size={14} /> {allJustified ? 'Confirmar e Continuar' : 'Justifique todas as divergencias'}
        </button>
        <button
          style={{ padding: '10px 16px', background: COLORS.snowWhite, color: COLORS.textSecondary, border: `1px solid ${COLORS.borderMid}`, borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: fontStack }}
          onClick={onCancel}
        >
          Voltar
        </button>
      </div>
    </div>
  );
};

const AirTicketJustificationModal = ({ tickets, justifications, onJustify, onClose }) => {
  const flagged = tickets.filter(t => t.flag);
  const pending = flagged.filter(t => !justifications[t.id]?.text?.trim());
  const allJustified = pending.length === 0;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: COLORS.snowWhite, borderRadius: 12, padding: 32, maxWidth: 620, width: '100%', boxShadow: '0 24px 48px rgba(0,0,0,0.2)', maxHeight: '85vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.ink, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
              <AlertTriangle size={22} color={COLORS.amber} />
              Justificativas Obrigatórias — Bilhetes Aéreos
            </h2>
            <p style={{ fontSize: 13, color: COLORS.textSecondary, marginTop: 6 }}>
              {flagged.length} bilhete{flagged.length > 1 ? 's' : ''} com violação{flagged.length > 1 ? 'ões' : ''} de regra de compliance. Cada justificativa será revisada pelo auditor.
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: COLORS.textTertiary }}>
            <X size={22} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {flagged.map(ticket => {
            const just = justifications[ticket.id] || {};
            const hasText = just.text?.trim().length > 0;
            return (
              <div key={ticket.id} style={{
                border: `1px solid ${ticket.flag.type === 'flag' ? COLORS.redBorder : COLORS.amberBorder}`,
                borderRadius: 8, padding: 18, borderLeft: `4px solid ${ticket.flag.type === 'flag' ? COLORS.red : COLORS.amber}`,
                background: hasText ? (ticket.flag.type === 'flag' ? COLORS.redBg : COLORS.amberBg) : COLORS.snowWhite
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>{ticket.nome}</div>
                    <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 2 }}>{ticket.id} · {ticket.cpf} · {ticket.tipo}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <span style={{ padding: '2px 10px', borderRadius: 10, fontSize: 10, fontWeight: 700, background: ticket.flag.type === 'flag' ? COLORS.redBg : COLORS.amberBg, color: ticket.flag.type === 'flag' ? COLORS.red : COLORS.amber }}>
                      {ticket.flag.type === 'flag' ? '⚠ Bloqueante' : '⚡ Alerta'}
                    </span>
                    {hasText && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: COLORS.green, fontWeight: 600 }}>
                        <CheckCircle2 size={12} /> OK
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.red, marginBottom: 10, padding: '6px 10px', background: COLORS.snowWhite, borderRadius: 4, border: `1px solid ${COLORS.redBorder}` }}>
                  ⚠ {ticket.flag.message}
                </div>
                <div style={{ fontSize: 11, color: COLORS.textSecondary, marginBottom: 8 }}>
                  <strong>Detalhes:</strong> {ticket.data_ida} {ticket.rota_ida} → {ticket.data_volta} {ticket.rota_volta || '—'} · {ticket.classe} · {ticket.tarifa ? `R$ ${Number(ticket.tarifa).toLocaleString('pt-BR')}` : 'sem tarifa'}
                </div>
                <textarea
                  value={just.text || ''}
                  onChange={(e) => onJustify(ticket.id, e.target.value)}
                  placeholder="Descreva a justificativa formal para o auditor..."
                  rows={3}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 6,
                    border: `1px solid ${hasText ? COLORS.greenBorder : COLORS.borderMid}`,
                    fontSize: 13, fontFamily: fontStack, resize: 'vertical', outline: 'none',
                    background: COLORS.snowWhite, color: COLORS.ink,
                    boxShadow: hasText ? '0 0 0 2px #BBF7D0' : 'none'
                  }}
                />
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 20, padding: '14px 16px', background: COLORS.trueBlue05, borderRadius: 6, fontSize: 12, color: COLORS.trueBlue }}>
          <strong>Nota:</strong> As justificativas serão anexadas ao dossiê de submissão e ficarão disponíveis para o auditor durante a validação.
        </div>

        <button
          onClick={onClose}
          disabled={!allJustified}
          style={{
            marginTop: 12, width: '100%', padding: '14px', borderRadius: 8, fontSize: 14, fontWeight: 700,
            cursor: allJustified ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            background: allJustified ? COLORS.trueBlue : COLORS.textTertiary,
            color: COLORS.snowWhite, border: 'none', opacity: allJustified ? 1 : 0.55,
            fontFamily: fontStack
          }}
        >
          {allJustified ? '✓ Todas Justificadas — Continuar' : `${pending.length} justificativa${pending.length > 1 ? 's' : ''} pendente${pending.length > 1 ? 's' : ''}`}
        </button>
      </div>
    </div>
  );
};

const AgencyAirView = ({ selasData, agencyProfile, onTicketJustificationsChange, onAereoFindingsChange }) => {
  const convidados = selasData?.convidados || [];
  const eventDate = React.useMemo(() => parseBRDate(String(selasData?.datas || '').split(' a ')[0]), [selasData?.datas]);

  const getOcrSeed = (participant) => SIMULATED_TICKET_OCR_ROWS[normalizeTicketName(participant?.nome)] || {};

  const buildTicketRow = (participant, index) => ({
    id: participant.id || `HCP-${index}`,
    nome: participant.nome,
    cpf: participant.cpf || '',
    tipo: participant.tipo || 'Convidado',
    status_rsvp: participant.status || 'Pendente',
    data_ida: getOcrSeed(participant).embarque || participant.data_ida || '26/01/2026',
    data_volta: getOcrSeed(participant).retorno || participant.data_volta || '27/01/2026',
    rota_ida: getOcrSeed(participant).rota || participant.rota_ida || 'GRU-GRU',
    rota_volta: getOcrSeed(participant).rota || participant.rota_volta || 'GRU-GRU',
    classe: getOcrSeed(participant).classe || participant.classe || 'Econômica',
    loc: getOcrSeed(participant).codigoHcp || participant.loc || `LOC-${String(index + 1).padStart(2, '0')}`,
    cia: participant.cia || 'LATAM',
    tarifa: Number(getOcrSeed(participant).tarifaAplicada || participant.tarifa || 1200),
    taxa: Number(getOcrSeed(participant).taxaEmbarque || participant.taxa || 62.5),
    anexo: true,
    flag: (() => {
      if (index > 2) return null;
      const seed = getOcrSeed(participant);
      if (participant.status === 'Pendente') {
        return { type: 'warning', message: 'Bilhete aguardando confirmação' };
      }
      const returnDate = parseBRDate(seed.retorno || participant.data_volta || '');
      const returnGap = daysBetween(eventDate, returnDate);
      const routeCities = getRouteCities(seed.rota || participant.rota_ida || '');
      const className = String(seed.classe || participant.classe || 'Econômica');

      if (returnGap != null && returnGap > 2) {
        return { type: 'warning', message: `Retorno com mais de 2 dias do evento (${returnGap} dias)` };
      }
      if (/executiva|business/i.test(className)) {
        return { type: 'warning', message: 'Classe não permitida' };
      }
      if (routeCities.origin && routeCities.destination && routeCities.origin !== routeCities.destination) {
        return { type: 'warning', message: `Cidade de volta diferente da ida (${routeCities.origin} x ${routeCities.destination})` };
      }
      return null;
    })(),
  });

  const initialTickets = useMemo(() => {
    return convidados
      .filter((participant) => Array.isArray(participant.rsvp) && participant.rsvp.includes('aereo'))
      .map((participant, index) => buildTicketRow(participant, index));
  }, [convidados]);

  const [tickets, setTickets] = useState(initialTickets);

  React.useEffect(() => {
    setTickets(initialTickets);
  }, [initialTickets]);
  const [ticketJustifications, setTicketJustifications] = useState({});
  const [showJustifyModal, setShowJustifyModal] = useState(false);
  const [showOcrPanel, setShowOcrPanel] = useState(false);
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [ocrResults, setOcrResults] = useState(null);
  const [ocrJustifications, setOcrJustifications] = useState({});
  const [ocrAttachments, setOcrAttachments] = useState({});
  const [ocrResolved, setOcrResolved] = useState({});

  const [creditNotes, setCreditNotes] = useState([]);

  const visibleTickets = useMemo(() => tickets.filter(t => !t.removed && t.status_rsvp !== 'Cancelado'), [tickets]);

  const ocrResultsWithTickets = useMemo(() => {
    if (!ocrResults) return null;
    return visibleTickets.map(ticket => {
      const ocrResult = ocrResults.find(r => r.ticket_id === ticket.id);
      return { ...ticket, ocrResult };
    });
  }, [ocrResults, visibleTickets]);


  React.useEffect(() => {
    if (onTicketJustificationsChange) {
      onTicketJustificationsChange(ticketJustifications);
    }
  }, [ticketJustifications, onTicketJustificationsChange]);

  React.useEffect(() => {
    const derivedFindings = visibleTickets
      .slice(0, 3)
      .filter((ticket) => !!ticket.flag || !!ticketJustifications[ticket.id]?.text)
      .map((ticket) => ({
        findingId: `A04::ticket::${ticket.id}::compliance`,
        selasId: selasData?.id,
        evidencia: getBilId(ticket.id),
        ticketIdOriginal: ticket.id,
        cpfMasked: ticket.cpf,
        hcpNome: ticket.nome,
        type: 'compliance_flag',
        justificativaAgencia: ticketJustifications[ticket.id]?.text || '',
        documentoAnexo: ticketJustifications[ticket.id]?.documentName || null,
        confirmedAt: ticketJustifications[ticket.id]?.resolved ? new Date().toISOString() : null,
      }));

    derivedFindings.forEach((finding) => upsertFinding(finding));
  }, [visibleTickets, ticketJustifications]);

  const [approved] = useState({ qtd: 5, tarifa: 6000, taxa: 300, fee_pct: 7 });
  const [adjustments] = useState({ adiantamento: 0, credito: 0 });
  const [compliance] = useState({ imposto: 0, sla_desconto: 0 });

  const realized = useMemo(() => {
    const tarifa_total = visibleTickets.reduce((acc, t) => acc + Number(t.tarifa), 0);
    const taxa_total = visibleTickets.reduce((acc, t) => acc + Number(t.taxa), 0);
    const subtotal = tarifa_total + taxa_total;
    const fee = (subtotal * approved.fee_pct) / 100;
    return { qtd: visibleTickets.length, tarifa: tarifa_total, taxa: taxa_total, subtotal, fee, total: fee };
  }, [visibleTickets, approved.fee_pct]);

  const finalBalance = useMemo(() => {
    return realized.fee;
  }, [realized.fee]);

  const flagsCount = visibleTickets.filter(t => t.flag).length;
  const ocrPendingCount = useMemo(() => {
    if (!ocrResults) return 0;
    return ocrResults.filter(r => !!r.mismatch_type && !ocrResolved[r.ticket_id]).length;
  }, [ocrResults, ocrResolved]);

  const pendingJustificationsCount = useMemo(() => {
    if (!ocrResults) return 0;
    const pendingFlags = visibleTickets.filter(t => t.flag && !ticketJustifications[t.id]?.resolved).length;
    return pendingFlags + ocrPendingCount;
  }, [visibleTickets, ticketJustifications, ocrPendingCount]);

  const canFinalize = pendingJustificationsCount === 0;

  // Findings confirmados pelo usuario na tela de bilhetes.
  // Sao usados para gerar flags no painel do auditor (ZEUS) a partir do input real.
  const [aereoFindings, setAereoFindings] = useState([]);

  const getBilId = (ticketId) => {
    const idx = visibleTickets.findIndex(t => t.id === ticketId);
    const n = idx >= 0 ? idx + 1 : 0;
    return `BIL-${String(n).padStart(3, '0')}`;
  };

  const upsertFinding = (finding) => {
    setAereoFindings(prev => {
      const next = [...prev];
      const i = next.findIndex(f => f.findingId === finding.findingId);
      if (i >= 0) next[i] = { ...next[i], ...finding };
      else next.push(finding);
      return next;
    });
  };

  const handleRemoveCharge = (ticket) => {
    setTickets(prev => prev.map(t => (
      t.id === ticket.id ? { ...t, removed: true, removedAt: new Date().toISOString() } : t
    )));
    setCreditNotes(prev => ([
      ...prev,
      {
        id: `NC-${Date.now()}`,
        ticketId: ticket.id,
        descricao: `Cobrança removida para ${ticket.nome} (${getBilId(ticket.id)})`,
        valor: Number(ticket.tarifa || 0) + Number(ticket.taxa || 0),
        criadoEm: new Date().toISOString(),
      }
    ]));
    upsertFinding({
      findingId: `A04::ticket::${ticket.id}::credit_note`,
      selasId: selasData?.id,
      evidencia: getBilId(ticket.id),
      ticketIdOriginal: ticket.id,
      cpfMasked: ticket.cpf,
      hcpNome: ticket.nome,
      type: 'credit_note',
      justificativaAgencia: `Linha removida e nota de crédito gerada para ${ticket.nome}`,
      confirmedAt: new Date().toISOString(),
    });
  };

  React.useEffect(() => {
    onAereoFindingsChange && onAereoFindingsChange(aereoFindings);
  }, [aereoFindings, onAereoFindingsChange]);

  return (
    <div>
      {/* ETAPA 1: PRÉ-EVENTO */}
      <div style={{ marginBottom: 16, fontSize: 12, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        ETAPA 1 — PRÉ-EVENTO
      </div>

      <FormSection 
        title="3. Convidados e Bilhetes Aéreos" 
        icon={Users} 
        type="blue"
        action={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ComplianceTooltip />
          </div>
        }
      >
        {creditNotes.length > 0 && (
          <div style={{ marginTop: 12, padding: '10px 12px', background: COLORS.greenBg, borderRadius: 8, border: `1px solid ${COLORS.greenBorder}`, fontSize: 12, color: COLORS.green, fontWeight: 700 }}>
            {creditNotes.length} nota{creditNotes.length > 1 ? 's' : ''} de crédito gerada{creditNotes.length > 1 ? 's' : ''}.
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 12, color: COLORS.textTertiary }}>Última sincronização: 09/02/2026 14:32</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {pendingJustificationsCount > 0 && (
              <span style={{ padding: '4px 10px', borderRadius: 12, background: COLORS.amberBg, color: COLORS.amber, fontSize: 11, fontWeight: 800 }}>
                ⚠️ {pendingJustificationsCount} pendência{pendingJustificationsCount > 1 ? 's' : ''}
              </span>
            )}
            {!showOcrPanel && !ocrResults && (
              <button
                onClick={() => setShowOcrPanel(true)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, background: COLORS.trueBlue05, border: `1px solid ${COLORS.trueBlue}`, color: COLORS.trueBlue, padding: '4px 12px', borderRadius: 4, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
              >
                <ScanLine size={12} /> Anexar Bilhetes
              </button>
            )}
          </div>
        </div>

        {showOcrPanel && (
          <TicketOcrPanel
            onSimulateOcr={() => {
              setIsOcrProcessing(true);
              setTimeout(() => {
                setIsOcrProcessing(false);
                setShowOcrPanel(false);
                setOcrResults(visibleTickets.map((ticket, index) => {
                  const seed = getOcrSeed(ticket);
                  const routeCities = getRouteCities(seed.rota || ticket.rota_ida || '');
                  const eventGap = daysBetween(eventDate, parseBRDate(seed.retorno || ticket.data_volta || ''));
                  const complianceFlags = [];

                  const mismatchType = index < 3 ? (index === 0 ? 'return_date' : index === 1 ? 'class' : 'route_city') : null;
                  const mismatchDetail = mismatchType === 'return_date'
                    ? 'Data de retorno acima da janela permitida'
                    : mismatchType === 'class'
                      ? 'Classe emitida diferente da permitida'
                      : mismatchType === 'route_city'
                        ? 'Cidade de volta diferente da cidade de ida'
                        : null;

                  if (index < 3) {
                    if (mismatchType === 'return_date' || (eventGap != null && eventGap > 2)) complianceFlags.push('Retorno com mais de 2 dias do evento');
                    if (mismatchType === 'class') complianceFlags.push('Classe não permitida');
                    if (mismatchType === 'route_city' || (routeCities.origin && routeCities.destination && routeCities.origin !== routeCities.destination)) complianceFlags.push('Cidade de volta diferente da ida');
                  }

                  return {
                    ticket_id: ticket.id,
                    nome_bilhete: seed.passageiro || ticket.nome,
                    matched_hcp: { id: ticket.id, nome: ticket.nome },
                    mismatch_type: mismatchType,
                    detail: mismatchDetail,
                    passageiro: seed.passageiro || ticket.nome,
                    rota: seed.rota || ticket.rota_ida || '',
                    embarque: seed.embarque || ticket.data_ida || '',
                    retorno: mismatchType === 'return_date' ? '30/01/2026' : (seed.retorno || ticket.data_volta || ''),
                    antecedencia: seed.antecedencia ?? '',
                    taxa_embarque: seed.taxaEmbarque ?? ticket.taxa,
                    tarifa_aplicada: seed.tarifaAplicada ?? ticket.tarifa,
                    vlr_cartao: seed.vlrCartao ?? (Number(ticket.tarifa || 0) + Number(ticket.taxa || 0)),
                    fee: seed.fee ?? '',
                    tipo_passagem: mismatchType === 'class' ? 'Executiva' : (seed.tipoPassagem || 'HCP'),
                    codigo_evento: seed.codigoEvento || String(selasData?.id || '').slice(-4),
                    codigo_hcp: seed.codigoHcp || ticket.loc || ticket.id,
                    compliance_flags: complianceFlags,
                  };
                }));
              }, 2000);
            }}
            onClose={() => setShowOcrPanel(false)}
            isProcessing={isOcrProcessing}
          />
        )}

        {/* OCR: divergencias e justificativas agora ficam inline na linha do HCP */}

        <div style={{ overflowX: 'auto', margin: '0 -24px', padding: '0 24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1100 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                {['CPF', 'Nome', 'RSVP', 'Dt Ida', 'Dt Volta', 'Rota Ida', 'Rota Volta', 'Classe', 'LOC', 'Cia', 'Tarifa', 'Taxa', 'Anexo', 'Validacao'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '10px 8px', fontSize: 10, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleTickets.map((t) => {
                const ocrResult = ocrResults ? ocrResults.find(r => r.ticket_id === t.id) : null;
                const mismatchType = ocrResult?.mismatch_type || null;
                const hasData = !!ocrResult;
                const flagPending = !!t.flag && !ticketJustifications[t.id]?.resolved;
                const ocrPending = !!mismatchType && !ocrResolved[t.id];
                const bg = ocrResults && (flagPending || ocrPending) ? COLORS.amberBg : 'transparent';

                const flagJust = ticketJustifications[t.id]?.text || '';
                const flagHasJust = flagJust.trim().length > 0;

                const ocrJust = mismatchType ? (ocrJustifications[t.id] || '') : '';
                const ocrHasJust = mismatchType ? (ocrJust.trim().length > 0) : false;
                const ocrLabel = mismatchType === 'name' ? 'Divergencia de nome' : mismatchType === 'return_date' ? 'Divergencia de data de retorno' : mismatchType === 'class' ? 'Divergencia de classe' : mismatchType === 'route_city' ? 'Cidade de volta diferente da ida' : null;
                const warningMessages = [...new Set([
                  t.flag?.message,
                  ocrLabel,
                ].filter(Boolean))];
                return (
                  <tr key={t.id} style={{ borderBottom: `1px solid ${COLORS.borderSoft}`, background: bg }}>
                    <td style={{ padding: '10px 8px', fontSize: 12, fontWeight: 700, color: COLORS.ink }}>{t.cpf}</td>
                    <td style={{ padding: '10px 8px' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.ink }}>{t.nome}</div>
                      <div style={{ fontSize: 10, color: COLORS.textSecondary }}>{t.tipo}</div>
                      {/* Avisos e justificativas ficam na ultima coluna */}
                    </td>
                    <td style={{ padding: '10px 8px' }}><StatusBadge status={t.status_rsvp} /></td>
                    <td style={{ padding: '10px 8px', fontSize: 12, color: hasData ? COLORS.ink : COLORS.textTertiary }}>{hasData ? (t.data_ida || '--') : '--'}</td>
                    <td style={{ padding: '10px 8px', fontSize: 12, color: hasData ? (t.rota_volta ? COLORS.ink : COLORS.red) : COLORS.textTertiary }}>{hasData ? (t.rota_volta || '--') : '--'}</td>
                    <td style={{ padding: '10px 8px', fontSize: 12, color: hasData ? COLORS.textSecondary : COLORS.textTertiary }}>{hasData ? (t.rota_ida || '--') : '--'}</td>
                    <td style={{ padding: '10px 8px', fontSize: 12, color: hasData ? COLORS.textSecondary : COLORS.textTertiary }}>{hasData ? (t.rota_volta || '--') : '--'}</td>
                    <td style={{ padding: '10px 8px' }}>
                      {hasData ? (
                        <span style={{
                          padding: '2px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700,
                          background: t.classe === 'Executiva' ? COLORS.redBg : COLORS.greenBg,
                          color: t.classe === 'Executiva' ? COLORS.red : COLORS.green
                        }}>
                          {t.classe}
                        </span>
                      ) : <span style={{ color: COLORS.textTertiary, fontSize: 11 }}>--</span>}
                    </td>
                    <td style={{ padding: '10px 8px', fontSize: 12, fontWeight: 600, color: hasData ? COLORS.ink : COLORS.textTertiary }}>{hasData ? (t.loc || '--') : '--'}</td>
                    <td style={{ padding: '10px 8px', fontSize: 12, color: hasData ? COLORS.textSecondary : COLORS.textTertiary }}>{hasData ? (t.cia || '--') : '--'}</td>
                    <td style={{ padding: '10px 8px', fontSize: 12, color: hasData ? COLORS.ink : COLORS.textTertiary, fontWeight: 600 }}>
                      {hasData && t.tarifa ? `R$ ${Number(t.tarifa).toLocaleString('pt-BR')}` : '--'}
                    </td>
                    <td style={{ padding: '10px 8px', fontSize: 12, color: hasData ? COLORS.textSecondary : COLORS.textTertiary }}>
                      {hasData && t.taxa ? `R$ ${Number(t.taxa).toLocaleString('pt-BR')}` : '--'}
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      {hasData ? (
                        t.anexo ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: COLORS.green, fontSize: 11, fontWeight: 600 }}>
                            <FileText size={12} /> OK
                          </span>
                        ) : (
                          <span style={{ color: COLORS.textTertiary, fontSize: 11 }}>Pendente</span>
                        )
                      ) : (
                        <span style={{ color: COLORS.textTertiary, fontSize: 11 }}>--</span>
                      )}
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      {hasData ? (
                        warningMessages.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 280 }}>
                            <div style={{ padding: '8px 10px', borderRadius: 6, background: COLORS.amberBg, border: `1px solid ${COLORS.amberBorder}`, fontSize: 11, color: COLORS.amber, fontWeight: 700 }}>
                              {warningMessages.map((message) => (
                                <div key={message} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                                  <AlertTriangle size={12} /> {message}
                                </div>
                              ))}
                              {ocrResult?.detail && (
                                <div style={{ fontSize: 10, color: COLORS.textSecondary, marginTop: 4, fontWeight: 400 }}>
                                  <span style={{ fontWeight: 700 }}>Detalhe:</span> {ocrResult.detail}
                                </div>
                              )}
                            </div>

                            {t.flag && !ticketJustifications[t.id]?.resolved && (
                              <>
                                <textarea
                                  value={flagJust}
                                  onChange={(e) => setTicketJustifications(prev => ({
                                    ...prev,
                                    [t.id]: { ...prev[t.id], text: e.target.value }
                                  }))}
                                  placeholder="Justifique esta pendencia (compliance)..."
                                  rows={2}
                                  style={{
                                    width: '100%', padding: '8px 10px', borderRadius: 6,
                                    border: `1px solid ${flagHasJust ? COLORS.greenBorder : COLORS.amberBorder}`,
                                    fontSize: 12, fontFamily: fontStack, resize: 'vertical', outline: 'none',
                                    background: COLORS.snowWhite, color: COLORS.ink,
                                    boxShadow: flagHasJust ? '0 0 0 2px #BBF7D0' : 'none'
                                  }}
                                />
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11, color: COLORS.textSecondary }}>
                                  <button
                                    type="button"
                                    onClick={() => setTicketJustifications((prev) => ({
                                      ...prev,
                                      [t.id]: {
                                        ...(prev[t.id] || {}),
                                        documentName: prev[t.id]?.documentName ? null : 'autorizacao_previa.pdf',
                                        documentType: prev[t.id]?.documentName ? null : 'application/pdf',
                                      },
                                    }))}
                                    style={{ padding: '6px 10px', borderRadius: 6, border: `1px solid ${COLORS.borderMid}`, background: ticketJustifications[t.id]?.documentName ? COLORS.greenBg : COLORS.snowWhite, fontWeight: 700, color: ticketJustifications[t.id]?.documentName ? COLORS.green : COLORS.trueBlue, cursor: 'pointer' }}
                                  >
                                    {ticketJustifications[t.id]?.documentName ? 'Documento anexado' : 'Anexar documento'}
                                  </button>
                                  <span>{ticketJustifications[t.id]?.documentName || 'Autorização prévia, e-mail, PDF...'}</span>
                                </div>
                                <button
                                  onClick={() => {
                                    if (!flagJust.trim()) return;
                                    setTicketJustifications(prev => ({
                                      ...prev,
                                      [t.id]: { ...(prev[t.id] || {}), text: flagJust, resolved: true }
                                    }));

                                    upsertFinding({
                                      findingId: `A04::ticket::${t.id}::compliance`,
                                      selasId: selasData?.id,
                                      evidencia: getBilId(t.id),
                                      ticketIdOriginal: t.id,
                                      cpfMasked: t.cpf,
                                      hcpNome: t.nome,
                                      type: 'compliance_flag',
                                      justificativaAgencia: flagJust,
                                      documentoAnexo: ticketJustifications[t.id]?.documentName || null,
                                      confirmedAt: new Date().toISOString(),
                                    });
                                  }}
                                  disabled={!flagJust.trim()}
                                  style={{
                                    padding: '8px 10px', borderRadius: 6,
                                    border: `1px solid ${COLORS.amberBorder}`,
                                    background: flagJust.trim() ? COLORS.amber : COLORS.borderSoft,
                                    color: flagJust.trim() ? COLORS.snowWhite : COLORS.textTertiary,
                                    fontSize: 11, fontWeight: 800, cursor: flagJust.trim() ? 'pointer' : 'not-allowed',
                                    fontFamily: fontStack,
                                  }}
                                >
                                  Confirmar e resolver
                                </button>
                              </>
                            )}

                            {mismatchType && !ocrResolved[t.id] && (
                              <>
                                <textarea
                                  value={ocrJust}
                                  onChange={(e) => setOcrJustifications(prev => ({ ...prev, [t.id]: e.target.value }))}
                                  placeholder="Justifique a divergencia para o auditor..."
                                  rows={2}
                                  style={{
                                    width: '100%',
                                    padding: '8px 10px',
                                    borderRadius: 6,
                                    border: `1px solid ${ocrHasJust ? COLORS.greenBorder : COLORS.amberBorder}`,
                                    fontSize: 12,
                                    fontFamily: fontStack,
                                    resize: 'vertical',
                                    outline: 'none',
                                    background: COLORS.snowWhite,
                                    color: COLORS.ink,
                                    boxShadow: ocrHasJust ? '0 0 0 2px #BBF7D0' : 'none'
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() => setOcrAttachments((prev) => ({
                                    ...prev,
                                    [t.id]: prev[t.id]?.name ? null : { name: 'autorizacao_previa.pdf', type: 'application/pdf' },
                                  }))}
                                  style={{ padding: '6px 10px', borderRadius: 6, border: `1px solid ${COLORS.borderMid}`, background: ocrAttachments[t.id]?.name ? COLORS.greenBg : COLORS.snowWhite, fontWeight: 700, color: ocrAttachments[t.id]?.name ? COLORS.green : COLORS.trueBlue, cursor: 'pointer' }}
                                >
                                  {ocrAttachments[t.id]?.name ? 'Documento anexado' : 'Anexar documento'}
                                </button>
                                <div style={{ fontSize: 11, color: COLORS.textSecondary }}>{ocrAttachments[t.id]?.name || 'Autorização prévia, e-mail, PDF...'}</div>
                                <button
                                  onClick={() => {
                                    if (!ocrJust.trim()) return;
                                    setOcrResolved(prev => ({ ...prev, [t.id]: true }));

                                    upsertFinding({
                                      findingId: `A04::ticket::${t.id}::ocr_${mismatchType}`,
                                      selasId: selasData?.id,
                                      evidencia: getBilId(t.id),
                                      ticketIdOriginal: t.id,
                                      cpfMasked: t.cpf,
                                      hcpNome: t.nome,
                                      type: `ocr_${mismatchType}`,
                                      justificativaAgencia: ocrJust,
                                      documentoAnexo: ocrAttachments[t.id]?.name || null,
                                      confirmedAt: new Date().toISOString(),
                                    });
                                  }}
                                  disabled={!ocrJust.trim() || !!ocrResolved[t.id]}
                                  style={{
                                    padding: '8px 10px', borderRadius: 6,
                                    border: `1px solid ${COLORS.amberBorder}`,
                                    background: ocrResolved[t.id] ? COLORS.greenBg : COLORS.amber,
                                    color: ocrResolved[t.id] ? COLORS.green : COLORS.snowWhite,
                                    fontSize: 11, fontWeight: 800, cursor: (!ocrJust.trim() || ocrResolved[t.id]) ? 'not-allowed' : 'pointer',
                                    fontFamily: fontStack,
                                    opacity: (!ocrJust.trim() || ocrResolved[t.id]) ? 0.7 : 1
                                  }}
                                >
                                  {ocrResolved[t.id] ? 'Resolvido' : 'Confirmar divergencia'}
                                </button>
                              </>
                            )}

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                {ticketJustifications[t.id]?.resolved && (
                                  <div style={{ fontSize: 11, color: COLORS.green, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <CheckCircle2 size={12} /> Justificativa compliance registrada
                                  </div>
                                )}
                                {ocrResolved[t.id] && (
                                  <div style={{ fontSize: 11, color: COLORS.green, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <CheckCircle2 size={12} /> Justificativa OCR registrada
                                  </div>
                                )}
                              </div>
                              <button
                                onClick={() => handleRemoveCharge(t)}
                                style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: 6,
                                  border: `1px solid ${COLORS.redBorder}`,
                                  background: COLORS.snowWhite,
                                  color: COLORS.red,
                                  fontWeight: 900,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                                title="Remover cobrança e gerar nota de crédito"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: COLORS.green, fontSize: 11, fontWeight: 600 }}>
                            <CheckCircle2 size={12} /> OK
                          </span>
                        )
                      ) : (
                        <span style={{ color: COLORS.textTertiary, fontSize: 11 }}>--</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </FormSection>

      
      {/* ETAPA 2: PÓS-EVENTO */}
      <div style={{ marginTop: 16, marginBottom: 16, fontSize: 12, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        ETAPA 2 — PÓS-EVENTO
      </div>

      {/* RESUMO FINANCEIRO - MOVIDO PARA BAIXO */}
      <FormSection title="8. Resumo Financeiro — Aéreo" icon={FileCheck} type="green">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, marginBottom: 20 }}>
          <div style={{ textAlign: 'center', padding: 16, background: COLORS.snowWhite, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.ink }}>{realized.qtd}</div>
            <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 4 }}>Bilhetes</div>
          </div>
          <div style={{ textAlign: 'center', padding: 16, background: COLORS.snowWhite, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.ink }}>{realized.tarifa.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 4 }}>Tarifas já pagas no cartão corporativo</div>
          </div>
          <div style={{ textAlign: 'center', padding: 16, background: COLORS.snowWhite, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.ink }}>{realized.taxa.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 4 }}>Taxas já pagas no cartão corporativo</div>
          </div>
          <div style={{ textAlign: 'center', padding: 16, background: COLORS.snowWhite, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}` }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.ink }}>{realized.fee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 4 }}>Fee ({approved.fee_pct}%)</div>
          </div>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', background: COLORS.greenBg, borderRadius: 8, border: `2px solid ${COLORS.greenBorder}` }}>
          <div>
            <div style={{ fontSize: 13, color: COLORS.textSecondary }}>Total a pagar à agência</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.green }}>{finalBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            <div style={{ fontSize: 11, color: COLORS.textTertiary, marginTop: 4 }}>Somente o fee. Passagens já liquidadas no cartão corporativo.</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 13, color: COLORS.textSecondary }}>Fee</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#166534' }}>{realized.fee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
          </div>
        </div>

        {pendingJustificationsCount > 0 && (
          <div style={{ marginTop: 16, padding: '12px 16px', background: COLORS.amberBg, borderRadius: 6, border: `1px solid ${COLORS.amberBorder}`, display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
            <AlertTriangle size={16} color={COLORS.amber} />
            <span style={{ color: COLORS.amber }}>
              <strong>Atenção:</strong> {pendingJustificationsCount} pendência{pendingJustificationsCount > 1 ? 's' : ''} exige{pendingJustificationsCount > 1 ? 'm' : ''} justificativa e confirmação na linha.
            </span>
          </div>
        )}

        <button
          onClick={() => {
            // Mantem o CTA, mas o bloqueio agora inclui NF obrigatoria.
            if (!canFinalize) return;
          }}
          style={{ width: '100%', marginTop: 20, padding: '14px', 
            background: canFinalize ? COLORS.trueBlue : COLORS.amber, 
            color: COLORS.snowWhite, border: 'none', borderRadius: 8, 
            fontSize: 14, fontWeight: 700, cursor: canFinalize ? 'pointer' : 'not-allowed', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          {canFinalize ? <ArrowRight size={18} /> : <AlertTriangle size={18} />}
          {pendingJustificationsCount > 0 ? 'Confirme as pendencias na tabela para continuar' : 'Finalizar e Enviar para Auditoria'}
        </button>
      </FormSection>

      {/* Modal legado: mantido no codigo, mas o fluxo agora eh inline na tabela */}
    </div>
  );
};

export default AgencyAirView;
