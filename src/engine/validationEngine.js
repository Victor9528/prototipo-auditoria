/**
 * Validation Engine — Motor de regras executáveis.
 * 
 * Executa 24 regras de validação em paralelo contra os dados do evento
 * e retorna flags estruturadas com gravidade, evidência e origem.
 * 
 * Cada regra recebe o objeto completo do evento (scenario.json) e retorna
 * zero ou mais flags. As flags são idempotentes (mesmo input = mesma saída).
 */

// ============================================================================
// REGRAS DE VALIDAÇÃO
// ============================================================================

const RULES = [
  // --- A01: Propósito e justificativa ---
  {
    id: 'R01', aspecto: 'A01', gravidade: 'vermelho',
    nome: 'Propósito do evento não documentado',
    exec: (data) => {
      const j = data.evento_ancora.justificativa || '';
      if (j.length < 50 || !data.evento_ancora.justificativa_email_anexado) {
        return [{ descricao: `Justificativa ${j.length === 0 ? 'vazia' : `com apenas ${j.length} caracteres`} no SELAS${!data.evento_ancora.justificativa_email_anexado ? ' + e-mail de aprovação ausente' : ''}`, evidencia: 'evento.justificativa' }];
      }
      return [];
    }
  },
  // --- A02: Elegibilidade dos convidados ---
  {
    id: 'R02', aspecto: 'A02', gravidade: 'vermelho',
    nome: 'HCP sem justificativa de elegibilidade',
    exec: (data) => {
      return data.hcps_convidados
        .filter(h => h.papel_no_evento !== 'Não convidado' && (!h.justificativa_elegibilidade || h.justificativa_elegibilidade.length < 10))
        .map(h => ({ descricao: `${h.nome_canonico} sem justificativa científica de elegibilidade`, evidencia: `hcp:${h.cpf}` }));
    }
  },
  {
    id: 'R03', aspecto: 'A02', gravidade: 'amarelo',
    nome: 'CV Eletrônico expirado',
    exec: (data) => {
      const today = new Date();
      return data.hcps_convidados
        .filter(h => h.cv_eletronico_valido_ate && new Date(h.cv_eletronico_valido_ate) < today)
        .map(h => ({ descricao: `CV Eletrônico expirado para ${h.nome_canonico} (validade até ${h.cv_eletronico_valido_ate})`, evidencia: `hcp:${h.cpf}` }));
    }
  },
  {
    id: 'R04', aspecto: 'A02', gravidade: 'vermelho',
    nome: 'FMV acima do cap anual',
    exec: (data) => {
      return data.hcps_convidados
        .filter(h => h.fee_fmv && h.cap_fmv_anual && (h.fmv_consumido_no_ano_antes_deste || 0) + h.fee_fmv > h.cap_fmv_anual)
        .map(h => ({ 
          descricao: `${h.nome_canonico}: FMV consumido R$ ${((h.fmv_consumido_no_ano_antes_deste || 0) + h.fee_fmv).toLocaleString()} excede cap anual R$ ${h.cap_fmv_anual.toLocaleString()}`, 
          evidencia: `hcp:${h.cpf}` 
        }));
    }
  },
  // --- A03: Local e espaço ---
  {
    id: 'R05', aspecto: 'A03', gravidade: 'amarelo',
    nome: 'Validação anti-luxo do local ausente',
    exec: (data) => {
      if (!data.evento_ancora.local_validado) {
        return [{ descricao: 'Validação anti-luxo do local não arquivada', evidencia: 'evento.local' }];
      }
      return [];
    }
  },
  // --- A04: Bilhetes aéreos ---
  {
    id: 'R06', aspecto: 'A04', gravidade: 'vermelho',
    nome: 'Classe executiva sem aprovação',
    exec: (data) => {
      return (data.evidencias?.bilhetes_aereos || [])
        .filter(b => b.classe === 'executiva' && !b.aprovacao_email_anexada)
        .map(b => ({ descricao: `Bilhete ${b.id} em classe executiva para ${b.passageiro_bilhete} sem e-mail de aprovação`, evidencia: b.id }));
    }
  },
  {
    id: 'R07', aspecto: 'A04', gravidade: 'vermelho',
    nome: 'Bilhetes duplicados sem justificativa',
    exec: (data) => {
      const bilhetes = data.evidencias?.bilhetes_aereos || [];
      const cpfCount = {};
      bilhetes.forEach(b => { cpfCount[b.cpf] = (cpfCount[b.cpf] || 0) + 1; });
      const flags = [];
      Object.entries(cpfCount).forEach(([cpf, count]) => {
        if (count > 1) {
          const dups = bilhetes.filter(b => b.cpf === cpf);
          const hasJustificativa = dups.every(b => b.justificativa);
          if (!hasJustificativa) {
            flags.push({ descricao: `${count} bilhetes para ${dups[0].passageiro_bilhete} (${dups.map(b => b.id).join(', ')}) sem justificativa`, evidencia: dups.map(b => b.id).join(', ') });
          }
        }
      });
      return flags;
    }
  },
  // --- A04b: Rooming list ---
  {
    id: 'R08', aspecto: 'A04b', gravidade: 'amarelo',
    nome: 'Hospedagem fora da janela do evento',
    exec: (data) => {
      const eventDate = new Date(data.evento_ancora.data_realizacao);
      const dayBefore = new Date(eventDate); dayBefore.setDate(dayBefore.getDate() - 1);
      const dayAfter = new Date(eventDate); dayAfter.setDate(dayAfter.getDate() + 1);
      return (data.evidencias?.rooming_list || [])
        .filter(r => new Date(r.checkin) < dayBefore || new Date(r.checkout) > new Date(dayAfter.getTime() + 86400000))
        .map(r => ({ descricao: `Hospedagem de ${r.hospede_nome}: check-in ${r.checkin} / checkout ${r.checkout} (janela esperada: ${dayBefore.toISOString().split('T')[0]} a ${dayAfter.toISOString().split('T')[0]})`, evidencia: r.id }));
    }
  },
  {
    id: 'R09', aspecto: 'A04b', gravidade: 'vermelho',
    nome: 'HCP hospedado não era convidado aprovado',
    exec: (data) => {
      const convidadosCpf = new Set(data.hcps_convidados.filter(h => h.papel_no_evento !== 'Não convidado').map(h => h.cpf));
      return (data.evidencias?.rooming_list || [])
        .filter(r => !convidadosCpf.has(r.cpf))
        .map(r => ({ descricao: `${r.hospede_nome} hospedado mas não consta nos convidados aprovados`, evidencia: r.id }));
    }
  },
  // --- A05b: A&B individual ---
  {
    id: 'R10', aspecto: 'A05b', gravidade: 'amarelo',
    nome: 'Per capita HCP acima do limite',
    exec: (data) => {
      return (data.evidencias?.cupons_ab || [])
        .filter(c => c.tipo_consumidor === 'HCP' && c.valor_total > 180 && c.tipo_refeicao !== 'frigobar')
        .map(c => ({ descricao: `Cupom ${c.id} com per capita R$ ${c.valor_total} (limite: R$ 180 para HCP)`, evidencia: c.id }));
    }
  },
  {
    id: 'R11', aspecto: 'A05b', gravidade: 'amarelo',
    nome: 'Per capita staff acima do limite',
    exec: (data) => {
      return (data.evidencias?.cupons_ab || [])
        .filter(c => c.tipo_consumidor === 'staff' && c.valor_total > 120 && c.tipo_refeicao !== 'frigobar')
        .map(c => ({ descricao: `Cupom ${c.id} com per capita R$ ${c.valor_total} (limite: R$ 120 para staff)`, evidencia: c.id }));
    }
  },
  {
    id: 'R12', aspecto: 'A05b', gravidade: 'vermelho',
    nome: 'Cover charge identificado (vedado)',
    exec: (data) => {
      return (data.evidencias?.cupons_ab || [])
        .filter(c => c.tem_cover)
        .map(c => ({ descricao: `Cover charge no cupom ${c.id} (item vedado)`, evidencia: c.id }));
    }
  },
  {
    id: 'R13', aspecto: 'A05b', gravidade: 'amarelo',
    nome: 'Gorjeta acima de 10%',
    exec: (data) => {
      return (data.evidencias?.cupons_ab || [])
        .filter(c => c.gorjeta_pct > 10)
        .map(c => ({ descricao: `Cupom ${c.id}: gorjeta ${c.gorjeta_pct}% (limite: 10%)`, evidencia: c.id }));
    }
  },
  {
    id: 'R14', aspecto: 'A05b', gravidade: 'amarelo',
    nome: 'Frigobar com itens não autorizados',
    exec: (data) => {
      const permitidos = ['água', 'refrigerante', 'água mineral'];
      return (data.evidencias?.cupons_ab || [])
        .filter(c => c.tipo_refeicao === 'frigobar')
        .filter(c => c.itens?.some(i => !permitidos.some(p => i.descricao.toLowerCase().includes(p))))
        .map(c => {
          const itensFora = c.itens.filter(i => !permitidos.some(p => i.descricao.toLowerCase().includes(p)));
          return { descricao: `Frigobar ${c.id}: ${itensFora.map(i => i.descricao).join(', ')} (não autorizado)`, evidencia: c.id };
        });
    }
  },
  // --- A05c: Bebida alcoólica ---
  {
    id: 'R15', aspecto: 'A05c', gravidade: 'vermelho',
    nome: 'Álcool em almoço (vedado)',
    exec: (data) => {
      return (data.evidencias?.cupons_ab || [])
        .filter(c => c.tipo_refeicao === 'almoco' && c.tem_alcool)
        .map(c => ({ descricao: `Bebida alcoólica em almoço — cupom ${c.id}`, evidencia: c.id }));
    }
  },
  {
    id: 'R16', aspecto: 'A05c', gravidade: 'amarelo',
    nome: 'Mais de 2 long necks por pessoa em jantar',
    exec: (data) => {
      return (data.evidencias?.cupons_ab || [])
        .filter(c => c.tipo_refeicao === 'jantar' && c.long_necks > 2)
        .map(c => ({ descricao: `Cupom ${c.id}: ${c.long_necks} long necks (limite: 2 por pessoa em jantar)`, evidencia: c.id }));
    }
  },
  // --- A06: Contratos e pagamentos ---
  {
    id: 'R17', aspecto: 'A06', gravidade: 'vermelho',
    nome: 'Pagamento ao Speaker antes do evento',
    exec: (data) => {
      const eventDate = new Date(data.evento_ancora.data_realizacao);
      return (data.evidencias?.pagamentos_speaker || [])
        .filter(p => new Date(p.data_pagamento) < eventDate)
        .map(p => {
          const hcp = data.hcps_convidados.find(h => h.cpf === p.cpf_speaker);
          return { descricao: `Pagamento a ${hcp?.nome_canonico || p.cpf_speaker} em ${p.data_pagamento} — antes do evento (${data.evento_ancora.data_realizacao})`, evidencia: p.id };
        });
    }
  },
  // --- A06b: Aceites vs presença ---
  {
    id: 'R18', aspecto: 'A06b', gravidade: 'vermelho',
    nome: 'HCP presente sem estar na lista aprovada',
    exec: (data) => {
      const convidadosCpf = new Set(data.hcps_convidados.filter(h => h.papel_no_evento !== 'Não convidado').map(h => h.cpf));
      return (data.evidencias?.lista_presenca || [])
        .filter(p => !convidadosCpf.has(p.cpf))
        .map(p => ({ descricao: `${p.nome} presente na lista mas não constava nos convidados aprovados`, evidencia: `lista_presenca:${p.cpf}` }));
    }
  },
  // --- A07: Conteúdo científico ---
  {
    id: 'R19', aspecto: 'A07', gravidade: 'vermelho',
    nome: 'Aprovação Medical ausente',
    exec: (data) => {
      if (!data.evento_ancora.medical_email_aprovacao_aula) {
        return [{ descricao: 'E-mail de aprovação Medical de aula/slides ausente', evidencia: 'evento.medical_email_aprovacao_aula' }];
      }
      return [];
    }
  },
  {
    id: 'R20', aspecto: 'A07', gravidade: 'amarelo',
    nome: 'Agenda com < 75% conteúdo científico',
    exec: (data) => {
      const pct = data.evento_ancora.agenda?.pct_cientifico_calculado;
      if (pct && pct < 75) {
        return [{ descricao: `Agenda com ${pct}% de conteúdo científico (mínimo: 75%)`, evidencia: 'evento.agenda' }];
      }
      return [];
    }
  },
  // --- A08: Custos e pagamentos ---
  {
    id: 'R21', aspecto: 'A08', gravidade: 'dynamic', // calculado
    nome: 'NFs excedem PO',
    exec: (data) => {
      const nfs = data.evidencias?.notas_fiscais || [];
      const somaNFs = nfs.reduce((s, n) => s + n.valor, 0);
      const po = data.evento_ancora.po_coupa.valor_aprovado;
      if (somaNFs > po) {
        const estouro = somaNFs - po;
        const pct = (estouro / po * 100).toFixed(2);
        return [{
          descricao: `Soma das NFs (R$ ${somaNFs.toLocaleString()}) excede PO (R$ ${po.toLocaleString()}) em R$ ${estouro.toLocaleString()} (${pct}%)`,
          evidencia: nfs.map(n => n.id).join(', '),
          gravidade: Number(pct) > 5 ? 'vermelho' : 'amarelo'
        }];
      }
      return [];
    }
  },
  {
    id: 'R22', aspecto: 'A08', gravidade: 'vermelho',
    nome: 'Margem da agência > 25%',
    exec: (data) => {
      const margem = data.evento_ancora.agencia_logistica.margem_pct_estimada;
      if (margem > 25) {
        return [{ descricao: `Margem da agência ${data.evento_ancora.agencia_logistica.nome}: ${margem}% (limite: 25%)`, evidencia: 'agencia.margem' }];
      }
      return [];
    }
  },
  // --- A02: Lei da Transparência MG ---
  {
    id: 'R23', aspecto: 'A02', gravidade: 'amarelo',
    nome: 'HCP de MG sem detalhamento individual',
    exec: (data) => {
      if (data.lei_transparencia?.detalhamento_individual_mg_completo) return [];
      return data.hcps_convidados
        .filter(h => h.uf === 'MG' && h.papel_no_evento !== 'Não convidado')
        .map(h => ({ descricao: `${h.nome_canonico} (MG) sem detalhamento individual de Lei da Transparência`, evidencia: `hcp:${h.cpf}` }));
    }
  },
  // --- A09: Prova de execução ---
  {
    id: 'R24', aspecto: 'A09', gravidade: 'amarelo',
    nome: 'Fotos do evento ausentes',
    exec: (data) => {
      if (!data.evento_ancora.fotos_arquivadas) {
        return [{ descricao: 'Fotos do evento ausentes na pasta de auditoria', evidencia: 'evento.fotos' }];
      }
      return [];
    }
  },
];

// ============================================================================
// ENGINE
// ============================================================================

/**
 * Executa todas as regras de validação contra os dados do evento.
 * @param {Object} eventData - Dados completos do evento (formato scenario.json)
 * @returns {Object} Resultado da validação
 */
export const runValidation = (eventData) => {
  const startTime = performance.now();
  const flags = [];
  const ruleResults = [];

  RULES.forEach(rule => {
    try {
      const results = rule.exec(eventData);
      const passed = results.length === 0;
      
      ruleResults.push({
        id: rule.id,
        nome: rule.nome,
        aspecto: rule.aspecto,
        passed,
        flagCount: results.length,
      });

      results.forEach((result, idx) => {
        flags.push({
          id: `${rule.id}-${idx + 1}`,
          regra: rule.id,
          aspecto: rule.aspecto,
          gravidade: result.gravidade || rule.gravidade,
          descricao: result.descricao,
          evidencia: result.evidencia,
          ruleNome: rule.nome,
          timestamp: new Date().toISOString(),
        });
      });
    } catch (err) {
      ruleResults.push({
        id: rule.id, nome: rule.nome, aspecto: rule.aspecto,
        passed: null, error: err.message,
      });
    }
  });

  const endTime = performance.now();

  return {
    eventId: eventData.evento_ancora?.id || 'unknown',
    executedAt: new Date().toISOString(),
    durationMs: Math.round(endTime - startTime),
    totalRules: RULES.length,
    rulesPassed: ruleResults.filter(r => r.passed === true).length,
    rulesFailed: ruleResults.filter(r => r.passed === false).length,
    rulesError: ruleResults.filter(r => r.passed === null).length,
    flags,
    ruleResults,
    summary: {
      vermelho: flags.filter(f => f.gravidade === 'vermelho').length,
      amarelo: flags.filter(f => f.gravidade === 'amarelo').length,
      total: flags.length,
    }
  };
};

/**
 * Retorna a lista de regras disponíveis (para exibição).
 */
export const getRules = () => RULES.map(r => ({
  id: r.id,
  aspecto: r.aspecto,
  gravidade: r.gravidade,
  nome: r.nome,
}));

/**
 * Executa cruzamentos de dados entre evidências.
 * O "pulo do gato" descrito no TO-BE.
 */
export const runCrossChecks = (eventData) => {
  const checks = [];
  const hcps = eventData.hcps_convidados || [];
  const bilhetes = eventData.evidencias?.bilhetes_aereos || [];
  const rooming = eventData.evidencias?.rooming_list || [];
  const presenca = eventData.evidencias?.lista_presenca || [];
  const cupons = eventData.evidencias?.cupons_ab || [];

  // Cruzamento 1: Convidado → Bilhete → Hotel → Presença → Cupom
  hcps.filter(h => h.papel_no_evento !== 'Não convidado').forEach(hcp => {
    const temBilhete = bilhetes.some(b => b.cpf === hcp.cpf);
    const temHotel = rooming.some(r => r.cpf === hcp.cpf);
    const temPresenca = presenca.some(p => p.cpf === hcp.cpf);
    const temCupom = cupons.some(c => c.cpf_resolvido_via_rl === hcp.cpf);

    checks.push({
      cpf: hcp.cpf,
      nome: hcp.nome_canonico,
      papel: hcp.papel_no_evento,
      convidado: true,
      bilhete: temBilhete,
      hotel: temHotel,
      presenca: temPresenca,
      cupom: temCupom,
      aceite: hcp.aceite_servicos_selas || [],
      gaps: [
        !temBilhete && hcp.aceite_servicos_selas?.includes('passagem') ? 'Aceite passagem mas sem bilhete' : null,
        !temHotel && hcp.aceite_servicos_selas?.includes('hospedagem') ? 'Aceite hospedagem mas sem rooming' : null,
        !temPresenca ? 'Convidado sem assinatura na lista' : null,
      ].filter(Boolean),
    });
  });

  // Cruzamento 2: Presentes que não eram convidados
  presenca.forEach(p => {
    if (!hcps.find(h => h.cpf === p.cpf && h.papel_no_evento !== 'Não convidado')) {
      checks.push({
        cpf: p.cpf,
        nome: p.nome,
        papel: 'Não convidado',
        convidado: false,
        bilhete: bilhetes.some(b => b.cpf === p.cpf),
        hotel: rooming.some(r => r.cpf === p.cpf),
        presenca: true,
        cupom: cupons.some(c => c.cpf_resolvido_via_rl === p.cpf),
        aceite: [],
        gaps: ['Presente sem ser convidado aprovado'],
      });
    }
  });

  return checks;
};
