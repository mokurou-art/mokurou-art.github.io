 
 
 
 
 
(function () {
  var endMode = false, leadN = 0;    
  var pages = [], idx = 0, win = null, acts = null, lastRoom = "", busy = false, blocksNow = [];

  function stepText(step) {
     
    var out = [];
    [].forEach.call(step.children, function (d) {
      if (/\bpaper\b/.test(d.className)) out.push({ html: d.outerHTML });
      else if (d.textContent.trim()) out.push({ text: d.textContent });
    });
    return out;
  }

   
  function paginate(blocks) {
    var res = [], kiris = [];
    blocks.forEach(function (b) {
      var hajime = res.length; if (b.kiri) kiris.push(function () { if (res[hajime]) res[hajime].kiri = true; });
      if (b.html) { res.push({ html: b.html }); return; }
      var lines = b.text.split("\n"), cur = "";
      var fits = function (t) { win.textContent = t; win.appendChild(mark()); return win.scrollHeight <= win.clientHeight + 1; };
      lines.forEach(function (ln) {
        var tryT = cur ? cur + "\n" + ln : ln;
        if (fits(tryT)) { cur = tryT; return; }
        if (cur) { res.push({ text: cur.replace(/\n+$/, "") }); cur = ""; }
        if (fits(ln)) { cur = ln; return; }
         
        var parts = ln.split(/(?<=。)/), piece = "";
        parts.forEach(function (p) {
          if (fits(piece + p)) { piece += p; return; }
          if (piece) { res.push({ text: piece }); piece = ""; }
          var ch = "";
           
          for (var i = 0; i < p.length; i++) { if (fits(ch + p[i])) ch += p[i]; else { var k = ch.length; if (/[。、」』）…―ー]/.test(p[i])) { k--; while (k > 1 && /[。、」』）…―ー]/.test(ch[k])) k--; } if (k < 1) k = ch.length; res.push({ text: ch.slice(0, k) }); ch = ch.slice(k) + p[i]; } }
          piece = ch;
        });
        cur = piece;
      });
      if (cur.replace(/\n/g, "").trim()) res.push({ text: cur.replace(/^\n+|\n+$/g, "") });
    });
    kiris.forEach(function (f) { f(); });
    return res.length ? res : [{ text: "" }];
  }

  var leadBlocks = 0;
  function wakeru(bs) { var a = leadBlocks ? paginate(bs.slice(0, leadBlocks)) : []; leadN = a.length; var z = a.concat(paginate(bs.slice(leadBlocks))), q = z[z.length - 1]; if (q && q.html) z.push({ html:q.html, toji:true }); return z; }

  function mark() { var s = document.createElement("span"); s.className = "pg-next"; s.textContent = "▼"; s.setAttribute("aria-hidden", "true"); return s; }

  var kagi = false;    
  document.addEventListener("keydown", function () { kagi = true; }, true); document.addEventListener("pointerdown", function () { kagi = false; }, true);
  var hist = [], histS = null, mae = null;    
  function prev() { if (idx > -hist.length) { idx--; show(); } }
  function show() {
    var p = idx < 0 ? hist[hist.length + idx] : pages[idx], last = idx >= pages.length - 1, mukashi = idx < 0;
    win.parentNode.classList.toggle("pg-mukashi", mukashi);    
    var kk = -1; pages.forEach(function (x, i) { if (x.kiri) kk = i; }); document.body.classList.toggle("pg-yume", !mukashi && idx < kk);
    if (mae) mae.style.display = idx > -hist.length && !endMode ? "" : "none";
    win.textContent = "";
     
    var nokori = "", narabi = hist.concat(pages), ima = hist.length + idx, soko = mukashi ? 0 : hist.length;
    if (!p.html && !endMode) soto: for (var k = ima - 1; k >= soko && !narabi[k].html && !narabi[k + 1].kiri; k--) {
      var gyou = narabi[k].text.split("\n"); gyou.push("");    
      for (var g = gyou.length - 1; g >= 0; g--) {
        var t = gyou[g] + "\n" + nokori; win.textContent = t + p.text; if (!last) win.appendChild(mark());
        if (win.scrollHeight > win.clientHeight + 1) break soto; nokori = t;
      }
    }
    nokori = nokori.replace(/^\n+/, "");
    win.textContent = "";
    if (nokori) { win.classList.remove("pg-paper"); var a = document.createElement("span"); a.className = "pg-mae-bun"; a.textContent = nokori; var b = document.createElement("span"); b.className = "pg-ima"; b.textContent = p.text; win.appendChild(a); win.appendChild(b); }
    else if (p.html) { win.innerHTML = p.html; win.classList.add("pg-paper"); } else { win.classList.remove("pg-paper"); win.textContent = p.text; }
    if (!last) win.appendChild(mark());
    win.classList.toggle("pg-more", !last);
    if (acts) acts.style.visibility = last ? "" : "hidden";
    var rm = win.parentNode; if (rm) rm.classList.toggle("pg-kami", !!p.html);    
    if (rm && endMode) { rm.classList.toggle("pg-lead", idx < leadN); rm.classList.toggle("pg-owari", last); }    
    if (last && acts) { var f = acts.querySelector('[role="button"]'); if (f && kagi && document.activeElement === win) f.focus(); }
  }

  function next() { if (idx < pages.length - 1) { idx++; show(); } }

  function setup(newSteps) {
    var room = document.querySelector(".room");
    if (!room) { win = null; document.body.classList.remove("pg-yume"); return; }
    var mae_pages = pages, mae_chuui = setup.chuui; setup.chuui = room.classList.contains("chuui");
    win = room.querySelector(".desc"); acts = room.querySelector(".acts");
    if (!win) return;
    if (histS !== window.S) { histS = window.S; hist = []; } else if (!mae_chuui) hist = hist.concat(mae_pages.filter(function (x) { return !x.toji; })).slice(-80);
    if (!setup.chuui && !room.querySelector(".pg-modoru")) { mae = document.createElement("div"); mae.className = "pg-modoru"; mae.setAttribute("role", "button"); mae.setAttribute("tabindex", "0"); mae.textContent = "まえの文";
      mae.addEventListener("click", function (e) { e.stopPropagation(); prev(); }); mae.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); prev(); } }); room.appendChild(mae); }
    var heya = (room.querySelector(".heya") || {}).textContent || "";
    var roomText = win.textContent;
    var blocks = [];
     
    if (window.UI && UI.tsuzuki) { UI.tsuzuki = false; newSteps = newSteps.slice(-1); lastRoom = ""; }
    if (window.S && S.turn === 0) lastRoom = "";
    newSteps.forEach(function (s) { blocks = blocks.concat(stepText(s)); });
     
    var ds = [].slice.call(room.querySelectorAll(".desc"));
    endMode = ds.length > 1 || !!room.querySelector(".endt");
    leadBlocks = 0;
    if (endMode) {
      blocks = blocks.concat(ds.map(function (d) { return { text: d.textContent }; }));
      leadBlocks = newSteps.length ? blocks.length - ds.length : 0;
      leadBlocks += ds.filter(function (d) { return d.classList.contains("lead"); }).length;
      ds.slice(1).forEach(function (d) { d.style.display = "none"; });
      var end = room.querySelector(".endt"); if (end) room.insertBefore(win, end.nextSibling);
      win.classList.remove("lead");
      lastRoom = "";
    } else {
      if (heya !== lastRoom || !blocks.length) blocks.push({ text: roomText, kiri: blocks.length > 0 && window.S && S.turn === 0 && blocks[0].text.trim() === OKURI.T.b1_intro.trim() });
      lastRoom = heya;
    }
    win.setAttribute("tabindex", "0");
    win.setAttribute("role", "button");
    win.setAttribute("aria-label", "文を読みすすめる");
    blocksNow = blocks;
    busy = true;
    var keep = win.style.overflow; win.style.overflow = "hidden";
    pages = wakeru(blocks); idx = 0;
    win.style.overflow = keep;
    show();
    busy = false;
    window.scrollTo(0, 0);    
  }

  document.addEventListener("click", function (e) {
    if (!win || !win.classList.contains("pg-more")) return;
    if (e.target.closest && e.target.closest(".room") && !(e.target.closest(".acts"))) next();
  });
  document.addEventListener("keydown", function (e) {
    if (!win || !win.classList.contains("pg-more")) return;
    if (e.target !== win && e.target !== document.body) return;    
    if (e.key === "Enter" || e.key === " ") { if (document.activeElement === win || document.activeElement === document.body) { e.preventDefault(); next(); } }
  });

  var mo = new MutationObserver(function (muts) {
    if (busy) return;
    var newSteps = [], roomChanged = false;
    muts.forEach(function (m) {
      [].forEach.call(m.addedNodes, function (n) {
        if (n.nodeType !== 1) return;
        if (n.classList.contains("step") && n.parentNode && n.parentNode.classList.contains("log")) newSteps.push(n);
        if (n.classList.contains("room")) roomChanged = true;
      });
    });
    if (roomChanged) setup(newSteps.reverse ? newSteps : newSteps);
  });
   
  function relayout() { var r = document.querySelector(".room"); if (!r || !blocksNow.length) return; win = [].filter.call(r.querySelectorAll(".desc"), function (d) { return d.style.display !== "none"; })[0]; acts = r.querySelector(".acts"); if (!win) return; var kazu = function (p) { return (p.text || p.html || "").replace(/\s/g, "").length; }, yonda = 0; for (var y = 0; y < idx; y++) yonda += kazu(pages[y]); busy = true; win.classList.remove("pg-paper"); r.classList.remove("pg-kami"); win.textContent = ""; var keep = win.style.overflow; win.style.overflow = "hidden"; pages = wakeru(blocksNow); idx = 0; while (idx < pages.length - 1 && yonda >= kazu(pages[idx])) yonda -= kazu(pages[idx++]); win.style.overflow = keep; busy = false; show(); }
  function start() {
    mo.observe(document.body, { childList: true, subtree: true });
     
    var first = document.querySelector(".log > .step");
    if (document.querySelector(".room")) setup(first ? [first] : []);
    [].forEach.call(document.querySelectorAll("link[rel=stylesheet]"), function (l) { l.addEventListener("load", relayout); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    window.addEventListener("load", relayout);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.addEventListener("resize", relayout);
})();
