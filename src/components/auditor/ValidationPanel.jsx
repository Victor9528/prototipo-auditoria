import React, { useState, useMemo, useEffect } from 'react';
import { COLORS, fontStack } from '../../styles/theme';
import { Zap, CheckCircle2, XCircle, AlertTriangle, Clock, ChevronDown, ChevronUp, ArrowRight, Users, FileSearch, Cpu } from 'lucide-react';
import scenarioData from '../../data/scenario.json';
import { runValidation, runCrossChecks, getRules } from '../../engine/validationEngine';

const ValidationPanel = () => {
  const [validationResult, setValidationResult] = useState(null);
  const [crossChecks, setCrossChecks] = useState(null);
  const [running, setRunning] = useState(false);
  const [expandedRule, setExpandedRule] = useState(null);
  const [activeTab, setActiveTab] = useState('rules');

  const handleRunValidation = () => {
    setRunning(true);
    // Simula delay de processamento
    setTimeout(() => {
      const result = runValidation(scenarioData);
      const checks = runCrossChecks(scenarioData);
      setValidationResult(result);
      setCrossChecks(checks);
      setRunning(false);
    }, 800);
  };

  const rules = getRules();

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.ink, margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Cpu size={24} color={COLORS.trueBlue} /> Motor de Validação IA/OCR
          </h2>
          <p style={{ fontSize: 13, color: COLORS.textSecondary, margin: 0 }}>
            {rules.length} regras configuradas · Cruzamento automático de dados
          </p>
        </div>
        <button onClick={handleRunValidation} disabled={running}
          style={{ padding: '12px 24px', background: running ? COLORS.textTertiary : COLORS.trueBlue, color: COLORS.snowWhite, border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: running ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', gap: 8, fontFamily: fontStack }}>
          <Zap size={18} /> {running ? 'Processando...' : 'Executar Validação'}
        </button>
      </div>

      {/* Resultado */}
      {validationResult && (
        <>
          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 24 }}>
            <KpiBox label="Regras executadas" value={validationResult.totalRules} color={COLORS.trueBlue} bg={COLORS.trueBlue05} />
            <KpiBox label="Aprovadas" value={validationResult.rulesPassed} color="#166534" bg="#F0FDF4" />
            <KpiBox label="Reprovadas" value={validationResult.rulesFailed} color={COLORS.red} bg={COLORS.redBg} />
            <KpiBox label="Flags geradas" value={validationResult.flags.length} color={COLORS.amber} bg={COLORS.amberBg} />
            <KpiBox label="Tempo" value={`${validationResult.durationMs}ms`} color={COLORS.textSecondary} bg={COLORS.trueBlue05} icon={Clock} />
          </div>

          {/* Semáforo */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
            <div style={{ flex: 1, padding: 16, background: COLORS.redBg, borderRadius: 8, border: `1px solid ${COLORS.redBorder}`, textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.red }}>{validationResult.summary.vermelho}</div>
              <div style={{ fontSize: 11, color: COLORS.red, fontWeight: 600 }}>🔴 Críticos</div>
            </div>
            <div style={{ flex: 1, padding: 16, background: COLORS.amberBg, borderRadius: 8, border: `1px solid ${COLORS.amberBorder}`, textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.amber }}>{validationResult.summary.amarelo}</div>
              <div style={{ fontSize: 11, color: COLORS.amber, fontWeight: 600 }}>🟡 Atenção</div>
            </div>
            <div style={{ flex: 1, padding: 16, background: '#F0FDF4', borderRadius: 8, border: '1px solid #BBF7D0', textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#166534' }}>{validationResult.rulesPassed}</div>
              <div style={{ fontSize: 11, color: '#166534', fontWeight: 600 }}>🟢 Conformes</div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 0, borderBottom: `1px solid ${COLORS.borderSoft}`, marginBottom: 20 }}>
            {[
              { id: 'rules', label: 'Regras de Validação', icon: Zap },
              { id: 'crosscheck', label: 'Cruzamento de Dados', icon: Users },
              { id: 'ocr', label: 'Resultados OCR', icon: FileSearch },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                style={{ padding: '10px 20px', background: 'none', border: 'none', borderBottom: `2px solid ${activeTab === tab.id ? COLORS.trueBlue : 'transparent'}`, color: activeTab === tab.id ? COLORS.trueBlue : COLORS.textSecondary, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: fontStack }}>
                <tab.icon size={14} /> {tab.label}
              </button>
            ))}
          </div>

          {/* Tab: Regras */}
          {activeTab === 'rules' && (
            <div style={{ background: COLORS.snowWhite, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, overflow: 'hidden' }}>
              {validationResult.ruleResults.map((rule, idx) => (
                <div key={rule.id} style={{ borderBottom: idx < validationResult.ruleResults.length - 1 ? `1px solid ${COLORS.borderSoft}` : 'none' }}>
                  <div
                    onClick={() => setExpandedRule(expandedRule === rule.id ? null : rule.id)}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background = COLORS.trueBlue05}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {rule.passed ? <CheckCircle2 size={16} color="#22C55E" /> : <XCircle size={16} color={COLORS.red} />}
                      <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, minWidth: 36 }}>{rule.id}</span>
                      <span style={{ fontSize: 13, color: COLORS.ink }}>{rule.nome}</span>
                      <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: COLORS.trueBlue05, color: COLORS.textTertiary }}>{rule.aspecto}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {rule.flagCount > 0 && (
                        <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: COLORS.redBg, color: COLORS.red, fontWeight: 700 }}>
                          {rule.flagCount} flag{rule.flagCount > 1 ? 's' : ''}
                        </span>
                      )}
                      {expandedRule === rule.id ? <ChevronUp size={14} color={COLORS.textTertiary} /> : <ChevronDown size={14} color={COLORS.textTertiary} />}
                    </div>
                  </div>
                  {/* Expanded: flags dessa regra */}
                  {expandedRule === rule.id && (
                    <div style={{ padding: '0 16px 12px 58px' }}>
                      {validationResult.flags.filter(f => f.regra === rule.id).map(flag => (
                        <div key={flag.id} style={{ padding: '8px 12px', marginBottom: 4, background: flag.gravidade === 'vermelho' ? COLORS.redBg : COLORS.amberBg, borderRadius: 6, borderLeft: `3px solid ${flag.gravidade === 'vermelho' ? COLORS.red : COLORS.amber}`, fontSize: 12, color: COLORS.ink }}>
                          <div style={{ fontWeight: 600 }}>{flag.descricao}</div>
                          <div style={{ fontSize: 11, color: COLORS.textTertiary, marginTop: 2 }}>Evidência: {flag.evidencia}</div>
                        </div>
                      ))}
                      {rule.passed && <div style={{ fontSize: 12, color: '#166534', fontStyle: 'italic' }}>✓ Nenhuma divergência encontrada</div>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Tab: Cross-checks */}
          {activeTab === 'crosscheck' && crossChecks && (
            <div style={{ background: COLORS.snowWhite, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: `2px solid ${COLORS.borderSoft}` }}>
                    {['Nome', 'Papel', 'Convidado', 'Bilhete', 'Hotel', 'Presença', 'Cupom', 'Gaps'].map(h => (
                      <th key={h} style={{ padding: '10px 12px', fontSize: 11, fontWeight: 700, color: COLORS.textTertiary, textTransform: 'uppercase', textAlign: 'left' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {crossChecks.map(check => (
                    <tr key={check.cpf} style={{ borderBottom: `1px solid ${COLORS.borderSoft}`, background: check.gaps.length > 0 ? COLORS.amberBg : 'transparent' }}>
                      <td style={{ padding: '10px 12px', fontSize: 13, fontWeight: 600 }}>{check.nome}</td>
                      <td style={{ padding: '10px 12px', fontSize: 12 }}>{check.papel}</td>
                      {['convidado', 'bilhete', 'hotel', 'presenca', 'cupom'].map(field => (
                        <td key={field} style={{ padding: '10px 12px', textAlign: 'center' }}>
                          {check[field] ? <CheckCircle2 size={16} color="#22C55E" /> : <XCircle size={16} color={COLORS.textTertiary} />}
                        </td>
                      ))}
                      <td style={{ padding: '10px 12px', fontSize: 11 }}>
                        {check.gaps.length > 0 ? (
                          check.gaps.map((g, i) => (
                            <div key={i} style={{ color: COLORS.red, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <AlertTriangle size={10} /> {g}
                            </div>
                          ))
                        ) : (
                          <span style={{ color: '#166534' }}>OK</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab: OCR */}
          {activeTab === 'ocr' && (
            <div style={{ background: COLORS.snowWhite, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, padding: 24 }}>
              <div style={{ textAlign: 'center', marginBottom: 20, fontSize: 12, color: COLORS.textTertiary, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <FileSearch size={16} /> Resultados da extração OCR dos documentos enviados pela agência
              </div>
              {[
                { tipo: 'Bilhete Aéreo', doc: 'BIL-001 — CARLOS SILVA', confianca: 94, campos: 12, warnings: 1 },
                { tipo: 'Bilhete Aéreo', doc: 'BIL-002 — MARIA SOUZA', confianca: 97, campos: 12, warnings: 0 },
                { tipo: 'Bilhete Aéreo', doc: 'BIL-003 — PEDRO PEREIRA', confianca: 96, campos: 12, warnings: 0 },
                { tipo: 'Bilhete Aéreo', doc: 'BIL-004/005 — FERNANDO COSTA', confianca: 93, campos: 12, warnings: 1 },
                { tipo: 'Nota Fiscal', doc: 'NF-001 — LTN Eventos', confianca: 97, campos: 10, warnings: 0 },
                { tipo: 'Nota Fiscal', doc: 'NF-002 — Hotel Tivoli', confianca: 98, campos: 10, warnings: 0 },
                { tipo: 'Voucher Hotel', doc: 'RL-001 — Maria Souza', confianca: 91, campos: 8, warnings: 1 },
                { tipo: 'Voucher Hotel', doc: 'RL-002 — Pedro Pereira', confianca: 95, campos: 8, warnings: 0 },
                { tipo: 'Voucher Hotel', doc: 'RL-003 — Fernando Costa', confianca: 94, campos: 8, warnings: 0 },
                { tipo: 'Cupom A&B', doc: 'CUP-001 — Quarto 304', confianca: 88, campos: 6, warnings: 3 },
                { tipo: 'Cupom A&B', doc: 'CUP-002 — Quarto 412', confianca: 92, campos: 6, warnings: 0 },
                { tipo: 'Cupom A&B', doc: 'CUP-003 — Frigobar 412', confianca: 90, campos: 4, warnings: 1 },
                { tipo: 'Cupom A&B', doc: 'CUP-004 — Quarto 501', confianca: 94, campos: 6, warnings: 0 },
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${COLORS.borderSoft}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: COLORS.trueBlue05, color: COLORS.textTertiary, fontWeight: 700, minWidth: 80, textAlign: 'center' }}>{item.tipo}</span>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{item.doc}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: 12, color: COLORS.textSecondary }}>{item.campos} campos</span>
                    <div style={{ width: 60, height: 6, background: COLORS.trueBlue05, borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${item.confianca}%`, background: item.confianca > 95 ? '#22C55E' : item.confianca > 90 ? COLORS.amber : COLORS.red, borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: item.confianca > 95 ? '#166534' : item.confianca > 90 ? COLORS.amber : COLORS.red, minWidth: 32 }}>{item.confianca}%</span>
                    {item.warnings > 0 && (
                      <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 10, background: COLORS.amberBg, color: COLORS.amber, fontWeight: 700 }}>
                        ⚠ {item.warnings}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Estado inicial */}
      {!validationResult && !running && (
        <div style={{ textAlign: 'center', padding: 60, background: COLORS.snowWhite, borderRadius: 12, border: `1px solid ${COLORS.borderSoft}` }}>
          <Zap size={48} color={COLORS.textTertiary} style={{ marginBottom: 16 }} />
          <div style={{ fontSize: 16, fontWeight: 600, color: COLORS.textSecondary }}>Motor de Validação Pronto</div>
          <div style={{ fontSize: 13, color: COLORS.textTertiary, marginTop: 4, maxWidth: 400, margin: '4px auto 0' }}>
            Clique em "Executar Validação" para rodar {rules.length} regras contra os dados do evento ZEUS, incluindo OCR dos documentos e cruzamento automático.
          </div>
        </div>
      )}
    </div>
  );
};

// Sub-componente
const KpiBox = ({ label, value, color, bg, icon: Icon }) => (
  <div style={{ padding: 16, background: bg, borderRadius: 8, border: `1px solid ${COLORS.borderSoft}`, textAlign: 'center' }}>
    {Icon && <Icon size={14} color={color} style={{ marginBottom: 4 }} />}
    <div style={{ fontSize: 22, fontWeight: 800, color }}>{value}</div>
    <div style={{ fontSize: 11, color, fontWeight: 600 }}>{label}</div>
  </div>
);

export default ValidationPanel;
