// Calculadora de Permisos de Construcción · lógica de la app (cálculo, requisitos y visor de planos).
// Usa las tablas de datos.js.
{

    const zKey = z => z.startsWith("ZE-") ? z.slice(3) : z.split("-").pop();
    const C8M = Object.fromEntries(C8.map(c => [c[0], c]));
    const $ = id => document.getElementById(id);
    // Teléfono o tableta: las casillas de cantidad usan el teclado tipo calculadora de la app
    const KT = matchMedia("(pointer: coarse)").matches;
    const L = n => "L " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const norm = s => String(s).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

   // nk: lista corta sin búsqueda. Usa un botón en lugar de una casilla de texto, así el teléfono nunca abre el teclado.
   function combo(host, items, getVal, onPick, ph, hd, nk) {
      host.innerHTML = (nk ? `<button type="button" class="cbv" role="combobox" aria-haspopup="listbox" aria-expanded="false"></button>` : `<input type="text" role="combobox" aria-expanded="false" aria-autocomplete="list" autocomplete="off" placeholder="${esc(ph)}">`) + `<ul role="listbox" hidden></ul>`;
      const inp = host.querySelector(nk ? "button" : "input"), ul = host.querySelector("ul");
      if (nk) host.classList.add("nk");
      let act = -1, shown = [];
      const its = () => typeof items === "function" ? items() : items;
      const lab = () => { const it = its().find(i => i.v === getVal()); if (nk) { inp.textContent = it ? it.t : ph; inp.classList.toggle("ph", !it) } else inp.value = it ? it.t : "" };
      const open = q => {
         const n = norm(q || "");
         shown = its().filter(i => !n || norm(i.t + " " + (i.s || "")).includes(n));
         if (n) shown.sort((x, y) => (norm(y.t).includes(n) ? 1 : 0) - (norm(x.t).includes(n) ? 1 : 0));
         act = shown.length ? (nk ? Math.max(0, shown.findIndex(i => i.v === getVal())) : 0) : -1;
         ul.innerHTML = (hd ? `<li class="hd" aria-hidden="true">${esc(hd)}</li>` : "") + (shown.length ? shown.map((i, k) => `<li role="option" data-k="${k}" aria-selected="${k === act}">${esc(i.t)}${i.s ? `<small>${esc(i.s)}</small>` : ""}</li>`).join("") : '<li class="none">Sin coincidencias</li>'); ul.hidden = false; inp.setAttribute("aria-expanded", "true")
         // Cada vez que se abre, la lista empieza desde el inicio
         ul.scrollTop = 0
      };
      const close = () => { ul.scrollTop = 0; ul.hidden = true; inp.setAttribute("aria-expanded", "false") };
      const reset = () => { close(); lab(); if (!nk) inp.placeholder = ph };
      const pick = k => { const it = shown[k]; if (!it) return; reset(); onPick(it.v); lab(); if (document.activeElement === inp) inp.blur() };
      const start = () => { const it = its().find(i => i.v === getVal()); inp.placeholder = it ? it.t : ph; inp.value = ""; open("") };
      if (nk) {
         inp.addEventListener("click", () => { if (ul.hidden) open(""); else close() });
         // Tocar fuera cierra la lista (en iPhone el botón no siempre recibe el foco)
         document.addEventListener("click", e => { if (!ul.hidden && !host.contains(e.target)) close() });
      } else {
         inp.addEventListener("focus", start);
         inp.addEventListener("click", () => { if (ul.hidden) start() });
         inp.addEventListener("input", () => open(inp.value));
      }
      inp.addEventListener("keydown", e => {
         if (ul.hidden && e.key === "ArrowDown") { e.preventDefault(); open(""); return }
         if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!shown.length) return; act = (act + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length; const ops = ul.querySelectorAll("li[data-k]"); ops.forEach((li, k) => li.setAttribute("aria-selected", k === act)); ops[act].scrollIntoView({ block: "nearest" }) }
         else if (e.key === "Enter" && !ul.hidden) { e.preventDefault(); pick(act) } else if (e.key === "Escape") reset()
      });
      ul.addEventListener("mousedown", e => { e.preventDefault(); const li = e.target.closest("li[data-k]"); if (li) pick(+li.dataset.k) });
      inp.addEventListener("blur", reset);
      lab(); return { refresh: lab }
   }
   const tCb = combo($("tipoCb"), () => [...$("tipo").options].map(o => ({ v: o.value, t: o.text, s: TH[o.value] })), () => $("tipo").value, v => { rOver = null; $("tipo").value = v; $("tipo").dispatchEvent(new Event("input")) }, "Escribe o elige, ej.: remodelación");
   let zonaV = "";
   const selCombo = (host, id, ph, sub, nk) => combo($(host), () => [...$(id).options].filter(o => o.value).map(o => ({ v: o.value, t: o.text, s: sub ? sub(o.value) : "" })), () => $(id).value, v => { $(id).value = v; $(id).dispatchEvent(new Event("input")) }, ph, "", nk);
   const cCb = selCombo("catCb", "cat", "Selecciona…", null, true), hCb = selCombo("habCb", "hab", "Selecciona…", null, true), gCb = selCombo("regCb", "regTipo", "Selecciona…", v => TH[v], true);
   const zCb = combo($("zonaCb"), Object.keys(CMP).map(z => ({ v: z, t: z })), () => zonaV, v => { zonaV = v; calc() }, "Selecciona…");
   $("zList").innerHTML = ZG.map(([g, n]) => `<h4>${n}</h4><table class="zl"><tbody>${Object.keys(CMP).filter(z => z.split("-")[0] === g).map(z => `<tr data-z="${z}" tabindex="0"><td>${z}</td><td>${esc(ZD[zKey(z)] || "")}</td></tr>`).join("")}</tbody></table>`).join("");
   const ovClose = () => { $("zOv").hidden = true; $("zHelp").focus() };
   $("zHelp").addEventListener("click", () => { $("zOv").hidden = false; $("zClose").focus() });
   $("zClose").addEventListener("click", ovClose);
   $("zOv").addEventListener("click", e => { if (e.target.id === "zOv") ovClose(); const r = e.target.closest("tr[data-z]"); if (r) { zonaV = r.dataset.z; zCb.refresh(); ovClose(); calc() } });
   $("zOv").addEventListener("keydown", e => { if (e.key === "Escape") ovClose(); const r = e.target.closest("tr[data-z]"); if (r && e.key === "Enter") r.click() });
   $("act").innerHTML = ACT.map((a, i) => `<option value="${i}">${esc(a[1].split(":")[0])}</option>`).join("");
   const aCb = combo($("actCb"), ACT.map((a, i) => ({ v: String(i), t: a[1].split(":")[0], s: (a[1].split(":")[1] || "").trim() })), () => $("act").value, v => { $("act").value = v; $("act").dispatchEvent(new Event("input")) }, "Ej.: farmacia, taller, C2");
   const vivRate = q => q <= 50 ? 6000 : q <= 100 ? 7500 : q <= 300 ? 8000 : 9500;
   const isUni = () => $("cat").value === "res" && ["H1", "VIS"].includes($("hab").value);
   const isReg = () => $("tipo").value === "regularizacion";
   const tE = () => isReg() ? $("regTipo").value : $("tipo").value;
   const tTxt = () => isReg() ? $("regTipo").selectedOptions[0].text : $("tipo").selectedOptions[0].text;
   const fac = () => FAC[tE()] || 1;
   const rate = l => { const c = C8M[l.c]; if (!c) return 0; if (l.c === "vexc") return isUni() ? vivRate(l.t || l.q || 0) : 11000; let r = l.c === "viv" ? (isUni() ? vivRate((l.q || 0) + (vAmp() ? l.t || 0 : 0)) : 11000) : c[3]; return c[4] ? r : r * fac() };
   const pct = () => fac() < 1 ? ` (${fac() * 100}%)` : "";
   // Ampliación de vivienda unifamiliar: el rango del costo se elige con el área total (existente + ampliación)
   const vAmp = () => tE() === "ampliacion" && $("cat").value === "res" && $("hab").value === "H1";
   const vivName = () => isUni() ? "Vivienda unifamiliar" : "Vivienda (valor de edificio)";
   const RES = new Set(["viv", "vexc", "estn", "sot", "cer", "cerm", "muro", "cubl", "cubc", "cubll", "dem", "pav", "cis", "pis", "sub", "fac"]);
   // Residencial: solo obras de vivienda. No residencial: todo menos vivienda y su área excedente.
   const okC = id => $("cat").value === "res" ? RES.has(id) : $("cat").value === "nores" ? !["viv", "vexc"].includes(id) : true;
   const itemList = () => C8.filter(c => okC(c[0])).map(c => {
      const f = c[4] ? 1 : fac(); let s;
      if (c[0] === "vexc") s = `Tasa del 2%. ${isUni() ? "Costo según el área total de la vivienda" : L(11000) + " por m²"}`; else if (c[0] === "viv") s = isUni() ? `Unifamiliar: ${L(6000 * f)} a ${L(9500 * f)} por m² según el área` : `${L(11000 * f)} por m² (H2 a H5 y otros usos)`; else s = `${L(c[3] * f)} por ${c[2] === "u" ? "unidad" : c[2]}`;
      return { v: c[0], t: c[0] === "viv" ? vivName() : c[1], s }
   });
   // Evaluador de operaciones: + - * / ( ) sin usar eval
   const calcExpr = src => {
      const t = String(src || "").replace(/,/g, "").replace(/[x×]/gi, "*").replace(/÷/g, "/").replace(/\s+/g, ""); if (!t) return 0; let i = 0;
      const num = () => { const m = /^\d*\.?\d+(?:e[+-]?\d+)?/i.exec(t.slice(i)); if (!m) throw 0; i += m[0].length; return parseFloat(m[0]) };
      const fac = () => { if (t[i] === "+") { i++; return fac() } if (t[i] === "-") { i++; return -fac() } if (t[i] === "(") { i++; const v = add(); if (t[i] !== ")") throw 0; i++; return v } return num() };
      const mulx = () => { let v = fac(); while (t[i] === "*" || t[i] === "/") { const o = t[i++], w = fac(); if (o === "/" && w === 0) throw 0; v = o === "*" ? v * w : v / w } return v };
      const add = () => { let v = mulx(); while (t[i] === "+" || t[i] === "-") { const o = t[i++], w = mulx(); v = o === "+" ? v + w : v - w } return v };
      try { const v = add(); return i === t.length && isFinite(v) ? v : null } catch (e) { return null }
   };
   // Máximo que acepta una casilla de cantidad (m², m³, ml o unidades): el resultado de la operación, no lo que se teclea
   const QMAX = 9999999, qOk = v => v != null && v >= 0 && v <= QMAX;
   // ¿Este texto pasa del máximo? (un número escrito o el resultado de la operación). Se usa para no dejar escribir de más.
   const excede = t => { t = String(t).replace(/,/g, ""); if ((t.match(/\d+(\.\d*)?/g) || []).some(n => +n > QMAX)) return true; const v = calcExpr(t); return v != null && v > QMAX };
   const sacude = el => { el.classList.remove("lim"); void el.offsetWidth; el.classList.add("lim") };
   const hasOp = s => /[-+*/x×÷()]/i.test(String(s || "").replace(/^\s*-/, ""));
   const exHTML = v => v == null ? '<span class="res bad">No válida</span>' : v > QMAX ? '<span class="res bad">Máximo 9,999,999</span>' : `<span class="res">= ${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}</span>`;
   let lines = [];
   const subHTML = l => { const c = C8M[l.c]; if (!c) return `L 0.00<small>Elige una descripción</small>`; const r = rate(l), fmt = n => (Math.round(n * 100) / 100).toLocaleString("en-US"); const tot = l.c === "viv" && vAmp() && l.t ? ` · vivienda total ${fmt((l.q || 0) + l.t)} m²` : l.c === "vexc" && isUni() && l.t ? ` · vivienda de ${fmt(l.t)} m²` : ""; return `${L((l.q || 0) * r)}<small>${L(r)} / ${c[2]}${c[4] ? "" : pct()}${tot}</small>` };
   function drawLines() {
      lines.forEach(l => { if (l.c && !okC(l.c)) l.c = "" });
      $("lines").innerHTML = lines.map((l, i) => {
         const c = C8M[l.c]; return `<div class="ln${(l.c === "vexc" && isUni()) || (l.c === "viv" && vAmp()) ? " tall" : ""}" data-i="${i}"><div class="c1"><label>Descripción</label><div class="cb" id="lcb${i}"></div></div>
<div class="qbox"><div><label for="lq${i}">${l.c === "vexc" ? "Excedente (m²)" : l.c === "viv" && vAmp() ? "Ampliación (m²)" : `Cantidad${c ? ` (${c[2]})` : ""}`}</label><div class="exw"><input id="lq${i}" data-f="q" type="text" inputmode="${KT ? "none" : "text"}" autocomplete="off" value="${l.q || ""}"></div></div>${(l.c === "vexc" && isUni()) || (l.c === "viv" && vAmp()) ? `<div><label for="lt${i}">${l.c === "vexc" ? "Vivienda total (m²)" : "Existente (m²)"}</label><div class="exw"><input id="lt${i}" data-f="t" type="text" inputmode="${KT ? "none" : "text"}" autocomplete="off" value="${l.t || ""}"></div></div>` : ""}</div>
<div class="sub">${subHTML(l)}</div><button class="del" type="button" aria-label="Eliminar línea" data-del="${i}">×</button></div>`
      }).join("");
      lines.forEach((l, i) => combo($("lcb" + i), itemList, () => l.c, v => { l.c = v; drawLines(); const q = $("lq" + i); q && q.focus() }, "Escribe o elige, ej.: cerco"));
      $("redHint").textContent = fac() < 1 ? `Se cobra al ${fac() * 100}% por ser ${tTxt().toLowerCase()}.` : "";
      calc()
   }
   $("lines").addEventListener("input", e => {
      const fd = e.target.dataset.f; if (fd !== "q" && fd !== "t") return; const r = e.target.closest(".ln"), l = lines[+r.dataset.i]; const raw = e.target.value, v = calcExpr(raw), ok = qOk(v); l[fd] = ok ? v : 0; l[fd === "q" ? "e" : "te"] = raw;
      const w = e.target.parentElement, sp = w.querySelector(".res"); if (sp) sp.remove(); if (!ok && raw.trim() !== "" && (v > QMAX || !/[-+*/x×÷(]\s*$/i.test(raw))) w.insertAdjacentHTML("beforeend", exHTML(v > QMAX ? v : null)); e.target.classList.remove("bad");
      r.querySelector(".sub").innerHTML = subHTML(l); calc()
   });
   $("lines").addEventListener("beforeinput", e => {
      const el = e.target, fd = el.dataset.f; if ((fd !== "q" && fd !== "t") || !e.data || !/^insert/.test(e.inputType)) return;
      const a = el.selectionStart ?? el.value.length, b = el.selectionEnd ?? a, nv = el.value.slice(0, a) + e.data + el.value.slice(b);
      if (excede(nv)) { e.preventDefault(); sacude(el) }
   });
   $("lines").addEventListener("focusout", e => {
      const fd = e.target.dataset.f; if (fd !== "q" && fd !== "t") return; const raw = e.target.value, v = calcExpr(raw), w = e.target.parentElement, sp = w.querySelector(".res");
      if (raw.trim() === "") return; if (qOk(v)) { const r = Math.round(v * 100) / 100; e.target.value = String(r); if (sp) sp.remove(); e.target.classList.remove("bad") } else { e.target.classList.add("bad"); if (sp) sp.remove(); w.insertAdjacentHTML("beforeend", exHTML(v != null && v > QMAX ? v : null)) }
   });
   $("lines").addEventListener("keydown", e => { const fd = e.target.dataset.f; if ((fd === "q" || fd === "t") && e.key === "Enter") { e.preventDefault(); e.target.blur() } });
   $("lines").addEventListener("click", e => { const d = e.target.dataset.del; if (d !== undefined) { lines.splice(+d, 1); if (!lines.length) lines.push({ c: "", q: 0 }); drawLines() } });
   $("addLn").addEventListener("click", () => { lines.push({ c: "", q: 0 }); drawLines(); const s = $("lcb" + (lines.length - 1)).querySelector("input"); s && s.focus() });
   const num = id => parseFloat($(id).value.replace(/,/g, "")) || 0; const declV = () => num("decl");
   ["decl", "permAnt"].forEach(id => {
      // Montos en lempiras: hasta 11 cifras enteras (L 99,999,999,999.99)
      $(id).addEventListener("input", e => { const v = e.target.value; let c = v.replace(/[^\d.,]/g, ""); const [ent, ...dec] = c.split("."); if (ent.replace(/,/g, "").length > 11) { let n = 0; c = [...ent].filter(ch => ch === "," || ++n <= 11).join("") + (dec.length ? "." + dec.join("") : "") } if (c !== v) e.target.value = c; calc() });
      $(id).addEventListener("blur", e => { const n = num(id); e.target.value = n ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "" })
   });
   $("tarde").addEventListener("change", calc);
   const MUM = Object.fromEntries(MU.map(m => [m[0], m]));
   let mlines = [];
   const mItems = () => MU.filter(m => !(isReg() && m[0] === "reg")).map(m => ({ v: m[0], t: m[1], s: m[6] }));
   function drawM() {
      $("mlines").innerHTML = mlines.length ? mlines.map((l, i) => {
         const m = MUM[l.c]; const qty = m && m[2] !== "aplica"; return `<div class="ln" data-i="${i}"><div class="c1${qty ? "" : " w"}"><label>Descripción de la multa</label><div class="cb" id="mcb${i}"></div></div>
${qty ? "<div>" : ""}${qty ? `<label for="mq${i}">Cantidad (${m[2]})</label><input id="mq${i}" data-f="mq" type="number" min="1" ${m[5] ? `max="${m[5]}"` : ""} step="1" inputmode="numeric" value="${l.q || 1}"></div>` : ""}
<div class="sub" id="ms${i}"></div><button class="del" type="button" aria-label="Eliminar multa" data-mdel="${i}">×</button></div>`
      }).join("") : '<p class="hint">Sin multas.</p>';
      mlines.forEach((l, i) => combo($("mcb" + i), mItems, () => l.c, v => { l.c = v; l.q = 1; drawM() }, "Escribe o elige, ej.: paro, COS, vía pública"));
      calc()
   }
   $("mlines").addEventListener("input", e => { if (e.target.dataset.f !== "mq") return; const l = mlines[+e.target.closest(".ln").dataset.i], m = MUM[l.c]; let q = Math.max(1, parseInt(e.target.value) || 1); if (m[5] && q > m[5]) { q = m[5]; e.target.value = q } l.q = q; calc() });
   $("mlines").addEventListener("click", e => { const d = e.target.dataset.mdel; if (d !== undefined) { mlines.splice(+d, 1); drawM() } });
   $("addM").addEventListener("click", () => { mlines.push({ c: "", q: 1 }); drawM(); const s = $("mcb" + (mlines.length - 1)).querySelector("input"); s && s.focus() });
   const mVal = (l, base, tasa, vp) => {
      const m = MUM[l.c]; if (!m) return 0; const q = m[2] === "aplica" ? 1 : (l.q || 1);
      return m[3] === "pb" ? (vp != null ? vp * m[4] * 100 : base * m[4]) : m[3] === "pt" ? tasa * m[4] : m[3] === "exc" ? excFine(base) : m[4] * q
   };
   const excFine = base => base <= 250000 ? 1875 : 3750;
   const uso = () => { const ct = $("cat").value; if (!ct) return null; if (ct === "res") { const h = $("hab").value; if (!h) return null; return { code: h === "VIS" ? "H1" : h, vis: h === "VIS", name: $("hab").selectedOptions[0].text } } const av = $("act").value; if (av === "") return null; const a = ACT[+av]; return { code: a[0], name: a[1].split(":")[0] } };
   const BLD = new Set(["viv", "edif", "estn", "sot", "bod", "bodm", "gas"]);
   const bArea = () => lines.filter(l => BLD.has(l.c)).reduce((a, l) => a + (l.q || 0), 0);
   const antCuota = a => a <= 0 ? 0 : a <= 1500 ? 1500 : a <= 3000 ? 2000 : 2500;
   function calc() {
      $("total").classList.remove("muted"); $("reqBtn").disabled = false; $("reqBtn").title = ""; const tipo = tE(); $("tipoHint").textContent = TH[$("tipo").value]; $("regBox").hidden = !isReg(); rCount();
      const lim = ["renovacion", "anteproyecto", "modificacion"].includes(tipo);
      const noM = ["renovacion", "anteproyecto"].includes(tipo); $("secMul").hidden = noM; const ML = noM ? [] : mlines.filter(l => MUM[l.c] && !(isReg() && l.c === "reg")); const sit = isReg() || ML.some(l => l.c === "reg") ? "reg" : ML.length ? "mul" : "normal";
      $("resBox").hidden = $("cat").value !== "res"; $("nresBox").hidden = $("cat").value !== "nores";
      const u = uso(); $("visBox").hidden = !(u && u.vis); $("antBox").hidden = tipo !== "anteproyecto"; const ren = tipo === "renovacion"; $("renBox").hidden = !ren; $("secLines").hidden = ren; $("secDecl").hidden = ren; $("declBox").hidden = tipo === "anteproyecto";
      $("lines").hidden = false; $("addLn").parentElement.hidden = false; $("redHint").hidden = false;
      if (!zonaV || !u) {
         $("compat").innerHTML = '<p class="hint" style="margin:12px 0 0">Elige zona y uso para saber si la obra es viable.</p>'; $("idxSum").textContent = "Elige zonificación y uso"; $("idxBody").innerHTML = "";
         $("lSum").textContent = $("mSum").textContent = "L 0.00"; $("total").textContent = $("miniT").textContent = "L 0.00"; $("total").classList.add("muted"); $("recLbl").textContent = "Total estimado a pagar"; $("stat").textContent = isReg() ? "Regularización · " + tTxt() : tTxt(); $("recBody").innerHTML = '<div class="nv">Elige zona y uso en Proyecto para calcular.</div>'; window._txt = ""; save(); return
      }
      const zona = zonaV, s = CMP[zona][COLS.indexOf(u.code)];
      const h1reg = sit === "reg" && u.code === "H1";
      const st = h1reg ? "P" : s === "-" ? "E" : s;
      const msg = { P: h1reg ? "Regularización de vivienda: no se revisa el uso." : "Permitido en esta zona.", C: "Permitido con restricción: lo decide la Dirección de Urbanismo.", E: "Zona especial: se revisa con su propio reglamento.", X: "No permitido en esta zona. La obra no es viable." }[st];
      $("compat").innerHTML = `<div class="badge ${st}">${msg}</div>`;
      idxDraw(zona, u.code);
      const exe = tipo === "remodelacion" && u.code === "H1"; $("reqBtn").disabled = exe; $("reqBtn").title = exe ? "Obra exenta: no requiere permiso (art. 286)" : ""; $("lines").hidden = exe; $("addLn").parentElement.hidden = exe; $("redHint").hidden = exe; if (exe) { $("secDecl").hidden = true; $("secMul").hidden = true }
      if (exe) {
         $("total").textContent = $("miniT").textContent = "L 0.00"; $("recLbl").textContent = "Total estimado a pagar"; $("stat").textContent = (isReg() ? "Regularización · " : "") + tTxt() + " · Vivienda unifamiliar";
         $("recBody").innerHTML = '<div class="nv"><b>No requiere permiso.</b><br>La remodelación interna de vivienda unifamiliar está exenta (art. 286). Solo debe cumplir el manejo de desechos.<button type="button" class="ib" id="aInfo" aria-label="Ver el texto del artículo 286">i</button></div>';
         window._txt = ["Calculadora de Permisos de Construcción · San Pedro Sula - Plan de Arbitrios 2026", $("stat").textContent, `Zona ${zona} · ${u.name}`, "Obra exenta de permiso de construcción (art. 286): remodelación interna de vivienda unifamiliar sin cambio de uso.", "TOTAL: L 0.00"].join("\n"); save(); return
      }
      let tab = 0, m2 = 0, exc = 0; const rows = [], fixed = [];
      lines.filter(l => C8M[l.c] && l.q > 0).forEach(l => {
         const c = C8M[l.c], r = rate(l), v = l.q * r; if (c[2] === "m²") m2 += l.q;
         if (c[4]) fixed.push([`${c[1].replace(" (cargo fijo)", "")} <small>${l.q} × ${L(r)}</small>`, v]); else { tab += v; if (l.c === "vexc") exc += v; rows.push([`${l.c === "viv" ? vivName() : l.c === "vexc" ? "Vivienda, área excedente" : c[1]} <small>${l.q.toLocaleString("en-US")} ${c[2]} × ${L(r)}${l.c === "vexc" && isUni() && l.t ? ` (vivienda de ${l.t.toLocaleString("en-US")} m²)` : ""}${l.c === "viv" && vAmp() && l.t ? ` (vivienda total de ${(l.q + l.t).toLocaleString("en-US")} m²: ${l.t.toLocaleString("en-US")} existentes + ${l.q.toLocaleString("en-US")} de ampliación)` : ""}</small>`, v]) }
      });
      if (tipo === "anteproyecto") $("antArea").placeholder = m2 ? String(m2) : "";
      $("lSum").textContent = L(lines.reduce((t, l) => t + (C8M[l.c] ? (l.q || 0) * rate(l) : 0), 0));
      const decl = declV(), base = Math.max(tab, decl);
      if (st === "X") { $("total").textContent = $("miniT").textContent = "No viable"; $("recLbl").textContent = "Resultado"; $("stat").textContent = ""; $("recBody").innerHTML = `<div class="nv">${msg}</div>`; window._txt = ""; save(); return }
      $("recLbl").textContent = "Total estimado a pagar";
      const info = [], pay = []; let cmp = "", cmpTxt = []; let total = 0; const add = (t, v) => { pay.push([t, v]); total += v };
      if (ren) {
         const pa = num("permAnt"); info.push(["Permiso aprobado anteriormente", pa]);
         if (u.vis) add("Renovación <small>vivienda de interés social</small>", 1); else add("Renovación <small>25% del permiso aprobado</small>", pa * .25);
         if ($("tarde").checked) add("Multa: permiso vencido <small>10% del permiso aprobado</small>", pa * .10)
      }
      else if (tipo === "anteproyecto") {
         const a = parseFloat($("antArea").value) || m2;
         if (u.code === "H1") add("Revisión de anteproyecto <small>no aplica a vivienda unifamiliar (cuadro 8)</small>", 0);
         else add(`Revisión de anteproyecto <small>${a.toLocaleString("en-US")} m²</small>`, antCuota(a))
      }
      else {
         const fx = fixed.reduce((t, x) => t + x[1], 0);
         info.push(...rows, ...fixed.map(x => [x[0].replace("<small>", "<small>cargo fijo · "), x[1]]));
         if (tab || !fx) info.push([`<b>Presupuesto según plan de arbitrios</b>${fx ? " <small>(sin cargos fijos)</small>" : ""}${fac() < 1 ? ` <small>(al ${fac() * 100}% por ${tTxt().toLowerCase()})</small>` : ""}`, tab, "k"]);
         const tPlan = .01 * (tab - exc) + .02 * exc + fx, tDecl = decl ? .01 * (decl - exc) + .02 * exc : 0, useD = tDecl > tPlan;
         let vp = useD ? .01 * decl : .01 * tab + fx;
         if (fx) {
            cmp = `<tr class="sec"><td colspan="2">Valor del permiso</td></tr><tr><td>Según plan de arbitrios <small>1% de la obra + cargos fijos</small></td><td>${L(tPlan)}</td></tr><tr><td>Según presupuesto declarado ${decl ? `<small>1% de ${L(decl)}</small>` : ""}</td><td>${decl ? L(tDecl) : '<small>Sin declarar</small>'}</td></tr><tr class="k"><td><b>Valor del permiso</b> <small>(el mayor de los dos)</small></td><td>${L(Math.max(tPlan, tDecl))}</td></tr>`;
            cmpTxt = [`Valor del permiso según plan de arbitrios: ${L(tPlan)}`, decl ? `Valor del permiso según presupuesto declarado: ${L(tDecl)}` : "", `Valor del permiso (el mayor): ${L(Math.max(tPlan, tDecl))}`].filter(Boolean)
         }
         else {
            cmp = `<tr class="sec"><td colspan="2">Monto a cobrar</td></tr><tr><td>Presupuesto declarado</td><td>${decl ? L(decl) : '<small>Sin declarar</small>'}</td></tr><tr><td>Presupuesto según plan de arbitrios</td><td>${L(tab)}</td></tr><tr class="k"><td><b>Monto a cobrar</b> <small>(el mayor de los dos)</small></td><td>${L(base)}</td></tr>`;
            cmpTxt = [decl ? `Presupuesto declarado: ${L(decl)}` : "", `Monto a cobrar (el mayor): ${L(base)}`].filter(Boolean)
         }
         let tasa, tVial, tTot; const visF = u.vis && tipo === "nueva";
         if (visF) { tasa = tTot = vp = Math.max(1, Math.floor(+$("nvis").value || 1)); tVial = 0; add(`Tasa de permiso <small>vivienda de interés social, L 1.00 por vivienda${tasa > 1 ? ` (${tasa} viviendas)` : ""}</small>`, tasa) }
         else if (useD) { tasa = (decl - exc) * .01; add(`Tasa de permiso <small>1% de ${L(decl - exc)}${fx ? " (presupuesto declarado)" : ""}</small>`, tasa); if (exc) add(`Tasa por área excedente <small>2% de ${L(exc)}</small>`, exc * .02); tVial = Math.max(0, tasa - fx); tTot = tDecl }
         else { tasa = (tab - exc) * .01; if (tab - exc > 0 || !fx) add(`Tasa de permiso <small>1% de ${L(tab - exc)}</small>`, tasa); if (exc) add(`Tasa por área excedente <small>2% de ${L(exc)}</small>`, exc * .02); fixed.forEach(x => add(x[0].replace(" <small>", " <small>cargo fijo · "), x[1])); tVial = tasa; tTot = tPlan }
         if (["nueva", "ampliacion", "cambio"].includes(tipo) && !(tipo === "ampliacion" && u.code === "H1") && tVial > 0) add(`Revisión vial <small>25% de la tasa${fx ? " (no aplica a cargos fijos)" : ""}</small>`, tVial * .25);
         // Revisión de anteproyecto (cuadro 8): se suma en obra nueva y en ampliación o remodelación de más de 100 m², salvo vivienda unifamiliar; no en regularización
         { const ba = bArea(); if (!isReg() && u.code !== "H1" && ba > 0 && (tipo === "nueva" || (["ampliacion", "remodelacion"].includes(tipo) && ba > 100))) add(`Revisión de anteproyecto <small>${ba.toLocaleString("en-US")} m² construidos</small>`, antCuota(ba)) }
         if (isReg()) add(`Multa: regularización <small>${fx || visF ? "4 veces el valor del permiso" : "4% del monto a cobrar"}</small>`, vp * 4);
         ML.forEach(l => { const m = MUM[l.c], v = mVal(l, base, tTot, vp); add(`Multa: ${m[1].charAt(0).toLowerCase() + m[1].slice(1)} <small>${l.c === "exc" ? `monto a cobrar ${base <= 250000 ? "hasta" : "mayor a"} L 250,000` : (fx || visF) && m[3] === "pb" ? `${m[4] * 100} veces el valor del permiso` : m[2] === "aplica" ? m[6].replace(/ \(.*\)$/, "") : `${l.q} ${m[2]} × ${L(m[4])}`}</small>`, v) });
         $("mSum").textContent = L(ML.reduce((t, l) => t + mVal(l, base, tTot, vp), 0) + (isReg() ? vp * 4 : 0));
         mlines.forEach((l, i) => { const e = $("ms" + i); if (e) e.innerHTML = MUM[l.c] ? `${L(mVal(l, base, tTot, vp))}<small>${esc(MUM[l.c][6].replace(/ \(.*\)$/, ""))}</small>` : `L 0.00<small>Elige una multa</small>` })
      }
      $("total").textContent = $("miniT").textContent = L(total);
      $("stat").textContent = isReg() ? `Regularización · ${tTxt()}${ML.length ? " · Con multas" : ""}` : `${tTxt()}${noM ? "" : " · " + { normal: "Sin multas", mul: "Con multas", reg: "Regularización" }[sit]}`;
      const tr = ([t, v, c]) => v === null ? `<tr><td colspan="2">${t}</td></tr>` : `<tr class="${c || ""}"><td>${t}</td><td>${L(v)}</td></tr>`;
      $("recBody").innerHTML = `<table class="dz"><tbody>${info.length ? `<tr class="sec"><td colspan="2">${ren ? "Datos" : "Valor de la obra"}</td></tr>${info.map(tr).join("")}` : ""}${cmp}<tr class="sec"><td colspan="2">A pagar</td></tr>${pay.map(tr).join("")}<tr class="t"><td>Total</td><td>${L(total)}</td></tr></tbody></table>`;
      const strip = t => t.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      window._txt = ["Calculadora de Permisos de Construcción · San Pedro Sula - Plan de Arbitrios 2026", $("stat").textContent, `Zona ${zona} · ${u.name}`, ...info.filter(o => o[1] !== null).map(o => `${strip(o[0])}: ${L(o[1])}`), ...cmpTxt, ...pay.map(o => `${strip(o[0])}: ${L(o[1])}`), `TOTAL: ${L(total)}`].join("\n");
      save()
   }
   let rChk = {}; try { rChk = JSON.parse(localStorage.getItem("estPermisoReq")) || {} } catch (e) { }
   let rOver = null;
   function rCol() {
      const t = tE(), big = rOver != null ? rOver : bArea() > 100;
      if (t === "nueva") return (uso() || {}).vis ? 1 : big ? 0 : 1; if (["ampliacion", "remodelacion", "cambio"].includes(t)) return big ? 3 : 2;
      return { especial: 4, demolicion: 5, complementaria: 6, renovacion: 7, anteproyecto: 8, modificacion: 9 }[t]
   }
   function rItems() { if (isReg()) { const h1 = (uso() || {}).code === "H1"; return REQ_REG.map(([g, its]) => [g, its.filter(i => !(h1 && i[3])).map(i => ({ n: i[0], t: i[1], a: i[2] === "a" }))]) } const c = rCol(); return REQ.map(([g, its]) => [g, its.filter(i => i[2][c] !== "-").map(i => ({ n: i[0], t: i[1], a: i[2][c] === "a" }))]).filter(g => g[1].length) }
   function rDraw() {
      const c = rCol(), t = $("tipo").value, sz = ["nueva", "ampliacion", "remodelacion", "cambio"].includes(t) && !(uso() || {}).vis;
      $("rSub").textContent = isReg() ? `Regularización de ${tTxt().toLowerCase()} · art. 231 del Plan de Arbitrios.` : `Columna del F-01: ${RCOL[c]}.`;
      $("rArea").hidden = !sz || isReg(); if (sz) { const big = c === 0 || c === 3; $("rArea").innerHTML = `<label><input type="radio" name="ra" value="0"${big ? "" : " checked"}> Menor de 100 m²</label><label><input type="radio" name="ra" value="1"${big ? " checked" : ""}> Mayor de 100 m²</label>` }
      const g = rItems(); $("rList").innerHTML = g.map(([n, its]) => {
         const ob = its.filter(i => !i.a), ap = its.filter(i => i.a); const li = i => `<li><label><input type="checkbox" data-n="${i.n}"${rChk[i.n] ? " checked" : ""}><span>${esc(i.t)}</span></label></li>`;
         return `<h4>${esc(n)}</h4>${ob.length ? `<ul class="rq">${ob.map(li).join("")}</ul>` : ""}${ap.length ? `<p class="hint" style="margin:8px 0 0">Solo si aplica:</p><ul class="rq">${ap.map(li).join("")}</ul>` : ""}`
      }).join("") + `<h4>Notas</h4>${(isReg() ? RNOTE_REG : RNOTE).map(x => `<p class="hint" style="margin:4px 0">${x}</p>`).join("")}`;
      rCount()
   }
   function rCount() {
      const its = rItems().flatMap(g => g[1]), ob = its.filter(i => !i.a), d = ob.filter(i => rChk[i.n]).length;
      $("rCount").textContent = `${d} de ${ob.length} requisitos obligatorios marcados${its.length > ob.length ? ` · ${its.filter(i => i.a && rChk[i.n]).length} de ${its.length - ob.length} “si aplica”` : ""}.`; $("rProg").style.width = (ob.length ? d / ob.length * 100 : 0) + "%";
      $("reqBtn").setAttribute("aria-label", `Requisitos F-01: ${ob.length} obligatorios`)
   }
   $("reqBtn").addEventListener("click", () => { rDraw(); $("rOv").hidden = false; $("rClose").focus() });
   const rClose = () => { $("rOv").hidden = true; $("reqBtn").focus() };
   $("rClose").addEventListener("click", rClose);
   $("rOv").addEventListener("click", e => { if (e.target.id === "rOv") rClose() });
   $("rOv").addEventListener("keydown", e => { if (e.key === "Escape") rClose() });
   $("rOv").addEventListener("change", e => { const n = e.target.dataset.n; if (n) { rChk[n] = e.target.checked; try { localStorage.setItem("estPermisoReq", JSON.stringify(rChk)) } catch (x) { } rCount() } else if (e.target.name === "ra") { rOver = e.target.value === "1"; rDraw() } });
   $("rClear").addEventListener("click", () => { rChk = {}; try { localStorage.removeItem("estPermisoReq") } catch (x) { } rDraw(); $("rMsg").textContent = "" });
   $("rCopy").addEventListener("click", async () => {
      const txt = [isReg() ? `Requisitos de regularización (art. 231) · ${tTxt()}` : `Requisitos F-01 · ${RCOL[rCol()]}`, ...rItems().flatMap(([g, its]) => ["", g.toUpperCase(), ...its.map(i => `${rChk[i.n] ? "☑" : "☐"} ${i.t}${i.a ? " (si aplica)" : ""}`)])].join("\n");
      try { await navigator.clipboard.writeText(txt); $("rMsg").textContent = "Lista copiada." } catch (e) { $("rMsg").textContent = "No se pudo copiar." }
   });
   function save() { try { localStorage.setItem("estPermisoSPS2", JSON.stringify({ lines, tipo: $("tipo").value, regTipo: $("regTipo").value, mlines, zona: zonaV, cat: $("cat").value, hab: $("hab").value, act: $("act").value, decl: $("decl").value, nvis: $("nvis").value, antArea: $("antArea").value, permAnt: $("permAnt").value, tarde: $("tarde").checked })) } catch (e) { } }
   function idxDraw(z, code) {
      let r = IDX.filter(x => x[0] === z && (x[1] === code || x[1].includes(code) || x[1] === "No aplica")), nota = "";
      // Usos no residenciales en zonas económicas: se usan los índices de la zona
      if (!r.length && code[0] !== "H" && /-ECO-/.test(z)) { r = IDX.filter(x => x[0] === z).map(x => [x[0], code, ...x.slice(2, 12), ""]) }
      // Nota 4 del cuadro: comercio C1-C2 y servicios S1-S2 fuera de su zona usan los índices de ECO-COM
      if (!r.length && ["C1", "C2", "S1", "S2"].includes(code) && !/^(ZE|GASO)/.test(z)) { const ref = (z.startsWith("ZUE") ? "ZUE" : "ZUA") + "-ECO-COM"; r = IDX.filter(x => x[0] === ref).map(x => [x[0], code, ...x.slice(2, 12), ""]); if (r.length) nota = `Se usan los índices de ${ref} (nota 4 del cuadro).` }
      const lab = ["Frente mínimo", "Lote mínimo", "Retiros frontal / lateral / posterior", "COS (ocupación)", "Niveles (desarrollo óptimo)", "CUS", "Superficie máxima de construcción", "CUS desarrollo vertical máximo"];
      const lab2 = ["Frente mínimo", "Lote mínimo", "Retiros F / L / P", "COS (ocupación)", "Niveles", "CUS", "Construcción máx.", "CUS vertical máx."];
      $("idxSum").textContent = r.length ? `COS ${r[0][7]}% · CUS ${r[0][9]} · ${r[0][8]} niveles · lote mín. ${r[0][3].toLocaleString("en-US")} m²` : "Sin índices para esta zona y uso";
      $("idxBody").innerHTML = r.length ? r.map(x => `${r.length > 1 || x[12] ? `<p style="margin:4px 0 6px;font-size:14px"><b>${esc(x[1])}</b>${x[12] ? ` <small style="color:var(--mute)">(${esc(x[12])})</small>` : ""}</p>` : ""}<div class="ixg">${[x[2] + " m", x[3].toLocaleString("en-US") + " m²", `${x[4]} / ${x[5]} / ${x[6]} m`, x[7] + "%", x[8], x[9], x[10].toLocaleString("en-US") + " m²", x[11] ?? "No aplica"].map((v, i) => `<div><span>${lab2[i]}</span><b>${v}</b></div>`).join("")}</div>`).join("") : '<p class="hint" style="margin:0">El cuadro no tiene índices para este caso. Los define la Comisión Técnica de Urbanismo.</p>';
      if (nota) $("idxBody").insertAdjacentHTML("afterbegin", `<p class="hint" style="margin:0 0 8px">${esc(nota)}</p>`)
   }
   ["tipo", "cat", "hab", "act", "regTipo"].forEach(id => $(id).addEventListener("input", drawLines));
   ["nvis", "antArea"].forEach(id => $(id).addEventListener("input", calc));
   $("recBody").addEventListener("click", e => { if (e.target.id === "aInfo") { $("aOv").hidden = false; $("aClose").focus() } });
   const aClose = () => { $("aOv").hidden = true; const b = $("aInfo"); b && b.focus() };
   $("aClose").addEventListener("click", aClose); $("aOv").addEventListener("click", e => { if (e.target.id === "aOv") aClose() }); $("aOv").addEventListener("keydown", e => { if (e.key === "Escape") aClose() });
   let rsT = 0;
   $("reset").addEventListener("click", () => {
      const b = $("reset"), t = $("resetT"); if (!rsT) { t.textContent = "¿Borrar todo? Toca de nuevo"; b.classList.add("warn"); rsT = setTimeout(() => { rsT = 0; t.textContent = "Nuevo proyecto"; b.classList.remove("warn") }, 3000); return }
      clearTimeout(rsT); rsT = 0; t.textContent = "Nuevo proyecto"; b.classList.remove("warn");
      $("tipo").value = "nueva"; $("regTipo").value = "nueva"; $("cat").value = ""; $("hab").value = ""; $("act").value = ""; zonaV = "";
      ["decl", "antArea", "permAnt"].forEach(id => $(id).value = ""); $("nvis").value = "1"; $("tarde").checked = false; rOver = null;
      lines = [{ c: "", q: 0 }]; mlines = []; rChk = {}; try { localStorage.removeItem("estPermisoReq") } catch (e) { }
      tCb.refresh(); zCb.refresh(); aCb.refresh(); cCb.refresh(); hCb.refresh(); gCb.refresh(); drawM(); drawLines(); proyReset(); vBorrar(); window.scrollTo({ top: 0, behavior: "smooth" })
   });
   // ===== Copiar el recibo como imagen =====
   function recImg() {
      const S = 2, W = 560, P = 28, c = document.createElement("canvas"), x = c.getContext("2d"); c.width = W * S; c.height = 3000 * S; x.scale(S, S);
      const FF = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif", RED = "#c8371e", INK = "#141414", MUTE = "#6b665f", LINE = "#dcd7cf";
      const font = (w, z) => x.font = `${w} ${z}px ${FF}`;
      const wrap = (t, mw) => { const ws = String(t).split(/\s+/), out = []; let l = ""; ws.forEach(w => { const tt = l ? l + " " + w : w; if (x.measureText(tt).width > mw && l) { out.push(l); l = w } else l = tt }); if (l) out.push(l); return out };
      x.fillStyle = "#fff"; x.fillRect(0, 0, W, 3000);
      // Encabezado
      x.fillStyle = RED; x.fillRect(0, 0, W, 86); x.fillStyle = "#fff"; font(700, 13); x.fillText("TRAMITA", P, 28);
      font(700, 21); x.fillText("Estimación del permiso de construcción", P, 54); font(400, 13); x.fillText("San Pedro Sula · Plan de Arbitrios 2026", P, 74);
      let y = 114; x.fillStyle = INK; font(700, 15);
      wrap($("stat").textContent || "", W - 2 * P).forEach(l => { x.fillText(l, P, y); y += 20 });
      const sumT = ($("pSumT") ? $("pSumT").textContent : "").split(" · ").slice(1).join(" · "); x.fillStyle = MUTE; font(400, 13);
      if (sumT) wrap(sumT, W - 2 * P).forEach(l => { x.fillText(l, P, y); y += 18 });
      x.fillText(new Date().toLocaleDateString("es-HN", { day: "numeric", month: "long", year: "numeric" }), P, y); y += 14;
      // Filas del desglose (se leen del recibo en pantalla)
      const rows = [...$("recBody").querySelectorAll("tr")];
      if (!rows.length) { y += 16; x.fillStyle = INK; font(400, 14); const cl = $("recBody").cloneNode(true); cl.querySelectorAll("button, .ib, svg").forEach(e => e.remove()); cl.querySelectorAll("p, br, div").forEach(e => e.before(" ")); wrap(cl.textContent.replace(/\s+/g, " ").trim(), W - 2 * P).forEach(l => { x.fillText(l, P, y); y += 20 }) }
      rows.forEach(r => {
         const td = r.querySelectorAll("td");
         if (r.classList.contains("t")) return;
         if (r.classList.contains("sec")) { y += 26; font(700, 11); x.fillStyle = MUTE; x.fillText(td[0].textContent.toUpperCase(), P, y); y += 8; x.fillStyle = LINE; x.fillRect(P, y, W - 2 * P, 1); y += 4; return }
         if (td.length < 2) { y += 18; font(400, 12); x.fillStyle = MUTE; wrap(td[0].innerText, W - 2 * P).forEach(l => { x.fillText(l, P, y); y += 16 }); return }
         const sm = td[0].querySelector("small"), main = (sm ? td[0].innerText.replace(sm.innerText, "") : td[0].innerText).trim(), amt = td[1].textContent.trim();
         font(700, 14); const aw = x.measureText(amt).width; y += 22; x.fillStyle = INK; x.textAlign = "right"; x.fillText(amt, W - P, y); x.textAlign = "left";
         font(400, 14); wrap(main, W - 2 * P - aw - 16).forEach((l, i) => { if (i) y += 19; x.fillText(l, P, y) });
         if (sm) { font(400, 12); x.fillStyle = MUTE; wrap(sm.innerText, W - 2 * P - aw - 16).forEach(l => { y += 16; x.fillText(l, P, y) }) }
         y += 6
      });
      // Total
      y += 18; x.fillStyle = INK; x.fillRect(P, y, W - 2 * P, 74); x.fillStyle = "#fff"; font(400, 13); x.fillText($("recLbl").textContent, P + 18, y + 26);
      font(700, 28); x.fillText($("total").textContent, P + 18, y + 60); y += 74;
      // Pie
      y += 26; x.fillStyle = MUTE; font(400, 11);
      wrap("Resultado de referencia. El monto oficial lo da la orden de pago de la Municipalidad. Calculado con Tramita.", W - 2 * P).forEach(l => { x.fillText(l, P, y); y += 15 });
      y += P - 15;
      const o = document.createElement("canvas"); o.width = W * S; o.height = Math.ceil(y * S); o.getContext("2d").drawImage(c, 0, 0); return o
   }
   // Compartir recibo como imagen: abre la lista de apps del dispositivo; si no se puede, copia o descarga
   $("copy").addEventListener("click", async () => {
      const b = $("copy"), base = "Compartir recibo"; let msg = "Recibo compartido", ok = true;
      try {
         const u = recImg().toDataURL("image/png"), bin = atob(u.split(",")[1]), arr = new Uint8Array(bin.length);
         for (let k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
         const blob = new Blob([arr], { type: "image/png" }), f = new File([blob], "Estimacion-permiso.png", { type: "image/png" });
         let hecho = false;
         if (navigator.canShare && navigator.canShare({ files: [f] })) {
            try { await navigator.share({ files: [f], title: "Estimación del permiso" }); hecho = true }
            catch (e) { if (e.name === "AbortError") return }
         }
         if (!hecho && navigator.clipboard && window.ClipboardItem) {
            try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); hecho = true; msg = "Imagen del recibo copiada" } catch (e) { }
         }
         if (!hecho) { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); msg = "Imagen del recibo descargada" }
      } catch (e) { console.error(e); ok = false; msg = "No se pudo compartir" }
      b.classList.toggle("ok", ok); b.title = msg; b.setAttribute("aria-label", msg);
      clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove("ok"); b.title = base; b.setAttribute("aria-label", base) }, 2000)
   });
   let sv = null; try { sv = JSON.parse(localStorage.getItem("estPermisoSPS2")) } catch (e) { }
   if (sv && Array.isArray(sv.lines) && sv.lines.length) { lines = sv.lines.map(l => ({ c: C8M[l.c] ? l.c : "", q: qOk(+l.q) ? +l.q : 0, t: qOk(+l.t) ? +l.t : 0, e: l.e, te: l.te }));["tipo", "regTipo", "cat", "hab", "act", "decl", "nvis", "antArea", "permAnt"].forEach(k => { if (sv[k] != null) $(k).value = sv[k] }); $("tarde").checked = !!sv.tarde; tCb.refresh(); aCb.refresh(); cCb.refresh(); hCb.refresh(); gCb.refresh(); if (sv.zona) sv.zona = String(sv.zona).replace("-ECON-", "-ECO-"); if (CMP[sv.zona]) zonaV = sv.zona; zCb.refresh(); if (Array.isArray(sv.mlines)) mlines = sv.mlines.filter(l => MUM[l.c]).map(l => ({ c: l.c, q: +l.q || 1 })) }
   else lines = [{ c: "", q: 0 }];
   drawM(); drawLines();

   // ===== Páginas =====
   let vAlAbrir = null; // el visor lo usa para recuperar el último plano la primera vez que se abre
   const showPage = p => {
      const v = p === "visor", d = p === "documentos", pr = p === "proyecto";
      $("pgVisor").hidden = !v; $("pgDocs").hidden = !d; $("pgProyecto").hidden = !pr; document.querySelector(".wrap").hidden = v || d || pr;
      document.body.classList.toggle("onVisor", v); document.body.classList.toggle("onDocs", d); document.body.classList.toggle("onProy", pr);
      document.querySelectorAll(".tabs a").forEach(a => { if (a.dataset.p === p) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current") }); $("tmBtn").classList.toggle("on", !!$("tmList").querySelector(`[data-p="${p}"]`)); tmCerrar(); if (v) { vResize(); if (vAlAbrir) vAlAbrir() }
   };
   const route = () => { const h = location.hash.slice(1); showPage(["visor", "documentos", "calculadora", "proyecto"].includes(h) ? h : "proyecto"); if (["calculadora", "proyecto"].includes(h)) scrollTo(0, 0) };
   // Menú "Más" de las pestañas (solo en teléfono)
   function tmCerrar() { $("tmList").hidden = true; $("tmBtn").setAttribute("aria-expanded", "false") }
   $("tmBtn").addEventListener("click", e => {
      e.stopPropagation(); const l = $("tmList"); if (!l.hidden) { tmCerrar(); return }
      const r = $("tmBtn").getBoundingClientRect(); l.style.top = (r.bottom + 4) + "px"; l.style.right = Math.max(8, innerWidth - r.right) + "px"; l.hidden = false; $("tmBtn").setAttribute("aria-expanded", "true")
   });
   document.addEventListener("click", e => { if (!e.target.closest(".tmenu")) tmCerrar() });
   addEventListener("scroll", tmCerrar, { passive: true }); addEventListener("resize", tmCerrar);
   addEventListener("keydown", e => { if (e.key === "Escape") tmCerrar() });
   addEventListener("hashchange", route);

   // ===== Datos del proyecto (un solo proyecto, se guarda en el dispositivo) =====
   const PK = "tramitaProyecto";
   let PJ = { eleccion: "", f: {}, cal: "", mat: [], abiertas: ["3"] };
   try { const o = JSON.parse(localStorage.getItem(PK)); if (o && typeof o === "object") PJ = Object.assign(PJ, o) } catch (e) { }
   const pSave = () => { try { localStorage.setItem(PK, JSON.stringify(PJ)) } catch (e) { } };
   const pFill = () => {
      document.querySelectorAll("[data-pf]").forEach(el => { el.value = PJ.f[el.dataset.pf] || "" });
      document.querySelectorAll('input[name="pcal"]').forEach(r => r.checked = r.value === PJ.cal);
      document.querySelectorAll("[data-pm]").forEach(c => c.checked = PJ.mat.includes(c.dataset.pm));
      pProfSum(); pFillSum();
      document.querySelectorAll(".pcol").forEach(d => d.open = (PJ.abiertas || []).includes(d.dataset.sec))
   };
   // Cuántos datos principales lleva cada sección plegable (los opcionales no cuentan)
   const pv = k => (PJ.f[k] || "").trim() !== "";
   const ESS = {
      3: [() => !!PJ.cal, () => pv("nombre"), () => pv("identidad"), () => pv("tel_casa") || pv("tel_oficina") || pv("tel_celular"), () => pv("correo"), () => pv("dir_notif"), () => PJ.cal === "Representante legal" ? pv("razon") : null],
      4: [() => pv("clave"), () => pv("area_terreno"), () => pv("dir_proyecto")],
      5: [() => pv("descripcion"), () => (PJ.mat || []).length > 0, () => pv("tiempo")],
      6: [() => pv("diseno_nombre"), () => pv("diseno_colegiado")]
   };
   const pFillSum = () => document.querySelectorAll(".pcol").forEach(d => {
      const ch = (ESS[d.dataset.sec] || []).map(f => f()).filter(v => v !== null), n = ch.filter(Boolean).length, el = d.querySelector(".pfill");
      el.textContent = !n ? "Sin llenar" : n >= ch.length ? "Completo" : `${n} de ${ch.length}`; el.classList.toggle("ok", n >= ch.length)
   });
   const pProfSum = () => document.querySelectorAll("[data-ps]").forEach(el => { const n = PJ.f[el.dataset.ps + "_nombre"]; el.textContent = n ? " · " + n : "" });
   const pListo = () => { const b = $("compat").querySelector(".badge"); return b ? (b.classList.contains("X") ? "no" : "si") : "" };
   function proyUpdate() {
      const l = pListo(), e = PJ.eleccion;
      $("pWait").hidden = l === "si" || l === "no"; $("pWait").textContent = "Completa las secciones 1 y 2 para continuar.";
      $("pDec").hidden = !(l === "si" && !e);
      $("pOpt").hidden = !(e === "calc");
      $("pExtra").hidden = e !== "full";
      $("pNext").hidden = e === "full" || e === "calc";
      $("pGo").hidden = !(l === "si" && e);
      // Resumen en la calculadora
      const u = uso();
      $("pSumT").textContent = l && u ? [isReg() ? "Regularización de " + tTxt().toLowerCase() : tTxt(), zonaV, u.name].join(" · ") + (l === "no" ? " · No viable" : "") : "Falta elegir la zonificación y el uso";
      $("pSum").classList.toggle("nv", l === "no");
      $("pCompletar").hidden = e === "full" && Object.values(PJ.f).some(v => v);
   }
   function proyReset() { PJ = { eleccion: "", f: {}, cal: "", mat: [], abiertas: ["3"] }; try { localStorage.removeItem(PK) } catch (e) { } pFill(); proyUpdate(); location.hash = "#proyecto" }
   new MutationObserver(proyUpdate).observe($("compat"), { childList: true, subtree: true });
   $("pgProyecto").addEventListener("input", e => {
      const k = e.target.dataset.pf; if (k) { PJ.f[k] = e.target.value; if (/_nombre$/.test(k)) pProfSum() }
      if (e.target.name === "pcal") PJ.cal = e.target.value;
      if (e.target.dataset.pm) PJ.mat = [...document.querySelectorAll("[data-pm]:checked")].map(c => c.dataset.pm);
      if (k || e.target.name === "pcal" || e.target.dataset.pm) { pSave(); pFillSum() }
   });
   document.querySelectorAll(".pcol").forEach(d => d.addEventListener("toggle", () => { PJ.abiertas = [...document.querySelectorAll(".pcol[open]")].map(x => x.dataset.sec); pSave() }));
   const pCompletar = () => { PJ.eleccion = "full"; pSave(); proyUpdate() };
   $("pIrCalc").addEventListener("click", () => { PJ.eleccion = "calc"; pSave(); proyUpdate() });
   $("pFull").addEventListener("click", () => { pCompletar(); setTimeout(() => $("pExtra").scrollIntoView({ behavior: "smooth", block: "start" }), 30) });
   $("pOpt").addEventListener("click", () => { pCompletar(); setTimeout(() => $("pExtra").scrollIntoView({ behavior: "smooth", block: "start" }), 30) });
   $("pCompletar").addEventListener("click", () => { pCompletar(); location.hash = "#proyecto"; setTimeout(() => $("pExtra").scrollIntoView({ block: "start" }), 60) });
   $("pReq").addEventListener("click", () => $("reqBtn").click());
   pFill(); proyUpdate();

   // ===== Documentos y enlaces =====
   const TIPO = { pdf: "PDF", doc: "Word", xls: "Excel", dwg: "DWG", img: "Imagen", web: "Sitio web" };
   const docTxt = it => '<div class="dtx"><b>' + esc(it.t) + '</b>' + (it.d ? '<span>' + esc(it.d) + '</span>' : "") + (it.fecha ? '<small>Vigente: ' + esc(it.fecha) + '</small>' : "") + '</div>';
   const DLI = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>';
   const docBtn = it => { const web = it.tipo === "web"; if (!it.url) return '<span class="dbtn off">Próximamente</span>'; if (web) return '<a class="dbtn" href="' + esc(it.url) + '" target="_blank" rel="noopener">Abrir</a>'; const dl = '<a class="dico" href="' + esc(it.url) + '" download title="Descargar" aria-label="Descargar ' + esc(it.t) + '">' + DLI + '</a>'; return '<span class="dbts">' + (it.editable ? '<button type="button" class="dbtn" data-llenar="' + esc(it.url) + '" data-t="' + esc(it.t) + '">Llenar</button>' : "") + dl + '</span>' };
   const drawDocs = () => {
      const q = norm($("dBusca").value.trim()); let n = 0;
      $("dList").innerHTML = DOCS.map(([cat, items]) => {
         const f = items.filter(it => !q || norm(it.t + " " + it.d + " " + cat).includes(q)).sort((x, y) => !!y.principal - !!x.principal); n += f.length; if (!f.length) return "";
         return '<section class="card dcat"><h2>' + esc(cat) + '</h2><ul class="dul">' + f.map(it => '<li class="ditem' + (it.url ? "" : " pend") + (it.principal ? " dprin" : "") + '"><span class="dtag">' + (it.principal ? "Principal" : it.editable ? "PDF editable" : (TIPO[it.tipo] || "Archivo")) + '</span>' + docTxt(it) + docBtn(it) + '</li>').join("") + '</ul></section>'
      }).join("");
      $("dNada").hidden = n > 0
   };
   $("dBusca").addEventListener("input", drawDocs); drawDocs();

   // ===== Llenar PDF dentro de la app (pdf.js con formularios) =====
   const PV = { V: null, viewer: null, doc: null, url: "", t: "" };
   // Mensaje de espera: si termina en "…", muestra tres puntos animados
   const carga = (el, t) => { t = t || ""; if (t.endsWith("…")) el.innerHTML = `${esc(t.slice(0, -1))}<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>`; else el.textContent = t };
   const pMsg = t => { $("pdfMsg").hidden = !t; carga($("pdfMsg"), t) };
   async function pdfInit() {
      if (PV.V) return;
      const lib = await loadPdfjs(), B = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.2.108/legacy/web/";
      if (!document.getElementById("pdfCss")) { const l = document.createElement("link"); l.id = "pdfCss"; l.rel = "stylesheet"; l.href = B + "pdf_viewer.css"; document.head.appendChild(l) }
      globalThis.pdfjsLib = lib; const V = await import(B + "pdf_viewer.mjs");
      const bus = new V.EventBus(), link = new V.PDFLinkService({ eventBus: bus });
      PV.viewer = new V.PDFViewer({ container: $("pdfBox"), viewer: $("pdfInner"), eventBus: bus, linkService: link, annotationMode: lib.AnnotationMode.ENABLE_FORMS, removePageBorders: false });
      link.setViewer(PV.viewer); PV.link = link; PV.V = V; PV.lib = lib;
      bus.on("pagesinit", () => { PV.viewer.currentScaleValue = "page-width"; pMsg("") });
   }
   async function pdfCargar() {
      pMsg("Abriendo documento…");
      if (PV.task) { PV.viewer.setDocument(null); PV.link.setDocument(null); const t = PV.task; PV.task = null; PV.doc = null; try { await t.destroy() } catch (e) { } }
      PV.task = PV.lib.getDocument({ url: PV.url, cMapUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.2.108/cmaps/", cMapPacked: true }); PV.doc = await PV.task.promise;
      try { await prellenar(PV.doc, PV.url) } catch (e) { console.error(e) }
      PV.viewer.setDocument(PV.doc); PV.link.setDocument(PV.doc, null)
   }
   // ===== Llenar los formularios con los datos del proyecto y de la calculadora =====
   // Solo se escriben las casillas con dato; lo demás queda vacío para llenarlo a mano.
   const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
   const parte = (t, n) => { t = (t || "").trim(); if (t.length <= n) return [t, ""]; const i = t.lastIndexOf(" ", n); const k = i > n * 0.6 ? i : n; return [t.slice(0, k).trim(), t.slice(k).trim()] };
   const n2 = v => v ? (Math.round(v * 100) / 100).toLocaleString("en-US") : "";
   function datosForm(url) {
      const F = PJ.f || {}, g = k => (F[k] || "").trim(), hoy = new Date(), fecha = { dia: String(hoy.getDate()), mes: MESES[hoy.getMonth()], anio: String(hoy.getFullYear()) };
      const tel = g("tel_celular") || g("tel_casa") || g("tel_oficina"), arch = url.split("/").pop();
      if (arch === "F-01.pdf") {
         const d = {
            nombre: g("nombre"), razon_social: g("razon"), rtn: g("rtn"), identidad: g("identidad"), nacionalidad: g("nacionalidad"), direccion_notificaciones: g("dir_notif"), correo: g("correo"),
            tel_casa: g("tel_casa"), tel_oficina: g("tel_oficina"), tel_celular: g("tel_celular"), area_terreno: g("area_terreno"), clave_catastral: g("clave"), descripcion: g("descripcion"), materiales: g("materiales"), tiempo_meses: g("tiempo"),
            solicitante_propietario: PJ.cal === "Propietario", solicitante_representante: PJ.cal === "Representante legal"
         };
         [d.direccion_proyecto_1, d.direccion_proyecto_2] = parte(g("dir_proyecto"), 70);
         ["losa", "lamina", "block", "prefabricado", "otros"].forEach(m => d["mat_" + m] = (PJ.mat || []).includes(m));
         ["diseno", "estructural", "electrico", "ejecucion", "vial"].forEach(r => ["nombre", "direccion", "telefono", "profesion", "colegiado"].forEach(c => d[r + "_" + c] = g(r + "_" + c)));
         // Tipo de solicitud (Art. 13): obra nueva menor o mayor de 100 m² según el área construida
         const t = tE(), sum = cs => lines.filter(l => cs.includes(l.c)).reduce((a, l) => a + (l.q || 0), 0), ARQ = ["viv", "edif", "estn", "sot", "bod", "bodm", "gas"], area = sum(ARQ);
         if (zonaV || lines.length) {
            d.obra_nueva_menor = t === "nueva" && area > 0 && area <= 100; d.obra_nueva_mayor = t === "nueva" && area > 100;
            d.ampliacion_remodelacion = ["ampliacion", "remodelacion", "cambio"].includes(t); d.obra_especial = t === "especial"; d.obras_complementarias = t === "complementaria";
            d.modificacion = t === "modificacion"; d.renovacion = t === "renovacion"; d.anteproyecto = t === "anteproyecto"; d.demolicion = t === "demolicion";
         }
         // Uso
         const h = $("cat").value === "res" ? $("hab").value : "", a = $("cat").value === "nores" && $("act").value !== "" ? ACT[+$("act").value][0] : "";
         Object.assign(d, { res_unifamiliar: h === "H1", res_bifamiliar: h === "H5", res_multifamiliar: h === "H2", res_serie: h === "H3", res_agrupacion: h === "H4", res_vis: h === "VIS",
            nores_comercial: /^C\d/.test(a), nores_servicios: /^S\d/.test(a), nores_almacenamiento: a === "LOG", nores_industria: /^I\d/.test(a), nores_turistico: a === "TUR", nores_equipamiento: ["EDU", "SAN", "CUL", "INST", "FUN", "VER", "TRANS", "DEP"].includes(a) });
         // Obras complementarias y áreas, tomadas de las líneas de obra
         const cer = sum(["cer", "cerm"]), tec = sum(["cubl", "cubc", "cubll"]), dem = sum(["dem"]), mur = sum(["muro"]), cis = sum(["cis"]), pav = sum(["pav"]);
         Object.assign(d, { c_cerco: cer > 0, cerco_area: n2(cer), c_techo: tec > 0, techo_area: n2(tec), c_demolicion: dem > 0, demolicion_area: n2(dem), c_muro: mur > 0, muro_volumen: n2(mur), c_cisterna: cis > 0, cisterna_volumen: n2(cis), fundicion_area: n2(pav) });
         const sot = sum(["sot"]), niv = area - sot, ex = lines.filter(l => l.c === "viv" && l.t).reduce((x, l) => x + l.t, 0);
         Object.assign(d, { t_sotanos_nuevo_m2: n2(sot), t_sotanos_total_m2: n2(sot), t_niveles_exist_m2: n2(ex), t_niveles_nuevo_m2: n2(niv), t_niveles_total_m2: n2(niv + ex), t_total_exist_m2: n2(ex), t_total_nuevo_m2: n2(area), t_total_total_m2: n2(area + ex) });
         const decl = parseFloat(($("decl").value || "").replace(/,/g, "")) || 0, tab = lines.filter(l => C8M[l.c] && l.q > 0 && !C8M[l.c][4]).reduce((x, l) => x + l.q * rate(l), 0);
         const sinL = v => L(v).slice(2); d.costo = decl > 0 ? sinL(decl) : tab > 0 ? sinL(tab) : ""; // el formulario ya trae "L."
         return d;
      }
      if (arch === "Declaracion-Jurada-Responsabilidad-Profesionales.pdf") return { propietario: g("nombre"), clave_catastral: g("clave"), ...fecha };
      if (arch === "Declaracion-Jurada-Guia-Ambiental.pdf") return { propietario_nombre: g("nombre"), propietario_identidad: g("identidad"), catastro: g("clave"), propietario_telefono: tel, constructor_nombre: g("ejecucion_nombre"), constructor_telefono: g("ejecucion_telefono"), constructor_profesion: g("ejecucion_profesion"), constructor_colegiacion: g("ejecucion_colegiado"), ...fecha };
      if (arch === "Declaracion-Jurada-Promesa-Venta.pdf") return { clave_catastral: g("clave"), ...fecha };
      if (arch === "Autorizacion-Vecinos.pdf") { const [o1, r] = parte(g("descripcion"), 90), [o2, o3] = parte(r, 90); return { autorizado_nombre: g("nombre"), autorizado_identidad: g("identidad"), obra_1: o1, obra_2: o2, obra_3: o3, obra_clave_catastral: g("clave"), ...fecha } }
      return null;
   }
   async function prellenar(doc, url) {
      const d = datosForm(url); if (!d) return; const fo = await doc.getFieldObjects(); if (!fo) return; let n = 0;
      for (const [k, v] of Object.entries(d)) { if (v === "" || v === false || v == null || !fo[k]) continue; fo[k].forEach(o => doc.annotationStorage.setValue(o.id, { value: v })); n++ }
      PV.prell = n;
   }
   async function pdfAbrir(url, t) {
      PV.url = url; PV.t = t; $("pdfT").textContent = t; $("pdfOv").hidden = false; document.body.classList.add("noScroll");
      try { await pdfInit(); await pdfCargar() } catch (e) { console.error(e); pMsg("No se pudo abrir el documento. Revisa tu conexión a internet. Si sigue sin abrir, cierra y usa el botón Descargar.") }
   }
   const pdfCerrar = () => { $("pdfOv").hidden = true; document.body.classList.remove("noScroll") };
   $("dList").addEventListener("click", e => { const b = e.target.closest("[data-llenar]"); if (b) pdfAbrir(b.dataset.llenar, b.dataset.t) });
   $("pdfCerrar").addEventListener("click", pdfCerrar);
   addEventListener("keydown", e => { if (e.key === "Escape" && !$("pdfOv").hidden) pdfCerrar() });
   $("pdfMas").addEventListener("click", () => { if (PV.viewer) PV.viewer.currentScale = Math.min(4, PV.viewer.currentScale * 1.2) });
   $("pdfMenos").addEventListener("click", () => { if (PV.viewer) PV.viewer.currentScale = Math.max(0.3, PV.viewer.currentScale / 1.2) });
   addEventListener("resize", () => { if (PV.viewer && !$("pdfOv").hidden && PV.viewer.currentScaleValue === "page-width") PV.viewer.currentScaleValue = "page-width" });
   $("pdfLimpiar").addEventListener("click", async () => { if (!PV.doc) return; if ($("pdfLimpiar").dataset.ok !== "1") { $("pdfLimpiar").dataset.ok = "1"; $("pdfLimpiar").textContent = "¿Borrar todo?"; setTimeout(() => { $("pdfLimpiar").dataset.ok = ""; $("pdfLimpiar").textContent = "Limpiar" }, 3000); return } $("pdfLimpiar").dataset.ok = ""; $("pdfLimpiar").textContent = "Limpiar"; try { await pdfCargar() } catch (e) { pMsg("No se pudo limpiar el documento.") } });
   // Imprimir: cada página se dibuja como imagen con lo escrito, así el resultado ya no es editable.
   $("pdfImprimir").addEventListener("click", async () => {
      if (!PV.doc) return; const b = $("pdfImprimir"), box = $("printBox"); b.disabled = true; carga(b, "Preparando…");
      try {
         box.innerHTML = ""; let w0 = 612, h0 = 792;
         for (let i = 1; i <= PV.doc.numPages; i++) {
            const page = await PV.doc.getPage(i), v1 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: Math.min(3, 2400 / Math.max(v1.width, v1.height)) });
            if (i === 1) { w0 = v1.width; h0 = v1.height }
            const c = document.createElement("canvas"); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height); const cx = c.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, c.width, c.height);
            await page.render({ canvasContext: cx, viewport: vp, intent: "print", annotationMode: PV.lib.AnnotationMode.ENABLE_STORAGE, printAnnotationStorage: PV.doc.annotationStorage.print }).promise;
            const img = new Image(); img.src = c.toDataURL("image/jpeg", 0.92); img.alt = ""; await img.decode(); box.appendChild(img)
         }
         let st = document.getElementById("printPage"); if (!st) { st = document.createElement("style"); st.id = "printPage"; document.head.appendChild(st) }
         st.textContent = "@page{size:" + w0 + "pt " + h0 + "pt;margin:0}";
         const tituloAnt = document.title; document.title = PV.url.split("/").pop().replace(/\.pdf$/i, "") + "-lleno";
         document.body.classList.add("printing");
         const fin = () => { document.body.classList.remove("printing"); box.innerHTML = ""; document.title = tituloAnt; removeEventListener("afterprint", fin) };
         addEventListener("afterprint", fin); setTimeout(() => window.print(), 50)
      } catch (e) { console.error(e); pMsg("No se pudo preparar la impresión.") }
      finally { b.disabled = false; b.textContent = "Imprimir" }
   });


   // ===== Visor de planos =====
   const CV = { mode: "cad", pdf: null, page: 1, pages: 0, ps: {}, bmp: null, pw: 0, ph: 0, calF: null, L: new Map(), blocks: new Map(), texts: [], closed: [], grid: new Map(), cell: 1, ox: 0, oy: 0, s: 1, tx: 0, ty: 0, tool: "pan", cur: [], meas: [], sel: -1, hov: null, pickHov: null, f: 1, deg: false, loaded: false, ins: 0, n: 0 };
   let vGT = 0, vListo = false; // guardado de mediciones (ver vGuardar)
   const cvs = $("cv"), ctx = cvs.getContext("2d");
   const ACI = { 1: "#ff3b30", 2: "#ffd60a", 3: "#30d158", 4: "#64d2ff", 5: "#3b82f6", 6: "#ff4fd8", 7: "#e9ecef", 8: "#8e8e93", 9: "#c7c7cc", 250: "#4a4a4a", 251: "#5f5f5f", 252: "#7a7a7a", 253: "#969696", 254: "#bdbdbd", 255: "#e0e0e0" };
   const aci = i => { i = Math.abs(+i || 7); return ACI[i] || `hsl(${(i * 137) % 360} 65% 62%)` };
   const UNITS = { 1: .0254, 2: .3048, 4: .001, 5: .01, 6: 1 };
   const UNAME = { "1": "metros", "0.01": "centímetros", "0.001": "milímetros", "0.3048": "pies", "0.0254": "pulgadas" };
   // Unidades del dibujo: en qué unidad se dibujó el plano (los resultados siempre salen en metros)
   const uCb = combo($("vUnitsCb"), () => [...$("vUnits").options].map(o => ({ v: o.value, t: o.text })), () => $("vUnits").value, v => { $("vUnits").value = v; $("vUnits").dispatchEvent(new Event("input")) }, "m", "¿En qué unidad está dibujado el plano?", true), scCb = selCombo("vScaleCb", "vScale", "1:100", null, true);
   const PT = 0.0254 / 72;// metros por punto de PDF a escala 1:1
   const curF = () => CV.mode === "pdf" ? (CV.ps[CV.page] || PT * 100) : CV.f;
   const fOf = m => m.page ? (CV.ps[m.page] || PT * 100) : CV.f;
   $("vUnits").addEventListener("input", () => { const v = $("vUnits").value; if (v === "cal") { if (CV.calF) CV.f = CV.calF; else { $("vUnits").value = String(CV.f); uCb.refresh() } } else CV.f = +v; vList(); vDraw() });
   $("vScale").addEventListener("input", () => { const v = $("vScale").value; if (v === "cal") { if (CV.calP && CV.calP[CV.page]) CV.ps[CV.page] = CV.calP[CV.page]; else { scSync() } } else CV.ps[CV.page] = PT * (+v); vList(); vDraw(); infoTxt() });
   const scSync = () => {
      const f = CV.ps[CV.page] || PT * 100, n = f / PT, o = [...$("vScale").options].find(x => x.value !== "cal" && Math.abs(+x.value - n) < 0.05); $("vScale").value = o ? o.value : "cal";
      const oc = $("vScale").querySelector('option[value="cal"]'); oc.textContent = o ? "Calibrada" : `Calibrada (≈1:${Math.round(n)})`; scCb.refresh()
   };
   const fmt = n => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
   const cleanTxt = s => String(s || "").replace(/\\P/g, " ").replace(/\\[A-Za-z][^;\\]*;/g, "").replace(/\\[~ ]/g, " ").replace(/[{}]/g, "").replace(/%%[cC]/g, "Ø").replace(/%%[dD]/g, "°").replace(/%%[pP]/g, "±").trim();

   // --- Lector DXF propio ---
   function parseDXF(txt) {
      const ln = txt.split(/\r\n|\r|\n/), recs = []; let r = null;
      for (let i = 0; i + 1 < ln.length; i += 2) { const c = parseInt(ln[i], 10), v = ln[i + 1]; if (isNaN(c)) continue; if (c === 0) { r = { t: v.trim(), g: [] }; recs.push(r) } else if (r) r.g.push([c, v]) }
      const M = { layers: new Map(), blocks: new Map(), ents: [], ins: 0, deg: true }; let sec = "", blk = null, poly = null, secName = false;
      const num = (g, c, d = 0) => { const x = g.find(p => p[0] === c); return x ? parseFloat(x[1]) : d };
      const str = (g, c, d = "") => { const x = g.find(p => p[0] === c); return x ? x[1].trim() : d };
      for (const rc of recs) {
         const { t, g } = rc;
         if (t === "SECTION") { sec = str(g, 2); if (sec === "HEADER") for (let k = 0; k < g.length; k++)if (g[k][0] === 9 && g[k][1].trim() === "$INSUNITS" && g[k + 1]) M.ins = parseInt(g[k + 1][1]); continue } if (t === "ENDSEC") { sec = ""; continue }
         if (sec === "HEADER") { for (let k = 0; k < g.length; k++)if (g[k][0] === 9 && g[k][1].trim() === "$INSUNITS" && g[k + 1]) M.ins = parseInt(g[k + 1][1]); continue }
         if (sec === "TABLES") { if (t === "LAYER") { const c = num(g, 62, 7); M.layers.set(str(g, 2), { color: Math.abs(c) || 7, on: c >= 0 && !(num(g, 70) & 1) }) } continue }
         if (sec === "BLOCKS") { if (t === "BLOCK") { blk = { base: [num(g, 10), num(g, 20)], ents: [] }; M.blocks.set(str(g, 2), blk); continue } if (t === "ENDBLK") { blk = null; continue } }
         if (sec !== "BLOCKS" && sec !== "ENTITIES") continue;
         const tgt = blk ? blk.ents : M.ents;
         if (t === "VERTEX" && poly) { if (!(num(g, 70) & 16)) poly.pts.push([num(g, 10), num(g, 20), num(g, 42)]); continue }
         if (t === "SEQEND") { if (poly) { tgt.push(poly); poly = null } continue }
         const e = normDXF(t, g, num, str); if (!e) continue; if (t === "POLYLINE") { poly = e; continue } tgt.push(e)
      }
      return M
   }
   function normDXF(t, g, num, str) {
      const base = { type: t, layer: str(g, 8, "0"), color: g.some(p => p[0] === 62) ? num(g, 62) : undefined, neg: num(g, 230, 1) < 0 };
      switch (t) {
         case "LINE": return { ...base, p1: [num(g, 10), num(g, 20)], p2: [num(g, 11), num(g, 21)] };
         case "LWPOLYLINE": { const pts = []; for (const [c, v] of g) { if (c === 10) pts.push([parseFloat(v), 0, 0]); else if (c === 20 && pts.length) pts[pts.length - 1][1] = parseFloat(v); else if (c === 42 && pts.length) pts[pts.length - 1][2] = parseFloat(v) } return { ...base, type: "LWPOLYLINE", pts, closed: !!(num(g, 70) & 1) } }
         case "POLYLINE": { const f = num(g, 70); if (f & (16 | 64)) return null; return { ...base, type: "LWPOLYLINE", pts: [], closed: !!(f & 1) } }
         case "ARC": return { ...base, c: [num(g, 10), num(g, 20)], r: num(g, 40), a0: num(g, 50) * Math.PI / 180, a1: num(g, 51) * Math.PI / 180 };
         case "CIRCLE": return { ...base, c: [num(g, 10), num(g, 20)], r: num(g, 40) };
         case "ELLIPSE": return { ...base, c: [num(g, 10), num(g, 20)], maj: [num(g, 11), num(g, 21)], ratio: num(g, 40, 1), a0: num(g, 41), a1: num(g, 42, Math.PI * 2) };
         case "SPLINE": { const cp = [], fp = []; for (const [c, v] of g) { if (c === 10) cp.push([parseFloat(v), 0]); else if (c === 20 && cp.length) cp[cp.length - 1][1] = parseFloat(v); else if (c === 11) fp.push([parseFloat(v), 0]); else if (c === 21 && fp.length) fp[fp.length - 1][1] = parseFloat(v) } return { ...base, pts: fp.length > 1 ? fp : cp, closed: !!(num(g, 70) & 1) } }
         case "TEXT": case "ATTDEF": return t === "ATTDEF" ? null : { ...base, type: "TEXT", p: [num(g, 10), num(g, 20)], h: num(g, 40, 1), rot: num(g, 50) * Math.PI / 180, s: str(g, 1) };
         case "MTEXT": { let s = ""; for (const [c, v] of g) if (c === 3) s += v; s += str(g, 1); const dx = num(g, 11, 1), dy = num(g, 21, 0); return { ...base, type: "TEXT", p: [num(g, 10), num(g, 20)], h: num(g, 40, 1), rot: g.some(p => p[0] === 50) ? num(g, 50) * Math.PI / 180 : Math.atan2(dy, dx), s: cleanTxt(s) } }
         case "INSERT": return { ...base, name: str(g, 2), p: [num(g, 10), num(g, 20)], sx: num(g, 41, 1), sy: num(g, 42, 1), rot: num(g, 50) * Math.PI / 180, cols: Math.max(1, num(g, 70, 1)), rows: Math.max(1, num(g, 71, 1)), cs: num(g, 44), rs: num(g, 45) };
         case "DIMENSION": return { ...base, type: "INSERT", name: str(g, 2), p: [0, 0], sx: 1, sy: 1, rot: 0, cols: 1, rows: 1, cs: 0, rs: 0 };
         case "SOLID": case "TRACE": case "3DFACE": { const p = [[num(g, 10), num(g, 20)], [num(g, 11), num(g, 21)], [num(g, 13), num(g, 23)], [num(g, 12), num(g, 22)]]; if (t === "3DFACE") [p[2], p[3]] = [p[3], p[2]]; return { ...base, type: "LWPOLYLINE", pts: p.map(q => [q[0], q[1], 0]), closed: true, solid: true } }
         default: return null
      }
   }

   // --- Datos que entrega LibreDWG (DWG) ---
   let LIB = null, LIBERR = [];
   async function loadLib() {
      if (LIB) return LIB; LIBERR = [];
      for (const V of ["0.9.0", "0.7.15"]) {
         const B = `https://cdn.jsdelivr.net/npm/@mlightcad/libredwg-web@${V}/`; let m;
         try { m = await import(B + "dist/libredwg-web.js") } catch (e) { LIBERR.push(`${V} import: ${e.message || e}`); continue }
         const C = m.LibreDwg || (m.default && m.default.LibreDwg); if (!C) { LIBERR.push(`${V}: sin LibreDwg`); continue }
         for (const arg of [undefined, B + "wasm/", B + "wasm"]) { try { const lib = await (arg === undefined ? C.create() : C.create(arg)); if (lib) { LIB = { lib, T: m.Dwg_File_Type || { DWG: 0, DXF: 1 }, V }; return LIB } } catch (e) { LIBERR.push(`${V} create(${arg === undefined ? "" : "ruta"}): ${e.message || e}`) } }
      }
      throw new Error(LIBERR.join(" · "))
   }
   const P2 = p => p ? [+(p.x ?? p[0] ?? 0), +(p.y ?? p[1] ?? 0)] : [0, 0];
   function fromLibre(db) {
      const M = { layers: new Map(), blocks: new Map(), ents: [], ins: 0, deg: false };
      const ents = (db.entities || []).filter(e => !e.isInPaperSpace);
      const scan = a => a.some(e => (e.type === "ARC" && (Math.abs(e.startAngle) > 6.3 || Math.abs(e.endAngle) > 6.3)));
      const brs = (db.tables && db.tables.BLOCK_RECORD && db.tables.BLOCK_RECORD.entries) || [];
      M.deg = scan(ents) || brs.some(b => scan(b.entities || []));
      for (const l of (db.tables && db.tables.LAYER && db.tables.LAYER.entries) || []) { const c = l.colorIndex ?? l.color ?? 7; M.layers.set(l.name, { color: Math.abs(c) || 7, on: c >= 0 && !l.off && !l.frozen && !((l.flag ?? l.flags ?? 0) & 1) }) }
      for (const b of brs) { if (!b.name || /^\*(model|paper)_space/i.test(b.name)) continue; M.blocks.set(b.name, { base: P2(b.basePoint), ents: (b.entities || []).map(e => normLibre(e, M.deg)).filter(Boolean) }) }
      M.ents = ents.map(e => normLibre(e, M.deg)).filter(Boolean);
      const h = db.header || {}; M.ins = +(h.INSUNITS ?? h.insUnits ?? h.$INSUNITS ?? h.insunits ?? 0); return M
   }
   function normLibre(e, deg) {
      const A = a => (+a || 0) * (deg ? Math.PI / 180 : 1);
      const base = { type: e.type, layer: e.layer || "0", color: e.colorIndex === 256 ? undefined : e.colorIndex, neg: e.extrusionDirection && e.extrusionDirection.z < 0 };
      const vx = v => { const p = v.point || v.location || v; return [+(p.x || 0), +(p.y || 0), +(v.bulge || 0)] };
      switch (e.type) {
         case "LINE": return { ...base, p1: P2(e.startPoint), p2: P2(e.endPoint) };
         case "LWPOLYLINE": return { ...base, pts: (e.vertices || []).map(vx), closed: !!((e.flag || 0) & 1 || e.closed) };
         case "POLYLINE": case "POLYLINE2D": case "POLYLINE_2D": case "POLYLINE3D": case "POLYLINE_3D": return { ...base, type: "LWPOLYLINE", pts: (e.vertices || []).map(vx), closed: !!(((e.flag ?? e.flags) || 0) & 1 || e.closed) };
         case "ARC": return { ...base, c: P2(e.center), r: +e.radius, a0: A(e.startAngle), a1: A(e.endAngle) };
         case "CIRCLE": return { ...base, c: P2(e.center), r: +e.radius };
         case "ELLIPSE": return { ...base, c: P2(e.center), maj: P2(e.majorAxisEndPoint || e.majorAxis), ratio: +(e.axisRatio ?? e.ratio ?? 1), a0: +(e.startAngle || 0), a1: +(e.endAngle ?? Math.PI * 2) };
         case "SPLINE": { const fp = (e.fitPoints || []).map(P2), cp = (e.controlPoints || []).map(P2); return { ...base, pts: fp.length > 1 ? fp : cp, closed: !!((e.flag || 0) & 1) } }
         case "TEXT": return { ...base, p: P2(e.startPoint || e.insertionPoint), h: +(e.textHeight || e.height || 1), rot: A(e.rotation), s: e.text };
         case "MTEXT": return { ...base, type: "TEXT", p: P2(e.insertionPoint), h: +(e.textHeight || e.height || 1), rot: e.direction ? Math.atan2(e.direction.y || 0, e.direction.x || 1) : A(e.rotation), s: cleanTxt(e.text) };
         case "INSERT": return { ...base, name: e.name, p: P2(e.insertionPoint), sx: +(e.xScale || 1), sy: +(e.yScale || 1), rot: A(e.rotation), cols: Math.max(1, e.columnCount || 1), rows: Math.max(1, e.rowCount || 1), cs: +(e.columnSpacing || 0), rs: +(e.rowSpacing || 0) };
         case "DIMENSION": return e.name || e.blockName ? { ...base, type: "INSERT", name: e.name || e.blockName, p: [0, 0], sx: 1, sy: 1, rot: 0, cols: 1, rows: 1, cs: 0, rs: 0 } : null;
         default: return null
      }
   }

   // --- Geometría ---
   const arcPts = (c, r, a0, a1) => { let sw = a1 - a0; while (sw <= 0) sw += Math.PI * 2; const n = Math.max(8, Math.min(180, Math.ceil(sw / (Math.PI / 90)))); const o = []; for (let i = 0; i <= n; i++) { const a = a0 + sw * i / n; o.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]) } return o };
   // Punto medio de un tramo curvo de polilínea (bulge)
   function bulgeMid(p, q, b) { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy); if (d < 1e-12) return [p[0], p[1]]; const th = 4 * Math.atan(b), h = (d / 2) / Math.tan(th / 2), cx = (p[0] + q[0]) / 2 - h * dy / d, cy = (p[1] + q[1]) / 2 + h * dx / d, R = Math.hypot(p[0] - cx, p[1] - cy), a = Math.atan2(p[1] - cy, p[0] - cx) + th / 2; return [cx + R * Math.cos(a), cy + R * Math.sin(a)] }
   function bulgePts(pts, closed) {
      const o = [], n = pts.length; for (let i = 0; i < n; i++) {
         const p = pts[i]; o.push([p[0], p[1]]); if (!closed && i === n - 1) break; const q = pts[(i + 1) % n], b = p[2] || 0; if (Math.abs(b) < 1e-9) continue;
         const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy); if (d < 1e-12) continue; const th = 4 * Math.atan(b), h = (d / 2) / Math.tan(th / 2), cx = (p[0] + q[0]) / 2 - h * dy / d, cy = (p[1] + q[1]) / 2 + h * dx / d, R = Math.hypot(p[0] - cx, p[1] - cy), a0 = Math.atan2(p[1] - cy, p[0] - cx), k = Math.max(2, Math.ceil(Math.abs(th) / (Math.PI / 72)));
         for (let j = 1; j < k; j++) { const a = a0 + th * j / k; o.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]) }
      } return o
   }
   const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
   const tp = (M, p) => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]];
   function shapes(e) {// devuelve [{pts,closed}] en coordenadas del bloque
      const mir = p => e.neg ? [-p[0], p[1], p[2]] : p;
      switch (e.type) {
         case "LINE": { const a = mir(e.p1), b = mir(e.p2); return [{ pts: [a, b], closed: false, v: [a, b], m: [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]] }] }
         case "LWPOLYLINE": { if (e.pts.length < 2) return []; const P = e.pts.map(mir); let ea; if (e.closed) { let a = 0; const n = P.length; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; const b = p[2] || 0; if (Math.abs(b) > 1e-9) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), th = 4 * Math.atan(b), R = d / (2 * Math.sin(th / 2)); a += R * R * (th - Math.sin(th)) } } ea = Math.abs(a) / 2; if (e.neg) ea = Math.abs(ea) } const n = P.length, mids = []; for (let i = 0; i < (e.closed ? n : n - 1); i++) { const a = P[i], b = P[(i + 1) % n], g = a[2] || 0; mids.push(Math.abs(g) < 1e-9 ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : bulgeMid(a, b, g)) } return [{ pts: bulgePts(P, e.closed), closed: e.closed, ea, v: P.map(q => [q[0], q[1]]), m: mids }] }
         case "ARC": { let p = arcPts(e.c, e.r, e.a0, e.a1); if (e.neg) p = p.map(q => [-q[0], q[1]]); return [{ pts: p, closed: false, v: [p[0], p[p.length - 1]], m: [p[Math.floor(p.length / 2)]], c: mir(e.c), r: e.r, k: p.length % 2 === 1 }] }
         case "CIRCLE": { let p = arcPts(e.c, e.r, 0, Math.PI * 2); p.pop(); if (e.neg) p = p.map(q => [-q[0], q[1]]); return [{ pts: p, closed: true, ea: Math.PI * e.r * e.r, v: [], m: [], c: mir(e.c), r: e.r }] }
         case "ELLIPSE": { const [mx, my] = e.maj, ma = Math.hypot(mx, my), ang = Math.atan2(my, mx), mi = ma * e.ratio; let sw = e.a1 - e.a0; while (sw <= 0) sw += Math.PI * 2; const n = Math.max(8, Math.ceil(sw / (Math.PI / 24))), o = []; for (let i = 0; i <= n; i++) { const t = e.a0 + sw * i / n, x = ma * Math.cos(t), y = mi * Math.sin(t); o.push([e.c[0] + x * Math.cos(ang) - y * Math.sin(ang), e.c[1] + x * Math.sin(ang) + y * Math.cos(ang)]) } const cl = Math.abs(sw - Math.PI * 2) < 1e-6; if (cl) o.pop(); return [{ pts: o, closed: cl, v: cl ? [] : [o[0], o[o.length - 1]], m: [], c: e.c }] }
         case "SPLINE": return e.pts.length > 1 ? [{ pts: e.pts, closed: e.closed, v: e.closed ? [] : [e.pts[0], e.pts[e.pts.length - 1]], m: [] }] : [];
         default: return []
      }
   }
   function build(M) {
      CV.L = new Map(); CV.texts = []; CV.closed = []; snapReset(); CV.blocks = M.blocks; CV.n = 0;
      const lay = n => { if (!CV.L.has(n)) { const d = M.layers.get(n) || { color: 7, on: true }; CV.L.set(n, { color: d.color, on: d.on, groups: new Map(), count: 0 }) } return CV.L.get(n) };
      const raw = [];// [layer,color,pts,closed,solid]
      const walk = (ents, T, depth, iL, iC) => {
         for (const e of ents) {
            if (CV.n > 400000) return;
            const L0 = (e.layer === "0" && iL) ? iL : e.layer; const C0 = e.color === 0 ? iC : e.color;
            if (e.type === "INSERT") {
               const b = M.blocks.get(e.name); if (!b || depth > 10) continue;
               for (let i = 0; i < e.cols; i++)for (let j = 0; j < e.rows; j++) {
                  const c = Math.cos(e.rot), s = Math.sin(e.rot);
                  const lx = i * e.cs, ly = j * e.rs; const Ti = [c * e.sx, s * e.sx, -s * e.sy, c * e.sy, e.p[0] + c * lx - s * ly, e.p[1] + s * lx + c * ly];
                  const B = [1, 0, 0, 1, -b.base[0], -b.base[1]]; walk(b.ents, mul(T, mul(Ti, B)), depth + 1, L0, C0)
               } continue
            }
            if (e.type === "TEXT") { if (!e.s) continue; const p = tp(T, e.p), sc = Math.hypot(T[0], T[1]); CV.texts.push({ L: L0, c: C0, p, h: e.h * sc, rot: e.rot + Math.atan2(T[1], T[0]), s: e.s }); continue }
            for (const sh of shapes(e)) { const pts = sh.pts.map(p => tp(T, p)), det = Math.abs(T[0] * T[3] - T[1] * T[2]); CV.n += pts.length; raw.push([L0, C0, pts, sh.closed, sh.ea != null ? sh.ea * det : null, { v: (sh.v || []).map(p => tp(T, p)), m: (sh.m || []).map(p => tp(T, p)), c: sh.c ? tp(T, sh.c) : null, r: sh.r ? sh.r * Math.sqrt(det) : 0 }]) }
         }
      };
      walk(M.ents, [1, 0, 0, 1, 0, 0], 0, null, undefined);
      // límites robustos
      const xs = [], ys = []; const step = Math.max(1, Math.floor(CV.n / 40000)); let k = 0;
      for (const r of raw) for (const p of r[2]) { if (k++ % step === 0) { xs.push(p[0]); ys.push(p[1]) } }
      if (!xs.length) throw new Error("El plano no tiene geometría visible en el espacio modelo.");
      xs.sort((a, b) => a - b); ys.sort((a, b) => a - b); const q = (a, f) => a[Math.min(a.length - 1, Math.max(0, Math.floor(f * (a.length - 1))))];
      const lo = xs.length > 5000 ? .002 : 0, hi = 1 - lo, px = (q(xs, hi) - q(xs, lo)) * .02 || 1, py = (q(ys, hi) - q(ys, lo)) * .02 || 1; const x0 = q(xs, lo) - px, x1 = q(xs, hi) + px, y0 = q(ys, lo) - py, y1 = q(ys, hi) + py; CV.bb = [x0, y0, x1, y1]; CV.ox = x0; CV.oy = y0;
      CV.cell = Math.max(x1 - x0, y1 - y0, 1e-6) / 300;
      const gk = (x, y) => Math.floor(x / CV.cell) + "," + Math.floor(y / CV.cell);
      const put = (G, p, lim) => { const k = gk(p[0], p[1]); let a = G.get(k); if (!a) G.set(k, a = []); if (a.length < lim) a.push(p) };
      const SG = CV.segs, addSeg = (a, b) => { const i = SG.length; SG.push(a[0], a[1], b[0], b[1]); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.min(2000, Math.ceil(L / (CV.cell * .5)) + 1), ks = new Set(); for (let j = 0; j <= n; j++) { const t = j / n; ks.add(gk(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) } for (const k of ks) { let c = CV.gs.get(k); if (!c) CV.gs.set(k, c = []); if (c.length < 300) c.push(i) } };
      for (const [Ln, C, pts, cl, ea, mt] of raw) {
         const L = lay(Ln); L.count++; const col = C == null || C === 256 ? null : C; const key = col == null ? "L" : String(col); let gp = L.groups.get(key); if (!gp) L.groups.set(key, gp = new Path2D());
         gp.moveTo(pts[0][0] - CV.ox, pts[0][1] - CV.oy); for (let i = 1; i < pts.length; i++)gp.lineTo(pts[i][0] - CV.ox, pts[i][1] - CV.oy); if (cl) gp.closePath();
         for (const p of mt.v) put(CV.grid, p, 60); for (const p of mt.m) put(CV.gm, p, 60); if (mt.c) { const c = [mt.c[0], mt.c[1], mt.r], i0 = Math.floor((c[0] - c[2]) / CV.cell), i1 = Math.floor((c[0] + c[2]) / CV.cell), j0 = Math.floor((c[1] - c[2]) / CV.cell), j1 = Math.floor((c[1] + c[2]) / CV.cell); if ((i1 - i0 + 1) * (j1 - j0 + 1) <= 64) { for (let i = i0; i <= i1; i++)for (let j = j0; j <= j1; j++) { const k = i + "," + j; let a = CV.gc.get(k); if (!a) CV.gc.set(k, a = []); if (a.length < 60) a.push(c) } } else put(CV.gc, c, 60) }
         if (CV.segs.length < 2400000) { for (let i = 0; i < pts.length - 1; i++) addSeg(pts[i], pts[i + 1]); if (cl && pts.length > 2) addSeg(pts[pts.length - 1], pts[0]) }
         if (cl && pts.length > 2) {
            let a = 0, mnx = 1e300, mny = 1e300, mxx = -1e300, mxy = -1e300; for (let i = 0; i < pts.length; i++) { const p = pts[i], n = pts[(i + 1) % pts.length]; a += p[0] * n[1] - n[0] * p[1]; if (p[0] < mnx) mnx = p[0]; if (p[0] > mxx) mxx = p[0]; if (p[1] < mny) mny = p[1]; if (p[1] > mxy) mxy = p[1] }
            CV.closed.push({ L: Ln, pts, area: ea ?? Math.abs(a) / 2, bb: [mnx, mny, mxx, mxy] })
         }
      }
      for (const t of CV.texts) lay(t.L);
      CV.loaded = true
   }

   // --- Vista ---
   let dpr = 1;
   function vResize() { const r = $("vCan").getBoundingClientRect(); dpr = window.devicePixelRatio || 1; cvs.width = Math.max(1, r.width * dpr); cvs.height = Math.max(1, r.height * dpr); vDraw() }
   const vro = new ResizeObserver(() => { if (!$("pgVisor").hidden) vResize() }); vro.observe($("vCan"));
   const W2S = p => [(p[0] - CV.ox) * CV.s + CV.tx, -(p[1] - CV.oy) * CV.s + CV.ty];
   const S2W = (x, y) => [(x - CV.tx) / CV.s + CV.ox, -(y - CV.ty) / CV.s + CV.oy];
   function vFit() {
      if (!CV.loaded) return; const r = $("vCan").getBoundingClientRect(), [x0, y0, x1, y1] = CV.bb, w = Math.max(x1 - x0, 1e-9), h = Math.max(y1 - y0, 1e-9);
      CV.s = Math.min(r.width / w, r.height / h) * .92; CV.tx = (r.width - w * CV.s) / 2; CV.ty = r.height - (r.height - h * CV.s) / 2; vDraw()
   }
   let raf = 0; const vDraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint() }) };
   function paint() {
      const W = cvs.width / dpr, H = cvs.height / dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#15171a"; ctx.fillRect(0, 0, W, H); if (!CV.loaded) return;
      if (CV.mode === "pdf" && CV.bmp) { const [x, y] = W2S([0, CV.ph]); ctx.fillStyle = "#fff"; ctx.fillRect(x, y, CV.pw * CV.s, CV.ph * CV.s); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(CV.bmp, x, y, CV.pw * CV.s, CV.ph * CV.s) }
      ctx.setTransform(dpr * CV.s, 0, 0, -dpr * CV.s, dpr * CV.tx, dpr * CV.ty); ctx.lineWidth = 1 / CV.s; ctx.lineJoin = "round";
      for (const L of CV.L.values()) { if (!L.on) continue; for (const [k, gp] of L.groups) { ctx.strokeStyle = aci(k === "L" ? L.color : +k); ctx.stroke(gp) } }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      let nt = 0; for (const t of CV.texts) {
         const L = CV.L.get(t.L); if (!L || !L.on) continue; const px = t.h * CV.s; if (px < 6 || px > 400) continue; if (++nt > 4000) break; const [x, y] = W2S(t.p); if (x < -500 || y < -200 || x > W + 500 || y > H + 200) continue;
         ctx.save(); ctx.translate(x, y); ctx.rotate(-t.rot); ctx.fillStyle = aci(t.c == null || t.c === 256 ? L.color : t.c); ctx.font = `${px}px system-ui,sans-serif`; ctx.fillText(t.s, 0, 0); ctx.restore()
      }
      // polilínea bajo el cursor
      if (CV.tool === "pick" && CV.pickHov) { ctx.beginPath(); CV.pickHov.pts.forEach((p, i) => { const [x, y] = W2S(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }); ctx.closePath(); ctx.fillStyle = CV.comp && CV.comp.op < 0 ? hatch() : "rgb(200 55 30/.25)"; ctx.fill(); ctx.strokeStyle = "#ff7a5c"; ctx.lineWidth = 2; ctx.stroke() }
      // mediciones
      const pg = CV.mode === "pdf" ? CV.page : 0; CV.meas.forEach((m, i) => { if ((m.fid || 0) === CV.fid && (m.page || 0) === pg) drawMeas(m, i === CV.sel) });
      if (CV.comp) { const o = [...CV.comp.parts].sort((a, b) => b.op - a.op); o.forEach(q => drawPart(q, false)); o.forEach(q => partLab(q)) }
      // en curso
      if (CV.cur.length) {
         const pts = [...CV.cur, ...(CV.hov ? [CV.hov] : [])]; ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = W2S(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) });
         if (CV.tool === "area" && pts.length > 2) { ctx.closePath(); ctx.fillStyle = CV.comp && CV.comp.op < 0 ? hatch() : "rgb(200 55 30/.18)"; ctx.fill() } ctx.strokeStyle = "#ffb199"; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
         for (const p of CV.cur) { const [x, y] = W2S(p); ctx.fillStyle = "#ffb199"; ctx.fillRect(x - 3, y - 3, 6, 6) }
         const lv = (CV.tool === "dist" || CV.tool === "cal") && CV.hov ? Math.hypot(CV.hov[0] - CV.cur[0][0], CV.hov[1] - CV.cur[0][1]) * curF() : null; if (lv != null) { const [x, y] = W2S(CV.hov), [x0, y0] = W2S(CV.cur[0]); label(`${fmt(lv)} m`, (x + x0) / 2 + 30, (y + y0) / 2) }
      }
      if (CV.aimS && !(CV.hov && CV.hov.snap)) { const [x, y] = CV.hov ? W2S(CV.hov) : CV.aimS; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 4, y); ctx.moveTo(x + 4, y); ctx.lineTo(x + 14, y); ctx.moveTo(x, y - 14); ctx.lineTo(x, y - 4); ctx.moveTo(x, y + 4); ctx.lineTo(x, y + 14); ctx.stroke() }
      if (CV.tool !== "pan" && CV.tool !== "pick") snapMark(CV.hov && CV.hov.snap ? CV.hov : CV.mk)
   }
   function label(t, x, y) { ctx.font = "600 13px system-ui,sans-serif"; const w = ctx.measureText(t).width + 12; ctx.fillStyle = "rgb(0 0 0/.75)"; ctx.fillRect(x - w / 2, y - 11, w, 22); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t, x, y); ctx.textAlign = "start"; ctx.textBaseline = "alphabetic" }
   let HATCH = null; const hatch = () => { if (HATCH) return HATCH; const c = document.createElement("canvas"); c.width = c.height = 10; const x = c.getContext("2d"); x.strokeStyle = "rgb(255 90 70/.85)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-2, 12); x.lineTo(12, -2); x.moveTo(-2, 2); x.lineTo(2, -2); x.moveTo(8, 12); x.lineTo(12, 8); x.stroke(); return HATCH = ctx.createPattern(c, "repeat") };
   const cen = pts => { let cx = 0, cy = 0; pts.forEach(p => { const s = W2S(p); cx += s[0]; cy += s[1] }); return [cx / pts.length, cy / pts.length] };
   function drawPart(q, sel) {
      ctx.beginPath(); q.pts.forEach((p, i) => { const [x, y] = W2S(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }); ctx.closePath();
      if (q.op < 0) { ctx.fillStyle = "rgb(21 23 26/.75)"; ctx.fill(); ctx.fillStyle = hatch(); ctx.fill(); ctx.strokeStyle = "#ff5a46" } else { ctx.fillStyle = sel ? "rgb(200 55 30/.38)" : "rgb(200 55 30/.22)"; ctx.fill(); ctx.strokeStyle = sel ? "#ff7a5c" : "#e4573a" }
      ctx.lineWidth = sel ? 3 : 2; ctx.stroke()
   }
   function partLab(q) { let [x, y] = cen(q.pts); if (q.op < 0) y = Math.max(...q.pts.map(p => W2S(p)[1])) + 16; label(`${q.op < 0 ? "−" : "+"} ${fmt(pA(q.pts, q.ea) * curF() * curF())}`, x, y) }
   function drawMeas(m, sel) {
      if (m.parts) { [...m.parts].sort((a, b) => b.op - a.op).forEach(q => drawPart(q, sel)); const [x, y] = cen(m.parts[0].pts); label(`${m.name}: ${valTxt(m)}`, x, y); return }
      ctx.beginPath(); m.pts.forEach((p, i) => { const [x, y] = W2S(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) });
      if (m.k === "area") { ctx.closePath(); ctx.fillStyle = sel ? "rgb(200 55 30/.38)" : "rgb(200 55 30/.22)"; ctx.fill() } ctx.strokeStyle = sel ? "#ff7a5c" : "#e4573a"; ctx.lineWidth = sel ? 3 : 2; ctx.stroke();
      let cx = 0, cy = 0; m.pts.forEach(p => { const s = W2S(p); cx += s[0]; cy += s[1] }); cx /= m.pts.length; cy /= m.pts.length; label(`${m.name}: ${valTxt(m)}`, cx, cy)
   }
   const pA = (pts, ea) => { if (ea != null) return ea; let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], n = pts[(i + 1) % pts.length]; a += p[0] * n[1] - n[0] * p[1] } return Math.abs(a) / 2 };
   // Área compuesta: suma y resta de partes (como el comando ÁREA de AutoCAD)
   const mArea = m => { if (m.fz) return m.fzA; const F = fOf(m); if (m.parts) return m.parts.reduce((a, q) => a + q.op * pA(q.pts, q.ea), 0) * F * F; return pA(m.pts, m.ea) * F * F };
   const mLen = (m, cl) => { if (m.fz) return cl ? m.fzP : m.fzL; let d = 0; const n = m.pts.length; for (let i = 0; i < (cl ? n : n - 1); i++) { const p = m.pts[i], q = m.pts[(i + 1) % n]; d += Math.hypot(q[0] - p[0], q[1] - p[1]) } return d * fOf(m) };
   const valTxt = m => m.k === "area" ? `${fmt(mArea(m))} m²` : `${fmt(mLen(m, false))} m`;

   // --- Referencias a objetos (como OSNAP de AutoCAD) y Orto ---
   function snapReset() { CV.grid = new Map(); CV.gm = new Map(); CV.gc = new Map(); CV.gs = new Map(); CV.segs = []; CV.cen = [] }
   snapReset();
   const OSN = { on: true, k: { ext: true, med: true, int: true, per: true, cer: false, cen: false }, orto: false };
   try { const o = JSON.parse(localStorage.getItem("tramitaOsnap")); if (o) { OSN.on = o.on !== false; OSN.orto = !!o.orto; Object.assign(OSN.k, o.k || {}) } } catch (e) { }
   const osnSave = () => { try { localStorage.setItem("tramitaOsnap", JSON.stringify(OSN)) } catch (e) { } };
   let ptrT = "mouse"; const AIM = 64;
   function snapAt(sx, sy) {
      const w = S2W(sx, sy); if (!CV.loaded) return w;
      const R = (ptrT === "mouse" ? 12 : 24) / CV.s, R2 = R * R, base = CV.cur.length && CV.tool !== "pick" ? CV.cur[CV.cur.length - 1] : null;
      let best = null, bd = Infinity; const cand = (x, y, k, d) => { if (d < bd) { bd = d; best = [x, y]; best.k = k } };
      // Orto: el punto queda siempre en horizontal o vertical desde el anterior; si esa línea cruza el dibujo cerca, se engancha en el cruce
      if (OSN.orto && base && ["dist", "area", "cal"].includes(CV.tool)) {
         const hz = Math.abs(w[0] - base[0]) >= Math.abs(w[1] - base[1]), q = hz ? [w[0], base[1]] : [base[0], w[1]];
         if (CV.tool === "area" && CV.cur.length > 2) { const f = CV.cur[0]; if ((f[0] - w[0]) ** 2 + (f[1] - w[1]) ** 2 < R2) { const o = [f[0], f[1]]; o.snap = true; o.k = "ext"; return o } }
         if (OSN.on && CV.mode === "cad") {
            const i0 = Math.floor((q[0] - R) / CV.cell), i1 = Math.floor((q[0] + R) / CV.cell), j0 = Math.floor((q[1] - R) / CV.cell), j1 = Math.floor((q[1] + R) / CV.cell), S = CV.segs, seen = new Set();
            if ((i1 - i0 + 1) * (j1 - j0 + 1) <= 2500) for (let i = i0; i <= i1; i++)for (let j = j0; j <= j1; j++) {
               const a = CV.gs.get(i + "," + j); if (!a) continue;
               for (const n of a) {
                  if (seen.has(n)) continue; seen.add(n); const ax = S[n], ay = S[n + 1], bx = S[n + 2], by = S[n + 3];
                  if (hz) { if (Math.abs(by - ay) < 1e-12) continue; const t = (base[1] - ay) / (by - ay); if (t < -1e-9 || t > 1 + 1e-9) continue; const x = ax + t * (bx - ax), d = (x - q[0]) ** 2; if (d < R2 && Math.abs(x - base[0]) > 1e-9) cand(x, base[1], "ort", d) }
                  else { if (Math.abs(bx - ax) < 1e-12) continue; const t = (base[0] - ax) / (bx - ax); if (t < -1e-9 || t > 1 + 1e-9) continue; const y = ay + t * (by - ay), d = (y - q[1]) ** 2; if (d < R2 && Math.abs(y - base[1]) > 1e-9) cand(base[0], y, "ort", d) }
               }
            }
         }
         if (best) { best.snap = true; return best } q.orto = true; return q
      }
      // Cerrar el área tocando el primer punto (siempre activo)
      if (CV.cur.length > 2 && CV.tool === "area") { const p = CV.cur[0], d = (p[0] - w[0]) ** 2 + (p[1] - w[1]) ** 2; if (d < R2) cand(p[0], p[1], "ext", d * .5) }
      if (OSN.on && CV.mode === "cad") {
         const i0 = Math.floor((w[0] - R) / CV.cell), i1 = Math.floor((w[0] + R) / CV.cell), j0 = Math.floor((w[1] - R) / CV.cell), j1 = Math.floor((w[1] + R) / CV.cell);
         if ((i1 - i0 + 1) * (j1 - j0 + 1) <= 2500) {
            const K = OSN.k, seen = new Set(), sg = [];
            for (let i = i0; i <= i1; i++)for (let j = j0; j <= j1; j++) {
               const key = i + "," + j;
               if (K.ext) { const a = CV.grid.get(key); if (a) for (const p of a) { const d = (p[0] - w[0]) ** 2 + (p[1] - w[1]) ** 2; if (d < R2) cand(p[0], p[1], "ext", d * .8) } }
               if (K.med) { const a = CV.gm.get(key); if (a) for (const p of a) { const d = (p[0] - w[0]) ** 2 + (p[1] - w[1]) ** 2; if (d < R2) cand(p[0], p[1], "med", d) } }
               if (K.cen) { const a = CV.gc.get(key); if (a) for (const c of a) { const dc = Math.hypot(c[0] - w[0], c[1] - w[1]), d = Math.min(dc, Math.abs(dc - c[2])); if (d < R) cand(c[0], c[1], "cen", d * d) } }
               if (K.int || K.per || K.cer) { const a = CV.gs.get(key); if (a) for (const n of a) if (!seen.has(n) && sg.length < 160) { seen.add(n); sg.push(n) } }
            }
            const S = CV.segs;
            // Perpendicular (como AutoCAD): basta con que el cursor toque la línea; el punto es el pie de la perpendicular desde el punto anterior
            let per = null, pd = R2;
            if (K.per && base) for (const n of sg) {
               const ax = S[n], ay = S[n + 1], bx = S[n + 2], by = S[n + 3], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; if (L2 < 1e-18) continue;
               const tc = Math.max(0, Math.min(1, ((w[0] - ax) * dx + (w[1] - ay) * dy) / L2)), dc = (ax + tc * dx - w[0]) ** 2 + (ay + tc * dy - w[1]) ** 2; if (dc >= pd) continue;
               const t = ((base[0] - ax) * dx + (base[1] - ay) * dy) / L2; if (t < -1e-9 || t > 1 + 1e-9) continue; const fx = ax + t * dx, fy = ay + t * dy;
               if ((fx - base[0]) ** 2 + (fy - base[1]) ** 2 < 1e-18) continue; pd = dc; per = [fx, fy]
            }
            if (K.int) for (let a = 0; a < sg.length; a++) {
               const n = sg[a], ax = S[n], ay = S[n + 1], rx = S[n + 2] - ax, ry = S[n + 3] - ay;
               for (let b = a + 1; b < sg.length; b++) {
                  const m = sg[b], cx = S[m], cy = S[m + 1], qx = S[m + 2] - cx, qy = S[m + 3] - cy, den = rx * qy - ry * qx; if (Math.abs(den) < 1e-14) continue;
                  const t = ((cx - ax) * qy - (cy - ay) * qx) / den, u = ((cx - ax) * ry - (cy - ay) * rx) / den; if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) continue;
                  const x = ax + t * rx, y = ay + t * ry; if ((t < 1e-6 || t > 1 - 1e-6) && (u < 1e-6 || u > 1 - 1e-6)) continue; // unión de dos tramos: ya es un extremo
                  const d = (x - w[0]) ** 2 + (y - w[1]) ** 2; if (d < R2) cand(x, y, "int", d * .8)
               }
            }
            if (!best && per) { best = per; best.k = "per" }
            if (!best && K.cer) { let cd = R2; for (const n of sg) { const ax = S[n], ay = S[n + 1], dx = S[n + 2] - ax, dy = S[n + 3] - ay, L2 = dx * dx + dy * dy; const t = L2 < 1e-18 ? 0 : Math.max(0, Math.min(1, ((w[0] - ax) * dx + (w[1] - ay) * dy) / L2)), x = ax + t * dx, y = ay + t * dy, d = (x - w[0]) ** 2 + (y - w[1]) ** 2; if (d < cd) { cd = d; best = [x, y]; best.k = "cer" } } }
         }
      }
      if (best) { best.snap = true; return best }
      return w
   }
   function snapMark(p) {
      if (!p || !p.snap) return; const [x, y] = W2S(p), r = 7; ctx.save(); ctx.strokeStyle = "#30d158"; ctx.lineWidth = 2.2; ctx.beginPath();
      switch (p.k) {
         case "med": ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r * .8); ctx.lineTo(x - r, y + r * .8); ctx.closePath(); break;
         case "ort": ctx.moveTo(x - r, y + r); ctx.lineTo(x + r, y + r); ctx.moveTo(x - r, y + r); ctx.lineTo(x - r, y - r); ctx.moveTo(x - r * .3, y - r * .3); ctx.lineTo(x + r * .3, y + r * .3); ctx.moveTo(x + r * .3, y - r * .3); ctx.lineTo(x - r * .3, y + r * .3); break;
         case "int": ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); break;
         case "per": ctx.moveTo(x - r, y - r); ctx.lineTo(x - r, y + r); ctx.lineTo(x + r, y + r); ctx.moveTo(x - r, y); ctx.lineTo(x, y); ctx.lineTo(x, y + r); break;
         case "cer": ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.lineTo(x + r, y + r); ctx.closePath(); break;
         case "cen": ctx.arc(x, y, r, 0, Math.PI * 2); break;
         default: ctx.rect(x - r, y - r, 2 * r, 2 * r)
      }
      ctx.stroke(); ctx.restore()
   }
   function pickAt(sx, sy) {
      const w = S2W(sx, sy); let best = null; for (const c of CV.closed) {
         const L = CV.L.get(c.L); if (!L || !L.on) continue; const b = c.bb; if (w[0] < b[0] || w[0] > b[2] || w[1] < b[1] || w[1] > b[3]) continue;
         let ins = false; const P = c.pts; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { if (((P[i][1] > w[1]) !== (P[j][1] > w[1])) && (w[0] < (P[j][0] - P[i][0]) * (w[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0])) ins = !ins }
         if (ins && (!best || c.area < best.area)) best = c
      } return best
   }

   // --- Herramientas ---
   const HINT = { pan: "", dist: "Distancia: toca el punto inicial y el final. La marca verde indica la referencia usada.", area: "Área: toca cada vértice del recinto. Para cerrar, toca el primer punto o usa «Terminar área».", pick: "Área de polilínea: toca dentro de un recinto dibujado con una polilínea cerrada.", cal: "Calibrar: toca los dos extremos de una cota o medida conocida; luego escribe su longitud real." };
   const TOQUE = matchMedia("(pointer: coarse)").matches, HINT_T = { dist: "Toca cada punto. Mantén presionado para apuntar.", area: "Toca cada vértice. Mantén presionado para apuntar. Cierra en el primer punto.", cal: "Marca los extremos de una cota conocida y escribe su medida." };
   function setTool(t) {
      CV.tool = t; CV.cur = []; CV.pickHov = null; CV.mk = null; document.querySelectorAll(".vbar [data-tool]").forEach(b => b.classList.toggle("on", b.dataset.tool === t)); $("vCan").classList.toggle("pan", t === "pan");
      $("vHint").hidden = !HINT[t] || !CV.loaded; $("vHint").textContent = (TOQUE && HINT_T[t]) || HINT[t]; $("vAct").hidden = true; $("vCal").hidden = true; compUI(); vDraw()
   }
   document.querySelectorAll(".vbar [data-tool]").forEach(b => b.addEventListener("click", () => { if (!b.disabled) setTool(b.dataset.tool) }));
   // Mantener presionado un botón de la barra muestra su nombre (teléfono)
   { let lpT = 0, lpEl = null; const tip = $("vTip"), hide = () => { clearTimeout(lpT); tip.hidden = true };
      $("pgVisor").querySelector(".vbar").addEventListener("pointerdown", e => {
         if (e.pointerType === "mouse") return; const b = e.target.closest("[data-tip]"); if (!b) return; lpEl = b; b._lp = false; clearTimeout(lpT);
         lpT = setTimeout(() => { const r = b.getBoundingClientRect(); tip.textContent = b.dataset.tip; tip.style.left = Math.min(innerWidth - 90, Math.max(90, r.left + r.width / 2)) + "px"; tip.style.top = (r.top - 10) + "px"; tip.hidden = false; b._lp = true }, 450)
      });
      ["pointerup", "pointercancel", "pointerleave"].forEach(ev => $("pgVisor").querySelector(".vbar").addEventListener(ev, () => { clearTimeout(lpT); if (!tip.hidden) setTimeout(hide, 700) }));
      $("pgVisor").querySelector(".vbar").addEventListener("click", e => { const b = e.target.closest("[data-tip]"); if (b && b._lp) { b._lp = false; e.preventDefault(); e.stopImmediatePropagation() } }, true);
      $("pgVisor").querySelector(".vbar").addEventListener("contextmenu", e => { if (e.target.closest("[data-tip]")) e.preventDefault() })
   }
   // Botones de referencias (OSNAP) y Orto
   function osnDraw() {
      $("vOsnap").classList.toggle("on", OSN.on); $("vOsnap").setAttribute("aria-pressed", OSN.on); $("vOrto").classList.toggle("on", OSN.orto); $("vOrto").setAttribute("aria-pressed", OSN.orto);
      document.querySelectorAll("#vOsnapP [data-k]").forEach(c => c.checked = !!OSN.k[c.dataset.k])
   }
   const osnOpen = v => { $("vOsnapP").hidden = !v; $("vOsnapD").hidden = !v; $("vOsnapM").setAttribute("aria-expanded", v) };
   const osnToggle = () => { OSN.on = !OSN.on; osnSave(); osnDraw(); CV.hov = null; vDraw() };
   const ortoToggle = () => { OSN.orto = !OSN.orto; osnSave(); osnDraw(); vDraw() };
   $("vOsnap").addEventListener("click", osnToggle); $("vOrto").addEventListener("click", ortoToggle);
   $("vOsnapM").addEventListener("click", e => { e.stopPropagation(); osnOpen($("vOsnapP").hidden) });
   $("vOsnapP").addEventListener("click", e => { e.stopPropagation(); const a = e.target.dataset.all; if (a != null) { for (const k in OSN.k) OSN.k[k] = a === "1"; OSN.on = a === "1" || OSN.on; osnSave(); osnDraw() } if (e.target.id === "vOsnapOk") osnOpen(false) });
   $("vOsnapP").addEventListener("change", e => { const k = e.target.dataset.k; if (k) { OSN.k[k] = e.target.checked; if (e.target.checked) OSN.on = true; osnSave(); osnDraw() } });
   $("vOsnapD").addEventListener("click", () => osnOpen(false)); document.addEventListener("click", e => { if (!$("vOsnapP").hidden && !e.target.closest(".osn")) osnOpen(false) });
   addEventListener("keydown", e => { if ($("pgVisor").hidden) return; if (e.key === "F3") { e.preventDefault(); osnToggle() } else if (e.key === "F8") { e.preventDefault(); ortoToggle() } });
   osnDraw();
   let mid = 0, fileNo = 0; CV.fid = 0;
   // Al cambiar de archivo, las mediciones del anterior se conservan con su valor fijo (su escala ya no se puede cambiar)
   function freezeMeas() { compFin(); CV.meas.forEach(m => { if (!m.fz && (m.fid || 0) === CV.fid) { m.fzA = m.k === "area" ? mArea(m) : 0; if (m.parts) m.parts.forEach(q => q.fa = pA(q.pts, q.ea) * fOf(m) ** 2); m.fzP = mLen(m, true); m.fzL = mLen(m, false); m.fname = m.fname || CV.fname || "Plano"; m.fz = true } }); CV.sel = -1 }
   function addMeas(k, pts, ea) {
      // Dentro de una operación: el área que se cierra entra con la operación pendiente (la última + o − pulsada).
      if (k === "area" && CV.comp) { CV.comp.parts.push({ op: CV.comp.op, pts, ea }); compUI(); vDraw(); return }
      const n = CV.meas.filter(m => m.k === k).length + 1; CV.meas.push({ id: ++mid, fid: CV.fid, fname: CV.fname, k, pts, ea, page: CV.mode === "pdf" ? CV.page : 0, sum: false, name: k === "area" ? `Área ${n}` : `Distancia ${n}` }); CV.sel = CV.meas.length - 1; CV.ult = k === "area" ? CV.meas[CV.sel] : null; vList(); vDraw() }
   // Sumar y restar áreas: cada área que se mide pasa a ser una parte; Terminar la envía como una sola medición
   CV.comp = null;
   function compUI() {
      const on = CV.loaded && (CV.tool === "area" || CV.tool === "pick"), c = CV.comp; $("vOps").hidden = !on && !c; $("vCan").classList.toggle("ops", !$("vOps").hidden);
      $("vComp").hidden = !c;
      if (CV.tool === "area" && CV.loaded) $("vHint").textContent = c ? (TOQUE ? "Toca cada vértice. Pulsa + o − para cerrar y seguir." : "Área: marca cada vértice. Sumar o Restar cierra el área y prepara la siguiente; Terminar da el total.") : (TOQUE && HINT_T.area) || HINT.area;
      if (c) { const F = curF() ** 2, v = c.parts.map(q => pA(q.pts, q.ea) * F), t = v.reduce((a, x, i) => a + c.parts[i].op * x, 0);
         const k0 = v.length > 4 ? v.length - 3 : 0, ex = (k0 ? "…" : "") + v.map((x, i) => (i ? (c.parts[i].op < 0 ? " − " : " + ") : (c.parts[i].op < 0 ? "−" : "")) + fmt(x)).slice(k0).join("");
         $("vCompT").innerHTML = !c.parts.length ? (c.op < 0 ? "Mide el área que se resta" : "Mide el área que se suma") : `<span class="ex">${ex} ${c.op < 0 ? "−" : "+"} …</span><b>${fmt(t)} m²</b>`;
         $("vCompOk").disabled = !c.parts.length && CV.cur.length < 3; $("vCompUndo").hidden = !CV.cur.length; if (CV.cur.length) $("vAct").hidden = true }
      requestAnimationFrame(() => { $("vAct").style.bottom = c ? ($("vComp").offsetHeight + 18) + "px" : "" })
   }
   // Sumar y Restar funcionan como las teclas + y − de una calculadora: cierran el área en curso (que entra con la operación anterior) y dejan lista la operación para la siguiente.
   // Si no hay operación abierta y se acaba de medir un área (su tarjeta es la última), esa pasa a ser la primera parte.
   function compOp(op) {
      if (!CV.loaded) return; if (CV.tool !== "area" && CV.tool !== "pick") setTool("area"); const pg = CV.mode === "pdf" ? CV.page : 0, enCurso = CV.tool === "area" && CV.cur.length >= 3;
      let c = CV.comp;
      if (!c) { c = CV.comp = { op: 1, parts: [], page: pg }; const m = CV.meas[CV.meas.length - 1]; if (!enCurso && m && m === CV.ult && !m.fz && !m.parts && (m.fid || 0) === CV.fid && (m.page || 0) === pg) { CV.meas.pop(); c.orig = m; c.parts.push({ op: 1, pts: m.pts, ea: m.ea }); CV.sel = -1; vList() } }
      if (enCurso) { c.parts.push({ op: c.op, pts: CV.cur.slice() }); CV.cur = [] }
      c.op = op; CV.ult = null;
      const b = $("vOps").querySelector(`[data-op="${op}"]`); b.classList.add("on"); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove("on"), 220);
      compUI(); vDraw()
   }
   function compFin() {
      const c = CV.comp; if (!c) return; CV.comp = null;
      if (c.parts.length === 1 && c.parts[0].op > 0) { const q = c.parts[0]; if (c.orig) CV.meas.push(c.orig); else { const n = CV.meas.filter(m => m.k === "area").length + 1; CV.meas.push({ id: ++mid, fid: CV.fid, fname: CV.fname, k: "area", pts: q.pts, ea: q.ea, page: c.page, sum: false, name: `Área ${n}` }) } CV.sel = CV.meas.length - 1; vList() }
      else if (c.parts.length) { const n = CV.meas.filter(m => m.k === "area").length + 1; CV.meas.push({ id: ++mid, fid: CV.fid, fname: CV.fname, k: "area", parts: c.parts, pts: c.parts[0].pts, page: c.page ?? (CV.mode === "pdf" ? CV.page : 0), sum: false, name: c.orig ? c.orig.name : `Área ${n}` }); CV.sel = CV.meas.length - 1; vList() } compUI(); vDraw() }
   $("vCompUndo").addEventListener("click", () => { CV.cur.pop(); compUI(); vDraw() });
   const compNo = () => { const c = CV.comp; CV.comp = null; if (c && c.orig) { CV.meas.push(c.orig); CV.sel = CV.meas.length - 1; vList() } compUI(); vDraw() };
   $("vOps").addEventListener("click", e => { const b = e.target.closest("[data-op]"); if (b) compOp(+b.dataset.op) });
   $("vCompOk").addEventListener("click", () => { if (CV.cur.length >= 3) finishArea(); compFin() }); $("vCompNo").addEventListener("click", () => { CV.cur = []; $("vAct").hidden = true; compNo() });
   function finishArea() { if (CV.cur.length >= 3) addMeas("area", CV.cur.slice()); CV.cur = []; $("vAct").hidden = true; compUI(); vDraw() }
   function vClick(sx, sy) {
      if (!CV.loaded) return; const t = CV.tool;
      if (t === "pick") { const c = pickAt(sx, sy); if (c) addMeas("area", c.pts.map(p => [p[0], p[1]]), c.area); return }
      if (t === "pan") { return }
      vPlace(snapAt(sx, sy))
   }
   function vPlace(p) {
      const t = CV.tool; if (ptrT !== "mouse") CV.mk = p.snap ? p : null;
      if (t === "dist") { CV.cur.push(p); if (CV.cur.length === 2) { addMeas("dist", CV.cur.slice()); CV.cur = [] } vDraw(); return }
      if (t === "cal") { if (CV.cur.length >= 2) CV.cur = []; CV.cur.push([p[0], p[1]]); if (CV.cur.length === 2) { $("vCal").hidden = false; $("vCalIn").value = ""; setTimeout(() => $("vCalIn").focus(), 30) } vDraw(); return }
      if (t === "area") { if (CV.cur.length > 2) { const f = CV.cur[0]; if (p[0] === f[0] && p[1] === f[1]) { finishArea(); return } } CV.cur.push([p[0], p[1]]); $("vAct").hidden = !!CV.comp; compUI(); vDraw() }
   }
   $("vDone").addEventListener("click", finishArea);
   const calApply = () => {
      const v = calcExpr($("vCalIn").value); if (!(v > 0) || CV.cur.length < 2) { $("vCalIn").focus(); return } const [a, b] = CV.cur, d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= 0) return; const F = v / d;
      if (CV.mode === "pdf") { CV.ps[CV.page] = F; CV.calP = CV.calP || {}; CV.calP[CV.page] = F; scSync() } else { CV.f = F; CV.calF = F; $("vUnits").value = "cal"; uCb.refresh() }
      CV.cur = []; $("vCal").hidden = true; $("vFileInfo").dataset.cal = "1"; infoTxt(); setTool("dist"); vList()
   };
   $("vCalOk").addEventListener("click", calApply); $("vCalIn").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); calApply() } });
   $("vCalNo").addEventListener("click", () => { CV.cur = []; $("vCal").hidden = true; vDraw() });
   $("vUndo").addEventListener("click", () => { CV.cur.pop(); if (!CV.cur.length) $("vAct").hidden = true; vDraw() });
   $("vCancel").addEventListener("click", () => { CV.cur = []; $("vAct").hidden = true; vDraw() });
   addEventListener("keydown", e => {
      if ($("pgVisor").hidden || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if (e.key === "Escape") { if (!CV.cur.length && CV.comp) compNo(); CV.cur = []; $("vAct").hidden = true; $("vLayerPanel").hidden = true; compUI(); vDraw() } else if (e.key === "Enter" && CV.tool === "area" && CV.cur.length) finishArea(); else if (e.key === "Enter" && CV.comp) compFin();
      else if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "a" || e.key === "A" || e.key === "r" || e.key === "R") && CV.loaded) compOp(/a/i.test(e.key) ? 1 : -1); else if (e.key === "Backspace" && CV.cur.length) { e.preventDefault(); CV.cur.pop(); if (!CV.cur.length) $("vAct").hidden = true; compUI(); vDraw() }
   });

   // --- Puntero: arrastrar mueve, tocar mide, pellizcar o rueda acerca ---
   const ptr = new Map(); let drag = null, pinch = null;
   const rel = e => { const r = cvs.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
   cvs.addEventListener("pointerdown", e => {
      cvs.setPointerCapture(e.pointerId); const p = rel(e); ptr.set(e.pointerId, p); ptrT = e.pointerType || "mouse"; CV.mk = null;
      if (ptr.size === 2) { if (drag) clearTimeout(drag.lp); CV.aimS = null; CV.hov = null; const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s: CV.s, tx: CV.tx, ty: CV.ty }; drag = null }
      else {
         drag = { x: p[0], y: p[1], tx: CV.tx, ty: CV.ty, moved: false, btn: e.button };
         // Teléfono: mantener presionado (sin mover) activa la mira para apuntar
         if (e.pointerType !== "mouse" && CV.loaded && ["dist", "area", "cal"].includes(CV.tool)) { const d0 = drag; d0.lp = setTimeout(() => { if (drag === d0 && !d0.moved && ptr.size === 1) { d0.aim = true; const a = [d0.lx ?? d0.x, (d0.ly ?? d0.y) - AIM]; CV.aimS = a; CV.hov = snapAt(a[0], a[1]); try { navigator.vibrate && navigator.vibrate(12) } catch (x) { } vDraw() } }, 350) }
      }
   });
   cvs.addEventListener("pointermove", e => {
      const p = rel(e); if (ptr.has(e.pointerId)) ptr.set(e.pointerId, p);
      if (pinch && ptr.size === 2) {
         const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k = d / pinch.d;
         CV.s = pinch.s * k; CV.tx = m[0] - (pinch.m[0] - pinch.tx) * k; CV.ty = m[1] - (pinch.m[1] - pinch.ty) * k; vDraw(); return
      }
      if (drag) { drag.lx = p[0]; drag.ly = p[1] }
      if (drag && drag.aim && ptr.size === 1) {
         // Teléfono, tras mantener presionado: el dedo mueve la mira (va arriba del dedo para verla)
         { drag.moved = true; const a = [p[0], p[1] - AIM]; CV.aimS = a; CV.hov = snapAt(a[0], a[1]); const w = S2W(a[0], a[1]); $("vCoord").textContent = `X ${fmt(w[0])}  Y ${fmt(w[1])}`; vDraw(); return }
      }
      if (drag && ptr.size === 1) { const dx = p[0] - drag.x, dy = p[1] - drag.y; if (drag.moved || Math.hypot(dx, dy) > 6) { clearTimeout(drag.lp); drag.moved = true; CV.tx = drag.tx + dx; CV.ty = drag.ty + dy; vDraw(); return } }
      if (CV.loaded) {
         const w = S2W(p[0], p[1]); $("vCoord").textContent = CV.mode === "pdf" ? `X ${fmt(w[0] * curF())} m  Y ${fmt(w[1] * curF())} m` : `X ${fmt(w[0])}  Y ${fmt(w[1])}`;
         if (CV.tool === "pick") CV.pickHov = pickAt(p[0], p[1]); else if (CV.tool !== "pan" && e.pointerType === "mouse") { ptrT = "mouse"; CV.hov = snapAt(p[0], p[1]) } vDraw()
      }
   });
   const up = e => {
      const p = rel(e); ptr.delete(e.pointerId); if (pinch) { if (ptr.size < 2) pinch = null; drag = null; return }
      if (drag) clearTimeout(drag.lp);
      if (drag && drag.aim) { const h = CV.hov; CV.aimS = null; CV.hov = null; if (h) vPlace(h); else vDraw() } else if (drag && !drag.moved && drag.btn === 0) vClick(p[0], p[1]); drag = null
   };
   cvs.addEventListener("pointerup", up); cvs.addEventListener("pointercancel", e => { ptr.delete(e.pointerId); pinch = null; drag = null; CV.aimS = null; CV.hov = null; vDraw() });
   cvs.addEventListener("pointerleave", () => { if (!ptr.size) { CV.hov = null; CV.pickHov = null; vDraw() } });
   cvs.addEventListener("wheel", e => { e.preventDefault(); const p = rel(e), k = Math.exp(-e.deltaY * .0015); CV.tx = p[0] - (p[0] - CV.tx) * k; CV.ty = p[1] - (p[1] - CV.ty) * k; CV.s *= k; vDraw() }, { passive: false });
   cvs.addEventListener("dblclick", e => { if (CV.tool === "area") { e.preventDefault(); finishArea() } });
   $("vFit").addEventListener("click", vFit);

   // --- Capas ---
   function vLayers() {
      const ls = [...CV.L.entries()].sort((a, b) => a[0].localeCompare(b[0]));
      $("vLayerPanel").innerHTML = ls.length ? `<div class="tl"><button type="button" data-all="1">Mostrar todas</button><button type="button" data-all="0">Ocultar todas</button></div>` + ls.map(([n, L], i) => `<label><input type="checkbox" data-l="${i}"${L.on ? " checked" : ""}><i style="background:${aci(L.color)}"></i>${esc(n)}</label>`).join("") : '<p class="hint" style="margin:0">Carga un plano para ver sus capas.</p>';
      CV._ls = ls
   }
   $("vLayersBtn").addEventListener("click", () => { vLayers(); $("vLayerPanel").hidden = !$("vLayerPanel").hidden });
   $("vLayerPanel").addEventListener("change", e => { const i = e.target.dataset.l; if (i != null) { CV._ls[+i][1].on = e.target.checked; vDraw() } });
   $("vLayerPanel").addEventListener("click", e => { const a = e.target.dataset.all; if (a != null) { for (const L of CV.L.values()) L.on = a === "1"; vLayers(); vDraw() } });

   // --- Lista de mediciones ---
   function sendArea(q) {
      q = Math.round(q * 100) / 100; const k = lines.findIndex(l => !l.c && !l.q); if (k >= 0) { lines[k].q = q; lines[k].e = String(q) } else lines.push({ c: "", q, e: String(q) });
      location.hash = "#calculadora"; drawLines(); const i = k >= 0 ? k : lines.length - 1; setTimeout(() => { const el = $("lcb" + i); if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); const inp = el.querySelector("input"); inp && inp.focus() } }, 60)
   }
   // "Sumar varias": modo para elegir tarjetas de área (de cualquier página o plano) y enviar su suma
   CV.selV = false;
   function vSum() {
      const box = $("vSum"); box.hidden = !CV.selV; if (!CV.selV) return; const sel = CV.meas.filter(m => m.k === "area" && m.sum), t = sel.reduce((a, m) => a + mArea(m), 0);
      box.innerHTML = sel.length ? `<div class="s">${sel.length} ${sel.length === 1 ? "área" : "áreas"}</div><div class="v">${fmt(t)} m²</div><div class="b"><button type="button" data-sumsend="1">Enviar a líneas de obra</button></div>` : '<div class="s">Toca las áreas que quieres sumar.</div>'
   }
   function selModo(v) { CV.selV = v; CV.meas.forEach(m => m.sum = false); vList() }
   $("vSel").addEventListener("click", () => selModo(!CV.selV));
   function vList() {
      const multi = new Set(CV.meas.map(m => m.fid || 0)).size > 1;
      const pg = m => (multi || m.fz ? ` · ${esc(m.fname || "Plano")}` : "") + (m.page ? ` · pág. ${m.page}` : "");
      const nA = CV.meas.filter(m => m.k === "area").length; if (CV.selV && nA < 2) { CV.selV = false; CV.meas.forEach(m => m.sum = false) }
      $("vClrAll").hidden = !CV.meas.length || CV.selV; $("vSel").hidden = nA < 2; $("vSel").textContent = CV.selV ? "Listo" : "Sumar varias"; $("vSel").classList.toggle("on", CV.selV); $("vList").classList.toggle("selv", CV.selV);
      vGuardar(); $("vList").innerHTML = CV.meas.length ? CV.meas.map((m, i) => `<div class="mi${i === CV.sel ? " sel" : ""}${m.fz ? " otro" : ""}${CV.selV ? (m.k === "area" ? " pk" + (m.sum ? " on" : "") : " na") : ""}" data-i="${i}"${CV.selV && m.k === "area" ? ` role="checkbox" aria-checked="${!!m.sum}"` : ""}>${CV.selV && m.k === "area" ? '<span class="mk" aria-hidden="true"></span>' : ""}<span class="mh" aria-label="Arrastrar para ordenar" title="Arrastrar para ordenar"></span><button type="button" class="mx" data-del="${i}" aria-label="Quitar medición" title="Quitar">×</button><input value="${esc(m.name)}" aria-label="Nombre de la medición" data-n="${i}"><div class="v">${valTxt(m)}</div>
${m.parts ? (pg(m) ? `<div class="s">${pg(m).replace(/^ · /, "")}</div>` : "") : (m.k === "area" ? `<div class="s">Perímetro ${fmt(mLen(m, true))} m${pg(m)}</div>` : pg(m) ? `<div class="s">${pg(m).replace(/^ · /, "")}</div>` : "")}${m.parts ? `<button type="button" class="dt" data-dt="${i}" aria-expanded="${!!m.ab}">${m.ab ? "− detalles" : "+ detalles"}</button><div class="pt"${m.ab ? "" : " hidden"}>${m.parts.map((q, j) => `<div${q.op < 0 ? ' class="m"' : ""}><span>${q.op < 0 ? "−" : "+"} Parte ${j + 1}</span><span>${fmt(m.fz ? q.fa : pA(q.pts, q.ea) * fOf(m) ** 2)}</span></div>`).join("")}</div>` : ""}${m.k === "area" ? `<div class="b"><button type="button" data-send="${i}">Enviar a líneas de obra</button></div>` : ""}</div>`).join("") : '<p class="hint" style="margin:0">Aún no hay mediciones.</p>'; vSum()
   }
   // Arrastrar la marca ⋮⋮ de una tarjeta cambia el orden de las mediciones
   { let dg = null; const L = $("vList");
      L.addEventListener("pointerdown", e => { const h = e.target.closest(".mh"); if (!h) return; e.preventDefault(); const el = h.closest(".mi"); h.setPointerCapture(e.pointerId); dg = { el, y: e.clientY, h }; el.classList.add("drag") });
      L.addEventListener("pointermove", e => {
         if (!dg) return; const el = dg.el; el.style.transform = `translateY(${e.clientY - dg.y}px)`;
         const cards = [...L.querySelectorAll(".mi")].filter(c => c !== el); let before = null; for (const c of cards) { const r = c.getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { before = c; break } }
         const r0 = el.getBoundingClientRect(); if (before !== el.nextElementSibling) { L.insertBefore(el, before); const r1 = el.getBoundingClientRect(); dg.y += r1.top - r0.top; el.style.transform = `translateY(${e.clientY - dg.y}px)` }
      });
      const fin = () => { if (!dg) return; const sel = CV.meas[CV.sel], ord = [...L.querySelectorAll(".mi")].map(c => CV.meas[+c.dataset.i]); dg = null; CV.meas = ord; CV.sel = sel ? ord.indexOf(sel) : -1; vList(); vDraw() };
      L.addEventListener("pointerup", fin); L.addEventListener("pointercancel", fin)
   }
   $("vClrAll").addEventListener("click", () => { const b = $("vClrAll"); if (b.dataset.ok !== "1") { b.dataset.ok = "1"; b.textContent = "¿Quitar todas?"; setTimeout(() => { b.dataset.ok = ""; b.textContent = "Quitar todas" }, 3000); return } b.dataset.ok = ""; b.textContent = "Quitar todas"; CV.meas = []; CV.sel = -1; vList(); vDraw() });
   $("vList").addEventListener("input", e => { const i = e.target.dataset.n; if (i != null) { CV.meas[+i].name = e.target.value; vDraw(); vGuardar() } });
   $("vList").addEventListener("change", e => { const i = e.target.dataset.sum; if (i != null) { CV.meas[+i].sum = e.target.checked; vSum(); vGuardar() } });
   $("vList").addEventListener("click", e => {
      const d = e.target.dataset.del, s = e.target.dataset.send, box = e.target.closest(".mi"), dt = e.target.dataset.dt;
      if (dt != null) { const m = CV.meas[+dt]; m.ab = !m.ab; vList(); return }
      if (d != null) { CV.meas.splice(+d, 1); CV.sel = -1; vList(); vDraw(); return }
      if (s != null) { sendArea(mArea(CV.meas[+s])); return }
      if (CV.selV) { if (box && box.classList.contains("pk") && e.target.tagName !== "INPUT" && !e.target.closest(".mh")) { const m = CV.meas[+box.dataset.i]; m.sum = !m.sum; vList() } return }
      if (box && e.target.tagName !== "INPUT") { const m = CV.meas[+box.dataset.i]; CV.sel = +box.dataset.i; if (!m.fz && CV.mode === "pdf" && m.page && m.page !== CV.page) goPage(m.page); vList(); vDraw() }
   });
   $("vSum").addEventListener("click", e => { if (e.target.dataset.sumsend) { const t = CV.meas.filter(m => m.k === "area" && m.sum).reduce((a, m) => a + mArea(m), 0); selModo(false); sendArea(t) } });

   // --- PDF ---
   let PDFJS = null;
   async function loadPdfjs() { if (PDFJS) return PDFJS; const B = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.2.108/legacy/build/"; const m = await import(B + "pdf.min.mjs"); m.GlobalWorkerOptions.workerSrc = B + "pdf.worker.min.mjs"; PDFJS = m; return m }
   async function renderPage(n) {
      const page = await CV.pdf.getPage(n), v1 = page.getViewport({ scale: 1 }), sc = Math.min(4, 4096 / Math.max(v1.width, v1.height)), vp = page.getViewport({ scale: sc });
      const c = document.createElement("canvas"); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height); const cx = c.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: cx, viewport: vp, background: "#fff" }).promise; CV.bmp = c; CV.pw = v1.width; CV.ph = v1.height; CV.bb = [0, 0, v1.width, v1.height]; CV.ox = 0; CV.oy = 0; CV.page = n;
      if (!CV.ps[n]) CV.ps[n] = CV.ps[1] || PT * 100; $("vPgT").textContent = `Página ${n} de ${CV.pages}`; $("vPrev").disabled = n <= 1; $("vNext").disabled = n >= CV.pages; scSync()
   }
   async function goPage(n) { if (!CV.pdf || n < 1 || n > CV.pages) return; compFin(); $("vLoad").hidden = false; carga($("vLoad"), `Cargando página ${n}…`); CV.cur = []; try { await renderPage(n); vFit(); vList() } finally { $("vLoad").hidden = true } }
   $("vPrev").addEventListener("click", () => goPage(CV.page - 1)); $("vNext").addEventListener("click", () => goPage(CV.page + 1));
   function setMode(m) {
      CV.mode = m; const pdf = m === "pdf"; $("vPg").hidden = !pdf || CV.pages < 2; document.querySelector("#pgVisor .vbar").classList.toggle("dos", !$("vPg").hidden); $("vScaleBox").hidden = !pdf; $("vUnitsBox").hidden = pdf; $("vLayersBtn").disabled = pdf; $("vLayerPanel").hidden = true;
      document.querySelector('[data-tool="pick"]').disabled = pdf; if (pdf && CV.tool === "pick") setTool("area")
   }
   function infoTxt() {
      const el = $("vFileInfo"); if (CV.mode === "pdf") { const n = Math.round(curF() / PT); el.textContent = `${CV.fname} · ${CV.pages} página${CV.pages > 1 ? "s" : ""}. Escala de esta página: 1:${n}${CV.calP && CV.calP[CV.page] ? " (calibrada)" : ""}. Comprueba la escala midiendo una cota conocida o usa «Calibrar escala».` }
      else el.textContent = `${CV.fname} · ${CV.L.size} capas. ` + (CV.calF && $("vUnits").value === "cal" ? "Escala calibrada con una medida conocida." : CV.uAuto ? `Unidades del archivo: ${UNAME[String(CV.uAuto)]}.` : "Sin unidades: se asumen metros. Si no cuadra, usa Calibrar escala.")
   }

   // --- Cargar archivo ---
   $("cadFile").addEventListener("change", e => { const file = e.target.files[0]; e.target.value = ""; if (file) abrir(file, file.name) });
   // r: estado guardado al recuperar el último plano tras recargar la página
   async function abrir(file, name, r) {
      const ext = name.split(".").pop().toLowerCase(); let ok = false;
      $("vLoad").hidden = false; carga($("vLoad"), ext === "dwg" ? "Abriendo DWG…" : ext === "pdf" ? "Abriendo PDF…" : "Abriendo plano…"); await new Promise(r => setTimeout(r, 30));
      try {
         let M; const buf = await file.arrayBuffer();
         if (ext === "pdf") {
            let P; try { P = await loadPdfjs() } catch (err) { const e2 = new Error("No se pudo cargar el lector de PDF. Revisa tu conexión e inténtalo de nuevo."); e2.det = err.message; throw e2 }
            const doc = await P.getDocument({ data: new Uint8Array(buf), useSystemFonts: true, isEvalSupported: false }).promise; if (r) CV.fid = r.fid; else { freezeMeas(); CV.fid = ++fileNo } CV.pdf = doc; CV.pages = doc.numPages; CV.ps = r && r.ps || {}; CV.calP = r && r.calP || {}; CV.sel = -1; CV.cur = []; CV.L = new Map(); CV.texts = []; CV.closed = []; snapReset(); CV.fname = name;
            await renderPage(r ? Math.min(Math.max(1, r.page || 1), doc.numPages) : 1); CV.loaded = true; setMode("pdf"); $("vEmpty").hidden = true; vResize(); vFit(); setTool("pan"); vList(); infoTxt(); ok = true; if (!r) vGuardarPlano(file, name); return
         }
         if (ext === "dxf") { let txt = new TextDecoder("utf-8").decode(buf); if (txt.includes("\uFFFD")) txt = new TextDecoder("windows-1252").decode(buf); M = parseDXF(txt) }
         else if (ext === "dwg") {
            let L; try { L = await loadLib() } catch (err) { const e2 = new Error("No se pudo cargar el lector de DWG. Si estás en la vista de Claude, usa la versión publicada; si no, revisa tu conexión o guarda el plano como DXF."); e2.det = err.message; throw e2 }
            let ptr0; try { ptr0 = L.lib.dwg_read_data(buf, L.T.DWG) } catch (err) { const e2 = new Error("El lector de DWG no pudo interpretar este archivo. Guárdalo como DXF desde AutoCAD e inténtalo de nuevo."); e2.det = `v${L.V} read: ${err.message || err}`; throw e2 }
            if (ptr0 == null || ptr0 === 0) { const e2 = new Error("No se pudo leer este DWG. Guárdalo como DXF desde AutoCAD e inténtalo de nuevo."); e2.det = `v${L.V}: puntero vacío`; throw e2 }
            let db; try { db = L.lib.convert(ptr0) } catch (err) { const e2 = new Error("Se leyó el DWG pero no se pudo convertir su contenido. Guárdalo como DXF e inténtalo de nuevo."); e2.det = `v${L.V} convert: ${err.message || err}`; throw e2 }
            try { L.lib.dwg_free(ptr0) } catch (x) { } M = fromLibre(db); if (!M.ents.length) { const e2 = new Error("El DWG se abrió pero no se encontraron elementos en el espacio modelo."); e2.det = `v${L.V}: entidades ${(db.entities || []).length}, claves ${Object.keys(db).join(",")}`; throw e2 }
         }
         else throw new Error("Formato no admitido. Usa un archivo .dwg, .dxf o .pdf.");
         if (r) CV.fid = r.fid; else { freezeMeas(); CV.fid = ++fileNo } CV.pdf = null; CV.bmp = null; CV.pages = 0; build(M); CV.sel = -1; CV.cur = []; CV.calF = null; CV.fname = name; setMode("cad");
         const u = UNITS[M.ins]; CV.uAuto = u || null; if (u) { $("vUnits").value = String(u); CV.f = u } else { $("vUnits").value = "1"; CV.f = 1 }
         if (r && r.f > 0) { CV.calF = r.calF || null; CV.f = r.f; $("vUnits").value = r.u === "cal" && !CV.calF ? String(CV.f) : r.u } uCb.refresh();
         $("vEmpty").hidden = true; vResize(); vFit(); setTool("pan"); vList();
         infoTxt(); ok = true; if (!r) vGuardarPlano(file, name)
      }
      catch (err) { if (r) return false; console.error(err); $("vFileInfo").textContent = err.message || "No se pudo abrir el archivo."; $("vEmpty").hidden = false; $("vEmpty").innerHTML = `<b>No se pudo abrir el plano</b><span>${esc(err.message || "Error desconocido")}</span>${err.det ? `<small style="opacity:.7;font:12px ui-monospace,monospace;max-width:90%;word-break:break-word">Detalle técnico: ${esc(err.det)}</small>` : ""}` }
      finally { $("vLoad").hidden = true }
      return ok
   }
   // --- Guardar el plano y las mediciones en el dispositivo, para recuperarlos al recargar ---
   const VKEY = "tramitaVisor", vEmptyH = $("vEmpty").innerHTML;
   const idb = (modo, fn) => new Promise((ok, no) => { try { const q = indexedDB.open("tramita", 1); q.onupgradeneeded = () => q.result.createObjectStore("planos"); q.onerror = () => no(q.error);
      q.onsuccess = () => { const db = q.result, tx = db.transaction("planos", modo), rq = fn(tx.objectStore("planos")); tx.oncomplete = () => { db.close(); ok(rq && rq.result) }; tx.onerror = tx.onabort = () => { db.close(); no(tx.error) } } } catch (e) { no(e) } });
   function vGuardarPlano(file, name) { idb("readwrite", s => s.put({ name, file }, "ultimo")).catch(e => console.warn("No se guardó el plano", e)) }
   function vGuardar() {
      if (!vListo) return; clearTimeout(vGT); vGT = setTimeout(() => {
         try {
            const meas = CV.meas.map(m => { const o = { ...m }; if (!m.fz) { o._a = m.k === "area" ? mArea(m) : 0; o._p = mLen(m, true); o._l = mLen(m, false); if (m.parts) o.parts = m.parts.map(q => ({ ...q, _fa: pA(q.pts, q.ea) * fOf(m) ** 2 })) } return o });
            localStorage.setItem(VKEY, JSON.stringify({ meas, mid, fileNo, fid: CV.fid, fname: CV.fname, hay: !!CV.loaded, f: CV.f, calF: CV.calF, u: $("vUnits").value, ps: CV.ps, calP: CV.calP, page: CV.page }))
         } catch (e) { console.warn("No se guardaron las mediciones", e) }
      }, 300)
   }
   // Si el plano no se puede volver a abrir, sus mediciones quedan con su valor fijo, como las de un archivo anterior
   function vFijar(st) { CV.meas.forEach(m => { if (!m.fz && (m.fid || 0) === st.fid) { m.fz = true; m.fzA = m._a || 0; m.fzP = m._p || 0; m.fzL = m._l || 0; m.fname = m.fname || st.fname || "Plano"; if (m.parts) m.parts.forEach(q => q.fa = q._fa || 0) } }); CV.fid = ++fileNo }
   async function vRecuperar() {
      vAlAbrir = null; let st = null; try { st = JSON.parse(localStorage.getItem(VKEY)) } catch (e) { }
      if (!st || !Array.isArray(st.meas)) { vListo = true; return }
      CV.meas = st.meas; mid = st.mid || CV.meas.length; fileNo = st.fileNo || 0; CV.fid = st.fid || 0; CV.fname = st.fname; vList();
      let rec = false; if (st.hay) { try { const g = await idb("readonly", s => s.get("ultimo")); if (g && g.file) { $("vLoad").hidden = false; carga($("vLoad"), "Abriendo plano…"); rec = await abrir(g.file, g.name, st) } } catch (e) { console.warn(e) } }
      if (!rec) { vFijar(st); vList(); vDraw() } vListo = true; vGuardar()
   }
   function vBorrar() {
      clearTimeout(vGT); try { localStorage.removeItem(VKEY) } catch (e) { } idb("readwrite", s => s.delete("ultimo")).catch(() => { });
      CV.meas = []; CV.comp = null; CV.cur = []; CV.sel = -1; CV.loaded = false; CV.pdf = null; CV.bmp = null; CV.fname = ""; $("vEmpty").innerHTML = vEmptyH; $("vEmpty").hidden = false; $("vFileInfo").textContent = ""; setTool("pan"); vList(); vDraw()
   }
   vAlAbrir = vRecuperar; if (!$("pgVisor").hidden) vRecuperar();
   // ===== Teclado tipo calculadora (solo en pantallas táctiles) =====
   // Casillas de cantidad de las líneas de obra y medida real al calibrar en el visor.
   {
      const okInp = el => el && el.tagName === "INPUT" && (el.dataset.f === "q" || el.dataset.f === "t" || el.id === "vCalIn");
      if (KT) $("vCalIn").setAttribute("inputmode", "none");
      const SV = (d, w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
      const IC = { bs: SV('<path d="M8 2h15a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H8L2 10z"/><path d="M12 7l6 6M18 7l-6 6"/>', 26, 20), ok: SV('<path d="M5 12.5l4.5 4.5L19 7" stroke-width="2.4"/>', 24, 24), nx: SV('<path d="M3 11h16M14 6l5 5-5 5M22 4v14"/>', 24, 22) };
      // "" = tecla en blanco, sin función
      const K = [["(", "("], [")", ")"], ["÷", "÷"], ["7", "7", "n"], ["8", "8", "n"], ["9", "9", "n"], ["bs", IC.bs, "", "Borrar un carácter"],
         ["izq", "‹", "", "Mover a la izquierda"], ["der", "›", "", "Mover a la derecha"], ["×", "×"], ["4", "4", "n"], ["5", "5", "n"], ["6", "6", "n"], ["clr", "Borrar", "s", "Borrar todo"],
         [""], ["sig", IC.nx, "", "Siguiente casilla"], ["-", "−"], ["1", "1", "n"], ["2", "2", "n"], ["3", "3", "n"], ["ok", IC.ok, "ok", "Listo"],
         ["eq", "=", "w", "Resolver"], ["+", "+"], ["0", "0", "n z"], [".", ".", "n"]];
      const kp = document.createElement("div"); kp.className = "kp"; kp.id = "kp"; kp.hidden = true;
      kp.innerHTML = `<div class="kph" role="slider" aria-label="Ajustar la altura del teclado" aria-orientation="vertical"><i></i></div><div class="kpb"><span class="e" id="kpE"></span><span class="r" id="kpR"></span></div><div class="kpg">${K.map(([k, t, c, a]) => !k ? '<span class="kpv" aria-hidden="true"></span>' : `<button type="button" data-k="${esc(k)}"${c ? ` class="${c}"` : ""}${a ? ` aria-label="${a}"` : ""}>${t}</button>`).join("")}</div>`;
      document.body.appendChild(kp);
      let cur = null;
      // Altura ajustable arrastrando la barrita de arriba; nunca más de la mitad de la pantalla
      const KR = 4, GAP = 5; let rowH = 52; try { rowH = +localStorage.getItem("tramitaKpAlto") || 52 } catch (x) { }
      const rowMax = () => { const resto = kp.offsetHeight - KR * rowH - (KR - 1) * GAP; return Math.max(40, Math.floor((innerHeight * 0.5 - 1 - resto - (KR - 1) * GAP) / KR)) };
      const setRow = h => { rowH = Math.round(Math.min(rowMax(), Math.max(40, h))); kp.style.setProperty("--kpr", rowH + "px"); if (!kp.hidden) document.body.style.paddingBottom = kp.offsetHeight + "px" };
      { const hd = kp.querySelector(".kph"); let y0 = null, h0 = 0;
         hd.addEventListener("pointerdown", e => { e.preventDefault(); hd.setPointerCapture(e.pointerId); y0 = e.clientY; h0 = rowH; kp.classList.add("drag") });
         hd.addEventListener("pointermove", e => { if (y0 != null) setRow(h0 + (y0 - e.clientY) / KR) });
         const fin = () => { if (y0 == null) return; y0 = null; kp.classList.remove("drag"); ver(); try { localStorage.setItem("tramitaKpAlto", rowH) } catch (x) { } };
         hd.addEventListener("pointerup", fin); hd.addEventListener("pointercancel", fin) }
      addEventListener("resize", () => { if (!kp.hidden) setRow(rowH) });
      const bar = () => { if (!cur) return; const v = cur.value, r = calcExpr(v); $("kpE").textContent = v; $("kpE").scrollLeft = 1e6; const big = r != null && r > QMAX; $("kpR").textContent = !v.trim() ? "" : r == null ? "No válida" : big ? "Máximo 9,999,999" : hasOp(v) ? "= " + r.toLocaleString("en-US", { maximumFractionDigits: 2 }) : ""; $("kpR").classList.toggle("bad", !!v.trim() && (r == null || big)) };
      const show = el => { cur = el; kp.hidden = false; document.body.classList.add("kpOn"); setRow(rowH); document.body.style.paddingBottom = kp.offsetHeight + "px"; bar(); setTimeout(ver, 30) };
      // Desplaza la página para que la casilla (y su línea) quede visible sobre el teclado
      const ver = () => { if (!cur) return; const r = (cur.closest(".ln") || cur).getBoundingClientRect(), lim = innerHeight - kp.offsetHeight - 16; const d = r.bottom > lim ? r.bottom - lim : r.top < 70 ? r.top - 70 : 0; if (d) scrollBy({ top: d, behavior: "smooth" }) };
      const hide = () => { cur = null; kp.hidden = true; document.body.classList.remove("kpOn"); document.body.style.paddingBottom = "" };
      const fire = () => { cur.dispatchEvent(new Event("input", { bubbles: true })); bar() };
      const put = t => { const a = cur.selectionStart ?? cur.value.length, b = cur.selectionEnd ?? a;
         if (cur.id !== "vCalIn" && excede(cur.value.slice(0, a) + t + cur.value.slice(b))) { sacude(kp.querySelector(".kpb")); sacude(cur); $("kpR").textContent = "Máximo 9,999,999"; $("kpR").classList.add("bad"); clearTimeout(put.t); put.t = setTimeout(bar, 1200); return }
         cur.setRangeText(t, a, b, "end"); fire() };
      const lista = () => [...document.querySelectorAll('input[data-f="q"], input[data-f="t"]')].filter(e => e.offsetParent);
      document.addEventListener("focusin", e => { if (KT && okInp(e.target)) show(e.target) });
      document.addEventListener("focusout", e => { if (!okInp(e.target)) return; setTimeout(() => { if (okInp(document.activeElement)) return; if (dedo && cur) { cur.focus(); return } hide() }, 0) });
      document.addEventListener("input", e => { if (e.target === cur) bar() });
      // Las teclas no quitan el foco de la casilla
      // Las teclas actúan al tocarlas (no al soltar) y no quitan el foco de la casilla.
      // Bloquear el toque largo del sistema evita que al mantener presionado se cierre el teclado.
      kp.addEventListener("mousedown", e => e.preventDefault());
      kp.addEventListener("touchstart", e => { if (!e.target.closest(".kph")) e.preventDefault() }, { passive: false });
      kp.addEventListener("contextmenu", e => e.preventDefault());
      // Mantener presionado borrar (o ‹ ›) repite la acción, como en el teclado del teléfono
      let rep = 0, dedo = false; const stop = () => { clearTimeout(rep); clearInterval(rep); rep = 0; dedo = false };
      kp.addEventListener("pointerdown", e => {
         const b = e.target.closest("button[data-k]"); if (!b || !cur) return; e.preventDefault(); stop(); dedo = b.dataset.k !== "ok" && b.dataset.k !== "sig"; tecla(b.dataset.k);
         if (["bs", "izq", "der"].includes(b.dataset.k)) rep = setTimeout(() => { rep = setInterval(() => cur ? tecla(b.dataset.k) : stop(), 70) }, 400)
      });
      ["pointerup", "pointercancel", "pointerleave"].forEach(t => kp.addEventListener(t, stop));
      const tecla = k => {
         const el = cur; if (!el) return;
         if (k.length === 1 || k === "÷" || k === "×") return put(k);
         const a = el.selectionStart ?? el.value.length, z = el.selectionEnd ?? a;
         if (k === "bs") { if (a !== z) el.setRangeText("", a, z, "end"); else if (a > 0) el.setRangeText("", a - 1, a, "end"); fire() }
         else if (k === "clr") { el.value = ""; fire() }
         else if (k === "izq") { const p = Math.max(0, a - 1); el.setSelectionRange(p, p) }
         else if (k === "der") { const p = Math.min(el.value.length, z + 1); el.setSelectionRange(p, p) }
         else if (k === "eq") { const r = calcExpr(el.value); if (qOk(r) && el.value.trim()) { el.value = String(Math.round(r * 100) / 100); fire() } }
         else if (k === "sig") { const L = lista(), i = L.indexOf(el); if (i >= 0 && i < L.length - 1) L[i + 1].focus(); else el.blur() }
         else if (k === "ok") { if (el.id === "vCalIn") $("vCalOk").click(); else el.blur() }
      };
   }

   // ===== Montos en una sola línea =====
   // Si un monto no cabe en su espacio, se achica la letra lo necesario (nunca se parte en dos líneas)
   {
      const ajusta = el => { if (!el.clientWidth) return; el.style.fontSize = ""; const w = el.clientWidth, sw = el.scrollWidth; if (sw > w + 1) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * w / sw * 0.97).toFixed(1) + "px" };
      const els = ["total", "miniT", "lSum", "mSum"].map($).filter(Boolean);
      const mo = new MutationObserver(ms => ms.forEach(m => ajusta(m.target.nodeType === 1 ? m.target : m.target.parentElement)));
      const ro = new ResizeObserver(() => els.forEach(ajusta));
      els.forEach(el => { mo.observe(el, { childList: true, characterData: true, subtree: true }); ro.observe(el.parentElement); ro.observe(el); ajusta(el) });
      // Desglose: si un monto no cabe, se achica la letra de la tabla (hasta 10 px) para que los montos sigan en una línea
      const rb = $("recBody"), ajustaTabla = () => { const t = rb.querySelector("table"); if (!t || !rb.clientWidth) return; t.style.fontSize = ""; let f = parseFloat(getComputedStyle(t).fontSize); while (t.scrollWidth > rb.clientWidth + 1 && f > 10) { f -= 0.5; t.style.fontSize = f + "px" } };
      new MutationObserver(ajustaTabla).observe(rb, { childList: true }); new ResizeObserver(ajustaTabla).observe(rb);
   }

   route();

}