/* =========================================================
   ORÇAMENTO AUTOMÁTICO
   Tabela de preços (designer pleno, clientes pequenos e médios)
   e o cálculo de valor, complexidade e prazo.
   Todos os valores em reais. Edite à vontade.
   ========================================================= */
window.BRIEFING_PRECOS = {
  descontoBriefing: 10,       // % de desconto por responder o briefing
  semDescontoBriefing: ["urgente"],                     // prazos que perdem o desconto do briefing
  descontoPrazoTranquilo: { "2a3meses": 5, flexivel: 5 },// % extra para quem tem tempo
  // Ajuste pelo tamanho da empresa (mais gente aprovando = mais reuniões e rodadas)
  ajustePorte: { "11 a 50 pessoas": 0.15, "Mais de 50 pessoas": 0.25 },
  validadeDias: 7,            // validade da condição com desconto
  parcelas: 3,                // parcelas sem juros exibidas (0 = não mostrar)
  arredondar: 50,             // arredonda o valor cheio para múltiplos de R$ 50
  margemPrazo: 1.5,           // folga de prazo: 30 dias de produção viram 45
  multiServico: 0.8,          // com mais de um serviço, parte do trabalho anda em paralelo
  prazoRevisao: "2 dias úteis",
  experiencia: "8 anos de experiência",
  condicoes: "50% para iniciar e 50% na entrega, via Pix. No cartão, em até 3x sem juros.",
  inclui: [
    "Reunião de alinhamento no início do projeto",
    "Até 2 rodadas de ajustes em cada etapa",
    "Arquivos finais organizados e prontos para uso",
    "Suporte por 30 dias após a entrega"
  ],

  // Prazo que o cliente pediu, em dias corridos
  prazoCliente: { urgente: 14, "1mes": 30, "2a3meses": 75, flexivel: null },
  // Taxa quando é preciso encurtar o prazo padrão (dedicação prioritária)
  taxaUrgencia: { urgente: 0.30, "1mes": 0.15, "2a3meses": 0.10 },

  cupons: {
    "CAFE10": { tipo: "percentual", valor: 10, texto: "10% de desconto extra" },
    "CAFE100": { tipo: "valor", valor: 100, texto: "R$ 100 de desconto" }
  },

  site: {
    tipos: {
      landing: { nome: "Landing page", preco: 1800, dias: 10, paginas: 1 },
      institucional: { nome: "Site institucional", preco: 3200, dias: 20, paginas: 5 },
      servicos: { nome: "Site de serviços", preco: 3600, dias: 22, paginas: 5 },
      portfolio: { nome: "Portfólio digital", preco: 2600, dias: 16, paginas: 4 }
    },
    paginaExtra: { preco: 300, dias: 2 },
    funcionalidades: {
      "Formulário de contato": { preco: 0, dias: 0 },
      "Botão de WhatsApp": { preco: 0, dias: 0 },
      "Agendamento online": { preco: 350, dias: 2 },
      "Feed do Instagram": { preco: 150, dias: 1 },
      "Newsletter": { preco: 250, dias: 1 },
      "Blog": { preco: 800, dias: 4 },
      "Mais de um idioma": { fator: 0.35, dias: 6 }
    },
    conteudo: { parcial: { preco: 600, dias: 3 }, ajuda: { preco: 1200, dias: 6 } },
    configurarDominio: { preco: 150, dias: 1 }
  },

  identidade: {
    escopo: {
      logo: { nome: "Logotipo", inclui: "Logo principal e versões (horizontal, vertical e ícone)", preco: 1400, dias: 12 },
      identidade: { nome: "Logo + identidade visual", inclui: "Logo, paleta de cores, tipografia e elementos gráficos", preco: 2600, dias: 20 },
      completa: { nome: "Identidade visual com manual de marca", inclui: "Logo, cores, tipografia, elementos gráficos e manual de uso da marca", preco: 3800, dias: 28 }
    },
    manterLogo: 0.7,  // quando o cliente mantém o logo atual
    naming: {
      "Tenho opções, preciso de ajuda": { preco: 350, dias: 2 },
      "Não, preciso de um nome": { preco: 900, dias: 5 }
    },
    aplicacoesInclusas: 3,
    aplicacaoExtra: { preco: 120, dias: 1 }
  },

  redes: {
    pacote: {
      "Até 5 peças": { preco: 600, dias: 6 },
      "6 a 10 peças": { preco: 1100, dias: 10 },
      "11 a 20 peças": { preco: 1900, dias: 15 }
    },
    mensal: {
      "8 por mês": { preco: 900 },
      "12 por mês": { preco: 1200 },
      "16 por mês": { preco: 1500 },
      "20 ou mais por mês": { preco: 1900 }
    },
    diasPrimeiraEntrega: 10,       // plano mensal: criação do padrão visual + primeiras peças
    templates: { preco: 500, dias: 3 },
    conteudo: { misto: 0.15, ajuda: 0.35 },  // acréscimo sobre o valor das peças
    redesInclusas: 2,
    redeExtra: 0.12
  },

  apresentacao: {
    slides: {
      "Até 10": { preco: 700, dias: 5 },
      "11 a 20": { preco: 1200, dias: 8 },
      "21 a 40": { preco: 2000, dias: 12 },
      "Mais de 40": { preco: 3000, dias: 16 }
    },
    pitch: 0.25,
    conteudo: { "Parcialmente": 0.2, "Não": 0.4 }
  }
};

(function () {
  const B = window.BRIEFING = window.BRIEFING || {};

  B.brl = v => "R$ " + Math.round(v).toLocaleString("pt-BR");

  B.cupom = function (codigo) {
    const P = window.BRIEFING_PRECOS;
    const k = String(codigo || "").trim().toUpperCase();
    return k && P.cupons[k] ? { codigo: k, ...P.cupons[k] } : null;
  };

  B.estimate = function (A) {
    const P = window.BRIEFING_PRECOS;
    const S = A.servicos || [];
    const itens = [];
    const has = s => S.includes(s);
    const arr = x => Array.isArray(x) ? x : [];

    /* ---- Site ---- */
    if (has("site")) {
      const t = P.site.tipos[A.site_tipo] || P.site.tipos.institucional;
      let preco = t.preco, dias = t.dias;
      const det = [];
      if (A.site_tipo !== "landing") {
        const n = arr(A.site_paginas).length;
        const extra = Math.max(0, n - t.paginas);
        if (extra) { preco += extra * P.site.paginaExtra.preco; dias += extra * P.site.paginaExtra.dias; }
        det.push(`${Math.max(n, t.paginas)} páginas${extra ? ` (${extra} além das ${t.paginas} inclusas)` : ""}`);
      } else det.push("Página única com até 6 seções");
      const base = preco;
      const fs = arr(A.site_func).map(f => ({ f, c: P.site.funcionalidades[f] })).filter(x => x.c);
      fs.forEach(({ f, c }) => { preco += c.fator ? base * c.fator : c.preco; dias += c.dias; });
      if (fs.length) det.push("Funcionalidades: " + fs.map(x => x.f.toLowerCase()).join(", "));
      const ct = P.site.conteudo[A.site_conteudo];
      if (ct) { preco += ct.preco; dias += ct.dias; det.push(A.site_conteudo === "ajuda" ? "Criação dos textos do site" : "Apoio para completar textos e fotos"); }
      if (A.site_dominio === "Ainda não" || A.site_dominio === "Não sei") { preco += P.site.configurarDominio.preco; dias += P.site.configurarDominio.dias; det.push("Configuração de domínio e hospedagem"); }
      det.push("Versão para celular, tablet e computador");
      itens.push({ servico: "Site", titulo: t.nome, det, preco, dias });
    }

    /* ---- Identidade ---- */
    if (has("identidade")) {
      const e = P.identidade.escopo[A.id_escopo] || P.identidade.escopo.identidade;
      let preco = e.preco, dias = e.dias;
      const det = [e.inclui];
      if (A.id_situacao === "Quero manter o logo e criar o resto" && A.id_escopo !== "logo") { preco *= P.identidade.manterLogo; dias = Math.round(dias * P.identidade.manterLogo); det.push("Mantendo o logo atual"); }
      if (A.id_situacao === "Tenho, mas quero renovar") det.push("Redesign do logo atual");
      const nm = P.identidade.naming[A.id_nome];
      if (nm) { preco += nm.preco; dias += nm.dias; det.push(A.id_nome.startsWith("Não") ? "Criação do nome (naming)" : "Apoio na escolha do nome"); }
      const ap = arr(A.id_aplicacoes).length, ex = Math.max(0, ap - P.identidade.aplicacoesInclusas);
      if (ap) det.push(`${ap} aplicações em mockup${ex ? ` (${ex} além das ${P.identidade.aplicacoesInclusas} inclusas)` : ""}`);
      preco += ex * P.identidade.aplicacaoExtra.preco; dias += ex * P.identidade.aplicacaoExtra.dias;
      itens.push({ servico: "Identidade visual", titulo: e.nome, det, preco, dias });
    }

    /* ---- Redes ---- */
    if (has("redes")) {
      const R = P.redes;
      const mensal = A.redes_modelo === "mensal";
      const tab = mensal ? R.mensal[A.redes_mes] || R.mensal["8 por mês"] : R.pacote[A.redes_qtd] || R.pacote["Até 5 peças"];
      let preco = tab.preco;
      const det = [mensal ? `Plano mensal: ${A.redes_mes || "8 por mês"}` : `Pacote: ${A.redes_qtd || "até 5 peças"}`];
      const plats = arr(A.redes_plat).length, pe = Math.max(0, plats - R.redesInclusas);
      if (pe) { preco *= 1 + pe * R.redeExtra; det.push(`Adaptação para ${plats} redes`); }
      const cf = R.conteudo[A.redes_conteudo];
      if (cf) { preco *= 1 + cf; det.push(A.redes_conteudo === "ajuda" ? "Pautas, textos das peças e legendas" : "Apoio na escrita dos textos"); }
      if (arr(A.redes_formatos).length) det.push("Formatos: " + arr(A.redes_formatos).filter(f => f !== "Templates editáveis").join(", ").toLowerCase());
      let dias = mensal ? R.diasPrimeiraEntrega : tab.dias;
      if (mensal) {
        itens.push({ servico: "Redes sociais", titulo: "Plano mensal de redes sociais", det, preco, dias, mensal: true });
      } else {
        itens.push({ servico: "Redes sociais", titulo: "Pacote de peças para redes", det, preco, dias });
      }
      if (arr(A.redes_formatos).includes("Templates editáveis")) {
        itens.push({ servico: "Redes sociais", titulo: "Templates editáveis no Canva", det: ["Modelos para você criar novos posts no mesmo padrão"], preco: R.templates.preco, dias: R.templates.dias });
      }
    }

    /* ---- Apresentação ---- */
    if (has("apresentacao")) {
      const Ap = P.apresentacao;
      const tab = Ap.slides[A.apr_slides] || Ap.slides["11 a 20"];
      let preco = tab.preco, dias = tab.dias;
      const det = [`${A.apr_tipo || "Apresentação"}, ${(A.apr_slides || "11 a 20").toLowerCase()} slides`];
      if (A.apr_tipo === "Pitch para investidores") { preco *= 1 + Ap.pitch; dias += 2; det.push("Narrativa e dados para investidores"); }
      const c = Ap.conteudo[A.apr_conteudo];
      if (c) { preco *= 1 + c; dias += Math.ceil(dias * c); det.push(A.apr_conteudo === "Não" ? "Roteiro e textos dos slides" : "Apoio para fechar o roteiro"); }
      if (A.apr_ferramenta && A.apr_ferramenta !== "Tanto faz") det.push(`Entrega em ${A.apr_ferramenta}`);
      itens.push({ servico: "Apresentação", titulo: "Design de apresentação", det, preco, dias });
    }

    const r = x => Math.round(x / P.arredondar) * P.arredondar;
    const r10 = x => Math.round(x / 10) * 10;
    itens.forEach(i => { i.preco = r(i.preco); });

    const unicos = itens.filter(i => !i.mensal), mensais = itens.filter(i => i.mensal);
    const somaDias = unicos.reduce((s, i) => s + i.dias, 0);
    let diasProducao = unicos.length > 1 ? Math.ceil(somaDias * P.multiServico) : somaDias;
    if (!unicos.length && mensais.length) diasProducao = mensais[0].dias;
    const up5 = x => Math.ceil(x / 5) * 5;
    const padrao = up5(diasProducao * P.margemPrazo);
    const minimo = up5(diasProducao);

    /* ---- 1. prazo pedido x prazo necessário ---- */
    const desejado = P.prazoCliente[A.prazo] ?? null;
    let status = "ok", taxa = 0, prazo = padrao;
    if (desejado && desejado < padrao) {
      if (desejado >= minimo) { status = "apertado"; taxa = P.taxaUrgencia[A.prazo] || 0; prazo = desejado; }
      else { status = "inviavel"; prazo = padrao; }
    }

    /* ---- 2. valor cheio: escopo + porte + prioridade ---- */
    const projetoBase = unicos.reduce((s, i) => s + i.preco, 0);
    const mensalItens = mensais.reduce((s, i) => s + i.preco, 0);
    const porteF = A.perfil === "pj" ? (P.ajustePorte[A.porte] || 0) : 0;
    const porteValor = r(projetoBase * porteF);
    const taxaValor = r((projetoBase + porteValor) * taxa);
    const cheio = projetoBase + porteValor + taxaValor;
    const mensalBase = r(mensalItens * (1 + porteF));

    /* ---- 3. descontos ---- */
    const urgente = P.semDescontoBriefing.includes(A.prazo);
    const pctBriefing = urgente ? 0 : P.descontoBriefing;
    const pctPrazo = P.descontoPrazoTranquilo[A.prazo] || 0;
    const descBriefing = r10(cheio * pctBriefing / 100);
    const descPrazo = r10(cheio * pctPrazo / 100);
    const comDesconto = cheio - descBriefing - descPrazo;
    const mensalDesc = r10(mensalBase * (1 - (pctBriefing + pctPrazo) / 100));

    const cup = B.cupom(A.cupom);
    let cupomValor = 0;
    if (cup) {
      const alvo = cheio ? comDesconto : mensalDesc;
      cupomValor = cup.tipo === "percentual" ? r10(alvo * cup.valor / 100) : Math.min(cup.valor, alvo);
    }
    const final = cheio ? comDesconto - cupomValor : 0;
    const mensalFinal = cheio ? mensalDesc : Math.max(0, mensalDesc - cupomValor);
    const descontoTotal = cheio ? cheio - final : mensalBase - mensalFinal;

    // linhas do recibo, na ordem do cálculo
    const linhas = [];
    if (cheio) {
      linhas.push({ t: "Escopo do projeto", v: projetoBase });
      if (porteValor) linhas.push({ t: `Ajuste para empresa de ${String(A.porte).toLowerCase()}`, v: porteValor });
      if (taxaValor) linhas.push({ t: `Prioridade na agenda (+${Math.round(taxa * 100)}%)`, v: taxaValor });
      if (descBriefing) linhas.push({ t: `Desconto do briefing (-${pctBriefing}%)`, v: -descBriefing, d: true });
      if (descPrazo) linhas.push({ t: `Prazo tranquilo (-${pctPrazo}%)`, v: -descPrazo, d: true });
      if (cup) linhas.push({ t: `Cupom ${cup.codigo}`, v: -cupomValor, d: true });
    }
    const tags = [];
    if (pctBriefing) tags.push(`-${pctBriefing}% por responder o briefing`);
    if (pctPrazo) tags.push(`-${pctPrazo}% pelo prazo tranquilo`);

    /* ---- 4. complexidade ---- */
    let pts = diasProducao + (taxa ? 6 : 0) + (S.length - 1) * 4;
    if (arr(A.site_func).some(f => ["Mais de um idioma", "Blog", "Agendamento online"].includes(f))) pts += 4;
    if (A.site_conteudo === "ajuda" || A.redes_conteudo === "ajuda" || A.apr_conteudo === "Não") pts += 4;
    if (porteF) pts += 3;
    const nivel = pts <= 14 ? 1 : pts <= 32 ? 2 : 3;

    /* ---- 5. textos para o cliente ---- */
    const dias = n => `${n} dias`;
    let aviso;
    if (status === "ok" && urgente) aviso = `Boa notícia: o seu projeto cabe nas 2 semanas que você pediu. Como o prazo é urgente, ele entra na frente da fila e por isso fica sem o desconto de ${P.descontoBriefing}% do briefing.`;
    else if (status === "ok" && pctPrazo) aviso = `Seu prazo é tranquilo e isso ajuda muito: dá para criar com calma, testar caminhos e fazer os ajustes sem correria. Por isso você ganha mais ${pctPrazo}% de desconto.`;
    else if (status === "ok" && desejado) aviso = `O prazo cabe direitinho no que você pediu, com folga para as rodadas de ajustes.`;
    else if (status === "ok") aviso = `Sem data marcada, a gente consegue criar com calma e incluir todas as rodadas de ajustes.`;
    else if (status === "apertado") aviso = `O prazo que você pediu é apertado para este escopo, mas dá para fazer: o projeto entra com prioridade na agenda, com uma taxa de ${Math.round(taxa * 100)}%${urgente ? `, e prazos urgentes ficam sem o desconto de ${P.descontoBriefing}% do briefing` : ""}. Se puder esperar ${dias(padrao)}, a taxa sai${urgente ? " e o desconto volta" : ""}.`;
    else aviso = `Vou ser sincero: ${dias(desejado)} não dá para entregar este escopo sem perder qualidade. O mínimo, com prioridade na agenda, é de ${dias(minimo)}. No prazo de ${dias(padrao)} que eu mostro aqui você não paga taxa de urgência${urgente ? ` e, se topar esse prazo, o desconto de ${P.descontoBriefing}% do briefing volta` : ""}. Outra saída é dividir o projeto em fases, para a parte mais importante sair antes.`;

    // o que foi levado em conta (mostrado em "Como chegamos nesse valor")
    const fatores = [];
    fatores.push({ k: "Escopo", t: itens.map(i => i.titulo.toLowerCase()).join(", ").replace(/^./, c => c.toUpperCase()) + "." });
    const conteudo = [];
    if (A.site_conteudo === "ajuda") conteudo.push("os textos do site");
    if (A.site_conteudo === "parcial") conteudo.push("completar textos e fotos do site");
    if (A.redes_conteudo === "ajuda") conteudo.push("as pautas e legendas das redes");
    if (A.apr_conteudo === "Não") conteudo.push("o roteiro da apresentação");
    fatores.push({ k: "Conteúdo", t: conteudo.length ? `Você pediu ajuda com ${conteudo.join(", ")}, então essa criação entrou no valor.` : "Você já tem o conteúdo, então o valor cobre o design e a montagem." });
    fatores.push({ k: "Prazo", t: urgente ? `Prazo urgente: o projeto ganha prioridade na agenda e fica sem o desconto do briefing.` : pctPrazo ? `Prazo tranquilo: mais ${pctPrazo}% de desconto além do desconto do briefing.` : taxa ? `Prazo curto para o escopo: entra uma taxa de prioridade de ${Math.round(taxa * 100)}%.` : "Prazo dentro do normal, sem taxa extra." });
    if (A.perfil === "pj") fatores.push({ k: "Tamanho da empresa", t: porteF ? `Empresas com ${String(A.porte).toLowerCase()} costumam ter mais pessoas opinando e aprovando, o que pede mais reuniões e rodadas. Por isso há um ajuste de ${Math.round(porteF * 100)}%.` : "Valores pensados para negócios pequenos, sem acréscimo." });
    else fatores.push({ k: "Perfil", t: "Valores pensados para profissionais autônomos e pequenos negócios." });
    fatores.push({ k: "Complexidade", t: ["", "Escopo enxuto e direto.", "Escopo com várias partes, que pede mais etapas de criação.", "Projeto completo, com várias entregas que precisam conversar entre si."][nivel] });

    return {
      itens, projetoBase, porteValor, taxa, taxaValor, cheio, desconto: pctBriefing + pctPrazo, pctBriefing, pctPrazo, urgente,
      comDesconto, mensalBase, mensalDesc, cupom: cup, cupomValor, final, mensalFinal, descontoTotal, linhas, tags, fatores,
      parcelas: P.parcelas && final ? P.parcelas : 0,
      diasProducao, prazo, padrao, minimo, desejado, status, aviso,
      complexidade: { nivel, nome: ["", "Baixa", "Média", "Alta"][nivel] },
      primeiraEntrega: mensais.length ? mensais[0].dias : null
    };
  };
})();
