// Simulação de uma operação de serviços. Todas as datas e quantias são inventadas.
// A semente fixa mantém os exemplos iguais em qualquer navegador e fuso horário.
(() => {
  'use strict';

  const anoReferencia = 2026;
  const referencia = anoReferencia + '-12-31';
  const areas = ['Serviços', 'Projetos', 'Suporte'];
  const movimentos = [];
  let semente = 73;

  function inteiro(min, max) {
    semente = (semente * 48271) % 2147483647;
    return min + Math.floor((semente / 2147483647) * (max - min + 1));
  }

  function conta(id, nome, grupo, peso, ...descricoes) {
    return { id, nome, grupo, peso, descricoes };
  }

  const entradas = [
    conta('mensalidades', 'Mensalidades', 'receita', 46, 'Plano mensal', 'Renovação de assinatura'),
    conta('implantacoes', 'Implantações', 'receita', 32, 'Configuração inicial', 'Entrega de projeto'),
    conta('consultoria', 'Consultoria', 'receita', 22, 'Oficina técnica', 'Diagnóstico de processos')
  ];
  const saidas = [
    conta('impostos', 'Impostos', 'deducao', 11, 'Tributos sobre serviços'),
    conta('equipe', 'Equipe', 'custo', 34, 'Equipe técnica', 'Horas de produção'),
    conta('insumos', 'Insumos', 'custo', 9, 'Materiais de apoio', 'Insumos de produção'),
    conta('tecnologia', 'Tecnologia', 'despesa', 15, 'Licenças de software', 'Serviços em nuvem'),
    conta('estrutura', 'Estrutura', 'despesa', 12, 'Aluguel de sala', 'Manutenção do espaço'),
    conta('divulgacao', 'Divulgação', 'despesa', 10, 'Campanha digital', 'Produção de conteúdo'),
    conta('administracao', 'Administração', 'despesa', 6, 'Material de escritório', 'Serviços de apoio'),
    conta('tarifas', 'Tarifas', 'financeiro', 3, 'Tarifas bancárias', 'Taxas de cobrança')
  ];

  // Reparte um total em centavos. A última parcela absorve o arredondamento.
  function repartir(total, pesos) {
    const proporcoes = pesos.map(peso => peso * inteiro(80, 120));
    const soma = proporcoes.reduce((a, b) => a + b, 0);
    let restante = total;
    return proporcoes.map((peso, indice) => {
      if (indice === pesos.length - 1) return restante;
      const parcela = Math.round(total * peso / soma);
      restante -= parcela;
      return parcela;
    });
  }

  function data(mes, dia) {
    return mes + '-' + String(dia).padStart(2, '0');
  }

  function registrar(mes, area, item, centavos, emAberto = false, dia = inteiro(2, 26)) {
    const indice = inteiro(0, item.descricoes.length - 1);
    movimentos.push({
      area,
      categoria: item.id,
      descricao: item.descricoes[indice],
      vencimento: data(mes, dia),
      baixa: emAberto ? null : data(mes, dia + inteiro(-1, 2)),
      valor: item.grupo === 'receita' ? centavos : -centavos
    });
  }

  // Cenário mensal em milhares de reais e percentual de desembolso.
  // Julho do ano de referência consome caixa mesmo com o ano positivo.
  const cenarios = [
    {
      ano: anoReferencia - 1,
      entradasMil: [87, 93, 105, 89, 108, 116, 95, 102, 116, 107, 129, 121],
      percentualSaidas: [78, 77, 69, 86, 72, 73, 83, 96, 77, 84, 71, 68]
    },
    {
      ano: anoReferencia,
      entradasMil: [101, 116, 109, 127, 120, 144, 114, 132, 151, 139, 158, 166],
      percentualSaidas: [72, 73, 90, 80, 76, 69, 103, 75, 62, 86, 71, 67]
    }
  ];

  function movimentar(mes, area, grupo, total) {
    const valores = repartir(total, grupo.map(item => item.peso));
    grupo.forEach((item, i) => {
      let valor = valores[i];
      if (item.id === 'mensalidades' && inteiro(0, 1)) {
        const parcela = Math.floor(valor * inteiro(30, 60) / 100);
        registrar(mes, area, item, parcela);
        valor -= parcela;
      }
      registrar(mes, area, item, valor);
    });
  }

  for (const cenario of cenarios) {
    cenario.entradasMil.forEach((milhares, i) => {
      const mes = cenario.ano + '-' + String(i + 1).padStart(2, '0');
      const total = milhares * 100000 + inteiro(-180000, 180000);
      const gasto = Math.round(total * cenario.percentualSaidas[i] / 100);
      const receitaArea = repartir(total, [41, 33, 26]);
      const saidaArea = repartir(gasto, [41, 33, 26]);
      areas.forEach((area, j) => {
        movimentar(mes, area, entradas, receitaArea[j]);
        movimentar(mes, area, saidas, saidaArea[j]);
      });
    });
  }

  // Pendências usam vencimento, sem compor o caixa realizado.
  for (let i = 0; i < 14; i++) {
    const ano = anoReferencia + Math.floor(i / 12);
    const mes = ano + '-' + String(i % 12 + 1).padStart(2, '0');
    const fator = i >= 10 ? 4 : 1;
    areas.forEach((area, j) => {
      const dia = mes === referencia.slice(0, 7) && j === 0 ? 31 : inteiro(1, 28);
      registrar(mes, area, entradas[(i + j) % entradas.length], inteiro(23000, 171000) * fator, true, dia);
      registrar(mes, area, saidas[(i + j) % saidas.length], inteiro(12000, 97000) * fator, true);
    });
  }

  movimentos.sort((a, b) => (a.baixa || a.vencimento).localeCompare(b.baixa || b.vencimento));
  movimentos.forEach((item, i) => { item.id = 'L' + String(i + 1).padStart(4, '0'); });
  const categorias = [...entradas, ...saidas].map(({ id, nome, grupo }) => ({ id, nome, grupo }));
  const dados = { referencia, areas, categorias, movimentos };
  globalThis.DADOS_DEMO = dados;
  if (typeof module !== 'undefined' && module.exports) module.exports = dados;
})();
