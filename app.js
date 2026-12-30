'use strict';

const base = globalThis.DADOS_DEMO;
const F = globalThis.Financeiro;
const $ = seletor => document.querySelector(seletor);
const brl = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
const moeda = valor => brl.format(valor / 100);
const percentual = valor => valor == null ? '—' : (valor * 100).toFixed(1).replace('.', ',') + '%';
const dataBR = data => data.split('-').reverse().join('/');
const categoria = id => base.categorias.find(c => c.id === id).nome;
const anoReferencia = base.referencia.slice(0, 4);
const anoAnterior = F.periodo(anoReferencia).anterior;
const anoFuturo = String(Number(anoReferencia) + 1);
const filtro = { periodo:anoReferencia, area:'', termo:'', grupo:'', status:'', pagina:0, trimestre:false };
const telas = {
  painel:['Visão geral','Entradas, saídas e resultado pelo regime de caixa.'],
  caixa:['Fluxo de caixa','Recebimentos e pagamentos pela data da baixa.'],
  dre:['DRE gerencial','Resultado gerencial por caixa, com composição por categoria.'],
  pagar:['Contas a pagar','Pagamentos em aberto por vencimento.'],
  receber:['Contas a receber','Recebimentos em aberto por vencimento.'],
  lancamentos:['Lançamentos','Consulte as baixas e os títulos em aberto do período.']
};
const paginaAtual = () => Object.hasOwn(telas,location.hash.slice(1)) ? location.hash.slice(1) : 'painel';
let tela = paginaAtual();
const carteira = () => ['pagar','receber'].includes(tela);
const intervalo = () => F.periodo(filtro.periodo);
const registros = (tipo='caixa', periodo=intervalo()) => F.selecionar(base,periodo,filtro.area,tipo);
const emLista = () => carteira() || tela === 'lancamentos';
const lista = () => registros(tela).reverse().filter(i =>
  (!filtro.grupo || i.categoria === filtro.grupo) &&
  (!filtro.status || F.situacao(i,base.referencia) === filtro.status) &&
  normalizar([i.id,i.descricao,i.area,categoria(i.categoria)].join(' ')).includes(normalizar(filtro.termo))
);
function normalizar(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
}
const op = (valor,rotulo,atual) => `<option value="${valor}" ${valor===atual?'selected':''}>${rotulo}</option>`;
const cores = ['var(--primaria)','var(--destaque)','#74968b','#a16b51','#788492'];
let visiveis = new Set(['entradas','saidas']);
const abertos = new Set();

function navegar() {
  const atalhos = grupo => grupo.map(k => `<a href="#${k}" ${tela===k?'aria-current="page"':''} title="${telas[k][0]}">${icone(k,19)}<span>${telas[k][0]}</span></a>`).join('');
  $('#barra').innerHTML = `
    <div class="marca"><img width="36" height="36" src="marca.svg" alt=""><span>FINANDAI</span>
      <button class="so-mobile" data-acao="menu" aria-label="Fechar menu">${icone('fechar')}</button></div>
    <nav><h2>Análise</h2>${atalhos(['painel','caixa','dre'])}
    <h2>Operação</h2>${atalhos(['pagar','receber','lancamentos'])}</nav>
    <div class="rodape"><button data-acao="sobre" title="Sobre o projeto">${icone('ajuda',19)}<span>Sobre o projeto</span></button>
      <div class="local">${icone('privacidade',21)}<span><strong>Ambiente de teste</strong><small>Dados 100% fictícios</small></span></div>
    </div>`;
  $('#topo').innerHTML = `<button data-acao="menu" class="botao-icone" aria-label="Alternar menu" aria-controls="barra">${icone('menu',20)}</button>
    <span class="so-mobile marca-movel"><img width="26" height="26" src="marca.svg" alt="">FINANDAI</span>
    <span class="trilha">Financeiro ${icone('direita',12)}</span><strong>${telas[tela][0]}</strong>
    <button class="selo" data-acao="sobre"><i></i>Demonstração</button>`;
  document.title = 'FINANDAI · ' + telas[tela][0];
}

function seletor(id,rotulo,figura,opcoes) {
  return `<div class="seletor">${icone(figura,16)}<select id="${id}" aria-label="${rotulo}">${opcoes}</select>${icone('chevron',14)}</div>`;
}

function cabecalho() {
  const periodos = [anoReferencia,anoAnterior].map(ano => {
    const criar = chave => op(chave,F.periodo(chave).rotulo,filtro.periodo);
    return `<optgroup label="${ano}">${criar(ano)}
      ${[1,2,3,4].map(t=>criar(ano+'-T'+t)).join('')}
      ${F.meses.map((_,m)=>criar(ano+'-'+String(m+1).padStart(2,'0'))).join('')}</optgroup>`;
  }).join('') + (emLista()?`<optgroup label="Vencimentos futuros">${op(anoFuturo,F.periodo(anoFuturo).rotulo,filtro.periodo)}</optgroup>`:'');
  const areas = op('','Todas as áreas',filtro.area) + base.areas.map(a=>op(a,a,filtro.area)).join('');
  $('#cabecalho').innerHTML = `
    <div><h1>${telas[tela][0]}</h1><p>${telas[tela][1]}</p></div>
    <div class="filtros">
      ${seletor('area','Área','area',areas)}
      ${seletor('periodo','Período','calendario',periodos)}
      <div class="exportar">
        <button class="primario" data-acao="exportar" aria-expanded="false">${icone('exportar',16)}Exportar ${icone('chevron',14)}</button>
        <div id="opcoes" hidden>
          <button data-acao="csv">${icone('dre')}Baixar CSV</button>
          <button data-acao="pdf">${icone('imprimir')}Imprimir / PDF</button>
        </div>
      </div>
    </div><div class="no-papel"><img width="24" height="24" src="marca.svg" alt="">FINANDAI · Dados fictícios · ${intervalo().rotulo} · ${filtro.area||'Todas as áreas'}</div>`;
}

function evolucao(pontos) {
  if (!pontos.length || pontos.some(v=>v===null)) return '';
  const minimo = Math.min(...pontos), maximo = Math.max(...pontos);
  const d = pontos.map((v,i)=>`${i?'L':'M'}${(i*76/(pontos.length-1)).toFixed(2)},${(23-20*(v-minimo)/(maximo-minimo||1)).toFixed(2)}`).join(' ');
  return `<svg aria-hidden="true" class="mini" viewBox="-2 0 80 27"><path d="${d} L76,27 L0,27Z" fill="currentColor" opacity=".08"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

function cartoes(serie) {
  const anterior = F.periodo(intervalo().anterior);
  const passados = registros('caixa',anterior);
  const antes = F.indicadores(passados), atual = F.indicadores(registros());
    const descricao = anterior.mesesISO.length === 1
      ? F.meses[Number(anterior.chave.slice(-2))-1].slice(0,3) + '/' + anterior.chave.slice(2,4)
      : anterior.rotulo.replace('Ano de ','').replace(' de ',' ');
  const campos = [['entradas','Entradas','receber'],['saidas','Saídas','pagar'],['resultado','Resultado','saldo'],['margem','Margem de caixa','margem']];
  return `<div class="indicadores">${campos.map(([k,nome,figura])=>{
    const taxa = k==='margem';
    const delta = taxa && antes[k]!=null && atual[k]!=null ? atual[k]-antes[k] : F.variacao(atual[k],antes[k]);
    const cor = delta && (k==='saidas' ? delta<0 : delta>0) ? 'verde' : delta ? 'vermelho' : '';
    const mudanca = !passados.length || delta == null ? 'Sem base de comparação' :
      `<span class="variacao ${cor}">${delta>0?'↗':delta<0?'↘':'='} ${percentual(Math.abs(delta)).replace('%',taxa?' p.p.':'%')}</span><span>vs. ${descricao}</span>`;
    return `<article class="kpi ${k}"><div><span class="simbolo">${icone(figura,18)}</span>${nome}</div>
      <strong>${taxa?percentual(atual[k]):moeda(atual[k])}</strong>
      <div class="comparacao">${mudanca}${evolucao(serie.map(d=>d[k]))}</div></article>`;
  }).join('')}</div>`;
}

function grafico(serie) {
  const series = [['entradas','Entradas','var(--receita)'],['saidas','Saídas','var(--despesa)']];
  const max = Math.max(...serie.flatMap(i=>[i.entradas,i.saidas]));
  const passo = Math.max(100,Math.ceil(max/4/(max>5000000?1000000:100000))*(max>5000000?1000000:100000));
  const X = i=>55+i*554/(serie.length-1);
  const Y = v=>215-192*v/(passo*4);
  const linha = k => {
    let d = `M${X(0)},${Y(serie[0][k])}`;
    for(let i=1;i<serie.length;i++) {
      const largura = (X(i)-X(i-1))*.38;
      d+=` C${X(i-1)+largura},${Y(serie[i-1][k])} ${X(i)-largura},${Y(serie[i][k])} ${X(i)},${Y(serie[i][k])}`;
    }
    return d;
  };
  const legenda = series.map(([k,nome,cor])=>`<button aria-pressed="${visiveis.has(k)}" data-linha="${k}"><i style="background:${cor}"></i>${nome}</button>`).join('');
  const linhas = series.filter(([k])=>visiveis.has(k)).map(([k,,cor])=>`
    <defs><linearGradient id="g-${k}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${cor}" stop-opacity=".17"/><stop offset="1" stop-color="${cor}" stop-opacity=".01"/></linearGradient></defs>
    <path d="${linha(k)} L609,215 L55,215 Z" fill="url(#g-${k})"/>
    <path d="${linha(k)}" fill="none" stroke="${cor}" stroke-width="3" stroke-linecap="round"/>
    ${serie.map((d,i)=>`<circle cx="${X(i)}" cy="${Y(d[k])}" r="3.7" fill="white" stroke="${cor}" stroke-width="2.1"/>`).join('')}`).join('');
  const eixo = [0,1,2,3,4].map(t=>`<line x1="55" x2="609" y1="${Y(t*passo)}" y2="${Y(t*passo)}" stroke="var(--borda)" stroke-dasharray="4 4"/><text x="42" y="${Y(t*passo)+4}" text-anchor="end">${t*passo/100000}</text>`).join('');
  return `<section class="bloco grafico"><div class="linha-titulo"><h2>Evolução do caixa</h2><div class="legenda">${legenda}</div></div>
    <p>Em R$ mil ${serie.length===6?'· dias do mês':''}</p>
    <div class="plot">
        <svg viewBox="0 0 632 249" preserveAspectRatio="none" aria-hidden="true">${eixo}${linhas}
      ${serie.map((d,i)=>`<text x="${X(i)}" y="241" text-anchor="middle">${d.label}</text>`).join('')}</svg>
      ${serie.map((d,i)=>`<button class="alvo" data-ponto="${i}" style="left:${X(i)/6.32}%;width:${87/(serie.length-1)}%;max-width:15%" aria-label="${d.label}, entradas ${moeda(d.entradas)}, saídas ${moeda(d.saidas)}"></button>`).join('')}
      <div id="dica" hidden></div>
    </div></section>`;
}

function composicao(itens) {
  const saidas = itens.filter(i=>i.valor<0);
  const soma = itens => itens.reduce((s,i)=>s-i.valor,0);
  const total = soma(saidas);
  if (!total) return '<section class="bloco"><h2>Saídas por categoria</h2><p>Sem pagamentos neste período.</p></section>';
  const fatias = base.categorias.map(c=>({...c,valor:soma(saidas.filter(i=>i.categoria===c.id))}))
    .filter(c=>c.valor).sort((a,b)=>b.valor-a.valor);
  if (fatias.length>5) fatias.push({id:'outras',nome:'Outras',valor:fatias.splice(4).reduce((s,i)=>s+i.valor,0)});
  let angulo=0;
  const aros = fatias.map((c,i)=>{
    const parte = 100*c.valor/total;
    const circulo = `<circle cx="75" cy="75" r="59" pathLength="100" fill="none" stroke="${cores[i]}" stroke-width="21" stroke-dasharray="${Math.max(.08,parte-.58)} 100" stroke-dashoffset="${-angulo}" data-fatia="${i}"/>`;
    angulo+=parte;
    return circulo;
  }).join('');
  return `<section class="bloco composicao"><div class="linha-titulo"><h2>Saídas por categoria</h2><button aria-label="Ver detalhes das categorias" data-acao="categorias" class="link">${icone('setad',19)}</button></div>
    <p>Participação no total pago</p>
    <div class="distribuicao">
      <div class="rosca"><svg viewBox="0 0 150 150" aria-hidden="true">${aros}</svg><div><small>Saídas</small><b>100%</b></div></div>
      <div class="fatias">${fatias.map((c,i)=>`<button data-fatia="${i}" data-nome="${c.nome}" data-parte="${percentual(c.valor/total)}" title="${moeda(c.valor)}">
        <i style="background:${cores[i]}"></i>${c.nome}<b>${percentual(c.valor/total)}</b></button>`).join('')}</div>
    </div></section>`;
}
function linhasMovimentos(itens,curto=false) {
  return `<div class="rolagem"><table class="movimentos"><thead><tr><th>Descrição</th>
    <th>${carteira()?'Vencimento':curto?'Data':'Baixa ou venc.'}</th>
    <th>Categoria</th>${curto?'':'<th>Área</th><th>Situação</th>'}<th>Valor</th></tr></thead><tbody>
    ${itens.map(i=>{
      const status=F.situacao(i,base.referencia);
      return `<tr data-id="${i.id}"><td><button data-id="${i.id}" class="item">
        <span class="simbolo ${i.valor>0?'entradas':'saidas'}">${icone(i.valor>0?'receber':'pagar',15)}</span>
        ${i.descricao}</button></td><td>${dataBR(i.baixa||i.vencimento)}</td><td>${categoria(i.categoria)}</td>
        ${curto?'':`<td>${i.area}</td><td><span class="estado ${status==='Vencido'?'vermelho':i.baixa?'verde':'amarelo'}">${status}</span></td>`}
        <td class="${i.valor>0?'positivo':'negativo'}">${i.valor>0?'+ ':''}${moeda(i.valor)}</td></tr>`;
    }).join('')}</tbody></table></div>`;
}

function agenda() {
    const diferenca = F.carteira(registros('receber'),base.referencia).total - F.carteira(registros('pagar'),base.referencia).total;
  return `<section class="bloco agenda"><div class="linha-titulo"><h2>Contas em aberto</h2>${icone('calendario',18)}</div>
    <p>Por vencimento · referência em ${dataBR(base.referencia)}</p>
    ${['pagar','receber'].map(tipo=>{
      const c=F.carteira(registros(tipo),base.referencia);
      return `<a href="#${tipo}"><span class="simbolo ${tipo==='pagar'?'saidas':'entradas'}">${icone(tipo,17)}</span>
        <span><strong>${tipo==='pagar'?'A pagar':'A receber'}</strong><small>${c.quantidade} títulos</small></span><b>${moeda(c.total)}</b>${icone('direita',14)}</a>`;
      }).join('')}<div class="diferenca"><span>A receber − A pagar</span><b>${moeda(diferenca)}</b></div></section>`;
}

function visaoGeral() {
  const itens=registros(), serie=F.serie(itens,intervalo());
  return cartoes(serie)+`<div class="grade">${grafico(serie)}${composicao(itens)}
    <section class="bloco recentes"><div class="linha-titulo"><h2>Últimos movimentos</h2>
      <a href="#lancamentos" class="link">Ver todos ${icone('setad',16)}</a></div>
      ${linhasMovimentos(itens.slice(-5).reverse(),true)}
    </section>${agenda()}</div>`;
}

function construirRelatorio() {
  const colunas = F.serie(registros(),intervalo(),filtro.trimestre);
  return {colunas,linhas:F.demonstrativo(tela,base.categorias,colunas)};
}

function demonstrativo() {
  const {colunas,linhas} = construirRelatorio();
  const trimestral = intervalo().mesesISO.length===12;
  const todos = linhas.filter(l=>l.filhos.length).every(l=>abertos.has(l.grupo));
  const linha=(item,dentro=false)=>{
    const visivel=abertos.has(item.grupo);
    const abrir=item.filhos?.length>0;
    return `<tr class="${dentro?'detalhe':!item.grupo?'subtotal':''}">
      <th scope="row">${abrir?`<button data-grupo="${item.grupo}" aria-expanded="${visivel}">${icone(visivel?'menos':'mais',14)} ${item.nome}</button>`:item.nome}</th>
      <td class="total">${moeda(item.total)}</td>${item.valores.map(v=>`<td>${moeda(v)}</td>`).join('')}</tr>
      ${abrir&&visivel?item.filhos.map(f=>linha(f,true)).join(''):''}`;
  };
  return `${cartoes(F.serie(registros(),intervalo()))}
    <section class="bloco demonstrativo">
    <div class="acoes"><h2>${tela==='dre'?'Composição do resultado':'Movimentação de caixa'}</h2>
      ${trimestral?`<div class="alternar"><button data-escala="mes" aria-pressed="${!filtro.trimestre}">Mensal</button><button data-escala="tri" aria-pressed="${filtro.trimestre}">Trimestral</button></div>`:''}
      <button data-acao="expandir" class="secundario">${icone(todos?'menos':'mais',15)}${todos?'Recolher':'Expandir'} contas</button>
    </div>
    <div class="rolagem"><table><thead><tr><th>Grupo / categoria</th><th class="total">Total do período</th>
      ${colunas.map(c=>`<th>${c.label}</th>`).join('')}</tr></thead><tbody>${linhas.map(r=>linha(r)).join('')}</tbody></table></div>
    <p class="nota">${tela==='dre'?'A simulação considera somente valores recebidos ou pagos.':'A variação representa entradas menos saídas, sem saldo bancário inicial.'}
      ${intervalo().mesesISO.length===1?'Colunas por dias do mês.':''}</p></section>`;
}

function contas() {
  const grupos=base.categorias.filter(c=>!carteira()||((c.grupo==='receita')===(tela==='receber')));
  const estados=carteira()?['Vencido','Vence hoje','A vencer']:['Recebido','Pago','Vencido','Vence hoje','A vencer'];
  return `<div id="numeros"></div><section class="bloco tabela-lista"><div class="acoes filtros-lista">
    <label class="busca">${icone('busca',17)}<input type="search" id="busca" placeholder="Buscar lançamento" maxlength="70" aria-label="Buscar lançamento"></label>
    ${seletor('grupo','Categoria','area',op('','Todas as categorias',filtro.grupo)+grupos.map(g=>op(g.id,g.nome,filtro.grupo)).join(''))}
    ${seletor('status','Situação','lista',op('','Todas as situações',filtro.status)+estados.map(e=>op(e,e,filtro.status)).join(''))}
    <button class="link" data-acao="limpar">Limpar filtros</button>
    </div><div id="registros"></div></section>`;
}

function atualizarLista() {
  const itens=lista(), inicio=filtro.pagina*10, fim=Math.min(inicio+10,itens.length);
  $('#numeros').innerHTML='';
  if(carteira()) {
    const c=F.carteira(itens,base.referencia);
    $('#numeros').innerHTML=`<div class="indicadores compacto">${[['Em aberto',moeda(c.total)],['Vencido',moeda(c.atrasado)],['A vencer e hoje',moeda(c.aVencer)],['Títulos',c.quantidade]].map(([nome,valor])=>
      `<article class="kpi"><div>${nome}</div><strong>${valor}</strong></article>`).join('')}</div>
      <p class="referencia">Posição em ${dataBR(base.referencia)} · Os indicadores acompanham a busca e os filtros.</p>`;
  }
  $('#registros').innerHTML=itens.length ? linhasMovimentos(itens.slice(inicio,fim))+`
    <div class="paginacao"><span aria-live="polite">${inicio+1}–${fim} de ${itens.length} lançamentos</span>
      <button class="secundario" data-pagina="-1" ${inicio?'':'disabled'}>Anterior</button>
      <button class="secundario" data-pagina="1" ${fim>=itens.length?'disabled':''}>Próxima</button>
    </div>`:`<div class="vazio">${icone('busca',28)}<h2>Nenhum lançamento encontrado</h2>
      <p>Escolha outro período ou limpe os filtros.</p></div>`;
}

function exibir() {
  navegar();
  cabecalho();
  $('#relatorio').innerHTML=tela==='painel'?visaoGeral():emLista()?contas():demonstrativo();
  if(emLista()) {
    $('#busca').value=filtro.termo;
    atualizarLista();
  }
}

function dialogo(titulo,conteudo) {
  $('#modal').innerHTML=`<div class="linha-titulo"><h2 id="titulo-modal">${titulo}</h2>
    <button data-acao="fechar" aria-label="Fechar" class="botao-icone">${icone('fechar',20)}</button></div>${conteudo}`;
  $('#modal').showModal();
}

function detalhes(id) {
  const r=base.movimentos.find(m=>m.id===id);
  const campos=[['Identificador',r.id],['Categoria',categoria(r.categoria)],['Área',r.area],['Vencimento',dataBR(r.vencimento)],
    ['Baixa',r.baixa?dataBR(r.baixa):'Em aberto'],['Situação',F.situacao(r,base.referencia)],['Valor',moeda(r.valor)]];
  dialogo(r.descricao,`<dl>${campos.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`);
}

function detalhesCategorias() {
  const itens=registros().filter(i=>i.valor<0);
  const total=F.indicadores(itens).saidas;
  const grupos=base.categorias.map(c=>[c.nome,F.indicadores(itens.filter(i=>i.categoria===c.id)).saidas])
    .filter(g=>g[1]).sort((a,b)=>b[1]-a[1]);
  dialogo('Saídas por categoria',`<p>${intervalo().rotulo} · ${filtro.area||'Todas as áreas'}</p>
    <dl>${grupos.map(([n,v])=>`<div><dt>${n} · ${percentual(v/total)}</dt><dd>${moeda(v)}</dd></div>`).join('')}
    <div><dt>Total</dt><dd>${moeda(total)}</dd></div></dl>`);
}

function exportar() {
  let linhas=[];
  const decimal = valor => (valor/100).toFixed(2).replace('.',',');
  if (tela==='caixa'||tela==='dre') {
    const {colunas,linhas:rs}=construirRelatorio();
    linhas.push(['Grupo','Categoria','Total do período',...colunas.map(c=>c.label)]);
    for(const r of rs){
      linhas.push([r.nome,'',decimal(r.total),...r.valores.map(decimal)]);
      for(const f of r.filhos)linhas.push([r.nome,f.nome,decimal(f.total),...f.valores.map(decimal)]);
    }
  } else {
    const itens = emLista()?lista():registros();
    if(!itens.length) {dialogo('Sem lançamentos','<p>Ajuste os filtros antes de exportar.</p>');return;}
    linhas=[['ID','Descrição','Área','Categoria','Vencimento','Baixa','Situação','Valor (R$)'],
      ...itens.map(i=>[i.id,i.descricao,i.area,categoria(i.categoria),dataBR(i.vencimento),
        i.baixa?dataBR(i.baixa):'',F.situacao(i,base.referencia),decimal(i.valor)])];
  }
  const csv=linhas.map(l=>l.map(t=>'"'+String(t).replaceAll('"','""')+'"').join(';')).join('\r\n');
  const a=document.createElement('a');
  a.download=`finandai-demo-${tela}-${filtro.periodo}${filtro.area?'-'+normalizar(filtro.area):''}.csv`;
  a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

function imprimir() {
  if(emLista()&&lista().length)$('#registros').innerHTML=linhasMovimentos(lista());
  window.print();
}
window.addEventListener('afterprint',()=>{if(emLista())atualizarLista();});

function tooltip(el,mostrar) {
  if(el.dataset.ponto!=null && $('#dica')){
    const dica=$('#dica');
    dica.hidden=!mostrar;
    if(!mostrar)return;
    const i=Number(el.dataset.ponto), serie=F.serie(registros(),intervalo()), ponto=serie[i];
    dica.innerHTML=`<b>${ponto.label}</b>${visiveis.has('entradas')?`<div>Entradas <b>${moeda(ponto.entradas)}</b></div>`:''}
      ${visiveis.has('saidas')?`<div>Saídas <b>${moeda(ponto.saidas)}</b></div>`:''}`;
    dica.style.left=`clamp(0px, calc(${el.style.left} - 96px), 100% - 194px)`;
  }
  if(el.dataset.fatia!=null) {
    const fatia=$(`button[data-fatia="${el.dataset.fatia}"]`);
    $('.rosca small').textContent=mostrar?fatia.dataset.nome:'Saídas';
    $('.rosca b').textContent=mostrar?fatia.dataset.parte:'100%';
    document.querySelectorAll('circle[data-fatia]').forEach(c=>c.style.opacity=mostrar&&c.dataset.fatia!==el.dataset.fatia?'.35':'1');
  }
}
for (const evento of ['pointerover','focusin','pointerout','focusout']) {
  document.addEventListener(evento,e=>{
    const el=e.target.closest('[data-ponto],[data-fatia]');
    if(el&&!el.contains(e.relatedTarget))tooltip(el,['pointerover','focusin'].includes(evento));
  });
}
const pequeno=window.matchMedia('(max-width: 840px)');
function menuCelular(abrir) {
  document.body.classList.toggle('menu-aberto',abrir);
  $('#fundo').hidden=!abrir;
  $('#barra').inert=pequeno.matches&&!abrir;
  $('.pagina').inert=abrir;
  if(abrir)$('#barra button').focus();
}
pequeno.addEventListener('change',()=>menuCelular(false));
function fecharOpcoes() {
  $('#opcoes').hidden=true;
  $('.primario').setAttribute('aria-expanded','false');
}
function trocarTela() {
  tela=paginaAtual();
  if(!emLista()&&filtro.periodo===anoFuturo)filtro.periodo=anoReferencia;
  Object.assign(filtro,{termo:'',grupo:'',status:'',pagina:0});
  abertos.clear();
  menuCelular(false);
  exibir();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',trocarTela);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') { fecharOpcoes();menuCelular(false); }
});
document.addEventListener('change',e=>{
  const {id,value}=e.target;
  if(!['periodo','area','grupo','status'].includes(id))return;
  filtro[id]=value;
  filtro.pagina=0;
  if(id==='grupo'||id==='status')atualizarLista();
  else {exibir();$('#'+id).focus({preventScroll:true});}
});
document.addEventListener('input',e=>{
  if(e.target.id==='busca') {
    filtro.termo=e.target.value;
    filtro.pagina=0;
    atualizarLista();
  }
});
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-acao],[data-id],[data-linha],[data-fatia],[data-grupo],[data-pagina],[data-escala]');
  if(!e.target.closest('.exportar'))fecharOpcoes();
  if(e.target.id==='fundo'||e.target.closest('#barra a'))menuCelular(false);
  if(!el)return;
  const d=el.dataset;
  if(d.id)return detalhes(d.id);
  if(d.linha){
    if(visiveis.has(d.linha)&&visiveis.size===1)visiveis=new Set(['saidas','entradas']);
    else if(visiveis.has(d.linha))visiveis.delete(d.linha);
    else visiveis.add(d.linha);
    $('.grafico').outerHTML=grafico(F.serie(registros(),intervalo()));
    $(`[data-linha="${d.linha}"]`).focus({preventScroll:true});
    return;
  }
  if(d.fatia!=null)return detalhesCategorias();
  if(d.pagina){filtro.pagina+=Number(d.pagina);atualizarLista();return;}
  if(d.grupo||d.escala||d.acao==='expandir'){
    const posicao=$('.demonstrativo .rolagem').scrollLeft;
    if(d.escala)filtro.trimestre=d.escala==='tri';
    if(d.grupo)abertos.has(d.grupo)?abertos.delete(d.grupo):abertos.add(d.grupo);
    if(d.acao==='expandir') {
      const grupos=construirRelatorio().linhas.filter(r=>r.filhos.length).map(r=>r.grupo);
      if(grupos.every(g=>abertos.has(g)))abertos.clear();
      else grupos.forEach(g=>abertos.add(g));
    }
    $('#relatorio').innerHTML=demonstrativo();
    $('.demonstrativo .rolagem').scrollLeft=posicao;
    if(d.grupo)$(`[data-grupo="${d.grupo}"]`).focus({preventScroll:true});
    return;
  }
  switch(d.acao){
    case 'menu':
      if(pequeno.matches)menuCelular(!document.body.classList.contains('menu-aberto'));
      else document.body.classList.toggle('recolhido');
      break;
    case 'sobre':
      dialogo('Sobre o FINANDAI',`<p>Uma simulação de gestão financeira para uma operação de serviços. Todos os lançamentos são fictícios e gerados no próprio navegador.</p>
        <p>Use os filtros para comparar períodos e áreas. A margem de caixa é a diferença entre entradas e saídas dividida pelas entradas. As setas mostram a variação em relação ao período anterior.</p>
        <p>O caixa e a DRE gerencial usam a baixa. As contas em aberto usam o vencimento e a referência fixa de ${dataBR(base.referencia)}.</p>
        <p>O painel funciona offline, sem login, rastreadores ou envio de dados.</p>`);
      break;
    case 'fechar':$('#modal').close();break;
    case 'categorias':detalhesCategorias();break;
    case 'limpar':
      Object.assign(filtro,{area:'',periodo:anoReferencia,termo:'',grupo:'',status:'',pagina:0});
      exibir();break;
    case 'exportar':
      $('#opcoes').hidden=!$('#opcoes').hidden;
      el.setAttribute('aria-expanded',String(!$('#opcoes').hidden));break;
    case 'csv':fecharOpcoes();exportar();break;
    case 'pdf':fecharOpcoes();imprimir();break;
  }
});
trocarTela();
