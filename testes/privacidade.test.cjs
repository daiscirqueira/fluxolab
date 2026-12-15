// Triagem antes da publicação. Revise também os textos e as imagens a olho.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const texto = /\.(?:html?|css|js|cjs|mjs|md|txt|svg|json|ya?ml|webmanifest)$/i;
const especiais = new Set(['.gitignore', '.gitattributes', '.editorconfig', '.nojekyll', 'LICENSE']);
const restritos = /^(?:\.env(?:\..*)?|\.git|\.ssh|\.vscode|node_modules|__pycache__|dist|backups?|dumps?|logs?|credentials?|secrets?|id_rsa)(?:$|[._-])/i;

// Os erros identificam o arquivo e o tipo de alerta, sem reproduzir o valor.
const alertas = [
  ['CPF ou CNPJ', /\b(?:\d{3}\.\d{3}\.\d{3}-\d{2}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})\b/],
  ['documento numérico', /\b(?:cpf|cnpj)\b[^\d\n]{0,12}(?:\d{11}|\d{14})\b|["'](?:\d{11}|\d{14})["']/i],
  ['e-mail', /[\w.+%-]+@(?:[\w-]+\.)+[a-z]{2,}\b/i],
  ['telefone', /(?:\(\d{2}\)\s*9?\d{4}[- ]?\d{4}|\b\d{2}[ -]9?\d{4}-\d{4}|\+55[ -]?\d{2}[ -]?9?\d{4}[ -]?\d{4})\b/],
  ['contato', /\b(?:tel|telefone|celular|whatsapp)\b[^\d\n]{0,10}\d{4,9}[- ]?\d{4}\b/i],
  ['CEP', /\bcep\b[^\d\n]{0,10}\d{2}\.?\d{3}[ -]?\d{3}\b/i],
  ['diretório pessoal', /(?:^|[\s"'(])(?:[a-z]:[\\/]+(?:users|documents and settings)|\/(?:users|home))[\\/]+[^\\/\s]+|file:\/\/\//im],
  ['chave privada', /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
  ['token', /\b(?:gh[pousr]_[\w]{30,}|github_pat_[\w]{30,}|(?:AKIA|ASIA)[A-Z0-9]{16}|AIza[\w-]{35}|sk-[\w-]{20,}|Bearer\s+[\w.-]{16,})\b/],
  ['credencial', /\b(?:senha|password|api[_-]?key|secret|(?:access[_-]?)?token|client[_-]?secret)\b["']?\s*[:=]\s*["'][\w./+!@#%-]{5,}/i],
];

function conferirTexto(conteudo, nome) {
  for (const [tipo, padrao] of alertas) {
    assert.ok(!padrao.test(conteudo), nome + ' — possível ' + tipo);
  }
}

function conferirSite(conteudo, nome) {
  // Limita a procura de URLs a carregamentos, preservando namespaces SVG.
  const externo = /(?:\b(?:src|href|poster|action|formaction|ping|data)\s*=\s*|url\(\s*|@import\s+)["']?\s*(?:https?:)?\/\//i;
  const alternativas = /\bsrcset\s*=\s*["'][^"']*(?:https?:)?\/\//i;
  const rastreio = /\b(?:gtag|fbq|ga|ym)\s*\(|\b(?:dataLayer|_paq)\.push\s*\(|\b(?:analytics|mixpanel)\.track\s*\(|\bdocument\.cookie\b/;
  assert.ok(!externo.test(conteudo) && !alternativas.test(conteudo), nome + ' — recurso externo');
  assert.ok(!rastreio.test(conteudo), nome + ' — possível rastreamento');
  if (!nome.endsWith('.css')) {
    const rede = /\b(?:fetch|sendBeacon|XMLHttpRequest|WebSocket|WebTransport|EventSource|RTCPeerConnection)\s*\(|\b(?:from\s*|import\s*\(?\s*)["'](?:https?:)?\/\//;
    assert.ok(!rede.test(conteudo), nome + ' — chamada de rede');
  }
}

function conferirImagem(bytes, nome) {
  const png = nome.endsWith('.png');
  if (png) {
    assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a', nome);
  } else {
    assert.equal(bytes.toString('ascii', 0, 4) + bytes.toString('ascii', 8, 12), 'RIFFWEBP', nome);
  }
  // Lê apenas os cabeçalhos de blocos, sem interpretar pixels como texto.
  let posicao = png ? 8 : 12;
  while (posicao < bytes.length) {
    const tamanho = png ? bytes.readUInt32BE(posicao) : bytes.readUInt32LE(posicao + 4);
    const indice = png ? posicao + 4 : posicao;
    const bloco = bytes.toString('ascii', indice, indice + 4);
    assert.ok(!['eXIf', 'EXIF', 'XMP ', 'tEXt', 'iTXt', 'zTXt'].includes(bloco), nome + ' — metadados na imagem');
    posicao += tamanho + (png ? 12 : 8 + (tamanho % 2));
    if (png && bloco === 'IEND') break;
  }
  assert.equal(posicao, bytes.length, nome + ' — imagem com tamanho inesperado');
}

function inspecionar(pasta = '') {
  for (const item of fs.readdirSync(path.join(raiz, pasta))) {
    const nome = path.posix.join(pasta, item);
    const arquivo = path.join(raiz, nome);
    const info = fs.lstatSync(arquivo);
    assert.ok(!info.isSymbolicLink(), nome + ' — link simbólico ou junção');
    if (nome === '.git') continue;
    assert.ok(!restritos.test(item), nome + ' — cópia interna ou arquivo restrito');
    conferirTexto(item, 'Nome de arquivo ou diretório');
    if (info.isDirectory()) {
      inspecionar(nome);
      continue;
    }
    assert.ok(info.isFile(), nome + ' — tipo de arquivo inesperado');
    if (/^docs\/.+\.(png|webp)$/.test(nome)) {
      conferirImagem(fs.readFileSync(arquivo), nome);
      continue;
    }
    assert.ok(texto.test(item) || especiais.has(item), nome + ' — formato fora da lista permitida');
    const fonte = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(arquivo));
    assert.ok(!fonte.includes('\0'), nome + ' — possível conteúdo binário');
    conferirTexto(fonte, nome);
    if (/\.(?:html?|css|svg|js|mjs)$/i.test(nome) && !nome.startsWith('testes/')) conferirSite(fonte, nome);
  }
}

test('O projeto passa pela triagem de arquivos, dados pessoais e chamadas externas', () => {
  inspecionar();
  require('../dados.js');
  const dados = globalThis.DADOS_DEMO;
  conferirTexto(JSON.stringify(dados), 'Dados gerados');
  const campos = ['area', 'categoria', 'descricao', 'vencimento', 'baixa', 'valor', 'id'];
  for (const movimento of dados.movimentos) {
    assert.ok(Object.keys(movimento).every(campo => campos.includes(campo)), 'Campo inesperado no lançamento');
    assert.match(movimento.id, /^L\d+$/, 'Use identificadores sintéticos nos lançamentos');
  }
});
