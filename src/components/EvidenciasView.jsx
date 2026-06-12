import React from 'react';
import { 
  ScrollText, Plane, Hotel, Receipt, TrendingUp, 
  Users, ShieldCheck, Camera, Mail, FileCheck, FileX 
} from 'lucide-react';
import { COLORS, fontStack } from '../styles/theme';
import SectionHeader from './SectionHeader';
import StatusDot from './StatusDot';

const EvidenceCategoryCard = ({ cat }) => {
  const Icon = cat.icon;
  const completion = (cat.count / cat.total) * 100;
  const status = cat.count === cat.total ? 'verde' : cat.count === 0 ? 'vermelho' : 'amarelo';

  return (
    <div style={{
      background: COLORS.snowWhite,
      border: `1px solid ${COLORS.borderSoft}`,
      borderRadius: 8,
      padding: 18,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 6,
          background: COLORS.trueBlue05,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={18} color={COLORS.trueBlue} />
        </div>
        <StatusDot status={status} size={10} />
      </div>

      <h4 style={{ fontSize: 14, fontWeight: 600, color: COLORS.ink, margin: '0 0 4px' }}>
        {cat.nome}
      </h4>
      <div style={{ fontSize: 12, color: COLORS.textSecondary, marginBottom: 12 }}>
        {cat.count} de {cat.total} documentos
      </div>

      <div style={{ height: 4, background: COLORS.trueBlue10, borderRadius: 2, overflow: 'hidden', marginBottom: 12 }}>
        <div style={{
          width: `${completion}%`,
          height: '100%',
          background: completion === 100 ? COLORS.green : COLORS.trueBlue,
        }} />
      </div>

      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {cat.items.map((item, i) => {
          const isPending = item.startsWith('[Pendente]');
          return (
            <li key={i} style={{
              fontSize: 12,
              color: isPending ? COLORS.red : COLORS.textSecondary,
              padding: '4px 0',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              {isPending ? <FileX size={12} /> : <FileCheck size={12} color={COLORS.green} />}
              {item.replace('[Pendente] ', '')}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const EvidenciasView = () => {
  const categorias = [
    { id: 'cont', nome: 'Conteúdo científico', icon: ScrollText, count: 1, total: 2, items: ['Agenda do evento (SELAS)', '[Pendente] E-mail aprovação Medical'] },
    { id: 'log', nome: 'Logística e viagens', icon: Plane, count: 5, total: 5, items: ['BIL-001 a BIL-005 (5 bilhetes aéreos)'] },
    { id: 'hosp', nome: 'Hospedagem', icon: Hotel, count: 3, total: 3, items: ['RL-001 a RL-003 (Rooming List)'] },
    { id: 'ab', nome: 'A&B (cupons individuais)', icon: Receipt, count: 4, total: 4, items: ['CUP-001 a CUP-004 (4 cupons LTN)'] },
    { id: 'fin', nome: 'Financeiro', icon: TrendingUp, count: 3, total: 3, items: ['NF-001 (LTN)', 'NF-002 (Hotel)', 'PAG-001 (Speaker)'] },
    { id: 'pres', nome: 'Lista de presença', icon: Users, count: 1, total: 1, items: ['Lista EDC com 5 assinaturas'] },
    { id: 'comp', nome: 'Compliance / Aprovações', icon: ShieldCheck, count: 0, total: 4, items: ['[Pendente] Justificativa do evento', '[Pendente] Validação anti-luxo do local', '[Pendente] Aprovação Medical de aula', '[Pendente] Comprovante de não-antecipação'] },
    { id: 'exe', nome: 'Prova de execução', icon: Camera, count: 1, total: 3, items: ['Lista de presença', '[Pendente] Fotos do evento', '[Pendente] Slides aprovados'] },
  ];

  return (
    <div>
      <SectionHeader
        title="Evidências organizadas por categoria"
        subtitle="Documentos recebidos e pendentes para o evento"
        action={
          <button style={{
            padding: '8px 16px',
            background: COLORS.trueBlue,
            color: COLORS.snowWhite,
            border: 'none',
            borderRadius: 4,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6,
            fontFamily: fontStack,
          }}>
            <Mail size={14} /> Cobrar agência
          </button>
        }
      />

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 16,
      }}>
        {categorias.map(cat => <EvidenceCategoryCard key={cat.id} cat={cat} />)}
      </div>
    </div>
  );
};

export default EvidenciasView;
