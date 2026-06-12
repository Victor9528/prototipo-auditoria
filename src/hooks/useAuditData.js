import { useState, useEffect, useMemo } from 'react';
import scenarioData from '../data/scenario.json';

/**
 * useAuditData Hook
 * 
 * Atualmente carrega dados do JSON local, mas está estruturado para 
 * facilitar a transição para Supabase ou uma API REST.
 */
export const useAuditData = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(scenarioData);

  // Mapeamento de dados para o formato interno da aplicação
  const mappedData = useMemo(() => {
    if (!data) return null;

    const SCENARIO = {
      evento: {
        id: data.evento_ancora.id,
        selas_id: data.evento_ancora.selas_id,
        tipo: data.evento_ancora.tipo,
        titulo: data.evento_ancora.titulo,
        data_realizacao: data.evento_ancora.data_realizacao,
        horario: data.evento_ancora.horario,
        local: `${data.evento_ancora.local.nome} — ${data.evento_ancora.local.cidade}, ${data.evento_ancora.local.uf}`,
        agencia: data.evento_ancora.agencia_logistica.nome,
        centro_custo: data.evento_ancora.centro_custo,
        po_numero: data.evento_ancora.po_coupa.numero,
        po_valor: data.evento_ancora.po_coupa.valor_aprovado,
        valor_faturado: data.evento_ancora.valor_faturado_total,
        medical_lead: data.evento_ancora.medical_lead,
        gerente_produto: data.evento_ancora.gerente_produto,
        status: "Em auditoria",
        n_hcps_convidados: data.hcps_convidados.filter(h => h.papel !== 'Não convidado').length,
        n_hcps_compareceram: data.hcps_convidados.length,
      },
      aspectos: data.checklist_aspectos.map(a => ({
        id: a.id,
        nome: a.nome,
        tipo: a.tipo_auditoria,
        responsavel: "Coordenação",
        status: data.flags_esperadas.find(f => f.aspecto === a.id && f.gravidade === 'vermelho') 
          ? 'vermelho' 
          : data.flags_esperadas.find(f => f.aspecto === a.id && f.gravidade === 'amarelo')
          ? 'amarelo'
          : 'verde',
        gap_historico: a.gap_historico,
        evidencias: a.id === 'A01' ? 1 : a.id === 'A02' ? 2 : 1,
        total_evidencias: 2,
      })),
      flags: data.flags_esperadas.map(f => ({
        id: f.id,
        aspecto: f.aspecto,
        gravidade: f.gravidade,
        descricao: f.descricao,
        evidencia: f.evidencias_relacionadas[0],
        regra: f.regra,
      })),
      hcps: data.hcps_convidados.map(h => ({
        cpf: h.cpf,
        nome: h.nome_canonico,
        crm: h.crm,
        uf: h.uf,
        papel: h.papel_no_evento,
        segmentacao: h.segmentacao_kol,
        flags: data.flags_esperadas.filter(f => f.evidencias_relacionadas.some(e => e.includes(h.cpf))).length,
      })),
    };

    return SCENARIO;
  }, [data]);

  // Função para simular atualização de dados (útil para o futuro)
  const refreshData = async () => {
    setLoading(true);
    try {
      // Simular chamada de API
      await new Promise(resolve => setTimeout(resolve, 500));
      setData(scenarioData);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    scenario: mappedData,
    refreshData
  };
};
