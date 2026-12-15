// Funções puras. Dinheiro permanece em centavos até a camada de apresentação.
(function (escopo) {
  'use strict';

  const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const dois = n => String(n).padStart(2, '0');
  const soma = itens => itens.reduce((total, item) => total + item.valor, 0);

  function periodo(chave) {
    const [ano, parte] = chave.split('-');
    const trimestre = parte?.startsWith('T') ? Number(parte[1]) : null;
    const primeiro = trimestre ? 3 * (trimestre - 1) : parte ? Number(parte) - 1 : 0;
    const quantidade = trimestre ? 3 : parte ? 1 : 12;
    const rotulo = trimestre ? trimestre + 'º tri. de ' + ano :
      parte ? meses[primeiro] + ' de ' + ano : 'Ano de ' + ano;
    const mesesISO = Array.from({ length: quantidade }, (_, i) => ano + '-' + dois(primeiro + i + 1));
    const anterior = trimestre ? (trimestre === 1 ? (ano - 1) + '-T4' : ano + '-T' + (trimestre - 1)) :
      parte ? (primeiro === 0 ? (ano - 1) + '-12' : ano + '-' + dois(primeiro)) : String(ano - 1);
    return { chave, rotulo, mesesISO, anterior };
  }

  function selecionar(dados, intervalo, area, tipo = 'caixa') {
    return dados.movimentos.filter(item => {
      if (area && item.area !== area) return false;
      const aberto = item.baixa === null;
      if (tipo === 'caixa' && aberto) return false;
      if (tipo === 'pagar' && (!aberto || item.valor >= 0)) return false;
      if (tipo === 'receber' && (!aberto || item.valor <= 0)) return false;
      const data = item.baixa || item.vencimento;
      return intervalo.mesesISO.includes(data.slice(0, 7));
    });
  }

  function indicadores(itens) {
    const entradas = soma(itens.filter(i => i.valor > 0));
    const saidas = -soma(itens.filter(i => i.valor < 0)) || 0;
    const resultado = entradas - saidas;
    return { entradas, saidas, resultado, margem: entradas ? resultado / entradas : null };
  }

  function variacao(atual, anterior) {
    if (atual == null || anterior == null || anterior === 0) return null;
    return (atual - anterior) / Math.abs(anterior);
  }

  function situacao(item, referencia) {
    if (item.baixa) return item.valor > 0 ? 'Recebido' : 'Pago';
    if (item.vencimento < referencia) return 'Vencido';
    return item.vencimento === referencia ? 'Vence hoje' : 'A vencer';
  }

  function carteira(itens, referencia) {
    const emAberto = itens.filter(i => i.baixa === null);
    const vencidos = emAberto.filter(i => i.vencimento < referencia);
    const modulo = lista => lista.reduce((s, i) => s + Math.abs(i.valor), 0);
    const total = modulo(emAberto);
    const atrasado = modulo(vencidos);
    return { total, atrasado, aVencer: total - atrasado, quantidade: emAberto.length, vencidos: vencidos.length };
  }

  function serie(itens, intervalo, trimestral = false) {
    const lista = intervalo.mesesISO;
    let datas;
    if (lista.length === 1) {
      const [a, m] = lista[0].split('-').map(Number);
      const fim = new Date(Date.UTC(a, m, 0)).getUTCDate();
      datas = [1, 6, 11, 16, 21, 26].map(dia => {
        const ultimo = dia === 26 ? fim : dia + 4;
        return { label: dois(dia) + '–' + dois(ultimo),
          itens: itens.filter(i => i.baixa >= lista[0] + '-' + dois(dia) && i.baixa <= lista[0] + '-' + dois(ultimo)) };
      });
    } else {
      const passo = trimestral && lista.length === 12 ? 3 : 1;
      datas = [];
      for (let i = 0; i < lista.length; i += passo) {
        const chaves = lista.slice(i, i + passo);
        const label = passo === 3 ? (i / 3 + 1) + 'º tri.' : meses[Number(lista[i].slice(-2)) - 1].slice(0, 3);
        datas.push({ label, itens: itens.filter(item => chaves.includes(item.baixa?.slice(0, 7))) });
      }
    }
    return datas.map(d => ({ ...d, ...indicadores(d.itens) }));
  }

  // A DRE é uma simulação gerencial por caixa. Todos os movimentos realizados
  // do exemplo são operacionais ou financeiros, sem captação ou investimento.
  function demonstrativo(tipo, categorias, colunas) {
    const grupos = tipo === 'dre' ? [
      ['receita', 'Receita bruta'], ['deducao', 'Deduções da receita'],
      [null, 'Receita líquida'], ['custo', 'Custos dos serviços'],
      [null, 'Lucro bruto'], ['despesa', 'Despesas operacionais'],
      [null, 'Resultado operacional'], ['financeiro', 'Resultado financeiro'],
      [null, 'Resultado do período']
    ] : [['entrada', 'Recebimentos'], ['saida', 'Pagamentos'], [null, 'Variação de caixa']];
    const acumulados = colunas.map(() => 0);
    return grupos.map(([grupo, nome]) => {
      const contas = grupo ? categorias.filter(cat => tipo === 'dre' ? cat.grupo === grupo :
        (cat.grupo === 'receita') === (grupo === 'entrada')) : [];
      const filhos = contas.map(cat => {
        const valores = colunas.map(c => soma(c.itens.filter(item => item.categoria === cat.id)));
        return { nome: cat.nome, valores, total: valores.reduce((a, b) => a + b, 0) };
      }).filter(c => c.valores.some(v => v !== 0));
      const valores = colunas.map((_, i) => {
        if (!grupo) return acumulados[i];
        const total = filhos.reduce((s, c) => s + c.valores[i], 0);
        acumulados[i] += total;
        return total;
      });
      return { grupo, nome, filhos, valores, total: valores.reduce((a, b) => a + b, 0) };
    });
  }

  const funcoes = { meses, periodo, selecionar, indicadores, variacao, situacao, carteira, serie, demonstrativo };
  escopo.Financeiro = funcoes;
  if (typeof module !== 'undefined') module.exports = funcoes;
})(globalThis);
