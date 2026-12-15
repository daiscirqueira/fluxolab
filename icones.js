// Ícones em traços, desenhados na grade de 24 unidades.
globalThis.icone = (() => {
  const traços = {
    painel: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    caixa: 'M3 19V5m0 14h18M7 15v-4m6 4V6m6 9V9',
    dre: 'M5 3h10l4 4v14H5ZM9 8h2m-2 4h6m-6 4h6m0-13v4h4',
    pagar: 'M5 19 19 5M7 5h12v12',
    receber: 'M19 5 5 19M5 7v12h12',
    lista: 'M4 6h16m-16 6h16M4 18h16M8 4v4m8 2v4m-6 2v4',
    lancamentos: 'M4 7h15l-4-4m5 14H5l4 4',
    saldo: 'M4 6h14V3L4 6c-1 .3-1 1-1 2v11c0 1 1 2 2 2h15V8H4m16 4h-5a2 2 0 0 0 0 4h5',
    margem: '<circle cx="12" cy="12" r="9"/><path d="m8 16 8-8M9 9h.1m5.9 6h.1"/>',
    chevron: 'm6 9 6 6 6-6',
    direita: 'm9 5 7 7-7 7',
    setad: 'M4 12h16m-6-6 6 6-6 6',
    exportar: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    imprimir: 'M6 8V3h12v5M6 17H3V8h18v9h-3m-12-3h12v7H6Zm11-3h1',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1"/>',
    area: 'm3 7 9-4 9 4-9 4ZM3 12l9 4 9-4M3 17l9 4 9-4',
    menu: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/>',
    fechar: 'M6 6l12 12m0-12L6 18',
    ajuda: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
    busca: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
    privacidade: 'm12 2 8 3v6q0 6-8 11-8-5-8-11V5ZM8.5 11.5l2.5 2.4 4.6-4.7',
    foco: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M8 12h8m-4-4v8',
    grafico: 'M3 17 10 10l4 4 7-8m-6 0h6v6',
    mais: 'M5 12h14m-7-7v14',
    menos: 'M5 12h14',
  };
  return (nome, tamanho = 18) => {
    const desenho = traços[nome];
    const conteudo = desenho.startsWith('<') ? desenho : '<path d="' + desenho + '"/>';
    return '<svg aria-hidden="true" width="' + tamanho + '" height="' + tamanho +
      '" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      conteudo + '</svg>';
  };
})();
