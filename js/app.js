/* =========================================================
   LÓGICA DO FORMULÁRIO
   ========================================================= */
{
  const C = window.BRIEFING_CONFIG || {};
  const B = window.BRIEFING;
  const P = window.BRIEFING_PRECOS;
  const STEPS = B.STEPS;
  const N = STEPS.length;
  const KEY = "coffee-briefing-v2";
  const PREVIA = !!C.modoPrevia; // só no artefato de visualização: navegação livre, sem validação e sem envio
  // respostas de exemplo usadas na prévia para chegar no orçamento sem preencher tudo
  const EXEMPLO = {
    perfil: "pf", servicos: ["site"], nome: "Cliente de exemplo", email: "exemplo@email.com",
    area: "Fotógrafa de família", trajetoria: "Exemplo", diferencial: "Exemplo", palavras: "leve, afetiva, verdadeira",
    empresa: "Empresa de exemplo", segmento: "Serviços", oquefaz: "Exemplo", tempo: "1 a 3 anos",
    objetivos: ["Conseguir mais clientes"], publico: "Exemplo", preco: "Intermediário",
    site_tipo: "institucional", site_conteudo: "pronto",
    id_escopo: "identidade", id_situacao: "Não tenho logo", id_nome: "Sim, está definido",
    redes_modelo: "pacote", redes_qtd: "Até 5 peças", redes_mes: "8 por mês", redes_plat: ["Instagram"], redes_formatos: ["Posts"], redes_conteudo: "eu",
    apr_tipo: "Comercial / vendas", apr_slides: "11 a 20", apr_conteudo: "Sim",
    estilo: ["minimalista"], fonte: ["neutra"], paleta: ["neutros"], prazo: "1mes", confirmo: true
  };
  const $ = s => document.querySelector(s);
  const card = $("#card");
  const tip = $("#tip");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  /* ---------- estado ---------- */
  let A = {}, cur = 0, maxReached = 0, shown = {}, finished = null, tipState = null, lastPointer = "mouse", couponMsg = null;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s && s.A) { A = s.A; cur = Math.min(s.cur || 0, N - 1); maxReached = Math.max(cur, s.max || 0); }
  } catch (e) {}
  let saveT;
  const persist = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify({ A, cur, max: maxReached })); } catch (e) {} }, 250); };

  /* ---------- marca ---------- */
  const m = C.marca || {};
  if (m.nome) {
    const parts = m.nome.trim().split(/\s+/);
    const last = parts.length > 1 ? parts.pop() : "";
    $("#brandName").innerHTML = esc(parts.join(" ")) + (last ? " <b>" + esc(last) + "</b>" : "");
    document.title = m.nome;
  }
  if (C.cores && C.cores.destaque) document.documentElement.style.setProperty("--accent", `light-dark(${C.cores.destaque},${C.cores.destaqueEscuro || C.cores.destaque})`);

  /* ---------- utilidades de dados ---------- */
  const val = x => typeof x === "function" ? x(A) : x;
  const visible = f => !f.show || f.show(A);
  const fieldsOf = st => st.fields.filter(visible);
  const optsOf = f => (f.options || []).map(o => typeof o === "string" ? { v: o, t: o } : o).filter(o => !o.show || o.show(A));
  const empty = x => x == null || x === "" || x === false || (Array.isArray(x) && !x.length) || (typeof x === "object" && !Array.isArray(x) && !Object.keys(x).length);

  function clean() {
    const ok = optsOf(STEPS[1].fields[0]).map(o => o.v);
    if (Array.isArray(A.servicos)) A.servicos = A.servicos.filter(s => ok.includes(s));
  }
  clean();

  function errorsOf(i) {
    const errs = {};
    for (const f of fieldsOf(STEPS[i])) {
      if (!f.id) continue;
      const x = A[f.id];
      if (f.required && empty(typeof x === "string" ? x.trim() : x)) {
        errs[f.id] = f.type === "check" ? "Marque esta opção para enviar." : (f.type === "cards" || f.type === "chips") ? "Escolha uma opção para continuar." : "Este campo é obrigatório.";
      } else if (f.type === "email" && x && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(x).trim())) {
        errs[f.id] = "Confira o e-mail digitado.";
      }
    }
    return errs;
  }

  const SCALE_TXT = (it, n) => n === 1 ? `Bem mais ${it.l.toLowerCase()}` : n === 2 ? `Mais ${it.l.toLowerCase()}` : n === 3 ? "Equilibrado" : n === 4 ? `Mais ${it.r.toLowerCase()}` : `Bem mais ${it.r.toLowerCase()}`;

  function fmt(f, x) {
    if (empty(x)) return "";
    if (f.type === "cards" || f.type === "chips") {
      const os = optsOf(f), arr = Array.isArray(x) ? x : [x];
      return arr.map(v => (os.find(o => o.v === v) || { t: v }).t).join(", ");
    }
    if (f.type === "scales") return f.items.filter(it => x[it.id]).map(it => `${it.l} / ${it.r}: ${SCALE_TXT(it, x[it.id])}`).join("\n");
    if (f.type === "check") return "Sim";
    return String(x).trim();
  }

  function collect() {
    const sections = [];
    STEPS.forEach((st, i) => {
      if (st.review) return;
      const items = [];
      for (const f of fieldsOf(st)) {
        if (f.type === "heading") { items.push({ heading: val(f.label) }); continue; }
        const text = fmt(f, A[f.id]);
        if (!text) continue;
        const it = { id: f.id, label: val(f.label), text };
        if (f.id === "paleta") it.palettes = (A.paleta || []).map(v => B.PALETAS.find(p => p.v === v)).filter(Boolean);
        items.push(it);
      }
      const pruned = items.filter((it, k) => !it.heading || (items[k + 1] && !items[k + 1].heading));
      if (pruned.length) sections.push({ step: i, title: val(st.label), items: pruned });
    });
    const nome = String(A.nome || "").trim();
    const prazoF = STEPS.find(s => s.id === "final").fields.find(f => f.id === "prazo");
    const po = optsOf(prazoF).find(o => o.v === A.prazo);
    return {
      sections,
      meta: {
        perfil: A.perfil === "pj" ? "Empresa (CNPJ)" : "Pessoa física",
        nome, empresa: A.perfil === "pj" ? String(A.empresa || "").trim() : "",
        email: String(A.email || "").trim(), whatsapp: String(A.whatsapp || "").trim(),
        cliente: A.perfil === "pj" && A.empresa ? String(A.empresa).trim() : nome,
        servicos: fmt(STEPS[1].fields[0], A.servicos),
        prazoPedido: po ? `${po.t}${po.d ? " (" + po.d.replace(/\.$/, "").toLowerCase() + ")" : ""}` : "",
        data: new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })
      }
    };
  }
  B.collect = collect;
  B.fmt = fmt;

  /* ---------- renderização ---------- */
  function renderSide() {
    $("#steps").innerHTML = STEPS.map((s, i) => {
      const reach = PREVIA || i <= maxReached;
      const done = reach && i !== cur && !Object.keys(errorsOf(i)).length && i < N - 1;
      const cls = i === cur ? "cur" : done ? "done" : "";
      return `<li class="${cls}"><button type="button" data-go="${i}" ${reach && i !== cur ? "" : "disabled"} ${i === cur ? 'aria-current="step"' : ""}><span class="n">${done ? "✓" : i + 1}</span>${esc(val(s.label))}</button></li>`;
    }).join("");
    $("#barFill").style.width = ((cur + 1) / N * 100) + "%";
    $("#barLabel").textContent = `Etapa ${cur + 1} de ${N} · ${val(STEPS[cur].label)}`;
    const c = $("#steps .cur"); if (c && c.parentElement.scrollWidth > c.parentElement.clientWidth) c.parentElement.scrollLeft = c.offsetLeft - 16;
  }

  const qMark = '<span class="q" aria-hidden="true">?</span>';
  function optAttrs(f, o, on) {
    return `data-f="${f.id}" data-v="${esc(o.v)}" aria-pressed="${on}"${o.tip ? ` data-tip="${esc(o.tip)}" data-tt="${esc(o.t)}" aria-description="${esc(o.tip)}"` : ""}`;
  }

  function control(f, x, id) {
    switch (f.type) {
      case "text": case "email": case "tel": {
        const ac = { email: "email", tel: "tel" }[f.type] || (f.id === "nome" ? "name" : "off");
        const im = f.type === "tel" ? ' inputmode="tel"' : f.type === "email" ? ' inputmode="email"' : "";
        return `<input id="${id}" type="${f.type}" data-f="${f.id}" value="${esc(x || "")}" placeholder="${esc(f.ph || "")}" autocomplete="${ac}"${im}>`;
      }
      case "textarea":
        return `<textarea id="${id}" rows="${f.rows || 4}" data-f="${f.id}" placeholder="${esc(f.ph || "")}">${esc(x || "")}</textarea>`;
      case "select":
        return `<select id="${id}" data-f="${f.id}"><option value="">Selecione</option>${f.options.map(o => `<option ${o === x ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
      case "cards": {
        const os = optsOf(f), multi = !!f.multi, media = os.some(o => o.media);
        return `<div class="opts${media ? " media-grid" : ""}" role="group" aria-labelledby="${id}_l" style="--min:${f.min || 240}px">${os.map(o => {
          const on = multi ? (x || []).includes(o.v) : x === o.v;
          return `<button type="button" class="opt${multi ? " multi" : ""}${o.media ? " has-media" : ""}" ${optAttrs(f, o, on)}>${o.media ? `<span class="media">${o.media}</span>` : ""}${o.icon ? `<span class="ico">${o.icon}</span>` : ""}<span class="radio"></span><b>${esc(o.t)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ""}${o.tip ? qMark : ""}</button>`;
        }).join("")}</div>`;
      }
      case "chips": {
        const os = optsOf(f), multi = !!f.multi;
        return `<div class="chips" role="group" aria-labelledby="${id}_l">${os.map(o => {
          const on = multi ? (x || []).includes(o.v) : x === o.v;
          return `<button type="button" class="chip" ${optAttrs(f, o, on)}>${esc(o.t)}${o.tip ? qMark : ""}</button>`;
        }).join("")}</div>`;
      }
      case "scales":
        return `<div class="scales">${f.items.map(it => {
          const n = (x || {})[it.id] || 3;
          return `<div class="scale"><span class="${n < 3 ? "on" : ""}">${esc(it.l)}</span><input type="range" min="1" max="5" step="1" value="${n}" data-scale="${f.id}" data-k="${it.id}" aria-label="${esc(it.l)} ou ${esc(it.r)}"><span class="${n > 3 ? "on" : ""}">${esc(it.r)}</span></div>`;
        }).join("")}</div>`;
      case "coupon": {
        const msg = couponMsg ? `<p class="coupon-msg ${couponMsg.ok ? "ok" : "bad"}" role="status">${esc(couponMsg.text)}</p>` : "";
        return `<div class="coupon"><input id="${id}" type="text" data-coupon placeholder="Digite o cupom" value="${esc(A.cupom || "")}" autocomplete="off" autocapitalize="characters"><button type="button" class="btn" data-act="cupom">Aplicar</button></div>${msg}`;
      }
    }
    return "";
  }

  function field(f, err, first) {
    if (f.type === "heading") return `<h2 class="group-h${first ? " first" : ""}">${esc(val(f.label))}</h2>`;
    const id = "f_" + f.id, x = A[f.id];
    const e = err ? `<p class="err" role="alert">${esc(err)}</p>` : "";
    if (f.type === "check")
      return `<div class="f${err ? " bad" : ""}" data-wrap="${f.id}"><label class="check"><input type="checkbox" data-f="${f.id}" ${x ? "checked" : ""}><span>${esc(f.label)}</span></label>${e}</div>`;
    const lab = `${esc(val(f.label))}${f.required ? '<span class="req" aria-hidden="true">*</span>' : '<span class="opt-tag">Opcional</span>'}`;
    const group = ["cards", "chips", "scales"].includes(f.type);
    const labEl = f.hideLabel ? `<span id="${id}_l" hidden>${esc(val(f.label))}</span>` : group ? `<p class="lbl" id="${id}_l">${lab}</p>` : `<label for="${id}">${lab}</label>`;
    const help = f.help ? `<p class="help" data-help="${f.id}">${esc(f.help)}</p>` : "";
    let tl = "";
    if (group && optsOf(f).some(o => o.tip)) {
      const o = tipState && tipState.f === f.id ? optsOf(f).find(o => o.v === tipState.v) : null;
      tl = `<p class="tipline${o && o.tip ? " on" : ""}" data-tipline="${f.id}">${o && o.tip ? `<b>${esc(o.t)}:</b> ${esc(o.tip)}` : ""}</p>`;
    }
    return `<div class="f${err ? " bad" : ""}" data-wrap="${f.id}">${labEl}${help}${control(f, x, id)}${tl}${e}</div>`;
  }

  function review() {
    const { sections } = collect();
    return `<div class="review">${sections.map(s => `<div class="rv"><div class="rv-h"><h3>${esc(s.title)}</h3><button type="button" class="btn ghost" data-go="${s.step}">Editar</button></div><dl>${s.items.map(it => it.heading
      ? `<dt class="sub">${esc(it.heading)}</dt>`
      : `<dt>${esc(it.label)}</dt><dd>${it.palettes ? it.palettes.map(p => `<span class="mini-sw">${p.cores.map(c => `<i style="background:${c}"></i>`).join("")}</span>`).join("") : ""}${esc(it.text)}</dd>`).join("")}</dl></div>`).join("")}</div>`;
  }

  function render(errs = {}) {
    shown = errs;
    hideTip();
    renderSide();
    if (finished) return renderQuote();
    const st = STEPS[cur], fs = fieldsOf(st);
    const last = cur === N - 1;
    const ready = PREVIA || !Object.keys(errorsOf(cur)).length;
    card.innerHTML =
      `<p class="kicker">ETAPA ${pad(cur + 1)} / ${pad(N)}</p><h1>${esc(val(st.title))}</h1><p class="intro">${esc(val(st.intro))}</p>` +
      (st.review ? review() : "") +
      `<div class="fields">${fs.map((f, k) => field(f, errs[f.id], k === 0)).join("")}</div>` +
      (st.note ? `<p class="note">${esc(st.note)}</p>` : "") +
      `<div class="nav"><button type="button" class="btn" data-act="back" ${cur === 0 ? "disabled" : ""}>Voltar</button>` +
      `<button type="button" class="btn primary${ready ? "" : " wait"}" data-act="${last ? "finish" : "next"}">${last ? "Ver meu orçamento" : "Continuar"}</button></div>`;
  }

  const refreshNext = () => { if (PREVIA) return; const b = card.querySelector(".nav .primary"); if (b) b.classList.toggle("wait", !!Object.keys(errorsOf(cur)).length); };

  function go(i) {
    cur = Math.max(0, Math.min(N - 1, i));
    maxReached = Math.max(maxReached, cur);
    tipState = null;
    persist();
    render();
    const top = card.getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    const h = card.querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }

  function next() {
    if (PREVIA) { go(cur + 1); return true; }
    const errs = errorsOf(cur);
    if (Object.keys(errs).length) {
      render(errs);
      const bad = card.querySelector(".f.bad");
      if (bad) { bad.scrollIntoView({ behavior: "smooth", block: "center" }); const c = bad.querySelector("input,textarea,select,button"); if (c) c.focus({ preventScroll: true }); }
      return false;
    }
    go(cur + 1);
    return true;
  }

  /* ---------- explicações (tooltip no mouse, faixa no toque) ---------- */
  function showTip(el) {
    tip.innerHTML = `<b>${esc(el.dataset.tt || "")}</b>${esc(el.dataset.tip)}`;
    tip.classList.add("on");
    const q = el.querySelector(".q");
    const r = el.getBoundingClientRect(), a = (q || el).getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    const cx = a.left + a.width / 2;
    const x = Math.max(8, Math.min(innerWidth - tw - 8, cx - tw / 2));
    let y = r.top - th - 12, up = true;
    if (y < 76) { y = r.bottom + 12; up = false; }
    tip.classList.toggle("up", up); tip.classList.toggle("down", !up);
    tip.style.setProperty("--ax", Math.max(14, Math.min(tw - 14, cx - x)) + "px");
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function hideTip() { tip.classList.remove("on"); }
  document.addEventListener("pointerdown", e => { lastPointer = e.pointerType || "mouse"; }, true);
  card.addEventListener("pointerover", e => { if (e.pointerType !== "mouse") return; const el = e.target.closest("[data-tip]"); if (el) showTip(el); });
  card.addEventListener("pointerout", e => { const el = e.target.closest("[data-tip]"); if (el && !el.contains(e.relatedTarget)) hideTip(); });
  card.addEventListener("focusin", e => { const el = e.target.closest("[data-tip]"); if (el && el.matches(":focus-visible")) showTip(el); });
  card.addEventListener("focusout", hideTip);
  window.addEventListener("scroll", hideTip, { passive: true });

  /* ---------- cupom ---------- */
  function applyCoupon() {
    const inp = card.querySelector("[data-coupon]");
    const code = inp ? inp.value.trim() : "";
    if (!code) { A.cupom = ""; couponMsg = null; }
    else {
      const c = B.cupom(code);
      if (c) { A.cupom = c.codigo; couponMsg = { ok: true, text: `Cupom ${c.codigo} aplicado: ${c.texto}. O desconto aparece no seu orçamento.` }; }
      else { A.cupom = ""; couponMsg = { ok: false, text: "Cupom não encontrado. Confira se digitou certinho." }; }
    }
    persist();
    const y = window.scrollY; render(shown); window.scrollTo(0, y);
  }

  /* ---------- eventos ---------- */
  document.addEventListener("click", e => {
    const g = e.target.closest("[data-go]");
    if (g && !g.disabled) { if (PREVIA) finished = null; go(+g.dataset.go); return; }
    const a = e.target.closest("[data-act]");
    if (a) {
      const act = a.dataset.act;
      if (act === "next") next();
      else if (act === "back") go(cur - 1);
      else if (act === "finish") finish();
      else if (act === "cupom") applyCoupon();
      else if (act === "pdf-cliente") download(finished.pdfCliente, a);
      else if (act === "pdf-interno") download(finished.pdfInterno, a);
      else if (act === "retry") send();
      else if (act === "contraproposta") sendCounter();
      else if (act === "ver-orcamento") { finished = null; cur = N - 1; finish(); }
      else if (act === "voltar-form") { finished = null; render(); window.scrollTo(0, 0); }
      else if (act === "novo") { A = {}; cur = 0; maxReached = 0; finished = null; couponMsg = null; try { localStorage.removeItem(KEY); } catch (err) {} $("#foot").textContent = "Suas respostas ficam salvas neste navegador até você enviar."; render(); window.scrollTo(0, 0); }
      return;
    }
    const o = e.target.closest("[data-f][data-v]");
    if (!o) return;
    const f = fieldsOf(STEPS[cur]).find(x => x.id === o.dataset.f);
    if (!f) return;
    const v = o.dataset.v;
    if (f.multi) {
      const arr = Array.isArray(A[f.id]) ? [...A[f.id]] : [];
      const k = arr.indexOf(v);
      if (k >= 0) arr.splice(k, 1);
      else if (f.max && arr.length >= f.max) {
        o.classList.remove("limit"); void o.offsetWidth; o.classList.add("limit");
        const h = card.querySelector(`[data-help="${f.id}"]`);
        if (h) { h.textContent = `Você já escolheu ${f.max}. Desmarque uma opção para trocar.`; h.style.color = "var(--err)"; }
        return;
      } else arr.push(v);
      A[f.id] = arr;
    } else {
      A[f.id] = A[f.id] === v && f.type === "chips" && !f.required ? "" : v;
    }
    tipState = (lastPointer !== "mouse" && o.dataset.tip) ? { f: f.id, v } : (tipState && tipState.f === f.id ? null : tipState);
    clean();
    delete shown[f.id];
    persist();
    const y = window.scrollY;
    render(shown);
    window.scrollTo(0, y);
    const again = card.querySelector(`[data-f="${f.id}"][data-v="${CSS.escape(v)}"]`);
    if (again) again.focus({ preventScroll: true });
  });

  card.addEventListener("input", e => {
    const t = e.target;
    if (t.dataset.scale) {
      const o = A[t.dataset.scale] = { ...(A[t.dataset.scale] || {}) };
      o[t.dataset.k] = +t.value;
      const [l, r] = t.parentElement.querySelectorAll("span");
      l.classList.toggle("on", +t.value < 3); r.classList.toggle("on", +t.value > 3);
      persist(); return;
    }
    if (!t.dataset.f || t.dataset.v) return;
    A[t.dataset.f] = t.type === "checkbox" ? t.checked : t.value;
    const w = t.closest(".f");
    if (w && w.classList.contains("bad")) { w.classList.remove("bad"); const er = w.querySelector(".err"); if (er) er.remove(); delete shown[t.dataset.f]; }
    persist();
    refreshNext();
  });
  card.addEventListener("change", e => { if (e.target.matches("select,input[type=checkbox]")) e.target.dispatchEvent(new Event("input", { bubbles: true })); });
  card.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    if (e.target.matches("[data-coupon]")) { e.preventDefault(); applyCoupon(); }
    else if (e.target.matches("[data-cp]")) { if (e.target.tagName === "INPUT") { e.preventDefault(); sendCounter(); } }
    else if (e.target.matches("input[type=text],input[type=email],input[type=tel]")) { e.preventDefault(); next(); }
  });

  /* ---------- finalização ---------- */
  const dlReady = (window.claude && typeof window.claude.use === "function") ? window.claude.use("downloads").catch(() => null) : null;

  async function download(file) {
    if (!file) return;
    if (dlReady) {
      const dl = await dlReady;
      if (dl) {
        try { await dl.save({ filename: file.filename, data: file.blob }); return; }
        catch (err) { if (err && err.code === "declined") return; }
      }
    }
    const url = URL.createObjectURL(file.blob);
    const a = document.createElement("a");
    a.href = url; a.download = file.filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  async function finish() {
    if (PREVIA) {
      for (const [k, v] of Object.entries(EXEMPLO)) if (empty(A[k])) A[k] = Array.isArray(v) ? [...v] : v;
      persist();
    }
    const errs = errorsOf(cur);
    if (Object.keys(errs).length) return next();
    for (let i = 0; i < N - 1; i++) if (Object.keys(errorsOf(i)).length) { go(i); return next(); }
    const btn = card.querySelector("[data-act=finish]");
    if (btn) { btn.disabled = true; btn.textContent = "Calculando…"; }
    try {
      const data = collect();
      const est = B.estimate(A);
      const prompt = B.buildPrompt(A, data, est);
      finished = {
        data, est, prompt, status: "sending",
        pdfCliente: await B.makePdf(data, { est }),
        pdfInterno: await B.makePdf(data, { est, prompt })
      };
    } catch (err) {
      console.error(err);
      if (btn) { btn.disabled = false; btn.textContent = "Ver meu orçamento"; }
      const p = document.createElement("p"); p.className = "err"; p.textContent = "Não foi possível gerar o orçamento. Verifique sua conexão e tente de novo.";
      card.querySelector(".nav").before(p);
      return;
    }
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    send();
  }

  function formData(extra) {
    const { data, prompt, pdfInterno, est } = finished, mt = data.meta;
    const resumo = data.sections.map(s => `## ${s.title}\n` + s.items.map(it => it.heading ? `\n[${it.heading}]` : `- ${it.label}\n  ${it.text.replace(/\n/g, "\n  ")}`).join("\n")).join("\n\n");
    const fd = new FormData();
    const add = (k, v) => fd.append(k, v == null ? "" : String(v));
    const valor = est.final ? B.brl(est.final) : B.brl(est.mensalFinal) + "/mês";
    add("tipo", extra ? "contraproposta" : "briefing");
    add("assunto", extra ? `Contraproposta: ${mt.cliente} · propõe ${extra.valor || "conversar"} (orçado ${valor})` : `Novo briefing: ${mt.cliente} · ${valor}`);
    add("cliente", mt.cliente); add("nome", mt.nome); add("email", mt.email); add("whatsapp", mt.whatsapp);
    add("perfil", mt.perfil); add("servicos", mt.servicos); add("prazo_pedido", mt.prazoPedido);
    add("orcamento_cheio", est.cheio ? B.brl(est.cheio) : "");
    add("orcamento_final", est.final ? B.brl(est.final) : "");
    add("mensal_final", est.mensalFinal ? B.brl(est.mensalFinal) + "/mês" : "");
    add("cupom", est.cupom ? est.cupom.codigo : "");
    add("prazo_estimado", `${est.prazo} dias`);
    add("complexidade", est.complexidade.nome);
    add("contraproposta_valor", extra ? extra.valor : "");
    add("contraproposta_mensagem", extra ? extra.msg : "");
    add("enviado_em", new Date().toLocaleString("pt-BR"));
    add("resumo", resumo); add("prompt", prompt); add("respostas_json", JSON.stringify(A));
    fd.append("pdf", pdfInterno.blob, pdfInterno.filename);
    return fd;
  }

  async function post(fd) {
    try {
      const r = await fetch(C.webhookUrl, { method: "POST", body: fd });
      return r.ok;
    } catch (err) {
      // alguns webhooks não liberam CORS: o envio acontece, mas a resposta não pode ser lida
      try { await fetch(C.webhookUrl, { method: "POST", body: fd, mode: "no-cors" }); return true; } catch (err2) { return false; }
    }
  }

  async function send() {
    if (!finished) return;
    if (PREVIA) { finished.status = "previa"; return renderStatus(); }
    if (!C.webhookUrl) { finished.status = "nourl"; return renderStatus(); }
    finished.status = "sending"; renderStatus();
    const ok = await post(formData());
    finished.status = ok ? "ok" : "fail";
    if (ok) { try { localStorage.removeItem(KEY); } catch (err) {} }
    renderStatus();
  }

  async function sendCounter() {
    const box = $("#counter");
    const valor = box.querySelector("[data-cp=valor]").value.trim();
    const msg = box.querySelector("[data-cp=msg]").value.trim();
    const out = box.querySelector(".cp-msg");
    if (!valor && !msg) { out.className = "cp-msg bad"; out.textContent = "Conte quanto você pode investir ou o que gostaria de ajustar."; return; }
    const btn = box.querySelector("[data-act=contraproposta]");
    btn.disabled = true; btn.textContent = "Enviando…";
    const ok = C.webhookUrl ? await post(formData({ valor, msg })) : false;
    finished.counter = { valor, msg, ok };
    if (ok) {
      box.innerHTML = `<h2>Proposta recebida</h2><p class="why">Obrigado por abrir o jogo. Vou olhar com carinho e te respondo em até ${esc(P.prazoRevisao)} com um caminho que caiba no seu momento.</p>`;
    } else {
      btn.disabled = false; btn.textContent = "Enviar minha proposta";
      const contato = [m.email, m.whatsapp].filter(Boolean).join(" ou ");
      out.className = "cp-msg bad"; out.textContent = `Não consegui enviar daqui. Me mande sua proposta em ${contato}.`;
    }
  }

  function statusHtml() {
    const f = finished;
    const contato = [m.email, m.whatsapp].filter(Boolean).join(" ou ");
    const st = {
      sending: ["", "Enviando seu briefing…"],
      ok: ["ok", `Briefing enviado para ${m.designer || "o designer"}. Você recebe o retorno em até ${P.prazoRevisao}.`],
      previa: ["", "Modo prévia: nada foi enviado. Campos que estavam vazios foram completados com respostas de exemplo."],
      nourl: ["", `O envio automático ainda não está configurado. Baixe o PDF e envie para ${contato}.`],
      fail: ["warn", `Não conseguimos enviar automaticamente. Baixe o PDF e envie para ${contato}, ou tente de novo.`]
    }[f.status];
    return `<p class="status ${st[0]}" role="status" id="sendStatus">${esc(st[1])}</p>`;
  }
  function renderStatus() {
    const el = $("#sendStatus");
    if (!el) return;
    el.outerHTML = statusHtml();
    const r = card.querySelector("[data-act=retry]");
    if (finished.status === "fail" && !r) card.querySelector(".actions").insertAdjacentHTML("beforeend", '<button type="button" class="btn" data-act="retry">Tentar enviar de novo</button>');
    if (finished.status !== "fail" && r) r.remove();
  }

  const ICO_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/></svg>';
  const ICO_WARN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17.5h.01"/></svg>';
  const FAT_ICO = {
    "Escopo": '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 8.5h18M7 12.5h6M7 16h10"/>',
    "Conteúdo": '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
    "Prazo": '<rect x="3" y="5" width="18" height="16" rx="1.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "Tamanho da empresa": '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c1.8.8 3 2.9 3 5.7"/>',
    "Perfil": '<circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3.1-7 7-7s7 3 7 7"/>',
    "Complexidade": '<path d="M3 21h18M6 18v-3M11 18v-6M16 18v-9"/>'
  };

  function renderQuote() {
    const f = finished, E = f.est, mt = f.data.meta;
    const first = (mt.nome.split(",")[0].trim().split(/\s+/)[0]) || "";
    const unico = E.cheio > 0;
    const brl = B.brl;
    const tags = E.tags.map(t => `<span class="r-tag">${esc(t)}</span>`).join("");
    let rec;
    if (unico) {
      rec = `<p class="r-label">Investimento do projeto</p>
        ${E.descontoTotal ? `<div class="r-old"><s>${brl(E.cheio)}</s>${tags}</div>` : `<div class="r-old">${E.urgente ? '<span class="r-tag mute">Prazo urgente: sem desconto do briefing</span>' : ""}</div>`}
        <p class="r-big">${brl(E.final)}</p>
        ${E.parcelas ? `<p class="r-sub">ou ${E.parcelas}x de ${brl(E.final / E.parcelas)} sem juros</p>` : ""}
        <div class="r-lines">
          ${E.linhas.map(l => `<div class="${l.d ? "cup" : ""}"><span>${esc(l.t)}</span><span>${l.v < 0 ? "- " + brl(-l.v) : brl(l.v)}</span></div>`).join("")}
          <div class="tot"><span><b>Total</b></span><span>${brl(E.final)}</span></div>
          ${E.descontoTotal ? `<div class="save"><span>Você economiza</span><span>${brl(E.descontoTotal)}</span></div>` : ""}
        </div>
        ${E.mensalBase ? `<div class="r-month"><p class="r-label">Plano mensal de redes sociais</p><p>${E.mensalBase !== E.mensalDesc ? `<s style="color:#a8917c">${brl(E.mensalBase)}</s> ` : ""}<b style="font-size:20px">${brl(E.mensalFinal)}/mês</b></p></div>` : ""}`;
    } else {
      rec = `<p class="r-label">Plano mensal de redes sociais</p>
        <div class="r-old">${E.mensalBase !== E.mensalDesc ? `<s>${brl(E.mensalBase)}</s>` : ""}${tags}</div>
        <p class="r-big">${brl(E.mensalFinal)}<small>/mês</small></p>
        ${E.cupom ? `<div class="r-lines"><div class="cup"><span>Cupom ${esc(E.cupom.codigo)} no primeiro mês</span><span>- ${brl(E.cupomValor)}</span></div></div>` : ""}`;
    }
    const prazoCard = unico
      ? `<div class="mcard"><h3>Prazo estimado</h3><div class="val">${E.prazo} <small>dias</small></div><p>${mt.prazoPedido ? "Você pediu: " + esc(mt.prazoPedido) : ""}</p></div>`
      : `<div class="mcard"><h3>Primeiras peças</h3><div class="val">${E.primeiraEntrega} <small>dias</small></div><p>Depois, entregas todo mês no ritmo do plano.</p></div>`;
    const okAlert = E.status === "ok";
    card.innerHTML = `
      <p class="kicker">ORÇAMENTO INICIAL</p>
      <h1>${first ? esc(first) + ", seu" : "Seu"} orçamento está pronto.</h1>
      <p class="intro">Fiz as contas com base em tudo o que você me contou: o que precisa, o conteúdo que já tem, o prazo e o momento do seu negócio. Aqui está o resultado, sem letras miúdas.</p>
      <div class="quote">
        <div class="q-top">
          <div class="receipt">${rec}</div>
          <div class="side-cards">
            ${prazoCard}
            <div class="mcard"><h3>Complexidade do projeto</h3><div class="meter">${[1, 2, 3].map(i => `<i class="${i <= E.complexidade.nivel ? "on" : ""}"></i>`).join("")}</div><p><b style="color:var(--ink)">${E.complexidade.nome}.</b> ${esc(E.fatores.find(x => x.k === "Complexidade").t)}</p></div>
          </div>
        </div>
        ${unico ? `<div class="alert ${okAlert ? "ok" : E.status}">${okAlert ? ICO_OK : ICO_WARN}<div>${esc(E.aviso)}</div></div>` : ""}
        <section class="q-sec"><h2>Como chegamos nesse valor</h2><ul class="facts">${E.fatores.filter(x => x.k !== "Complexidade").map(x => `<li><span class="fi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${FAT_ICO[x.k] || ""}</svg></span><div><b>${esc(x.k)}</b><p>${esc(x.t)}</p></div></li>`).join("")}</ul></section>
        <section class="q-sec"><h2>O que está no seu orçamento</h2><div class="items">${E.itens.map(i => `
          <div class="item"><b>${esc(i.titulo)}${i.mensal ? '<span class="tagm">mensal</span>' : ""}</b><span class="price">${brl(i.preco)}${i.mensal ? "/mês" : ""}</span><ul>${i.det.map(d => `<li>${esc(d)}</li>`).join("")}</ul></div>`).join("")}
        </div></section>
        <section class="q-sec"><h2>Incluso em todos os projetos</h2><ul class="incl">${P.inclui.map(t => `<li>${CHECK}<span>${esc(t)}</span></li>`).join("")}</ul></section>
        <section class="q-sec counter" id="counter">
          ${f.counter && f.counter.ok ? `<h2>Proposta recebida</h2><p class="why">Obrigado por abrir o jogo. Vou olhar com carinho e te respondo em até ${esc(P.prazoRevisao)} com um caminho que caiba no seu momento.</p>` : `
          <h2>O valor não cabe agora? Bora conversar.</h2>
          <p class="why">Esse orçamento é um ponto de partida, não uma porta fechada. Me conta quanto você consegue investir hoje e o que é prioridade. Dá para ajustar o escopo, dividir o projeto em etapas ou pensar numa forma de pagamento que funcione para você.</p>
          <div class="cp-grid">
            <div class="f"><label for="cp_v">Quanto cabe no seu orçamento?</label><input id="cp_v" type="text" data-cp="valor" inputmode="decimal" placeholder="Ex.: R$ 2.500"></div>
            <div class="f"><label for="cp_m">O que você gostaria de ajustar? <span class="opt-tag">Opcional</span></label><textarea id="cp_m" rows="2" data-cp="msg" placeholder="Ex.: posso começar só pelo site e deixar a identidade para depois."></textarea></div>
          </div>
          <div class="cp-actions"><button type="button" class="btn" data-act="contraproposta">Enviar minha proposta</button><p class="cp-msg" role="status"></p></div>`}
        </section>
        <section class="q-sec"><h2>Próximos passos</h2><p class="why">Esse é um orçamento inicial, calculado na hora com base nas suas respostas e em valores de mercado para um designer com ${esc(P.experiencia || "8 anos de experiência")}. Eu leio tudo com atenção e confirmo o valor final em até ${esc(P.prazoRevisao)}.${E.descontoTotal ? ` Os descontos valem por ${P.validadeDias} dias.` : ""} Pagamento: ${esc(P.condicoes)}</p></section>
        ${statusHtml()}
        <div class="actions"><button type="button" class="btn primary" data-act="pdf-cliente">Baixar orçamento em PDF</button>${f.status === "fail" ? '<button type="button" class="btn" data-act="retry">Tentar enviar de novo</button>' : ""}${C.mostrarPdfInterno ? '<button type="button" class="btn" data-act="pdf-interno">PDF interno com prompt (teste)</button>' : ""}</div>
      </div>
      <div class="nav end">${PREVIA ? '<button type="button" class="btn" data-act="voltar-form">Voltar ao formulário</button>' : "<span></span>"}<button type="button" class="btn ghost" data-act="novo">Começar um novo briefing</button></div>`;
    $("#barFill").style.width = "100%";
    $("#barLabel").textContent = "Briefing concluído";
    $("#foot").textContent = "Obrigado por preencher. Bom café!";
    if (!PREVIA) document.querySelectorAll("#steps button").forEach(b => b.disabled = true);
  }

  if (PREVIA) {
    document.body.classList.add("preview");
    const side = document.querySelector(".side");
    side.insertAdjacentHTML("beforeend", `<div class="preview-box"><b>Modo prévia</b><p>Clique em qualquer etapa para ir direto até ela. Nada é obrigatório e nada é enviado.</p><button type="button" class="btn primary" data-act="ver-orcamento">Ver tela do orçamento</button></div>`);
  }
  render();
}
