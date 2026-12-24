 
 
 
 
(function () {
  var D = window.OKURI;
  var cs = document.createElement("link"); cs.rel = "stylesheet"; cs.href = "akari.css"; document.head.appendChild(cs);    
  var DAI = "255,168,82", RO = "255,122,48", SHIRO = "255,214,160", AO = "120,160,215";
  D.AKARI = {
    study:    { ji:"#0c0a09", hi:[[33,52,62,DAI,.62,3.9],[58,20,34,DAI,.26,5.3]], so:[["chiri",.9]], rt:.0 },
    study2:   { ji:"#100c09", hi:[[38,46,92,DAI,.78,4.1]], so:[["chiri",1]], rt:.3 },
    living:   { ji:"#1a100b", hi:[[24,60,104,RO,.72,3.1],[24,62,44,SHIRO,.55,2.3],[58,18,90,DAI,.3,0]], so:[["yuragi",.45],["hinoko",.8]], rt:.22 },
    kitchen:  { ji:"#21150b", hi:[[36,4,150,"255,188,112",.66,0],[36,8,64,SHIRO,.45,0]], so:[["chiri",.7]], rt:.0 },
    private:  { ji:"#131217", hi:[[44,12,96,SHIRO,.34,0],[16,34,40,AO,.16,0]], so:[["chiri",.6]], rt:.25 },
    basement: { ji:"#050506", hi:[], so:[["chiri",.8]], rt:.78, rsize:58 },
    barn:     { ji:"#080a0d", hi:[[56,8,70,AO,.2,0]], so:[["chiri",1]], rt:.6, rsize:66 },
    present:  { ji:"#080607", hi:[[50,34,26,DAI,.14,6.1]], so:[["chiri",.8]], rt:.66, rsize:70 },
    entrance: { ji:"#0a0d12", hi:[[48,28,84,AO,.3,0]], so:[["chiri",.5]], rt:.42 },
    yule:     { ji:"#06070a", hi:[[48,24,88,AO,.34,0]], so:[["fubuki",.8]], rt:.3 },
    owari:    { ji:"#0b0e14", hi:[[46,26,96,AO,.26,0]], so:[["yuki",.8]], rt:0 },
    dai:      { ji:"#0a0807", hi:[[36,62,86,DAI,.6,3.9]], so:[["hinoko",.35],["yuki",.55]], rt:0 }
  };
  function mk(c, p) { var d = document.createElement("div"); d.className = c; if (p) p.appendChild(d); return d; }
  function hi(box, x, y, r, c, k, t) {
    var d = mk("hi" + (t ? "" : " tomaru"), box), s = d.style;
    s.setProperty("--x", x + "%"); s.setProperty("--y", y + "%"); s.setProperty("--r", r + "%");
 
    var g = []; for (var i = 0; i <= 12; i++) { var q = i / 12; g.push("rgba(" + c + "," + (k * Math.pow(1 - q * q, 2.6) * (1 - q * .35)).toFixed(4) + ") " + (q * 100).toFixed(1) + "%"); }
    s.setProperty("--g", "radial-gradient(circle closest-side," + g.join(",") + ")");
    if (t) s.setProperty("--t", t + "s");
  }
  function so(box, n, k) { var im = document.createElement("img"); im.className = "so"; im.alt = ""; im.src = "ugoki/" + n + ".png"; im.style.opacity = k; box.appendChild(im); }
  function kumu(key, rantan) {
    var A = D.AKARI[key], box = mk("akari"); box.setAttribute("aria-hidden", "true"); box.style.setProperty("--ji", A.ji);
    A.hi.forEach(function (h) { hi(box, h[0], h[1], h[2], h[3], h[4], h[5]); });
    if (rantan && A.rt) { hi(box, 30, 60, A.rsize || 54, DAI, A.rt, 3.7); }
    A.so.forEach(function (s) { so(box, s[0], s[1]); });
    return box;
  }
  D.kumuAkari = kumu;
  function kagi(room) {
    if (room.classList.contains("daimen")) return null;
    if (room.classList.contains("chuui")) return "study";
    if (room.classList.contains("end")) return "owari";
    if (S.yule) return "yule";
    return S.room;
  }
   
  D.DAIJI_E = "img/daiji.png";
  D.DAI_E_ATO = "img/daimen_zenbu.jpg";    
  D.DAI_E = "img/daimen.jpg";    
  function dai(room) {
    var box = kumu("dai"); var im = function (c, s) { var i = document.createElement("img"); i.className = c; i.alt = ""; i.src = s; return i; };
    var ato = D.DAI_E_ATO && typeof seenEnds === "function" && seenEnds().length > 0;
    if (D.DAI_E) { room.classList.add("ichimai"); if (ato) room.classList.add("ato");
       
      var tj = room.querySelector(".dai"); if (tj && D.DAIJI_E) { tj.innerHTML = '<img src="' + D.DAIJI_E + '" alt="' + tj.textContent + '">'; } box.insertBefore(im("e", ato ? D.DAI_E_ATO : D.DAI_E), box.firstChild); }
    else { box.insertBefore(im("yule", "img/yule.png"), box.firstChild); box.insertBefore(im("alan", "img/alan.png"), box.children[1]); mk("kage", box); }
    room.insertBefore(box, room.firstChild);
  }
   
  function shiku() {
    var room = document.querySelector(".main .room"); if (!room || room.querySelector(".akari")) return;
    if (room.classList.contains("daimen")) return dai(room);
    var k = kagi(room); if (!k || !D.AKARI[k]) return;
    room.classList.add("ak"); room.insertBefore(kumu(k, S.inv && S.inv.indexOf("lantern") >= 0), room.firstChild);
  }
  new MutationObserver(shiku).observe(document.body, { childList: true, subtree: true });
  shiku();
})();

 
(function () {
  var cs = document.createElement("link"); cs.rel = "stylesheet"; cs.href = "yosooi.css"; document.head.appendChild(cs);
  cs.addEventListener("load", function () { window.dispatchEvent(new Event("resize")); });    
  function tokei() {    
    var fun = S.yule ? 360 : S.turn * 10, a = 180 + fun / 2, b = fun % 60 * 6, ten = "";
    for (var i = 0; i < 12; i++) ten += '<path d="M20 4.2v' + (i % 3 ? 1.6 : 3.4) + '" transform="rotate(' + i * 30 + ' 20 20)"/>';
    return '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true"><circle cx="20" cy="20" r="18.6"/>' + ten + '<path stroke-width="1.8" d="M20 21.5V11.5" transform="rotate(' + a + ' 20 20)"/><path d="M20 22.5V7.5" transform="rotate(' + b + ' 20 20)"/></svg>';
  }
  var ugoku = !(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  function totonoe(ms) {
    var c = document.querySelector(".clock");
    if (c && c.firstChild && !c.querySelector("svg")) c.insertAdjacentHTML("afterbegin", tokei());
    [].forEach.call(document.querySelectorAll(".main .room .acts"), function (a) {
      if (a.dataset.ok) return; a.dataset.ok = 1;
      if (a.children.length > 8) a.classList.add("ooi");
      [].forEach.call(a.children, function (b) { var m = b.children.length ? null : b.textContent.match(/^(.+?)(（.+）へ?)$/); if (!m) return; b.textContent = m[1]; var s = document.createElement("span"); s.className = "jikan sue"; s.textContent = m[2]; b.appendChild(s); });
    });
    var d = document.querySelector(".main .room .desc");
    if (d && ugoku && d.animate && ms.some(function (m) { return m.target === d || (m.target.className === "main"); })) d.animate([{ opacity:0 }, { opacity:1 }], { duration:420, easing:"ease-out" });
  }
  new MutationObserver(totonoe).observe(document.body, { childList:true, subtree:true });
  totonoe([]);
})();
