/**
 * OCR Engine (Mock) — Simula extração de dados estruturados de PDFs.
 * 
 * No MVP, retorna dados pré-populados que "simulam" o resultado de OCR real.
 * A arquitetura permite substituição futura por Tesseract.js, Google Vision, etc.
 */

/**
 * Simula OCR em um bilhete aéreo PDF.
 * Retorna dados estruturados extraídos.
 */
export const extractBilheteAereo = (pdfFile) => {
  // Simula delay de processamento OCR
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        success: true,
        confidence: 0.94,
        processingTimeMs: 1240,
        extracted: {
          passageiro: "CARLOS SILVA",
          numero_bilhete: "957-2233445566",
          localizador: "AXZ12",
          cia: "LATAM",
          classe: "executiva",
          trecho_ida: "GIG → GRU",
          trecho_volta: "GRU → GIG",
          data_ida: "2026-01-26",
          data_volta: "2026-01-26",
          tarifa: 4500.00,
          taxa: 62.50,
          total: 4562.50,
          moeda: "BRL",
          forma_pagamento: "Faturado",
        },
        warnings: [
          { field: "classe", message: "Classe executiva detectada — verificar aprovação" }
        ]
      });
    }, 300);
  });
};

/**
 * Simula OCR em uma Nota Fiscal PDF.
 */
export const extractNotaFiscal = (pdfFile) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        success: true,
        confidence: 0.97,
        processingTimeMs: 890,
        extracted: {
          numero_nf: "2024001",
          serie: "1",
          data_emissao: "2026-02-05",
          fornecedor: "LTN Eventos & Logística",
          cnpj_fornecedor: "74.485.806/0001-53",
          tomador: "Novo Nordisk Farmacêutica do Brasil Ltda",
          cnpj_tomador: "82.277.955/0001-55",
          descricao: "Fee de agenciamento — Evento ZEUS 183604",
          valor_servicos: 4347.83,
          base_calculo_iss: 4347.83,
          aliquota_iss: 5.00,
          valor_iss: 217.39,
          valor_total: 4347.83,
        },
        validation: {
          cnpj_valido: true,
          valor_matches_expected: true,
          data_posterior_evento: true,
        }
      });
    }, 300);
  });
};

/**
 * Simula OCR em um comprovante de pagamento da agência ao hotel.
 */
export const extractComprovantePagamentoHotel = (pdfFile) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        success: true,
        confidence: 0.95,
        processingTimeMs: 760,
        extracted: {
          hotel: "Laghetto Stilo SP",
          pagador: "LTN Eventos & Logística",
          beneficiario: "Laghetto Stilo SP",
          data_pagamento: "2026-02-06",
          meio_pagamento: "TED",
          valor_pago: 20400.00,
          moeda: "BRL",
          referencia: "Pagamento referente a hospedagem do evento ZEUS 183604",
        },
        validation: {
          valor_compativel_nf: true,
          beneficiario_ok: true,
        }
      });
    }, 300);
  });
};

/**
 * Simula OCR em um voucher de hotel PDF.
 */
export const extractVoucherHotel = (pdfFile) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        success: true,
        confidence: 0.91,
        processingTimeMs: 1050,
        extracted: {
          hotel: "Hotel Tivoli Mofarrej",
          hospede: "ALBERTO FONSECA",
          quarto: "412",
          checkin: "2026-01-25",
          checkout: "2026-01-27",
          diarias: 2,
          valor_diaria: 567.00,
          valor_total: 1134.00,
          incluso: ["Café da manhã"],
          extras: [],
        },
        crossCheck: {
          hospede_encontrado_selas: true,
          datas_dentro_janela: true,
        }
      });
    }, 300);
  });
};

/**
 * Simula OCR em um cupom de A&B.
 */
export const extractCupomAB = (pdfFile) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const itens = [
        { descricao: "Risoto de funghi", valor: 120.00 },
        { descricao: "Longneck Heineken", valor: 20.00, flag: "alcool", tipo_alcool: "longneck", qtd: 3 },
        { descricao: "Meia garrafa de vinho tinto Cabernet", valor: 80.00, flag: "alcool", tipo_alcool: "vinho", qtd: 1 },
        { descricao: "Sobremesa", valor: 40.00 },
        { descricao: "Couvert artístico", valor: 20.00, flag: "cover" },
      ];
      const valorAlcoolicos = itens
        .filter(i => i.flag === 'alcool')
        .reduce((acc, i) => acc + ((Number(i.valor) || 0) * (Number(i.qtd) || 1)), 0);
      resolve({
        success: true,
        confidence: 0.88,
        processingTimeMs: 1380,
        extracted: {
          estabelecimento: "Hotel Tivoli Mofarrej — Restaurante",
          quarto: 304,
          data: "2026-01-25",
          tipo_refeicao: "almoco",
          itens,
          valor_total: 300.00,
          gorjeta_pct: 10,
          tem_alcool: true,
          valor_alcoolicos: valorAlcoolicos,
          quantidade_itens: itens.length,
        },
        autoFlags: [
          { tipo: "vermelho", descricao: "Bebida alcoólica detectada acima do limite por convidado" },
          { tipo: "vermelho", descricao: "Couvert artístico detectado na nota" },
          { tipo: "amarelo", descricao: "Per capita R$ 300 acima do limite R$ 280" },
        ]
      });
    }, 300);
  });
};

/**
 * Simula OCR em uma planilha de relatório do hotel para A&B extras.
 */
export const extractRelatorioHotelAB = (file) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        success: true,
        confidence: 0.93,
        processingTimeMs: 980,
        extracted: {
          hotel: 'Hotel Tivoli Mofarrej',
          competencia: 'Jan/2026',
          total_base: 1180.00,
          rows: [
            { row_id: 'AB-01', hcp_id: '285211', nome: 'MARCELA P. MOURA', data: '2026-01-25', descricao: 'Jantar pré-congresso', valor_base: 245.00, tipo_consumo: 'jantar' },
            { row_id: 'AB-02', hcp_id: '285134', nome: 'RODRIGO S. LIMA', data: '2026-01-25', descricao: 'Almoço executivo', valor_base: 180.00, tipo_consumo: 'almoco' },
            { row_id: 'AB-03', hcp_id: '285127', nome: 'ALINE R. COSTA', data: '2026-01-26', descricao: 'Jantar networking', valor_base: 360.00, tipo_consumo: 'jantar' },
            { row_id: 'AB-04', hcp_id: '285085', nome: 'DIEGO S. ALVES', data: '2026-01-26', descricao: 'Jantar com mesa compartilhada', valor_base: 395.00, tipo_consumo: 'jantar' },
          ]
        }
      });
    }, 300);
  });
};

/**
 * Simula OCR de um recibo fiscal para compliance farmacêutica.
 */
export const extractReceiptCompliance = (file) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const name = String(file?.name || file?.type || '').toLowerCase();

      const scenarios = {
        compliant: {
          establishment: 'Bistro Paulista',
          date: '2026-01-25',
          total_amount: 180.00,
          expected_total: 180.00,
          items: [
            { description: 'Prato executivo', category: 'food', quantity: 2, value: 70.00, is_alcohol: false, is_non_compliant: false },
            { description: 'Agua', category: 'beverage', quantity: 2, value: 20.00, is_alcohol: false, is_non_compliant: false },
          ],
        },
        cover: {
          establishment: 'Casa do Evento',
          date: '2026-01-26',
          total_amount: 300.00,
          expected_total: 300.00,
          items: [
            { description: 'Almoco', category: 'food', quantity: 1, value: 280.00, is_alcohol: false, is_non_compliant: false },
            { description: 'Couvert artistico', category: 'entertainment', quantity: 1, value: 20.00, is_alcohol: false, is_non_compliant: true },
          ],
        },
        wine: {
          establishment: 'Bistro Central',
          date: '2026-01-28',
          total_amount: 260.00,
          expected_total: 260.00,
          items: [
            { description: 'Jantar', category: 'food', quantity: 1, value: 160.00, is_alcohol: false, is_non_compliant: false },
            { description: 'Taça de vinho Cabernet', category: 'alcohol', quantity: 2, value: 50.00, is_alcohol: true, is_non_compliant: false },
          ],
        },
        longneck: {
          establishment: 'Hotel Grand Plaza',
          date: '2026-01-27',
          total_amount: 240.00,
          expected_total: 240.00,
          items: [
            { description: 'Jantar', category: 'food', quantity: 1, value: 150.00, is_alcohol: false, is_non_compliant: false },
            { description: 'Long neck beer', category: 'alcohol', quantity: 3, value: 30.00, is_alcohol: true, is_non_compliant: false },
          ],
        },
      };

       const scenario = name.includes('cover')
         ? scenarios.cover
         : name.includes('wine')
           ? scenarios.wine
           : name.includes('longneck')
             ? scenarios.longneck
             : scenarios.compliant;

      const alcoholItems = scenario.items.filter(item => item.is_alcohol || /beer|long neck|wine|whisky|caipirinha|drink/i.test(item.description));
      const coverItems = scenario.items.filter(item => /cover|couvert|live music|entertainment/i.test(item.description) || item.is_non_compliant);

      resolve({
        success: true,
        confidence: 0.91,
        processingTimeMs: 920,
        extracted: {
          establishment: scenario.establishment,
          date: scenario.date,
          total_amount: scenario.total_amount,
          expected_total: scenario.expected_total,
          line_items: scenario.items,
          alcohol_items: alcoholItems,
          cover_items: coverItems,
          taxes_tips: scenario.items.filter(item => item.category === 'tax' || /tax|tip|service/i.test(item.description)),
          has_alcohol: alcoholItems.length > 0,
          has_cover_charge: coverItems.length > 0,
          ocr_text: scenario.items.map(item => `${item.quantity}x ${item.description} - R$ ${item.value.toFixed(2)}`).join('\n'),
        },
        autoFlags: [
          ...(alcoholItems.length > 0 ? [{ tipo: 'amarelo', descricao: 'Alcohol detected in receipt' }] : []),
          ...(coverItems.length > 0 ? [{ tipo: 'vermelho', descricao: 'Non-compliant item detected' }] : []),
          ...(scenario.total_amount !== scenario.expected_total ? [{ tipo: 'amarelo', descricao: 'OCR total mismatch with spreadsheet expected value' }] : []),
        ],
      });
    }, 300);
  });
};

/**
 * Simula OCR de uma nota de crédito.
 */
export const extractCreditNoteOCR = (file) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const expected = Number(file?.expected_total) || 0;
      const mismatch = String(file?.name || '').toLowerCase().includes('mismatch');
      const totalAmount = mismatch ? Math.max(expected - 10, 0) : expected;

      resolve({
        success: true,
        confidence: mismatch ? 0.84 : 0.97,
        processingTimeMs: 640,
        extracted: {
          establishment: 'Nota de Crédito do Evento',
          date: '2026-01-29',
          total_amount: totalAmount,
          expected_total: expected,
          ocr_text: `Valor total: R$ ${totalAmount.toFixed(2)}`,
        },
        autoFlags: mismatch ? [{ tipo: 'vermelho', descricao: 'Nota de crédito nao bate com o valor esperado' }] : [],
      });
    }, 240);
  });
};

/**
 * Processa um lote de documentos e retorna resultados agregados.
 */
export const processBatch = async (files) => {
  const results = {
    total: files.length,
    processed: 0,
    success: 0,
    failed: 0,
    autoFlags: [],
    items: [],
    startedAt: new Date().toISOString(),
  };

  for (const file of files) {
    try {
      let result;
      switch (file.type) {
        case 'bilhete': result = await extractBilheteAereo(file); break;
        case 'nf': result = await extractNotaFiscal(file); break;
        case 'relatorio_ab':
        case 'planilha_ab': result = await extractRelatorioHotelAB(file); break;
        case 'pagamento':
        case 'comprovante': result = await extractComprovantePagamentoHotel(file); break;
        case 'voucher': result = await extractVoucherHotel(file); break;
        case 'cupom': result = await extractCupomAB(file); break;
        default: result = { success: false, error: `Tipo desconhecido: ${file.type}` };
      }
      results.items.push({ file: file.name, ...result });
      if (result.success) {
        results.success++;
        if (result.autoFlags) results.autoFlags.push(...result.autoFlags);
      } else {
        results.failed++;
      }
    } catch (err) {
      results.failed++;
      results.items.push({ file: file.name, success: false, error: err.message });
    }
    results.processed++;
  }

  results.completedAt = new Date().toISOString();
  return results;
};
