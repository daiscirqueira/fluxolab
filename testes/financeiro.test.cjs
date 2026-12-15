'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const dados = require('../dados.js');
const { periodo, selecionar, indicadores, variacao, situacao, carteira, serie, demonstrativo } = require('../financeiro.js');

// Valores de referência da simulação fixa, em centavos, conferidos por categoria.
const esperado = {
  '2025': {
    dfc: [126507917, -97850362, 28657555],
    dre: [126507917, -11338933, 115168984, -41427077, 73741907, -42097408, 31644499, -2986944, 28657555]
  },
  '2026': {
    dfc: [157714922, -120046089, 37668833],
    dre: [157714922, -13260290, 144454632, -50083907, 94370725, -52903471, 41467254, -3798421, 37668833]
  }
};
const ids = lista => lista.map(m => m.id).sort();

for (const ano of Object.keys(esperado)) {
  test('DFC e DRE fecham com as baixas de ' + ano + ' por mês e trimestre', () => {
    const intervalo = periodo(ano);
    const baixas = selecionar(dados, intervalo);
    const [entradas, pagamentos, resultado] = esperado[ano].dfc;
    assert.deepEqual(indicadores(baixas), { entradas, saidas: -pagamentos, resultado, margem: resultado / entradas });
    assert.deepEqual(ids(baixas), ids(dados.movimentos.filter(m => m.baixa?.startsWith(ano))));

    for (const trimestral of [false, true]) {
      const colunas = serie(baixas, intervalo, trimestral);
      assert.equal(colunas.length, trimestral ? 4 : 12);
      assert.deepEqual(ids(colunas.flatMap(c => c.itens)), ids(baixas));
      for (const tipo of ['dfc', 'dre']) {
        const linhas = demonstrativo(tipo, dados.categorias, colunas);
        assert.deepEqual(linhas.map(l => l.total), esperado[ano][tipo]);
        assert.deepEqual(linhas.at(-1).valores, colunas.map(c => c.resultado));
        const contas = linhas.flatMap(l => l.filhos);
        assert.deepEqual(contas.map(c => c.nome).sort(), dados.categorias.map(c => c.nome).sort());
        for (const conta of contas) {
          const categoria = dados.categorias.find(c => c.nome === conta.nome);
          const soma = baixas.filter(m => m.categoria === categoria.id).reduce((s, m) => s + m.valor, 0);
          assert.equal(conta.total, soma);
        }
      }
    }
  });
}

test('filtros de mês, trimestre e área repartem as baixas sem duplicação', () => {
  assert.equal(periodo('2026').anterior, '2025');
  assert.equal(periodo('2026-01').anterior, '2025-12');
  assert.equal(periodo('2026-T1').anterior, '2025-T4');
  const trimestre = periodo('2026-T3');
  assert.equal(trimestre.anterior, '2026-T2');
  assert.deepEqual(trimestre.mesesISO, ['2026-07', '2026-08', '2026-09']);
  const porArea = dados.areas.flatMap(area => {
    const itens = selecionar(dados, trimestre, area);
    assert.ok(itens.length && itens.every(m => m.area === area));
    const porMes = trimestre.mesesISO.flatMap(mes => selecionar(dados, periodo(mes), area));
    assert.deepEqual(ids(itens), ids(porMes));
    return itens;
  });
  const previstos = dados.movimentos.filter(m => m.baixa >= '2026-07-01' && m.baixa <= '2026-09-30');
  assert.deepEqual(ids(porArea), ids(previstos));
});

test('o caixa segue a baixa e inclui 29 de fevereiro em ano bissexto', () => {
  const itens = [
    { id: 'A', valor: 400, vencimento: '2024-01-31', baixa: '2024-02-01' },
    { id: 'B', valor: -150, vencimento: '2024-02-28', baixa: '2024-02-29' },
    { id: 'C', valor: -350, vencimento: '2024-02-28', baixa: '2024-03-01' },
    { id: 'D', valor: 200, vencimento: '2024-02-29', baixa: null }
  ];
  const mes = periodo('2024-02');
  assert.deepEqual(ids(selecionar({ movimentos: itens }, mes)), ['A', 'B']);
  const colunas = serie(itens, mes);
  assert.deepEqual(colunas.map(c => c.resultado), [400, 0, 0, 0, 0, -150]);
  assert.equal(colunas.at(-1).label, '26–29');
  assert.equal(serie([], periodo('2026-02')).at(-1).label, '26–28');
});

test('vencimento hoje integra o saldo em aberto sem compor o atraso', () => {
  const movimentos = [
    { valor: -1500, vencimento: '2026-12-30', baixa: null },
    { valor: -3500, vencimento: '2026-12-31', baixa: null },
    { valor: 9000, vencimento: '2027-01-01', baixa: null },
    { valor: 700, vencimento: '2026-12-12', baixa: '2026-12-13' },
    { valor: -100, vencimento: '2026-12-12', baixa: '2026-12-12' }
  ];
  const base = { movimentos };
  const data = dados.referencia;
  assert.deepEqual(movimentos.map(m => situacao(m, data)), ['Vencido', 'Vence hoje', 'A vencer', 'Recebido', 'Pago']);
  const pagar = selecionar(base, periodo('2026-12'), null, 'pagar');
  assert.deepEqual(carteira(pagar, data), { total: 5000, atrasado: 1500, aVencer: 3500, quantidade: 2, vencidos: 1 });
  assert.deepEqual(selecionar(base, periodo('2026'), null, 'receber'), []);
  assert.deepEqual(selecionar(base, periodo('2027'), null, 'receber'), [movimentos[2]]);
  assert.deepEqual(selecionar(base, periodo('2026')), movimentos.slice(3));
  assert.equal(carteira(movimentos, data).total, 14000);
});

test('margem e variação ficam indisponíveis sem base para divisão', () => {
  assert.deepEqual(indicadores([]), { entradas: 0, saidas: 0, resultado: 0, margem: null });
  assert.deepEqual(indicadores([{ valor: -500 }]), { entradas: 0, saidas: 500, resultado: -500, margem: null });
  assert.equal(variacao(20, 0), null);
  assert.equal(variacao(null, 20), null);
  assert.equal(variacao(20, null), null);
  assert.equal(variacao(-50, -100), 0.5);
});
