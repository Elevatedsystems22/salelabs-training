// Presentation prompter: shows the Phone or Zoom presentation script one section at a time,
// plus the client's details with Copy buttons. Renders into any document (the side panel's
// floating Picture-in-Picture window, or the pop-out window).
(() => {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Script format (Settings): a line starting with "# " starts a new section (its title);
  // the lines under it are what to say. Blank lines separate paragraphs.
  // [brackets] = highlighted direction; {client} {agent} {sponsor} = filled in.
  function parse(text) {
    const steps = [];
    let cur = null;
    for (const raw of (text || "").split("\n")) {
      const line = raw.replace(/\s+$/, "");
      if (/^#\s+/.test(line)) { cur = { title: line.replace(/^#\s+/, ""), lines: [] }; steps.push(cur); continue; }
      if (!cur) { cur = { title: "Script", lines: [] }; steps.push(cur); }
      cur.lines.push(line);
    }
    steps.forEach((s) => {
      s.paras = s.lines.join("\n").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    });
    return steps.filter((s) => s.title || s.paras.length);
  }

  function paraHtml(str, names, fs) {
    const fillPlain = (t) => t.replace(/\{(client|CLIENT|agent|sponsor|rel)\}/g, (m, k) => names[k] || "");
    return "<p style=\"font-size:" + fs + "px\">" + str.split(/(\[[^\]]*\])/).map((p) => {
      if (!p) return "";
      if (p[0] === "[" && p[p.length - 1] === "]") return "<span class=\"hl\">" + esc(fillPlain(p.slice(1, -1))) + "</span>";
      return p.split(/(\{(?:client|CLIENT|agent|sponsor|rel)\})/).map((q) => {
        const m = q.match(/^\{(\w+)\}$/);
        return m ? "<span class=\"hl\">" + esc(names[m[1]] || "") + "</span>" : esc(q).replace(/\n/g, "<br>");
      }).join("");
    }).join("") + "</p>";
  }

  function copyText(doc, text) {
    const nav = doc.defaultView && doc.defaultView.navigator;
    if (nav && nav.clipboard) return nav.clipboard.writeText(text).catch(() => fallback());
    return Promise.resolve(fallback());
    function fallback() {
      const ta = doc.createElement("textarea");
      ta.value = text; doc.body.appendChild(ta); ta.select();
      try { doc.execCommand("copy"); } catch (e) {}
      ta.remove();
    }
  }

  // ctx = { lead: {fields}, names: {client, agent, sponsor, rel, full}, settings, type: "phone"|"zoom", scriptKey, rawType }
  function mount(doc, ctx) {
    const P = window.CA_PRES;
    const f = (ctx.lead && ctx.lead.fields) || {};
    const st = {
      format: ctx.type === "phone" ? "phone" : "zoom", kind: ctx.kind === "appointment" ? "appointment" : "now", step: 0, fs: 16,
      lead: P.leadIntroFor(ctx.scriptKey, ctx.rawType), reb: null, drawer: null, copied: "",
      form: { family: "", occupation: "", recreation: "", me: "", additional: [ctx.call && ctx.call.answers, ctx.call && ctx.call.notes].filter(Boolean).join("\n") }
    };
    const closing = P.STEPS[P.STEPS.length - 1].blocks.find((b) => b.rebuttals).rebuttals;
    const names = Object.assign({ spouse: f.spouse || "" }, ctx.names || {});
    const leadKey = "form:" + (((f.phone || "").replace(/\D/g, "").slice(-10)) || (f.name || "lead"));
    const details = [
      ["Name", names.full || f.name], ["Phone", f.phone], ["Address", f.address], ["Email", f.email],
      ["Sponsor", f.sponsor], ["Relationship", f.relationship]
    ].filter((d) => d[1]);

    function fill(str) {
      str = str.replace(/\{topic\}/g, P.TOPICS[st.lead] || "your no-cost benefits");
      // {client} etc. -> highlighted names; [text] -> highlighted placeholder
      const fb = { client: "(client)", CLIENT: "(CLIENT)", agent: "(agent)", sponsor: "(referrer's name)", rel: "(friend/family member)", spouse: "(spouse's name)" };
      const val = (k) => (names[k] && !/^\(/.test(names[k]) ? names[k] : fb[k] || "");
      return str.split(/(\[[^\]]*\]|\{(?:client|CLIENT|agent|sponsor|rel|spouse)\})/).map((p) => {
        if (!p) return "";
        if (p[0] === "[") return "<span class=\"hl\">" + esc(p.slice(1, -1)) + "</span>";
        const m = p.match(/^\{(\w+)\}$/);
        if (m) return "<span class=\"hl\">" + esc(val(m[1])) + "</span>";
        return esc(p);
      }).join("");
    }
    // Zoom only: a small copy of the slide the client should be looking at. Tap it to make it bigger.
    function slideHtml(step) {
      if (st.format !== "zoom" || !step.slides) return "";
      const src = (n) => chrome.runtime.getURL("slides/" + n + ".jpg"), many = step.slides.length > 1;
      return "<div class=\"p-slide" + (st.big ? " big" : "") + "\"><button type=\"button\" data-p=\"slide\" aria-label=\"" + (st.big ? "Make the slide smaller" : "Make the slide bigger") + "\">" + step.slides.map((n) => "<img src=\"" + esc(src(n)) + "\" alt=\"" + esc(step.title) + " slide\">").join("") + "</button><p><b>Share " + (many ? "these slides" : "this slide") + " in eApp</b>" + (st.big ? "" : "<span>Check that your client sees " + (many ? "them" : "it") + ". Tap to enlarge.</span>") + "</p></div>";
    }
    const fsStyle = () => " style=\"font-size:" + st.fs + "px\"";

    function blocksHtml(blocks) {
      // Blocks marked only: "phone" or "zoom" show in that format only.
      return blocks.filter((b) => !b.only || b.only === st.format).map((b) => {
        if (b.s) return "<p class=\"say\"" + fsStyle() + ">" + fill(b.s) + "</p>";
        if (b.t) return "<p class=\"coach\">" + fill(b.t) + "</p>";
        if (b.d) return "<p class=\"dir\">" + fill(b.d) + "</p>";
        if (b.q) return "<p class=\"cue\">" + fill(b.q) + "</p>";
        if (b.h) return "<h3>" + esc(b.h) + "</h3>";
        if (b.ol) return "<ol" + fsStyle() + ">" + b.ol.map((x) => "<li>" + fill(x) + "</li>").join("") + "</ol>";
        if (b.formInputs) return "<details class=\"p-form\"" + (Object.values(st.form).some(Boolean) ? "" : " open") + "><summary>F.O.R.M. client notes</summary>" +
          [["family", "Family"], ["occupation", "Occupation"], ["recreation", "Recreation"], ["me", "Me (commonalities)"], ["additional", "Additional notes"]].map(([k, l]) =>
            "<label>" + l + "<textarea rows=\"2\" data-form=\"" + k + "\">" + esc(st.form[k]) + "</textarea></label>").join("") + "</details>";
        if (b.formNotes) {
          const rows = [["Family", st.form.family], ["Occupation", st.form.occupation], ["Recreation", st.form.recreation], ["Me", st.form.me], ["Notes", st.form.additional]].filter((r) => r[1]);
          return "<div class=\"p-notes\"><b>From Rapport Building</b>" + (rows.length ? rows.map((r) => "<div><span>" + r[0] + ":</span> " + esc(r[1]) + "</div>").join("") : "<div class=\"muted\">No F.O.R.M. notes yet. Add them in Rapport Building.</div>") + "</div>";
        }
        if (b.rebuttals) return "<div class=\"p-rebs\"><b>Quick objection rebuttals</b><div class=\"p-reb-btns\">" + b.rebuttals.map((r, i) => "<button type=\"button\" data-p=\"reb:" + i + "\" class=\"" + (st.reb === i ? "on" : "") + "\">" + esc(r.label) + "</button>").join("") + "</div>" +
          (st.reb != null && b.rebuttals[st.reb] ? "<div class=\"p-reb\">" + b.rebuttals[st.reb].paras.map((x) => "<p" + fsStyle() + ">" + fill(x) + "</p>").join("") + "</div>" : "") + "</div>";
        return "";
      }).join("");
    }

    function stepBody(step) {
      if (step.intro) return { title: step.title + " · " + (st.kind === "now" ? "Now" : "Appointment") + " " + (st.format === "zoom" ? "Zoom" : "Phone"), html: blocksHtml(P.INTROS[st.kind + "-" + st.format]) };
      if (step.leadIntro) {
        const li = P.LEAD_INTROS[st.lead];
        const chips = "<div class=\"p-chips\">" + Object.keys(P.LEAD_INTROS).map((k) => "<button type=\"button\" data-p=\"lead:" + k + "\" class=\"" + (k === st.lead ? "on" : "") + "\">" + esc(P.LEAD_INTROS[k].title) + "</button>").join("") + "</div>";
        return { title: li.title, html: chips + blocksHtml(li.blocks) };
      }
      return { title: step.title, html: blocksHtml(step.blocks) };
    }

    doc.title = "Presentation · " + (names.full || "Call Assist");
    doc.body.className = "pres";

    function render() {
      const steps = P.STEPS;
      const step = steps[st.step];
      const body = stepBody(step);
      let opts = "", sec = "";
      steps.forEach((x, i) => {
        if (x.section !== sec) { if (sec) opts += "</optgroup>"; sec = x.section; opts += "<optgroup label=\"" + esc(sec) + "\">"; }
        opts += "<option value=\"" + i + "\"" + (i === st.step ? " selected" : "") + ">" + (i + 1) + ". " + esc(x.leadIntro ? P.LEAD_INTROS[st.lead].title : x.title) + "</option>";
      });
      opts += "</optgroup>";
      const tips = P.TIPS[step.section] || [];
      doc.body.innerHTML =
        "<header class=\"p-top\">" +
          "<div class=\"p-seg\" role=\"group\" aria-label=\"Appointment or now\"><button type=\"button\" data-p=\"kind:appointment\" class=\"" + (st.kind === "appointment" ? "on" : "") + "\">Appt</button><button type=\"button\" data-p=\"kind:now\" class=\"" + (st.kind === "now" ? "on" : "") + "\">Now</button></div>" +
          "<div class=\"p-seg\" role=\"group\" aria-label=\"Zoom or phone\"><button type=\"button\" data-p=\"format:zoom\" class=\"" + (st.format === "zoom" ? "on" : "") + "\">Zoom</button><button type=\"button\" data-p=\"format:phone\" class=\"" + (st.format === "phone" ? "on" : "") + "\">Phone</button></div>" +
          "<span class=\"p-size\"><button type=\"button\" data-p=\"smaller\" aria-label=\"Smaller text\">A−</button><button type=\"button\" data-p=\"bigger\" aria-label=\"Larger text\">A+</button></span>" +
        "</header>" +
        "<div class=\"p-jump\"><label class=\"sr\" for=\"p-jump\">Go to section</label><select id=\"p-jump\" data-jump=\"1\">" + opts + "</select><span class=\"p-count\">" + (st.step + 1) + "/" + steps.length + "</span></div>" +
        "<div class=\"p-progress\"><div style=\"width:" + Math.round(((st.step + 1) / steps.length) * 100) + "%\"></div></div>" +
        "<main class=\"p-main\"><div class=\"p-sec\">" + esc(step.section) + "</div><h2>" + esc(body.title) + "</h2>" + (step.eapp ? "<p class=\"p-eapp\"><b>eApp screen:</b> " + esc(step.eapp) + "</p>" : "") + slideHtml(step) + body.html + "</main>" +
        (st.drawer === "tips" ? "<div class=\"p-drawer\"><b>" + esc(step.section) + " tips</b>" + tips.map((t) => "<div class=\"p-tip\"><span>" + esc(t[0]) + "</span>" + esc(t[1]) + "</div>").join("") + "</div>" : "") +
        (st.drawer === "obj" ? "<div class=\"p-drawer\"><b>What did they say?</b><div class=\"p-reb-btns\">" + closing.map((r, i) => "<button type=\"button\" data-p=\"obj:" + i + "\" class=\"" + (st.obj === i ? "on" : "") + "\">" + esc(r.label) + "</button>").join("") + "</div>" + (st.obj != null ? "<div class=\"p-reb\">" + closing[st.obj].paras.map((x) => "<p" + fsStyle() + ">" + fill(x) + "</p>").join("") + "</div>" : "") + "</div>" : "") +
        (st.drawer === "client" ? "<div class=\"p-drawer\"><b>Client details · tap to copy</b><div class=\"p-copy\">" + (details.length ? details.map((d, i) => "<button type=\"button\" data-p=\"copy:" + i + "\"><span>" + esc(d[0]) + (st.copied === d[0] ? " · copied" : "") + "</span><b>" + esc(d[1]) + "</b></button>").join("") : "<span class=\"muted\">No client details from EPIC.</span>") + "</div></div>" : "") +
        "<div class=\"p-tabs\"><button type=\"button\" data-p=\"drawer:obj\" class=\"p-objbtn " + (st.drawer === "obj" ? "on" : "") + "\">Objections</button><button type=\"button\" data-p=\"drawer:tips\" class=\"" + (st.drawer === "tips" ? "on" : "") + "\">Tips</button><button type=\"button\" data-p=\"drawer:client\" class=\"" + (st.drawer === "client" ? "on" : "") + "\">Client details</button></div>" +
        "<footer class=\"p-foot\"><button type=\"button\" class=\"p-back\" data-p=\"back\"" + (st.step === 0 ? " disabled" : "") + ">← Back</button>" +
          "<button type=\"button\" class=\"p-next\" data-p=\"next\"" + (st.step >= steps.length - 1 ? " disabled" : "") + ">Next →</button></footer>";
    }

    function saveForm() { try { chrome.storage.local.set({ [leadKey]: st.form }); } catch (e) {} }

    doc.addEventListener("click", (e) => {
      const b = e.target.closest("[data-p]");
      if (!b || b.disabled) return;
      const a = b.getAttribute("data-p");
      const n = P.STEPS.length;
      let toTop = false;
      if (a.startsWith("kind:")) st.kind = a.slice(5);
      else if (a.startsWith("format:")) st.format = a.slice(7);
      else if (a.startsWith("lead:")) st.lead = a.slice(5);
      else if (a === "next") { st.step = Math.min(n - 1, st.step + 1); st.reb = null; toTop = true; }
      else if (a === "back") { st.step = Math.max(0, st.step - 1); st.reb = null; toTop = true; }
      else if (a === "slide") st.big = !st.big;
      else if (a === "smaller") st.fs = Math.max(13, st.fs - 1);
      else if (a === "bigger") st.fs = Math.min(24, st.fs + 1);
      else if (a.startsWith("reb:")) { const i = Number(a.slice(4)); st.reb = st.reb === i ? null : i; }
      else if (a.startsWith("obj:")) { const i = Number(a.slice(4)); st.obj = st.obj === i ? null : i; }
      else if (a.startsWith("drawer:")) { const d = a.slice(7); st.drawer = st.drawer === d ? null : d; }
      else if (a.startsWith("copy:")) {
        const d = details[Number(a.slice(5))];
        copyText(doc, d[1]).then(() => { st.copied = d[0]; render(); setTimeout(() => { st.copied = ""; render(); }, 1500); });
        return;
      }
      render();
      if (toTop) { const m = doc.querySelector(".p-main"); if (m) m.scrollTop = 0; }
    });
    doc.addEventListener("change", (e) => {
      if (e.target.getAttribute && e.target.getAttribute("data-jump")) { st.step = Number(e.target.value); st.reb = null; render(); }
    });
    doc.addEventListener("input", (e) => {
      const k = e.target.getAttribute && e.target.getAttribute("data-form");
      if (k) { st.form[k] = e.target.value; saveForm(); }
    });
    doc.addEventListener("keydown", (e) => {
      if (e.target.closest && e.target.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { const x = doc.querySelector("[data-p=next]"); if (x && !x.disabled) x.click(); }
      if (e.key === "ArrowLeft" || e.key === "PageUp") { const x = doc.querySelector("[data-p=back]"); if (x && !x.disabled) x.click(); }
    });
    render();
    try { chrome.storage.local.get({ [leadKey]: null }, (res) => { if (res && res[leadKey]) { const pre = st.form.additional; st.form = Object.assign(st.form, res[leadKey]); if (!st.form.additional) st.form.additional = pre; render(); } }); } catch (e) {}
  }

  // Open the prompter floating on top of every app (Chrome's Document Picture-in-Picture).
  async function float(ctx) {
    if (!("documentPictureInPicture" in window)) throw new Error("Floating windows aren't available in this version of Chrome.");
    const cssP = fetch(chrome.runtime.getURL("present.css")).then((r) => r.text()).catch(() => "");
    const pip = await window.documentPictureInPicture.requestWindow({ width: 400, height: 600 });
    const style = pip.document.createElement("style");
    style.textContent = await cssP;
    pip.document.head.appendChild(style);
    mount(pip.document, ctx);
    return pip;
  }

  window.CA_Presenter = { parse, mount, float };
})();
