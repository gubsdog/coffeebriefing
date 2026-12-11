/* =========================================================
   GERAÇÃO DOS PDFs (jsPDF)
   await makePdf(data, { est, prompt }) -> { blob, filename }
   sem prompt -> PDF do cliente (orçamento + respostas)
   com prompt -> PDF interno (orçamento + respostas + prompt)
   ========================================================= */
(function () {
  const B = window.BRIEFING = window.BRIEFING || {};

  // as fontes padrão do PDF aceitam Latin-1: remove símbolos fora disso (emojis etc.)
  const clean = s => String(s ?? "")
    .replace(/[↔→]/g, "-").replace(/−/g, "-")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF–—‘’“”•…€]/g, "");
  const rgb = h => { h = String(h).replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const safeName = s => clean(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ._-]/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || "cliente";
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  // ícone da xícara (o mesmo do topo do site) convertido em imagem para o PDF
  const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="256" height="256"><rect width="32" height="32" rx="8" fill="#1e140d"/><g transform="translate(4 4)" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path stroke="#faf6f0" d="M4 10h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h1.5a2.5 2.5 0 0 1 0 5H16.5M3 22h15"/><path stroke="#d9884a" d="M8.5 3.5c-.8 1-.8 1.9 0 2.9M12.5 3.5c-.8 1-.8 1.9 0 2.9"/></g></svg>`;
  let logoP = null;
  const logo = () => logoP || (logoP = new Promise(res => {
    try {
      const img = new Image();
      img.onload = () => { try { const c = document.createElement("canvas"); c.width = c.height = 256; c.getContext("2d").drawImage(img, 0, 0, 256, 256); res(c.toDataURL("image/png")); } catch (e) { res(null); } };
      img.onerror = () => res(null);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(LOGO_SVG);
    } catch (e) { res(null); }
  }));
  logo();

  B.makePdf = async function (data, opts) {
    opts = opts || {};
    const prompt = opts.prompt, E = opts.est;
    const png = await logo();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const C = window.BRIEFING_CONFIG || {}, mk = C.marca || {}, PR = window.BRIEFING_PRECOS || {};
    const CAR = rgb((C.cores && C.cores.destaque) || "#a8521a"), CAR2 = [217, 136, 74];
    const ESP = [30, 20, 13], MUT = [107, 86, 70], LINE = [230, 218, 203], TINT = [244, 237, 227], LEITE = [250, 246, 240], SOFT = [205, 184, 163];
    const W = 210, H = 297, M = 18, CW = W - 2 * M;
    const brl = v => clean(B.brl(v));
    let y = 0;
    const color = c => doc.setTextColor(c[0], c[1], c[2]);
    const fill = c => doc.setFillColor(c[0], c[1], c[2]);
    const draw = c => doc.setDrawColor(c[0], c[1], c[2]);
    const font = (style, size) => { doc.setFont(style.startsWith("mono") ? "courier" : "helvetica", style === "bold" || style === "monob" ? "bold" : "normal"); doc.setFontSize(size); };
    const need = h => { if (y + h > H - 20) { doc.addPage(); y = 22; } };
    const strike = (txt, x, yy) => { const w = doc.getTextWidth(txt); doc.setLineWidth(0.35); doc.line(x, yy - 1.2, x + w, yy - 1.2); return w; };
    const h2 = t => { need(20); font("bold", 13); color(ESP); doc.text(clean(t), M, y); y += 2.5; draw(LINE); doc.setLineWidth(0.3); doc.line(M, y, W - M, y); y += 7; };
    const para = (t, size = 10, c = MUT, lh = 4.8) => { font("normal", size); color(c); doc.splitTextToSize(clean(t), CW).forEach(l => { need(lh); doc.text(l, M, y); y += lh; }); };

    /* ---- cabeçalho ---- */
    if (png) doc.addImage(png, "PNG", M, 13, 11, 11); else { fill(ESP); doc.roundedRect(M, 13, 11, 11, 2.5, 2.5, "F"); }
    font("bold", 13); color(ESP); doc.text(clean(mk.nome || "Coffee Briefing"), M + 15, 20.3);
    font("normal", 9); color(MUT); doc.text(clean(data.meta.data), W - M, 20.3, { align: "right" });
    draw(LINE); doc.setLineWidth(0.3); doc.line(M, 29, W - M, 29);
    font("bold", 22); color(ESP); doc.text(prompt ? "Briefing interno" : "Orçamento e briefing", M, 43);
    font("normal", 10.5); color(MUT);
    doc.splitTextToSize(clean([data.meta.cliente, data.meta.perfil, data.meta.servicos].filter(Boolean).join("  ·  ")), CW).forEach((l, i) => doc.text(l, M, 50 + i * 5));
    y = 62;

    /* ---- orçamento ---- */
    if (E) {
      const unico = E.cheio > 0;
      const bh = unico && E.mensalBase ? 64 : 54;
      fill(ESP); doc.roundedRect(M, y, CW, bh, 4, 4, "F");
      const lx = M + 9, rx = M + CW * 0.63;
      font("normal", 9); color(SOFT); doc.text(unico ? "Investimento do projeto" : "Plano mensal de redes sociais", lx, y + 10);
      // de / por
      font("normal", 12); color([168, 145, 124]);
      const temDesc = unico ? E.descontoTotal > 0 : E.mensalBase !== E.mensalDesc;
      let tx = lx;
      if (temDesc) { const old = brl(unico ? E.cheio : E.mensalBase); tx += strike(old, lx, y + 19) + 4; doc.text(old, lx, y + 19); }
      const tagList = E.tags.length ? E.tags : (E.urgente ? ["Prazo urgente: sem desconto do briefing"] : []);
      tagList.forEach(t0 => {
        const tag = clean(t0); font("bold", 7.5); const tw = doc.getTextWidth(tag) + 6;
        if (tx + tw > M + CW * 0.6) return;
        fill(E.tags.length ? CAR2 : [80, 62, 50]); doc.roundedRect(tx, y + 14.6, tw, 5.6, 2.8, 2.8, "F"); E.tags.length ? color(ESP) : color(LEITE); doc.text(tag, tx + 3, y + 18.4); tx += tw + 2;
      });
      font("bold", 30); doc.setTextColor(255, 255, 255);
      const big = unico ? brl(E.final) : brl(E.mensalFinal);
      doc.text(big, lx, y + 33);
      if (!unico) { const bw = doc.getTextWidth(big); font("bold", 12); color(SOFT); doc.text("/mês", lx + bw + 1.5, y + 33); }
      let ly = y + 40;
      font("normal", 9.5); color(LEITE);
      if (unico && E.parcelas) { doc.text(clean(`ou ${E.parcelas}x de ${B.brl(E.final / E.parcelas)} sem juros`), lx, ly); ly += 5.5; }
      if (E.descontoTotal) { doc.setTextColor(159, 216, 174); doc.text(clean(`Você economiza ${B.brl(E.descontoTotal)}`), lx, ly); ly += 5.5; }
      if (E.taxa && unico) { color(SOFT); doc.text(clean(`Inclui prioridade na agenda (${Math.round(E.taxa * 100)}%)`), lx, ly); }
      if (unico && E.mensalBase) {
        draw([80, 62, 50]); doc.setLineWidth(0.2); doc.line(lx, y + 52, M + CW - 9, y + 52);
        font("normal", 9.5); color(LEITE); doc.text(clean(`Plano mensal de redes sociais: ${B.brl(E.mensalFinal)}/mês (de ${B.brl(E.mensalBase)})`), lx, y + 58.5);
      }
      // coluna direita
      draw([80, 62, 50]); doc.setLineWidth(0.2); doc.line(rx - 6, y + 8, rx - 6, y + (unico && E.mensalBase ? 46 : 46));
      font("normal", 9); color(SOFT); doc.text(unico ? "Prazo estimado" : "Primeiras peças", rx, y + 10);
      font("bold", 20); doc.setTextColor(255, 255, 255); doc.text(`${unico ? E.prazo : E.primeiraEntrega} dias`, rx, y + 19);
      font("normal", 9); color(SOFT); doc.text("Complexidade", rx, y + 29);
      [1, 2, 3].forEach(i => { fill(i <= E.complexidade.nivel ? CAR2 : [80, 62, 50]); doc.roundedRect(rx + (i - 1) * 11, y + 32, 9.5, 2.6, 1.3, 1.3, "F"); });
      font("bold", 10.5); color(LEITE); doc.text(clean(E.complexidade.nome), rx, y + 42);
      y += bh + 8;

      if (unico) {
        font("normal", 9.8);
        const lines = doc.splitTextToSize(clean(E.aviso), CW - 12);
        const ah = lines.length * 4.7 + 12;
        fill(E.status === "ok" ? [229, 241, 231] : [251, 239, 217]); doc.roundedRect(M, y, CW, ah, 3, 3, "F");
        font("bold", 8.5); color(E.status === "ok" ? [47, 122, 75] : [138, 83, 0]);
        doc.text(E.status === "ok" ? "PRAZO" : "SOBRE O PRAZO", M + 6, y + 6.5);
        font("normal", 9.8); color(ESP); lines.forEach((l, i) => doc.text(l, M + 6, y + 12 + i * 4.7));
        y += ah + 10;
      }

      h2("Como chegamos nesse valor");
      E.fatores.filter(x => x.k !== "Complexidade").forEach(x => {
        font("normal", 9.5); const ls = doc.splitTextToSize(clean(x.t), CW - 42);
        need(ls.length * 4.5 + 3);
        font("bold", 9.8); color(CAR); doc.text(clean(x.k), M, y);
        font("normal", 9.5); color(ESP); ls.forEach((l, i) => doc.text(l, M + 42, y + i * 4.5));
        y += ls.length * 4.5 + 2.6;
      });
      y += 6;
      h2("O que está no orçamento");
      const items = E.itens.map(i => ({ t: i.titulo + (i.mensal ? " (mensal)" : ""), p: brl(i.preco) + (i.mensal ? "/mês" : ""), d: i.det }));
      items.forEach(it => {
        font("normal", 9.3); const dl = it.d.flatMap(d => doc.splitTextToSize(clean("•  " + d), CW - 40));
        need(7 + dl.length * 4.4);
        font("bold", 10.5); color(ESP); doc.text(clean(it.t), M, y); doc.text(it.p, W - M, y, { align: "right" }); y += 5.2;
        font("normal", 9.3); color(MUT); dl.forEach(l => { doc.text(l, M + 1, y); y += 4.4; });
        y += 3.2;
      });
      if (E.cheio) {
        draw(LINE); doc.line(M, y - 1, W - M, y - 1); y += 4;
        const row = (a, b, bold, c) => { need(6); font(bold ? "bold" : "normal", bold ? 11 : 9.8); color(c || ESP); doc.text(clean(a), M, y); doc.text(clean(b), W - M, y, { align: "right" }); y += 5.6; };
        E.linhas.forEach(l => row(l.t, l.v < 0 ? "- " + brl(-l.v) : brl(l.v), false, l.d ? CAR : null));
        row("Total", brl(E.final), true);
        y += 4;
      }

      h2("Incluso em todos os projetos");
      (PR.inclui || []).forEach(t => { need(5); font("normal", 9.8); color(ESP); doc.text(clean("•  " + t), M + 1, y); y += 5; });
      y += 5;
      h2("Próximos passos");
      para(`Este é um orçamento inicial, calculado automaticamente com base nas respostas do briefing e em valores de mercado para um designer com ${PR.experiencia || "8 anos de experiência"}. ${mk.designer || "O designer"} revisa tudo e confirma o valor final em até ${PR.prazoRevisao || "2 dias úteis"}. ${E.descontoTotal ? `Os descontos valem por ${PR.validadeDias || 7} dias a partir de ${data.meta.data}.` : ""}`);
      y += 1.5;
      para("O valor não cabe no seu momento? Me conte quanto você pode investir e o que é prioridade. Dá para ajustar o escopo, dividir o projeto em etapas ou combinar outra forma de pagamento.");
      y += 1.5;
      para(`Pagamento: ${PR.condicoes || ""}`);
      if (mk.email || mk.whatsapp) { y += 1.5; para(`Contato: ${[mk.email, mk.whatsapp].filter(Boolean).join("  ·  ")}`); }
      y += 10; need(70);
    }

    /* ---- respostas ---- */
    font("bold", 17); color(ESP); doc.text("Respostas do briefing", M, y); y += 11;
    data.sections.forEach(sec => {
      need(22);
      font("bold", 12.5); color(CAR); doc.text(clean(sec.title), M, y);
      y += 2.5; draw(LINE); doc.setLineWidth(0.3); doc.line(M, y, W - M, y); y += 7;
      sec.items.forEach(it => {
        if (it.heading) { need(14); y += 1; font("bold", 9); color(ESP); doc.text(clean(it.heading).toUpperCase(), M, y); y += 6; return; }
        font("bold", 8.5); const lab = doc.splitTextToSize(clean(it.label), CW);
        font("normal", 10.3); const val = doc.splitTextToSize(clean(it.text), CW);
        need(lab.length * 4 + Math.min(val.length, 3) * 5 + (it.palettes ? 9 : 0) + 2);
        font("bold", 8.5); color(MUT);
        lab.forEach(l => { doc.text(l, M, y); y += 4; });
        y += 1;
        if (it.palettes) {
          it.palettes.forEach((p, pi) => p.cores.forEach((c, ci) => { fill(rgb(c)); draw(LINE); doc.rect(M + pi * 58 + ci * 9, y - 1, 9, 6, "FD"); }));
          y += 9;
        }
        font("normal", 10.3); color(ESP);
        val.forEach(l => { need(5); doc.text(l, M, y + 1); y += 5; });
        y += 4;
      });
      y += 5;
    });

    /* ---- prompt (só no PDF interno) ---- */
    if (prompt) {
      doc.addPage(); y = 24;
      font("bold", 17); color(CAR); doc.text("Prompt de kickoff", M, y); y += 7;
      para("Copie o texto abaixo e cole no Claude para começar o projeto. Ele foi montado a partir das respostas e do orçamento. Este trecho não aparece no PDF do cliente.", 9.5, MUT, 4.6);
      y += 6;
      clean(prompt).split("\n").forEach(raw => {
        const head = /^#{1,2} /.test(raw);
        const txt = raw.replace(/^#{1,2} /, "");
        font(head ? "monob" : "mono", head ? 9.6 : 8.8);
        const lines = txt ? doc.splitTextToSize(txt, CW - 7) : [""];
        if (head) { need(10); y += 2; }
        lines.forEach(l => {
          need(4.4);
          fill(CAR); doc.rect(M, y - 3.3, 0.9, 4.6, "F");
          color(head ? CAR : ESP); doc.text(l, M + 5, y); y += 4.4;
        });
      });
    }

    /* ---- rodapé ---- */
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      draw(LINE); doc.setLineWidth(0.3); doc.line(M, H - 13, W - M, H - 13);
      font("normal", 8); color(MUT);
      doc.text(clean(`${mk.nome || "Coffee Briefing"}  ·  ${data.meta.cliente}${mk.designer ? "  ·  " + mk.designer : ""}`), M, H - 8);
      doc.text(`${i} / ${n}`, W - M, H - 8, { align: "right" });
    }

    const base = `${prompt ? "Briefing interno" : "Orçamento"} ${safeName(data.meta.cliente)} ${today()}`;
    return { blob: doc.output("blob"), filename: base + ".pdf" };
  };
})();
