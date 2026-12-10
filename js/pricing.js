/* =========================================================
   ORÇAMENTO AUTOMÁTICO
   Tabela de preços (designer pleno, clientes pequenos e médios)
   e o cálculo de valor, complexidade e prazo.
   Todos os valores em reais. Edite à vontade.
   ========================================================= */
window.BRIEFING_PRECOS = {
  descontoBriefing: 10,       // % de desconto por responder o briefing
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
      "Pagamentos": { preco: 1200, dias: 5 },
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
    itens.forEach(i => { i.preco = r(i.preco); });

    const unicos = itens.filter(i => !i.mensal), mensais = itens.filter(i => i.mensal);
    const somaDias = unicos.reduce((s, i) => s + i.dias, 0);
    let diasProducao = unicos.length > 1 ? Math.ceil(somaDias * P.multiServico) : somaDias;
    if (!unicos.length && mensais.length) diasProducao = mensais[0].dias;
    const up5 = x => Math.ceil(x / 5) * 5;
    const padrao = up5(diasProducao * P.margemPrazo);
    const minimo = up5(diasProducao);

    /* ---- prazo x urgência ---- */
    const desejado = P.prazoCliente[A.prazo] ?? null;
    let status = "ok", taxa = 0, prazo = padrao;
    if (desejado && desejado < padrao) {
      if (desejado >= minimo) { status = "apertado"; taxa = P.taxaUrgencia[A.prazo] || 0; prazo = desejado; }
      else { status = "inviavel"; prazo = padrao; }
    }

    const projetoBase = unicos.reduce((s, i) => s + i.preco, 0);
    const mensalBase = mensais.reduce((s, i) => s + i.preco, 0);
    const taxaValor = r(projetoBase * taxa);
    const cheio = projetoBase + taxaValor;
    const d = P.descontoBriefing / 100;
    const r10 = x => Math.round(x / 10) * 10;
    let comDesconto = r10(cheio * (1 - d));
    let mensalDesc = r10(mensalBase * (1 - d));

    const cup = B.cupom(A.cupom);
    let cupomValor = 0;
    if (cup) {
      const alvo = cheio ? comDesconto : mensalDesc;
      cupomValor = cup.tipo === "percentual" ? r10(alvo * cup.valor / 100) : Math.min(cup.valor, alvo);
    }
    const final = cheio ? comDesconto - cupomValor : 0;
    const mensalFinal = cheio ? mensalDesc : Math.max(0, mensalDesc - cupomValor);

    // complexidade
    let pts = diasProducao + (taxa ? 6 : 0) + (S.length - 1) * 4;
    if (arr(A.site_func).some(f => ["Pagamentos", "Mais de um idioma", "Blog"].includes(f))) pts += 5;
    if (A.site_conteudo === "ajuda" || A.redes_conteudo === "ajuda" || A.apr_conteudo === "Não") pts += 4;
    const nivel = pts <= 14 ? 1 : pts <= 32 ? 2 : 3;

    // texto do prazo
    const dias = n => `${n} dias`;
    let aviso = "";
    if (status === "ok" && desejado) aviso = `O prazo cabe no que você pediu, com folga para as rodadas de ajustes.`;
    else if (status === "ok") aviso = `Prazo pensado para criar com calma e incluir as rodadas de ajustes.`;
    else if (status === "apertado") aviso = `O prazo que você pediu é apertado para este escopo. Para entregar em ${dias(desejado)} sem perder qualidade, o projeto entra com prioridade na agenda, com taxa de urgência de ${Math.round(taxa * 100)}%. Se puder esperar ${dias(padrao)}, a taxa sai do orçamento.`;
    else aviso = `Para o escopo que você escolheu, ${dias(desejado)} não é suficiente sem comprometer a qualidade. O prazo mínimo, com prioridade na agenda, é de ${dias(minimo)}. No prazo padrão, de ${dias(padrao)}, você não paga taxa de urgência. Na conversa a gente também pode dividir o projeto em fases, para a parte mais importante sair antes.`;

    return {
      itens, projetoBase, mensalBase, taxa, taxaValor, cheio, desconto: P.descontoBriefing,
      comDesconto, mensalDesc, cupom: cup, cupomValor, final, mensalFinal,
      parcelas: P.parcelas && final ? P.parcelas : 0,
      diasProducao, prazo, padrao, minimo, desejado, status, aviso,
      complexidade: { nivel, nome: ["", "Baixa", "Média", "Alta"][nivel] },
      primeiraEntrega: mensais.length ? mensais[0].dias : null
    };
  };
})();
