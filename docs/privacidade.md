# Privacidade no FluxoLab

## Como os dados são criados

Os movimentos são inventados por um algoritmo com pesos, datas e descrições genéricas. Não existe uma tabela de correspondência com pessoas ou entidades reais. Os códigos sequenciais identificam somente linhas da simulação.

Cada registro contém sete campos.

| Campo | Conteúdo |
| --- | --- |
| id | Identificador fictício sequencial |
| area | Serviços, Projetos ou Suporte |
| categoria | Código de uma categoria genérica |
| descricao | Tipo de serviço ou despesa |
| vencimento | Data simulada |
| baixa | Data simulada ou campo vazio para títulos em aberto |
| valor | Quantia inventada em centavos |

## O que fica no navegador

A busca filtra a lista em memória. O aplicativo não grava pesquisas, não pede dados pessoais e não usa cookies, armazenamento local, chamadas de API ou rastreadores. A política de conteúdo do HTML bloqueia conexões de dados e limita os recursos à própria aplicação. A versão local funciona sem acesso à internet.

Se a demonstração for hospedada, o provedor de hospedagem pode tratar dados técnicos das requisições. Essa etapa fica fora do código do painel.

## Revisão antes de publicar mudanças

- [ ] Usar somente o gerador sintético. Não anexar planilhas, bancos, extratos, backups ou arquivos de clientes.
- [ ] Conferir o conteúdo de cada arquivo selecionado para o próximo commit.
- [ ] Revisar o nome e o e-mail do autor do commit, o histórico, os caminhos de arquivos e as configurações remotas.
- [ ] Conferir visualmente as capturas. Evitar abas do navegador, nomes de perfil e notificações. Não publicar exportações com cabeçalhos que exponham caminhos locais.
- [ ] Executar `node --test`. Corrigir alertas e repetir a verificação.
- [ ] Verificar o conteúdo final do ZIP ou da árvore Git antes de compartilhar.

O teste procura formatos comuns de documentos, contatos, caminhos pessoais, metadados, credenciais e recursos externos. Nomes em texto livre e informações nos pixels de uma imagem exigem revisão humana. A triagem técnica não certifica conformidade com a LGPD.
