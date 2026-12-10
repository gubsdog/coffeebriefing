/* =========================================================
   PERGUNTAS DO FORMULÁRIO
   Cada etapa tem uma lista de campos. Campos com "show" só
   aparecem quando a condição é verdadeira (a = respostas).
   Tipos: text, email, tel, textarea, select, cards, chips,
   scales, check, coupon, heading.
   Opções podem ter "tip": a explicação que aparece ao passar
   o mouse (ou ao tocar, no celular).
   ========================================================= */
(function () {
  const pf = a => a.perfil === "pf";
  const pj = a => a.perfil === "pj";
  const tem = s => a => (a.servicos || []).includes(s);

  /* ---------- ícones (linha 1,75 px, grade 24) ---------- */
  const I = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const XICARA = '<path d="M4 10h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h1.5a2.5 2.5 0 0 1 0 5H16.5M3 22h15M8.5 3.5c-.8 1-.8 1.9 0 2.9M12.5 3.5c-.8 1-.8 1.9 0 2.9"/>';
  const ICON = {
    pessoa: I('<circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3.1-7 7-7s7 3 7 7"/>'),
    empresa: I('<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>'),
    site: I('<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 8.5h18M6 6.25h.01M8.5 6.25h.01M7 12.5h6M7 16h10"/>'),
    logo: I('<path d="M3 12.5V4h8.5L21 13.5 13.5 21z"/><circle cx="7.5" cy="8.5" r="1.5"/>'),
    redes: I('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
    slides: I('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/>'),
    xicara: I(XICARA)
  };
  const SV = (inner) => `<svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  const lines = (x, y0, n, w, gap, fill) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y0 + i * gap}" width="${i === n - 1 ? w * .6 : w}" height="2" fill="${fill}"/>`).join("");
  const grid = () => { let g = ""; for (let x = 0; x <= 160; x += 16) g += `<line x1="${x}" y1="0" x2="${x}" y2="100"/>`; for (let y = 0; y <= 100; y += 16) g += `<line x1="0" y1="${y}" x2="160" y2="${y}"/>`; return g; };

  const ESTILOS = [
    { v: "minimalista", t: "Minimalista", d: "Muito respiro, poucos elementos, foco no essencial.",
      media: SV(`<rect width="160" height="100" fill="#fafafa"/><rect x="14" y="12" width="16" height="3" fill="#111"/><rect x="118" y="12" width="28" height="2" fill="#bbb"/><rect x="14" y="42" width="72" height="6" fill="#111"/><rect x="14" y="53" width="46" height="2.5" fill="#9a9a9a"/><rect x="14.5" y="72.5" width="24" height="8" fill="none" stroke="#111" stroke-width=".8"/><circle cx="124" cy="58" r="15" fill="#e7e7e7"/>`) },
    { v: "editorial", t: "Editorial", d: "Cara de revista: tipografia forte, grids e imagens grandes.",
      media: SV(`<rect width="160" height="100" fill="#fff"/><text x="14" y="30" font-family="Playfair Display,serif" font-size="21" font-weight="700" fill="#111">Edição nº 7</text><rect x="14" y="36" width="132" height="1" fill="#111"/><rect x="14" y="44" width="62" height="44" fill="#c7b7a3"/>${lines(84, 46, 7, 62, 6, "#8a8a8a")}`) },
    { v: "brutalista", t: "Brutalista", d: "Cru e direto: blocos, contrastes duros e regras quebradas de propósito.",
      media: SV(`<rect width="160" height="100" fill="#eaff3a"/><text x="10" y="40" font-family="Anton,Impact,sans-serif" font-size="32" fill="#000">OLÁ.</text><rect x="90" y="10" width="60" height="38" fill="#fff" stroke="#000" stroke-width="3"/><rect x="10" y="56" width="82" height="34" fill="#000"/><text x="16" y="77" font-family="Space Mono,monospace" font-size="8" fill="#eaff3a">CLIQUE_AQUI</text><text x="100" y="74" font-family="Space Mono,monospace" font-size="8" fill="#0000ee" text-decoration="underline">link</text>`) },
    { v: "maximalista", t: "Maximalista", d: "Cor, textura e camadas. Mais é mais.",
      media: SV(`<rect width="160" height="100" fill="#ff3d8b"/><circle cx="30" cy="26" r="24" fill="#ffd60a"/><rect x="98" y="-12" width="50" height="72" fill="#3a0ca3" transform="rotate(18 122 24)"/><g stroke="#fff" stroke-width="3"><line x1="0" y1="66" x2="160" y2="46"/><line x1="0" y1="76" x2="160" y2="56"/></g><circle cx="132" cy="80" r="16" fill="#06d6a0"/><text x="30" y="80" font-family="Anton,Impact,sans-serif" font-size="34" fill="#fff" stroke="#3a0ca3" stroke-width="1.2">UAU!</text>`) },
    { v: "corporativo", t: "Corporativo clean", d: "Organizado, confiável e objetivo.",
      media: SV(`<rect width="160" height="100" fill="#fff"/><rect width="160" height="14" fill="#0f2a4a"/><rect x="10" y="5" width="16" height="4" fill="#fff"/><g fill="#9fb3c8"><rect x="96" y="6" width="12" height="2"/><rect x="112" y="6" width="12" height="2"/><rect x="128" y="6" width="20" height="2"/></g><rect x="12" y="25" width="64" height="6" fill="#0f2a4a"/><rect x="12" y="35" width="50" height="6" fill="#0f2a4a"/><rect x="12" y="46" width="56" height="2" fill="#9aa5b1"/><rect x="12" y="54" width="26" height="8" rx="2" fill="#2563eb"/><rect x="92" y="22" width="56" height="42" rx="4" fill="#dbe7f5"/><g fill="#f1f4f8" stroke="#dde3ea"><rect x="12" y="72" width="42" height="20" rx="3"/><rect x="59" y="72" width="42" height="20" rx="3"/><rect x="106" y="72" width="42" height="20" rx="3"/></g>`) },
    { v: "organico", t: "Orgânico", d: "Formas suaves, tons naturais, toque artesanal.",
      media: SV(`<rect width="160" height="100" fill="#f3ece0"/><path d="M100 12c25-9 52 10 50 34s-26 38-50 30-34-55 0-64z" fill="#a7b99a"/><circle cx="128" cy="72" r="14" fill="#dfa27e"/><text x="14" y="44" font-family="Caveat,cursive" font-size="26" fill="#4a5a3c">natural</text><rect x="14" y="52" width="58" height="2.5" rx="1" fill="#8a8070"/><rect x="14" y="58" width="44" height="2.5" rx="1" fill="#8a8070"/><rect x="14" y="70" width="34" height="10" rx="5" fill="#4a5a3c"/>`) },
    { v: "tech", t: "Tech / futurista", d: "Fundo escuro, brilhos, grids e sensação de futuro.",
      media: SV(`<defs><radialGradient id="tgx"><stop offset="0" stop-color="#7c3aed" stop-opacity=".95"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></radialGradient></defs><rect width="160" height="100" fill="#070b1a"/><g stroke="#22d3ee" stroke-opacity=".16">${grid()}</g><circle cx="118" cy="48" r="42" fill="url(#tgx)"/><text x="12" y="40" font-family="Space Mono,monospace" font-size="11" fill="#e2e8f0">&gt; futuro_</text><rect x="12" y="48" width="62" height="2" fill="#64748b"/><rect x="12" y="54" width="44" height="2" fill="#64748b"/><rect x="12.5" y="66.5" width="40" height="10" rx="2" fill="none" stroke="#22d3ee"/>`) },
    { v: "retro", t: "Retrô / vintage", d: "Referências de outras décadas, cores quentes e nostalgia.",
      media: SV(`<rect width="160" height="100" fill="#f6e3c3"/><circle cx="120" cy="100" r="58" fill="#e76f2e"/><circle cx="120" cy="100" r="45" fill="#f4a259"/><circle cx="120" cy="100" r="32" fill="#f6c453"/><circle cx="120" cy="100" r="19" fill="#7a3e1d"/><text x="12" y="40" font-family="Anton,Impact,sans-serif" font-size="25" fill="#7a3e1d">RETRÔ</text><rect x="12" y="48" width="54" height="3" fill="#7a3e1d"/><rect x="12" y="56" width="40" height="3" fill="#c46a32"/>`) }
  ];

  const LOGOS = [
    { v: "tipografico", t: "Tipográfico", d: "Só o nome, desenhado com uma letra marcante.",
      media: SV(`<rect width="160" height="100" fill="#fff"/><text x="80" y="60" text-anchor="middle" font-family="Poppins,sans-serif" font-size="28" font-weight="600" fill="#1b1b1f" letter-spacing="-1">marca</text>`) },
    { v: "simbolo", t: "Símbolo + nome", d: "Um ícone que também funciona sozinho.",
      media: SV(`<rect width="160" height="100" fill="#fff"/><circle cx="46" cy="50" r="15" fill="#1b1b1f"/><circle cx="52" cy="44" r="6" fill="#fff"/><text x="70" y="58" font-family="Poppins,sans-serif" font-size="22" font-weight="600" fill="#1b1b1f">marca</text>`) },
    { v: "monograma", t: "Monograma", d: "Iniciais combinadas, compacto e elegante.",
      media: SV(`<rect width="160" height="100" fill="#fff"/><rect x="56" y="26" width="48" height="48" rx="10" fill="#1b1b1f"/><text x="80" y="60" text-anchor="middle" font-family="Playfair Display,serif" font-size="26" font-weight="700" fill="#fff">MS</text>`) },
    { v: "emblema", t: "Emblema / selo", d: "Nome dentro de uma forma, ar de tradição.",
      media: SV(`<rect width="160" height="100" fill="#fff"/><circle cx="80" cy="50" r="32" fill="none" stroke="#1b1b1f" stroke-width="2.5"/><circle cx="80" cy="50" r="26" fill="none" stroke="#1b1b1f" stroke-width="1"/><text x="80" y="54" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="14" fill="#1b1b1f">MARCA</text><text x="80" y="66" text-anchor="middle" font-family="Inter,sans-serif" font-size="6" fill="#1b1b1f">DESDE 2026</text>`) }
  ];

  const F = (fam, w) => `<div class="font-demo"><span style="font-family:${fam};font-weight:${w}">Aa</span><small style="font-family:${fam};font-weight:${w}">Sua marca aqui</small></div>`;
  const FONTES = [
    { v: "serifada", t: "Serifada clássica", d: "Elegante, tradicional, sofisticada.", media: F("'Playfair Display',serif", 700) },
    { v: "geometrica", t: "Sem serifa geométrica", d: "Moderna, amigável, formas redondas.", media: F("Poppins,sans-serif", 600) },
    { v: "neutra", t: "Sem serifa neutra", d: "Limpa, versátil, discreta.", media: F("Inter,sans-serif", 600) },
    { v: "condensada", t: "Condensada impactante", d: "Forte, chamativa, de cartaz.", media: F("Anton,Impact,sans-serif", 400) },
    { v: "manuscrita", t: "Manuscrita", d: "Pessoal, afetiva, feita à mão.", media: F("Caveat,cursive", 700) },
    { v: "mono", t: "Monoespaçada", d: "Técnica, digital, com cara de código.", media: F("'Space Mono',monospace", 700) }
  ];

  const P = cs => `<div class="swatches">${cs.map(c => `<i style="background:${c}"></i>`).join("")}</div>`;
  const PALETAS = [
    { v: "neutros", t: "Neutros sofisticados", cores: ["#1c1c1c", "#5e5a55", "#b8b0a6", "#e9e4dc", "#ffffff"] },
    { v: "terrosos", t: "Terrosos", cores: ["#5b3a29", "#a0522d", "#d4a373", "#e9d8a6", "#f5efe6"] },
    { v: "pasteis", t: "Pastéis", cores: ["#cdb4db", "#f5cac3", "#f7ede2", "#f6bd60", "#84a59d"] },
    { v: "vibrantes", t: "Vibrantes", cores: ["#ff006e", "#fb5607", "#ffbe0b", "#3a86ff", "#8338ec"] },
    { v: "escuros", t: "Escuros e intensos", cores: ["#0b0c10", "#1f2833", "#45a29e", "#66fcf1", "#c5c6c7"] },
    { v: "pb", t: "Preto e branco", cores: ["#000000", "#333333", "#777777", "#cccccc", "#ffffff"] },
    { v: "verdes", t: "Verdes e natureza", cores: ["#283618", "#606c38", "#a3b18a", "#dda15e", "#fefae0"] },
    { v: "azuis", t: "Azuis e oceano", cores: ["#03045e", "#0077b6", "#00b4d8", "#90e0ef", "#caf0f8"] }
  ].map(p => ({ ...p, media: P(p.cores) }));

  /* ---------- etapas ---------- */
  const STEPS = [
    {
      id: "perfil", label: "Perfil",
      title: "Para quem é o projeto?",
      intro: "Escolha o perfil que melhor representa a finalidade do projeto. As próximas perguntas serão adaptadas à sua escolha.",
      note: "Não precisamos do seu CPF ou número de CNPJ. Esta escolha serve apenas para personalizar o questionário.",
      fields: [
        { id: "perfil", type: "cards", min: 260, required: true, label: "Perfil", hideLabel: true, options: [
          { v: "pf", t: "Pessoa física", d: "Projeto pessoal, marca pessoal, carreira ou atuação profissional independente.", icon: ICON.pessoa },
          { v: "pj", t: "Empresa (CNPJ)", d: "Projeto para uma empresa, marca, organização ou negócio.", icon: ICON.empresa }
        ] }
      ]
    },
    {
      id: "servicos", label: "Tipo de projeto",
      title: "Qual projeto vamos desenvolver?",
      intro: "Selecione um ou mais serviços. Assim, você só responde perguntas relevantes para o seu projeto.",
      fields: [
        { id: "servicos", type: "cards", multi: true, min: 260, required: true, label: "Serviços", hideLabel: true, options: [
          { v: "site", t: "Site ou landing page", d: "Presença online, páginas de serviços, páginas de conversão ou portfólio digital.", icon: ICON.site },
          { v: "identidade", t: "Logotipo e identidade visual", d: "Criação ou renovação do logo e de todo o visual da marca.", icon: ICON.logo },
          { v: "redes", t: "Design para redes sociais", d: "Posts, carrosséis, stories e templates para as suas redes.", icon: ICON.redes },
          { v: "apresentacao", t: "Apresentações", d: "Slides comerciais, institucionais, acadêmicos ou de palestra.", icon: ICON.slides }
        ] }
      ]
    },
    {
      id: "sobre", label: a => pj(a) ? "Sobre a empresa" : "Sobre você",
      title: a => pj(a) ? "Conhecendo a empresa." : "Conhecendo você.",
      intro: a => pj(a) ? "Conte sobre a organização e sua relação com ela." : "Conte quem você é e o que faz. Quanto mais sincero, melhor o resultado.",
      fields: [
        // PF
        { id: "nome", type: "text", show: pf, required: true, label: "Como você se chama?", ph: "Nome completo ou como prefere ser chamado" },
        { id: "email", type: "email", show: pf, required: true, label: "Qual é seu e-mail de contato?", ph: "voce@email.com" },
        { id: "whatsapp", type: "tel", show: pf, label: "WhatsApp", ph: "(00) 00000-0000" },
        { id: "cidade", type: "text", show: pf, label: "Cidade / estado", ph: "Ex.: São Paulo, SP" },
        { id: "area", type: "text", show: pf, required: true, label: "Qual é a sua profissão ou área de atuação?", ph: "Ex.: fotógrafa de casamentos, psicólogo, desenvolvedor" },
        { id: "trajetoria", type: "textarea", show: pf, required: true, label: "Conte um pouco da sua trajetória.", ph: "Formação, experiências, o que te trouxe até aqui." },
        { id: "diferencial", type: "textarea", show: pf, required: true, label: "O que te diferencia de outros profissionais da sua área?", ph: "Seu jeito de trabalhar, especialidade, história, resultados." },
        { id: "palavras", type: "text", show: pf, required: true, label: "Três palavras que você quer que as pessoas associem a você.", ph: "Ex.: criativo, confiável, acolhedor" },
        // PJ
        { id: "nome", type: "text", show: pj, required: true, label: "Qual é o seu nome e sua função na empresa?", ph: "Ex.: Ana Silva, responsável pelo marketing" },
        { id: "email", type: "email", show: pj, required: true, label: "Qual é seu e-mail de contato?", ph: "contato@empresa.com" },
        { id: "whatsapp", type: "tel", show: pj, label: "WhatsApp", ph: "(00) 00000-0000" },
        { id: "empresa", type: "text", show: pj, required: true, label: "Qual é o nome da empresa ou marca?", ph: "Nome da empresa" },
        { id: "segmento", type: "text", show: pj, required: true, label: "Em qual segmento a empresa atua?", ph: "Ex.: gastronomia, saúde, moda, tecnologia, audiovisual" },
        { id: "oquefaz", type: "textarea", show: pj, required: true, label: "O que sua empresa faz e o que a diferencia?", ph: "Produtos, serviços e diferenciais." },
        { id: "tempo", type: "select", show: pj, required: true, label: "Há quanto tempo a empresa existe?", options: ["Ainda não foi lançada", "Menos de 1 ano", "1 a 3 anos", "3 a 10 anos", "Mais de 10 anos"] },
        { id: "porte", type: "select", show: pj, label: "Quantas pessoas trabalham nela?", options: ["Só eu / MEI", "2 a 10 pessoas", "11 a 50 pessoas", "Mais de 50 pessoas"] },
        // ambos
        { id: "links", type: "textarea", rows: 2, label: a => pj(a) ? "A empresa tem site, redes sociais ou referências do mercado?" : "Onde podemos te encontrar hoje?", ph: "Instagram, LinkedIn, site, portfólio... cole os links." }
      ]
    },
    {
      id: "objetivos", label: "Objetivos e público",
      title: "Aonde você quer chegar?",
      intro: "Entender o objetivo e quem você quer alcançar é o que guia cada decisão de design.",
      fields: [
        { id: "objetivos", type: "chips", multi: true, max: 3, required: true, show: pf, label: "Quais são os principais objetivos?", help: "Escolha até 3.", options: [
          "Conseguir mais clientes", "Ser contratado ou mudar de carreira", "Construir autoridade na minha área", "Lançar um produto, curso ou serviço", "Organizar minha presença online", "Crescer nas redes sociais"] },
        { id: "objetivos", type: "chips", multi: true, max: 3, required: true, show: pj, label: "Quais são os principais objetivos?", help: "Escolha até 3.", options: [
          "Vender mais", "Lançar a empresa ou um produto", "Reposicionar a marca", "Modernizar a imagem", "Gerar contatos e leads", "Fortalecer a presença digital", "Divulgar um evento"] },
        { id: "objetivo_texto", type: "textarea", rows: 2, label: "Se este projeto der muito certo, o que muda daqui a 6 meses?", ph: "Ex.: fechar 3 novos clientes por mês, lotar o evento, ser chamado para palestras." },
        { id: "publico", type: "textarea", required: true, label: "Quem você quer alcançar?", ph: "Idade, profissão, interesses, região, o que essas pessoas valorizam." },
        { id: "inspiracoes", type: "textarea", rows: 2, show: pf, label: "Profissionais ou marcas que você admira (e por quê).", ph: "Nomes, perfis ou links." },
        { id: "concorrentes", type: "textarea", rows: 2, show: pj, label: "Quem são os principais concorrentes?", ph: "Nomes, sites ou perfis." },
        { id: "concorrentes_analise", type: "textarea", rows: 2, show: pj, label: "O que eles fazem bem e o que vocês fariam diferente?", ph: "Comunicação, preço, atendimento, visual..." },
        { id: "preco", type: "chips", show: pj, required: true, label: "Como a empresa se posiciona em preço?", options: [
          { v: "Acessível", t: "Acessível", tip: "Preço baixo, foco em volume e em quem compara preço." },
          { v: "Intermediário", t: "Intermediário", tip: "Preço justo, equilíbrio entre qualidade e custo." },
          { v: "Premium", t: "Premium", tip: "Preço acima da média, justificado por qualidade, atendimento ou exclusividade." },
          { v: "Luxo", t: "Luxo", tip: "Exclusividade é o produto. Poucos clientes, alto valor percebido." }] },
        { id: "evitar", type: "textarea", rows: 2, label: a => pj(a) ? "Como a marca NÃO quer ser percebida?" : "Como você NÃO quer ser percebido?", ph: "Ex.: genérico, frio, infantil, careiro." }
      ]
    },
    {
      id: "detalhes", label: "Detalhes do projeto",
      title: "Vamos aos detalhes.",
      intro: "Perguntas específicas para cada serviço que você escolheu. Passe o mouse (ou toque) nas opções para ver o que cada uma significa.",
      fields: [
        /* ----- Site ----- */
        { type: "heading", show: tem("site"), label: "Site ou landing page" },
        { id: "site_tipo", type: "cards", min: 220, show: tem("site"), required: true, label: "Que tipo de site você precisa?", options: [
          { v: "landing", t: "Landing page", d: "Uma página só, focada em uma ação: comprar, agendar, se inscrever ou pedir orçamento.", tip: "Ideal para lançar um produto, divulgar um serviço específico ou rodar anúncios. Toda a página conduz o visitante para um único botão." },
          { v: "institucional", t: "Site institucional", d: "Sua presença online completa: quem você é, o que faz e como falar com você.", tip: "Tem várias páginas (início, sobre, serviços, contato). É o cartão de visitas digital da marca e passa credibilidade." },
          { v: "servicos", t: "Site de serviços", d: "Uma página para cada serviço, pensada para gerar contatos e pedidos de orçamento.", tip: "Bom para quem vende vários serviços e quer aparecer no Google para cada um deles, com chamadas para contato em todas as páginas." },
          { v: "portfolio", t: "Portfólio digital", d: "Vitrine dos seus trabalhos e projetos, com foco nas imagens e nos cases.", tip: "Para fotógrafos, arquitetos, designers, artistas e qualquer profissional que vende pelo que já fez." }
        ] },
        { id: "site_paginas", type: "chips", multi: true, show: a => tem("site")(a) && a.site_tipo && a.site_tipo !== "landing", label: "Quais páginas o site precisa ter?", help: "Na dúvida, marque o que fizer sentido. A gente ajusta junto depois.", options: [
          { v: "Início", t: "Início", tip: "A página onde o visitante chega. Resume quem você é e leva para as outras páginas." },
          { v: "Sobre", t: "Sobre", tip: "Sua história ou a da empresa: trajetória, valores, equipe. É onde nasce a confiança." },
          { v: "Serviços", t: "Serviços", tip: "Explica o que você oferece, para quem e como funciona." },
          { v: "Portfólio / trabalhos", t: "Portfólio / trabalhos", tip: "Galeria de projetos já feitos, com fotos e uma breve descrição de cada um." },
          { v: "Depoimentos", t: "Depoimentos", tip: "Opiniões reais de clientes. Uma das formas mais fortes de convencer quem ainda não te conhece." },
          { v: "Blog", t: "Blog", tip: "Área de artigos que você mesmo alimenta. Ajuda a aparecer no Google e a mostrar que você entende do assunto." },
          { v: "Perguntas frequentes", t: "Perguntas frequentes", tip: "Responde as dúvidas mais comuns antes de a pessoa precisar te chamar." },
          { v: "Contato", t: "Contato", tip: "Como falar com você: formulário, WhatsApp, e-mail, endereço e mapa." }
        ] },
        { id: "site_secoes", type: "chips", multi: true, show: a => tem("site")(a) && a.site_tipo === "landing", label: "O que a landing page precisa mostrar?", options: [
          { v: "Apresentação da oferta", t: "Apresentação da oferta", tip: "O topo da página: o que você oferece e por que vale a pena, em poucos segundos." },
          { v: "Benefícios", t: "Benefícios", tip: "O que a pessoa ganha ao contratar ou comprar." },
          { v: "Como funciona", t: "Como funciona", tip: "O passo a passo do serviço ou do produto." },
          { v: "Depoimentos", t: "Depoimentos", tip: "Opiniões reais de clientes para gerar confiança." },
          { v: "Preços / planos", t: "Preços / planos", tip: "Tabela com valores ou pacotes." },
          { v: "Perguntas frequentes", t: "Perguntas frequentes", tip: "Responde as objeções mais comuns antes da compra." }
        ] },
        { id: "site_func", type: "chips", multi: true, show: tem("site"), label: "Quais funcionalidades você deseja?", options: [
          { v: "Formulário de contato", t: "Formulário de contato", tip: "Campos para o visitante deixar nome, e-mail e mensagem. Os dados chegam para você e formam sua lista de contatos." },
          { v: "Botão de WhatsApp", t: "Botão de WhatsApp", tip: "Um botão fixo que abre uma conversa direta com você no WhatsApp." },
          { v: "Agendamento online", t: "Agendamento online", tip: "O cliente escolhe dia e horário livres na sua agenda e marca sozinho, sem troca de mensagens." },
          { v: "Feed do Instagram", t: "Feed do Instagram", tip: "Mostra seus últimos posts do Instagram dentro do site, atualizando sozinho." },
          { v: "Newsletter", t: "Newsletter", tip: "Campo para a pessoa se cadastrar e receber seus e-mails com novidades e conteúdos." },
          { v: "Blog", t: "Blog", tip: "Área de artigos que você publica sozinho, por um painel simples." },
          { v: "Pagamentos", t: "Pagamentos", tip: "Vender ou receber direto pelo site (Pix, cartão, link de pagamento)." },
          { v: "Mais de um idioma", t: "Mais de um idioma", tip: "O site em português e em outra língua, com botão para trocar." }
        ] },
        { id: "site_dominio", type: "chips", show: tem("site"), label: "Já tem domínio e hospedagem?", help: "Domínio é o endereço do site (seunome.com.br). Hospedagem é o serviço que mantém o site no ar.", options: [
          { v: "Tenho os dois", t: "Tenho os dois" }, { v: "Só o domínio", t: "Só o domínio" },
          { v: "Ainda não", t: "Ainda não", tip: "Sem problema: eu te ajudo a escolher e configurar. O custo anual do domínio e da hospedagem é pago direto ao fornecedor." },
          { v: "Não sei", t: "Não sei", tip: "Tudo bem. A gente descobre juntos na primeira conversa." }] },
        { id: "site_conteudo", type: "chips", show: tem("site"), required: true, label: "Os textos e as fotos que vão aparecer no site já existem?",
          help: "São os textos de apresentação, sobre você ou a empresa, a descrição dos serviços e dos projetos, e as fotos suas, do espaço, da equipe ou dos trabalhos.", options: [
          { v: "pronto", t: "Sim, já tenho tudo", tip: "Você me envia os textos e as fotos e eu cuido do design e da montagem." },
          { v: "parcial", t: "Tenho uma parte", tip: "Você tem uma base (rascunhos, algumas fotos) e eu ajudo a completar e lapidar." },
          { v: "ajuda", t: "Não, preciso de ajuda", tip: "Eu escrevo os textos com você a partir de uma conversa e indico como resolver as fotos." }] },

        /* ----- Identidade ----- */
        { type: "heading", show: tem("identidade"), label: "Logotipo e identidade visual" },
        { id: "id_escopo", type: "cards", min: 220, show: tem("identidade"), required: true, label: "O que você precisa?", options: [
          { v: "logo", t: "Só o logotipo", d: "O logo principal e suas versões (horizontal, vertical, ícone).", tip: "Para quem precisa de um logo para começar e vai expandir a marca depois." },
          { v: "identidade", t: "Logo + identidade visual", d: "Logo, cores, tipografia e elementos gráficos para usar em tudo.", tip: "É o mais pedido: garante que redes, site e materiais pareçam da mesma marca." },
          { v: "completa", t: "Identidade com manual", d: "Tudo da opção anterior mais um manual de marca com regras de uso.", tip: "O manual explica como usar a marca corretamente. Essencial quando outras pessoas vão produzir materiais." }
        ] },
        { id: "id_situacao", type: "chips", show: tem("identidade"), required: true, label: "Qual é a situação atual?", options: [
          { v: "Não tenho logo", t: "Não tenho logo" },
          { v: "Tenho, mas quero renovar", t: "Tenho, mas quero renovar", tip: "Redesign: partimos do que existe e modernizamos, mantendo ou não a essência." },
          { v: "Quero manter o logo e criar o resto", t: "Quero manter o logo e criar o resto", tip: "O logo fica como está e eu crio cores, tipografia e elementos em volta dele." }] },
        { id: "id_nome", type: "chips", show: tem("identidade"), required: true, label: "O nome da marca já está definido?", options: [
          { v: "Sim, está definido", t: "Sim, está definido" },
          { v: "Tenho opções, preciso de ajuda", t: "Tenho opções, preciso de ajuda", tip: "Analiso suas opções e te ajudo a escolher a mais forte." },
          { v: "Não, preciso de um nome", t: "Não, preciso de um nome", tip: "Naming: criação do nome da marca, com várias opções justificadas." }] },
        { id: "id_tipo", type: "cards", multi: true, max: 2, min: 170, show: tem("identidade"), label: "Que tipo de logo te atrai mais?", help: "Escolha até 2.", options: LOGOS },
        { id: "id_aplicacoes", type: "chips", multi: true, show: tem("identidade"), label: "Onde a marca vai aparecer?", help: "Mostro a marca aplicada nesses lugares para você visualizar o resultado.", options: ["Redes sociais", "Site", "Cartão de visita", "Papelaria", "Embalagem", "Fachada / sinalização", "Uniforme"] },

        /* ----- Redes ----- */
        { type: "heading", show: tem("redes"), label: "Design para redes sociais" },
        { id: "redes_modelo", type: "cards", min: 220, show: tem("redes"), required: true, label: "Como você prefere contratar?", options: [
          { v: "pacote", t: "Pacote de peças", d: "Um conjunto fechado de peças, para um lançamento, campanha ou para começar.", tip: "Pagamento único. Bom para testar ou para uma ação com começo e fim." },
          { v: "mensal", t: "Plano mensal", d: "Peças novas todo mês, com identidade consistente no feed.", tip: "Valor mensal. Bom para quem quer constância sem se preocupar com o design." }] },
        { id: "redes_qtd", type: "chips", show: a => tem("redes")(a) && a.redes_modelo === "pacote", required: true, label: "Quantas peças?", options: ["Até 5 peças", "6 a 10 peças", "11 a 20 peças"] },
        { id: "redes_mes", type: "chips", show: a => tem("redes")(a) && a.redes_modelo === "mensal", required: true, label: "Quantas peças por mês?", options: ["8 por mês", "12 por mês", "16 por mês", "20 ou mais por mês"] },
        { id: "redes_plat", type: "chips", multi: true, show: tem("redes"), required: true, label: "Em quais redes?", options: ["Instagram", "TikTok", "LinkedIn", "Facebook", "YouTube", "Pinterest", "X / Threads"] },
        { id: "redes_formatos", type: "chips", multi: true, show: tem("redes"), required: true, label: "Quais formatos?", options: [
          { v: "Posts", t: "Posts", tip: "Imagem única no feed." },
          { v: "Carrosséis", t: "Carrosséis", tip: "Várias imagens em sequência que a pessoa arrasta para o lado. Ótimo para explicar e ensinar." },
          { v: "Stories", t: "Stories", tip: "Peças verticais que somem em 24 horas. Bons para bastidores, avisos e enquetes." },
          { v: "Capas de reels", t: "Capas de reels", tip: "A imagem de capa dos seus vídeos, que deixa o feed organizado." },
          { v: "Destaques", t: "Destaques", tip: "Os ícones das bolinhas fixas abaixo da sua bio." },
          { v: "Templates editáveis", t: "Templates editáveis", tip: "Modelos no Canva para você mesmo criar novos posts no mesmo padrão visual." }] },
        { id: "redes_conteudo", type: "chips", show: tem("redes"), required: true, label: "Quem cria os textos e as ideias dos posts?", options: [
          { v: "eu", t: "Eu ou minha equipe", tip: "Vocês mandam o texto e o tema; eu faço o design." },
          { v: "misto", t: "Uma mistura dos dois", tip: "Vocês mandam as ideias e eu ajudo a escrever e organizar." },
          { v: "ajuda", t: "Quero ajuda com isso", tip: "Eu crio as pautas, os textos das peças e as legendas a partir da estratégia." }] },

        /* ----- Apresentação ----- */
        { type: "heading", show: tem("apresentacao"), label: "Apresentações" },
        { id: "apr_tipo", type: "chips", show: tem("apresentacao"), required: true, label: "Qual tipo de apresentação?", options: [
          { v: "Comercial / vendas", t: "Comercial / vendas", tip: "Para apresentar sua empresa ou proposta para clientes." },
          { v: "Pitch para investidores", t: "Pitch para investidores", tip: "Apresentação de um negócio para conseguir investimento. Exige narrativa e dados muito bem organizados." },
          { v: "Institucional", t: "Institucional", tip: "Apresenta a empresa: história, números, equipe, serviços." },
          { v: "Acadêmica", t: "Acadêmica", tip: "TCC, defesa, aula ou congresso." },
          { v: "Palestra / evento", t: "Palestra / evento", tip: "Slides para falar em público, com pouco texto e muito impacto visual." }] },
        { id: "apr_slides", type: "chips", show: tem("apresentacao"), required: true, label: "Quantos slides, aproximadamente?", options: ["Até 10", "11 a 20", "21 a 40", "Mais de 40"] },
        { id: "apr_ferramenta", type: "chips", show: tem("apresentacao"), label: "Em qual programa você precisa receber?", options: ["PowerPoint", "Google Slides", "Keynote", "Canva", "PDF", "Tanto faz"] },
        { id: "apr_conteudo", type: "chips", show: tem("apresentacao"), required: true, label: "O conteúdo dos slides já está escrito?", options: [
          { v: "Sim", t: "Sim", tip: "Você envia o texto e eu organizo e desenho." },
          { v: "Parcialmente", t: "Parcialmente", tip: "Tem um rascunho ou tópicos e precisa de ajuda para fechar o roteiro." },
          { v: "Não", t: "Não", tip: "Eu monto o roteiro e os textos dos slides com você." }] },

        { id: "detalhes_extra", type: "textarea", rows: 3, label: "Algo mais sobre o projeto que eu precise saber?", ph: "Conteúdo, restrições, ideias que você já tem..." }
      ]
    },
    {
      id: "visual", label: "Direção visual",
      title: "Qual visual tem a sua cara?",
      intro: "Não existe resposta certa. Escolha pelo que você sente olhando os exemplos.",
      fields: [
        { id: "estilo", type: "cards", multi: true, max: 2, min: 190, required: true, label: "Qual estilo visual mais combina com o projeto?", help: "Escolha até 2. Pense também em como você imagina as páginas e posts.", options: ESTILOS },
        { id: "fonte", type: "cards", multi: true, max: 2, min: 190, required: true, label: "Qual tipografia te agrada mais?", help: "Escolha até 2.", options: FONTES },
        { id: "paleta", type: "cards", multi: true, max: 2, min: 170, required: true, label: "Qual paleta de cores te atrai?", help: "Escolha até 2.", options: PALETAS },
        { id: "cores_marca", type: "text", label: "Já existem cores da marca que precisam ser mantidas?", ph: "Códigos HEX ou nomes. Ex.: #1A1A1A, vinho, dourado" },
        { id: "cores_evitar", type: "text", label: "Alguma cor que você não quer de jeito nenhum?", ph: "Ex.: rosa, laranja" },
        { id: "mood", type: "scales", label: "Onde o projeto fica em cada escala?", help: "Arraste para o lado que tem mais a ver.", items: [
          { id: "serio", l: "Sério", r: "Descontraído" },
          { id: "classico", l: "Clássico", r: "Moderno" },
          { id: "minimal", l: "Minimalista", r: "Expressivo" },
          { id: "acessivel", l: "Acessível", r: "Exclusivo" },
          { id: "discreto", l: "Discreto", r: "Ousado" },
          { id: "racional", l: "Racional", r: "Emocional" }
        ] },
        { id: "referencias", type: "textarea", rows: 3, label: "Referências visuais que você gosta", ph: "Links do Pinterest, Behance, sites, perfis... e o que você gosta em cada um." },
        { id: "nao_gosta", type: "textarea", rows: 2, label: "E o que você não gosta de jeito nenhum?", ph: "Estilos, elementos ou exemplos que te incomodam." }
      ]
    },
    {
      id: "final", label: "Prazo e alinhamento",
      title: "Prazo e últimos alinhamentos.",
      intro: "Com isso eu calculo o seu orçamento e o tempo de produção.",
      fields: [
        { id: "prazo", type: "cards", min: 200, required: true, label: "Para quando você precisa?", help: "Prazos mais curtos exigem dedicação exclusiva e podem alterar o valor.", options: [
          { v: "urgente", t: "Urgente", d: "Em até 2 semanas.", tip: "Possível em projetos menores, com prioridade na agenda e taxa de urgência." },
          { v: "1mes", t: "Em até 1 mês", d: "Prazo curto, mas comum." },
          { v: "2a3meses", t: "Em 2 a 3 meses", d: "Tempo confortável para criar com calma." },
          { v: "flexivel", t: "Sem pressa", d: "Prazo flexível, sem data marcada." }] },
        { id: "data_importante", type: "text", label: "Existe alguma data importante?", ph: "Ex.: lançamento em 15/03, evento em abril" },
        { id: "materiais", type: "chips", multi: true, label: "O que você já tem pronto?", options: ["Logo", "Manual de marca", "Fotos profissionais", "Textos", "Domínio / hospedagem", "Nada ainda"] },
        { id: "aprovador", type: "text", label: "Quem aprova as entregas?", ph: "Ex.: eu mesmo, sócio, diretoria" },
        { id: "contato", type: "chips", label: "Como prefere conversar durante o projeto?", options: ["WhatsApp", "E-mail", "Videochamada"] },
        { id: "obs", type: "textarea", rows: 3, label: "Quer acrescentar mais alguma coisa?", ph: "Dúvidas, expectativas, qualquer detalhe." }
      ]
    },
    {
      id: "revisao", label: "Revisão",
      title: "Confira suas respostas.",
      intro: "Revise antes de enviar. Ao finalizar, você recebe na hora o orçamento e o prazo estimados para o seu projeto.",
      review: true,
      fields: [
        { id: "cupom", type: "coupon", label: "Tem um cupom de desconto?", help: "Se recebeu um cupom, aplique aqui. Ele entra no seu orçamento junto com o desconto do briefing." },
        { id: "confirmo", type: "check", required: true, label: "Confirmo que as informações estão corretas e podem ser usadas para o desenvolvimento do projeto." }
      ]
    }
  ];

  window.BRIEFING = { STEPS, PALETAS, ICON, XICARA };
})();
