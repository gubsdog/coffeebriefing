# Coffee Briefing

Formulário de briefing em etapas para clientes de design. Ele se adapta a **pessoa física** ou **empresa** e às perguntas dos serviços escolhidos: site ou landing page, logotipo e identidade visual, design para redes sociais e apresentações.

- Cada opção técnica tem uma explicação: ao passar o mouse no computador, ou ao tocar no celular.
- Estilo, tipografia, paleta e tipo de logo são escolhidos por miniaturas visuais.
- Funciona em celular, tablet e computador.

Quando o cliente finaliza, o formulário calcula na hora:

- o **orçamento inicial**, com valor cheio riscado, descontos, cupom, parcelamento e a explicação de cada fator considerado;
- o **prazo estimado**, já com folga, e um aviso quando o prazo pedido é apertado ou impossível;
- a **complexidade** do projeto;
- uma área de **contraproposta**, em que o cliente diz quanto pode investir. Ela chega para você em outro e-mail.

O cliente baixa um PDF com o orçamento e as respostas. Você recebe por e-mail o PDF interno, com tudo isso e um **prompt de kickoff** no final, pronto para colar no Claude.

Não precisa de servidor, build ou banco de dados. É HTML, CSS e JavaScript puro.

## Estrutura

```
index.html        página
css/style.css     visual (cores café, responsivo)
js/config.js      marca, e-mail, webhook  ← comece por aqui
js/pricing.js     preços, prazos, descontos e cupons  ← tabela de preços
js/questions.js   etapas, perguntas, explicações e miniaturas visuais
js/prompt.js      montagem do prompt de kickoff
js/pdf.js         geração dos PDFs (jsPDF)
js/app.js         lógica do formulário e tela de orçamento
```

## Publicar no GitHub Pages

1. Crie um repositório (ex.: `coffee-briefing`) e envie todos os arquivos desta pasta para a raiz.
2. No repositório, abra **Settings → Pages**.
3. Em **Source**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`. Salve.
4. Em 1 ou 2 minutos o link fica disponível: `https://SEU-USUARIO.github.io/coffee-briefing/`.

## E-mail (Make)

O webhook do Make já está em `js/config.js`. Ele recebe as respostas e o PDF interno, e um cenário no Make envia o e-mail para adsongubbio@gmail.com com o PDF anexado.

Campos que chegam no webhook: `assunto`, `cliente`, `nome`, `email`, `whatsapp`, `perfil`, `servicos`, `prazo_pedido`, `orcamento_cheio`, `orcamento_final`, `mensal_final`, `cupom`, `prazo_estimado`, `complexidade`, `tipo` (briefing ou contraproposta), `contraproposta_valor`, `contraproposta_mensagem`, `enviado_em`, `resumo`, `prompt`, `respostas_json` e o arquivo `pdf`.

Se o envio falhar, o cliente vê uma mensagem pedindo para baixar o PDF e mandar para o seu e-mail.

## Preços, prazos e cupons (`js/pricing.js`)

- **Tabela base** por serviço, pensada para designer pleno e clientes pequenos e médios. Ajuste qualquer valor.
- **`descontoBriefing`**: desconto mostrado ao cliente (padrão 10%).
- **`margemPrazo`**: folga de prazo (1.5 = 30 dias de produção viram 45).
- **`taxaUrgencia`**: acréscimo quando o cliente pede um prazo menor que o padrão, mas ainda possível.
- **`semDescontoBriefing`**: prazos que perdem o desconto do briefing (padrão: urgente).
- **`descontoPrazoTranquilo`**: desconto extra para quem tem tempo (padrão: 5% em "2 a 3 meses" e "sem pressa").
- **`ajustePorte`**: acréscimo para empresas maiores (padrão: +15% de 11 a 50 pessoas, +25% acima de 50).
- **`cupons`**: crie quantos quiser. `tipo: "percentual"` ou `tipo: "valor"`.

  ```js
  "CAFE10": { tipo: "percentual", valor: 10, texto: "10% de desconto extra" },
  "CAFE100": { tipo: "valor", valor: 100, texto: "R$ 100 de desconto" }
  ```

Observação: como o site não tem servidor, a lista de cupons e a tabela de preços ficam no código da página. Alguém curioso que abrir o código-fonte consegue ver tudo. Para cupons pontuais de clientes pequenos isso não costuma ser problema, mas evite cupons muito agressivos.

## Antes de mandar o link para clientes

Em `js/config.js`, coloque `mostrarPdfInterno: false`. Com `true`, a tela final mostra um botão que baixa o PDF com o prompt, útil só para testes.

## Personalizar perguntas

Em `js/questions.js`, cada campo tem `id`, `type`, `label` e, quando necessário, `required`, `options` e `show` (condição para aparecer). Uma opção pode ter `tip`, a explicação que aparece no mouse ou no toque:

```js
{ v: "Blog", t: "Blog", tip: "Área de artigos que você mesmo alimenta." }
```

As respostas ficam salvas no navegador do cliente enquanto ele preenche, então ele pode fechar a página e continuar depois.
