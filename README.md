# <img src="marca.svg" width="34" height="34" alt=""> FINANDAI · Painel de gestão financeira

**Por que julho fechou no vermelho se o trimestre terminou positivo?** O FINANDAI permite investigar essa pergunta em uma operação de serviços simulada. O caminho vai da visão anual ao detalhe de cada lançamento, passando pelo fluxo de caixa e pela DRE gerencial.

**914 lançamentos fictícios** · **6 telas** · **3 áreas** · **HTML, CSS e JavaScript**

![Painel FINANDAI com entradas, saídas, margem e pagamentos por categoria](https://raw.githubusercontent.com/daiscirqueira/fluxolab/2c4ad89085d1bb6bed77d4325fdd58a994e084b7/docs/painel.png)

## Abrir a demonstração

Baixe o projeto, extraia o ZIP e abra [index.html](index.html) em um navegador moderno. Mantenha os arquivos na mesma pasta. Não é preciso instalar pacotes, iniciar um servidor ou criar uma conta.

## Uma investigação em três passos

1. Em **Visão geral**, mantenha todas as áreas e o ano de 2026. Passe o cursor pelos pontos de julho. As saídas somam R$ 116.794,48 e superam as entradas de R$ 113.392,70.
2. Selecione **Julho de 2026** e abra **DRE gerencial**. Expanda **Resultado financeiro**. O resultado operacional de R$ 285,19 e as tarifas de R$ 3.686,97 explicam o resultado de **−R$ 3.401,78**.
3. Em **Fluxo de caixa**, escolha **3º tri. de 2026**. Os valores de agosto e setembro compensam a queda de julho. O trimestre termina com variação de **R$ 87.687,43**.

Esse roteiro usa apenas o cenário sintético gerado em [dados.js](dados.js).

## O que cada tela responde

| Tela | Pergunta |
| --- | --- |
| Visão geral | Como evoluíram o resultado e a margem em comparação com o período anterior? |
| Fluxo de caixa | Quanto entrou e saiu, por período e categoria? |
| DRE gerencial | Quais custos e despesas explicam o resultado? |
| Contas a pagar | Quanto está vencido e quanto ainda precisa ser pago? |
| Contas a receber | Quais recebimentos continuam em aberto? |
| Lançamentos | Quais registros formam o valor de uma categoria ou área? |

Os filtros de período e área acompanham a navegação. Nas listas, pesquise por descrição ou identificador e selecione uma linha para abrir os detalhes. Em **Exportar**, escolha CSV ou impressão em PDF. O CSV da visão geral contém as baixas do período. Nos demonstrativos, contém totais e suas composições, que devem ser analisados separadamente para evitar dupla contagem.

## Critérios de cálculo

- O gerador usa uma semente fixa. Ele reproduz a mesma simulação com 830 baixas de 2025 e 2026 e 84 títulos em aberto com vencimentos de janeiro de 2026 a fevereiro de 2027.
- Todos os cálculos monetários usam centavos inteiros. As saídas aparecem como magnitude nos cartões e com sinal negativo nos demonstrativos.
- O resultado é a diferença entre entradas e saídas. A margem divide o resultado pelas entradas. Sem base de cálculo, o painel omite a comparação.
- Anos, trimestres e meses são comparados com o período imediatamente anterior de mesma duração. A variação usa o valor absoluto da base anterior. A margem varia em pontos percentuais.
- A DRE gerencial usa as baixas para fins didáticos. A simulação contém movimentos operacionais e financeiros. Por isso, o resultado final coincide com a variação do caixa. Não há saldo bancário inicial, apuração fiscal ou DRE contábil por competência.
- Contas em aberto usam a data de vencimento. A referência para atrasos é **31/12/2026**. Selecione 2027 nas listas para consultar os vencimentos futuros. Ao voltar aos demonstrativos, o painel retorna ao último ano com baixas.

## Como funciona

| Arquivo | Responsabilidade |
| --- | --- |
| [dados.js](dados.js) | Geração determinística de movimentos e categorias fictícias |
| [financeiro.js](financeiro.js) | Filtros, indicadores, vencimentos e composição dos demonstrativos |
| [app.js](app.js) | Navegação, gráficos SVG interativos, tabelas e exportação |
| [estilo.css](estilo.css) | Layout responsivo e impressão |
| [testes](testes) | Conferência dos cálculos, integridade dos movimentos e triagem de privacidade |

## Testes

Com Node.js 22 ou superior, execute na raiz do projeto

```sh
node --test
```

A suíte confere os totais mensais e anuais, o tratamento das datas, o fechamento das categorias, os casos sem base de comparação e a presença de padrões de dados sensíveis.

## Privacidade e planejamento

O aplicativo gera a simulação em memória. Não há importação de bases, identificadores de pessoas, contas de usuário, bibliotecas externas, telemetria ou armazenamento persistente pelo aplicativo. Os arquivos exportados ficam sob controle de quem os baixa.

[Critérios de privacidade](docs/privacidade.md) · [Quadro do projeto](docs/projeto.md)
