/* =========================================================
   PROMPT DE KICKOFF
   Montado a partir das respostas e do orçamento. Só entra no
   PDF interno (o que vai para o seu e-mail), nunca no do cliente.
   ========================================================= */
(function () {
  window.BRIEFING = window.BRIEFING || {};

  window.BRIEFING.buildPrompt = function (A, data, est) {
    const B = window.BRIEFING;
    const C = window.BRIEFING_CONFIG || {};
    const designer = (C.marca && C.marca.designer) || "o designer";
    const T = {};
    data.sections.forEach(s => s.items.forEach(it => { if (it.id) T[it.id] = it.text; }));
    const t = id => T[id] || "";
    const has = s => (A.servicos || []).includes(s);
    const pj = A.perfil === "pj";
    const L = [];
    const line = (label, id) => { const x = t(id); if (x) L.push(`- ${label}: ${x.replace(/\n/g, "; ")}`); };
    const raw = (label, x) => { if (x) L.push(`- ${label}: ${String(x).replace(/\n/g, "; ")}`); };

    // necessidades de conteúdo (texto/copy), importantes para planejar o projeto
    const suporte = [];
    if (has("site") && A.site_conteudo === "ajuda") suporte.push("textos do site (o cliente não tem nada pronto)");
    if (has("site") && A.site_conteudo === "parcial") suporte.push("completar e lapidar textos e fotos do site");
    if (has("redes") && A.redes_conteudo === "ajuda") suporte.push("pautas, textos das peças e legendas das redes");
    if (has("redes") && A.redes_conteudo === "misto") suporte.push("apoio na escrita dos posts");
    if (has("apresentacao") && A.apr_conteudo === "Não") suporte.push("roteiro e textos dos slides");
    if (has("apresentacao") && A.apr_conteudo === "Parcialmente") suporte.push("fechar o roteiro da apresentação");
    if (has("identidade") && /Não, preciso/.test(A.id_nome || "")) suporte.push("naming da marca");

    L.push(`# Kickoff de projeto: ${data.meta.cliente || "novo cliente"}`);
    L.push("");
    L.push(`Você é meu diretor de arte e redator parceiro. Sou ${designer}, designer com 8 anos de experiência, e vamos iniciar juntos o projeto deste cliente a partir do briefing abaixo, preenchido por ele em ${data.meta.data}. Trate as respostas como a voz do cliente: use o que ele disse, questione o que parecer contraditório e não invente informações que não estão aqui.`);
    L.push("");

    L.push("## Cliente");
    raw("Perfil", data.meta.perfil);
    if (pj) {
      line("Empresa", "empresa"); line("Contato", "nome"); line("Segmento", "segmento");
      line("O que faz e diferenciais", "oquefaz"); line("Tempo de mercado", "tempo"); line("Tamanho", "porte");
    } else {
      line("Nome", "nome"); line("Área de atuação", "area"); line("Cidade", "cidade");
      line("Trajetória", "trajetoria"); line("Diferencial", "diferencial"); line("Quer ser associado a", "palavras");
    }
    line("Presença atual (links)", "links");
    L.push("");

    L.push("## Objetivo e público");
    line("Objetivos", "objetivos"); line("Sucesso em 6 meses", "objetivo_texto"); line("Público", "publico");
    if (pj) { line("Concorrentes", "concorrentes"); line("Leitura da concorrência", "concorrentes_analise"); line("Posicionamento de preço", "preco"); }
    else line("Referências que admira", "inspiracoes");
    line("Não quer ser percebido como", "evitar");
    L.push("");

    L.push("## Escopo");
    line("Serviços", "servicos");
    if (has("site")) { line("Tipo de site", "site_tipo"); line("Páginas", "site_paginas"); line("Seções da landing page", "site_secoes"); line("Funcionalidades", "site_func"); line("Domínio e hospedagem", "site_dominio"); line("Textos e fotos", "site_conteudo"); }
    if (has("identidade")) { line("Entrega de identidade", "id_escopo"); line("Situação do logo", "id_situacao"); line("Nome da marca", "id_nome"); line("Tipo de logo preferido", "id_tipo"); line("Aplicações", "id_aplicacoes"); }
    if (has("redes")) { line("Modelo de redes", "redes_modelo"); line("Quantidade", "redes_qtd"); line("Peças por mês", "redes_mes"); line("Redes", "redes_plat"); line("Formatos", "redes_formatos"); line("Criação de conteúdo", "redes_conteudo"); }
    if (has("apresentacao")) { line("Tipo de apresentação", "apr_tipo"); line("Nº de slides", "apr_slides"); line("Programa de entrega", "apr_ferramenta"); line("Conteúdo pronto", "apr_conteudo"); }
    line("Observações do projeto", "detalhes_extra");
    L.push("");

    L.push("## Suporte de conteúdo");
    L.push(suporte.length
      ? `O cliente vai precisar de suporte de conteúdo: ${suporte.join("; ")}. Considere a criação de textos como parte do projeto, com etapa própria no cronograma, e conduza a coleta de informações com perguntas simples.`
      : "O cliente diz ter o conteúdo pronto. Peça os textos e fotos logo no início e confira se estão completos antes de começar o layout.");
    L.push("");

    L.push("## Direção visual escolhida pelo cliente");
    line("Estilo", "estilo"); line("Tipografia", "fonte");
    const pals = (A.paleta || []).map(v => (B.PALETAS || []).find(p => p.v === v)).filter(Boolean);
    if (pals.length) L.push(`- Paleta: ${pals.map(p => `${p.t} (${p.cores.join(", ")})`).join(" + ")}`);
    line("Cores da marca a manter", "cores_marca"); line("Cores a evitar", "cores_evitar");
    line("Personalidade", "mood"); line("Referências enviadas", "referencias"); line("Não gosta", "nao_gosta");
    L.push("");

    L.push("## Prazo e orçamento apresentados ao cliente");
    raw("Prazo pedido", data.meta.prazoPedido); line("Data importante", "data_importante");
    if (est) {
      if (est.cheio) {
        raw("Orçamento do projeto", `${B.brl(est.cheio)} cheio, ${B.brl(est.final)} final`);
        raw("Composição", est.linhas.map(l => `${l.t}: ${l.v < 0 ? "-" : ""}${B.brl(Math.abs(l.v))}`).join("; "));
        if (est.urgente) raw("Urgência", "o cliente pediu prazo urgente e por isso ficou sem o desconto do briefing");
        raw("Prazo prometido", `${est.prazo} dias (produção estimada: ${est.diasProducao} dias; padrão com folga: ${est.padrao} dias)`);
        if (est.taxa) raw("Taxa de prioridade", `${Math.round(est.taxa * 100)}% (${B.brl(est.taxaValor)}) por prazo apertado`);
        if (est.status === "inviavel") raw("Atenção", `o cliente pediu ${est.desejado} dias, o que não cabe no escopo. O mínimo com prioridade é ${est.minimo} dias. Alinhar expectativa ou propor fases.`);
      }
      if (est.mensalBase) raw("Plano mensal de redes", `${B.brl(est.mensalBase)}/mês cheio, ${B.brl(est.mensalFinal)}/mês com desconto`);
      raw("Itens orçados", est.itens.map(i => `${i.titulo} (${B.brl(i.preco)}${i.mensal ? "/mês" : ""})`).join("; "));
      raw("Complexidade", est.complexidade.nome);
    }
    line("Já tem pronto", "materiais"); line("Quem aprova", "aprovador"); line("Canal preferido", "contato"); line("Comentários finais", "obs");
    L.push("");

    const estilo = t("estilo") || "o estilo escolhido", fonte = t("fonte") || "a tipografia escolhida";
    const tarefas = [];
    tarefas.push("Leia o briefing e aponte contradições ou lacunas importantes (estilo x público, prazo x escopo, orçamento x escopo). Liste no máximo 3 perguntas que eu devo fazer ao cliente antes de seguir.");
    tarefas.push("Revise o orçamento automático acima: diga se o valor e o prazo fazem sentido para este escopo ou se algo deveria mudar antes de eu confirmar com o cliente.");
    tarefas.push("Escreva um resumo estratégico em até 5 linhas: problema, objetivo, público, posicionamento e tom.");
    tarefas.push(`Proponha 3 caminhos criativos dentro da direção que o cliente escolheu (${estilo}; ${fonte}${pals.length ? "; paleta " + pals.map(p => p.t).join(" + ") : ""}). Para cada caminho: nome, ideia central, paleta com HEX, par tipográfico com fontes reais (de preferência Google Fonts), elementos gráficos e referências de inspiração, sem copiar trabalhos protegidos. Mostre como o caminho se comporta em todas as peças do escopo.`);
    if (has("identidade")) {
      if (/Não, preciso/.test(A.id_nome || "")) tarefas.push("Naming: 10 opções de nome com justificativa curta e o que precisa ser verificado (domínio, @ nas redes, registro).");
      tarefas.push(`Identidade visual (${t("id_escopo") || "escopo a definir"}): conceito do logo${t("id_tipo") ? " (preferência: " + t("id_tipo") + ")" : ""}, 3 direções de símbolo descritas e prioridade de aplicações${t("id_aplicacoes") ? " (" + t("id_aplicacoes") + ")" : ""}.`);
    }
    if (has("site")) tarefas.push(`Site (${t("site_tipo") || "tipo a definir"}): arquitetura de ${A.site_tipo === "landing" ? "seções" : "páginas"}${t("site_paginas") || t("site_secoes") ? " (" + (t("site_paginas") || t("site_secoes")) + ")" : ""}, wireframe textual da página principal seção por seção, funcionalidades${t("site_func") ? " (" + t("site_func") + ")" : ""} e sugestão de plataforma.${A.site_conteudo === "ajuda" ? " Escreva a primeira versão dos textos das seções principais e uma lista de perguntas para eu coletar o resto com o cliente." : A.site_conteudo === "parcial" ? " Liste o que falta de texto e foto e como completar." : ""}`);
    if (has("redes")) tarefas.push(`Redes sociais (${t("redes_plat") || "redes a definir"}; ${t("redes_mes") || t("redes_qtd") || "volume a definir"}): linha editorial com 3 a 5 pilares, sistema de templates para ${t("redes_formatos") ? t("redes_formatos").toLowerCase() : "os formatos do escopo"} com dimensões e áreas seguras, grid de exemplo e as primeiras 9 pautas com título e gancho.${A.redes_conteudo === "ajuda" ? " Inclua legendas prontas para as 3 primeiras." : ""}`);
    if (has("apresentacao")) tarefas.push(`Apresentação (${t("apr_tipo") || "tipo a definir"}${t("apr_slides") ? ", " + t("apr_slides").toLowerCase() + " slides" : ""}${t("apr_ferramenta") ? ", entrega em " + t("apr_ferramenta") : ""}): roteiro slide a slide e padrão visual de capa, divisória, conteúdo e dados.${A.apr_conteudo === "Não" ? " Escreva os textos dos slides." : ""}`);
    tarefas.push(`Monte um cronograma de etapas e entregas que caiba em ${est && est.cheio ? est.prazo + " dias" : "o prazo combinado"}${t("data_importante") ? ", respeitando a data " + t("data_importante") : ""}, com rodadas de aprovação${t("aprovador") ? " (aprovação: " + t("aprovador") + ")" : ""}${suporte.length ? " e uma etapa de conteúdo antes do layout" : ""}.`);

    L.push("## O que preciso de você agora");
    tarefas.forEach((x, i) => L.push(`${i + 1}. ${x}`));
    L.push("");
    L.push("Responda organizado por etapa, com títulos claros. Separe textos de peça das explicações, prontos para copiar, e indique formato e dimensões de cada peça.");
    return L.join("\n");
  };
})();
