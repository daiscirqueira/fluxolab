'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const dados = require('../dados.js');
const { referencia, areas, categorias, movimentos } = dados;

test('script sem módulos gera a mesma amostra do Node sem acesso à rede ou ao disco', () => {
  const contexto = vm.createContext({});
  const codigo = fs.readFileSync(require.resolve('../dados.js'), 'utf8');
  vm.runInContext(codigo, contexto, { timeout: 1000 });
  assert.deepEqual(JSON.parse(JSON.stringify(contexto.DADOS_DEMO)), dados);
});

test('os únicos campos de cada movimento são financeiros e os códigos são sintéticos', () => {
  assert.equal(areas.length, 3);
  assert.equal(new Set(categorias.map(c => c.id)).size, categorias.length);
  assert.equal(new Set(movimentos.map(m => m.id)).size, movimentos.length);
  assert.equal(referencia, '2026-12-31');
  assert.equal(movimentos.length, 914);
  for (const m of movimentos) {
    assert.deepEqual(Object.keys(m).sort(), ['area', 'baixa', 'categoria', 'descricao', 'id', 'valor', 'vencimento']);
    assert.match(m.id, /^L\d{4}$/);
    assert.ok(areas.includes(m.area));
    assert.match(m.descricao, /^[\p{L} ]+$/u);
    assert.ok(Number.isSafeInteger(m.valor) && m.valor !== 0);
    const categoria = categorias.find(c => c.id === m.categoria);
    assert.ok(categoria);
    assert.equal(m.valor > 0, categoria.grupo === 'receita');
    for (const data of [m.vencimento, m.baixa]) {
      if (data !== null) assert.equal(new Date(data).toISOString().slice(0, 10), data);
    }
    assert.ok(m.vencimento);
    assert.ok(m.baixa === null || (m.baixa >= '2025-01-01' && m.baixa <= referencia));
  }
});

test('todos os meses possuem recebimentos e pagamentos em cada área', () => {
  const resultados = [];
  for (const ano of [2025, 2026]) {
    let liquido = 0;
    for (let i = 1; i <= 12; i++) {
      const mes = ano + '-' + String(i).padStart(2, '0');
      const baixas = movimentos.filter(m => m.baixa?.startsWith(mes));
      for (const area of areas) {
        assert.ok(baixas.some(m => m.area === area && m.valor > 0));
        assert.ok(baixas.some(m => m.area === area && m.valor < 0));
      }
      const entradas = baixas.reduce((s, m) => s + Math.max(0, m.valor), 0);
      assert.ok(entradas >= 8000000 && entradas <= 17000000);
      const variacao = baixas.reduce((s, m) => s + m.valor, 0);
      if (mes === '2026-07') assert.ok(variacao < 0);
      liquido += variacao;
    }
    resultados.push(liquido);
  }
  assert.deepEqual(resultados, [28657555, 37668833]);
});

test('há títulos vencidos, vencendo hoje e a vencer sem baixa antecipada', () => {
  const abertos = movimentos.filter(m => m.baixa === null);
  assert.ok(abertos.some(m => m.vencimento === referencia));
  assert.equal(abertos.length, 84);
  const meses = new Set(abertos.map(m => m.vencimento.slice(0, 7)));
  assert.equal(meses.size, 14);
  assert.ok([...meses].every(mes => mes >= '2026-01' && mes <= '2027-02'));
  for (const area of areas) {
    for (const sinal of [-1, 1]) {
      const titulos = abertos.filter(m => m.area === area && Math.sign(m.valor) === sinal);
      assert.ok(titulos.some(m => m.vencimento < referencia));
      assert.ok(titulos.some(m => m.vencimento > referencia));
    }
  }
});
