 
 
 
 
 
 
 

var D = OKURI;
var S, LOG = [], PENDING = [];
var SAVE_KEY = "okurimono_v03_save", ENDS_KEY = "okurimono_v03_ends";
var MAX_TURN = 36;    
var DEBUG = /[?&]debug=1/.test(String((typeof location !== "undefined" && location.search) || ""));
var UI = {};           
var UIBTN = [];        
var ASKBTN = [];       
var KEYNAV = false;    
var OTO_ON = true;

function fresh() { return { room:"study", turn:0, inv:[], flags:{}, mems:{}, filled:{}, lostSteps:0, ended:null, lead:null, yule:0, yst:"" }; }
S = fresh();

function has(k) { return S.inv.indexOf(k) >= 0; }
function flag(k) { return !!S.flags[k]; }
function setf(k) { S.flags[k] = 1; }
function take(k) { if (!has(k)) S.inv.push(k); }
function drop(k) { S.inv = S.inv.filter(function (x) { return x !== k; }); }

 
function fill(s, extra) {
  return String(s).replace(/\{(\w+)\}/g, function (m, k) {
    if (extra && k in extra) return extra[k];
    if (k in D.NAMES) return D.NAMES[k];
    if (k === "ima") return now();
    return m;
  });
}
function T(key, extra) { var s = D.T[key]; if (s == null) throw new Error("文がない：" + key); return fill(s, extra); }
function L(id) { var s = D.L[id]; if (s == null) throw new Error("ボタンの言葉がない：" + id); return fill(s); }

 
function say(t, cls) { PENDING.push({ t:t, c:cls || "" }); }
function sayKey(key, cls, extra) { say(T(key, extra), cls); }
function sayPaper(p) { PENDING.push({ p:p }); playSe("page"); }
function flush() { if (!PENDING.length) return; var e = PENDING; PENDING = []; LOG.push(e); if (LOG.length > 60) LOG.shift(); putEntry(e); }
function putEntry(e) {
  if (!UI.log) return;
  var step = el("div", "step");
  e.forEach(function (x) {
    var d;
    if (x.p) { var P = D.PAPERS[x.p]; d = el("div", "paper " + P.c); d.innerHTML = fill(P.h); }
    else d = el("div", x.c || null, x.t);
    step.appendChild(d);
  });
  UI.log.prepend(step);
}

 
function mem(k, opt) {
  if (S.mems[k]) return;
  var m = D.MEMS[k]; S.mems[k] = 1;
  say("――" + m.t, "mem");
  if (m.lack && !(opt && opt.nolack)) { if (S.filled[k]) say(m.fill, "mem"); else say(m.lack, "lack"); }
}
 
function fillLacks() {
  ["mem_cake", "mem_long_stay", "mem_body"].forEach(function (k) {
    if (S.filled[k]) return; S.filled[k] = 1;
    if (S.mems[k]) say(D.MEMS[k].fill, "mem");
  });
}

function now() { var m = 18 * 60 + S.turn * 10; return Math.floor(m / 60) % 24 + "時" + (m % 60 ? m % 60 + "分" : ""); }    
function left() { var m = (MAX_TURN - S.turn) * 10; return Math.floor(m / 60) + "時間" + (m % 60 ? m % 60 + "分" : ""); }
function tick() { if (S.yule || S.ended) return; S.turn++; if (S.turn >= MAX_TURN) yuleReturns(); }

 
var ROOMS = {
  study: { d:"b1_study", hot:[
    { id:"st_up", ok:function () { return !flag("st_up"); }, run:function () { setf("st_up"); sayKey("b1_up"); } },
    { id:"st_eye", ok:function () { return flag("st_up") && !flag("st_eye"); }, run:function () { setf("st_eye"); sayKey("b1_eye"); } },
    { id:"st_lantern", ok:function () { return !has("lantern"); }, run:function () { take("lantern"); sayKey("b1_lantern"); } },
    { id:"st_book", cost:6, run:function () { sayKey("b1_book"); } },    
    { id:"st_look", run:function () { setf("st_look"); sayKey("b1_look"); } },    
    { id:"st_b1", cost:6, ok:function () { return flag("st_look"); }, run:function () { sayKey("b1_b1"); } },
    { id:"st_b2", ok:function () { return flag("st_look"); }, run:function () { sayKey("b1_b2"); } },
    { id:"st_b3", ok:function () { return flag("st_look"); }, run:function () { sayKey("b1_b3"); } },
  ], go:[ { to:"study2", msg:"b1_to_study2", ok:function () { return flag("st_look"); } }, { to:"living", ok:function () { return flag("st_look"); } } ] },

  study2: { d:"b1_study2", hot:[
    { id:"s2_memo", ok:function () { return !has("memo"); }, run:function () { take("memo"); setf("flag_memo"); sayKey("b1_memo"); sayPaper("memo_study"); } },
    { id:"s2_douwa", run:function () { sayKey("b1_douwa"); mem("mem_douwa"); } },
  ], go:[ { to:"study" } ] },

  living: { d:"b2_living", hot:[
    { id:"lv_table", run:function () { sayKey("b2_table"); } },
    { id:"lv_list", ok:function () { return !has("list"); }, run:function () { take("list"); sayKey("b2_list"); sayPaper("list"); } },
    { id:"lv_chair", run:function () { sayKey("b2_chair"); mem("mem_cake"); } },
    { id:"lv_wood", ok:function () { return !has("wood") && !has("woodcut"); }, run:function () { take("wood"); sayKey("b2_wood"); } },
    { id:"lv_split", ok:function () { return has("wood"); }, run:function () { drop("wood"); take("woodcut"); sayKey("b2_split"); } },
    { id:"lv_axe", ok:function () { return (has("wood") || has("woodcut")) && D.BLUE.ono_motsu && !has("axe"); }, run:function () { take("axe"); sayKey("b2_axe"); } },
    { id:"lv_shelf", run:function () { sayKey("b2_shelf"); mem("mem_sweets"); } },
    { id:"lv_grandma", ok:function () { return !has("grandma"); }, run:function () {
      take("grandma"); setf("flag_recipe_grandma");
      sayKey("b2_grandma1"); sayPaper("book_pannu"); sayKey("b2_grandma2"); sayPaper("yohishi_pannu");
      if (D.BLUE.cake_mem_recipe) mem("mem_cake"); } },
    { id:"lv_muffin", ok:function () { return !has("muffin"); }, run:function () {
      take("muffin"); sayKey(D.NAMES.fusen ? "b2_muffin_hiduke" : "b2_muffin"); sayPaper("book_muffin");
      if (D.BLUE.cake_mem_recipe) mem("mem_cake"); } },
    { id:"lv_clock", run:function () { sayKey("b2_clock"); if (D.BLUE.clock_0ji) sayKey("b2_clock_0ji", "mem"); mem("mem_long_stay"); } },
    { id:"lv_wreath", ok:function () { return !has("ekey"); }, run:function () { take("ekey"); sayKey("b2_wreath"); playSe("kagi"); } },
    { id:"lv_usekey", ok:function () { return has("ekey"); }, run:function () { if (!flag("flag_memo")) return sayKey("b2_key_unknown"); end(7); } },
  ], go:[ { to:"study" }, { to:"kitchen" }, { to:"private" }, { to:"entrance" } ] },

  kitchen: { d:"b3_kitchen", hot:[
    { id:"kt_look", run:function () { setf("kt_look"); sayKey("b3_look"); } },    
    { id:"kt_floor", ok:function () { return flag("kt_look") && !has("milk"); }, run:function () { take("milk"); sayKey("b3_floor"); mem("mem_fridge"); } },
    { id:"kt_cup", ok:function () { return !has("flour"); }, run:function () { take("flour"); sayKey("b3_cup"); if (D.BLUE.hakurikiko) sayKey("b3_hakurikiko"); } },
    { id:"kt_rack", run:function () {
      sayKey("b3_rack");
      var nb = !has("banana"), nc = D.BLUE.cocoa && !has("cocoa");
      if (nb) take("banana"); if (nc) take("cocoa");
      if (nc) sayKey("b3_rack_take"); else if (nb) sayKey("b3_rack_take_nococoa");
      mem("mem_sweets"); } },
    { id:"kt_bake", ok:function () { return !flag("flag_cake_made"); }, run:bake },
  ], go:[ { to:"living" } ] },

  private: { d:"b4_private", hot:[
    { id:"pr_doll", run:function () { sayKey("b4_doll"); mem("mem_watched"); } },
    { id:"pr_shelf", run:function () { setf("pr_shelf"); sayKey("b4_shelf"); } },
    { id:"pr_book", ok:function () { return flag("pr_shelf") && !flag("pr_book"); }, run:function () { setf("pr_book"); sayKey("b4_book"); } },
    { id:"pr_lever", ok:function () { return flag("pr_book") && !flag("flag_stairs"); }, run:function () { setf("flag_stairs"); sayKey("b4_lever"); playSe("door"); } },
    { id:"pr_momi", run:function () { sayKey("b4_momi"); if (D.BLUE.momi_mem) mem("mem_cake"); } },
    { id:"pr_desk", run:function () { setf("pr_desk"); sayKey("b4_desk"); } },
    { id:"pr_brass", ok:function () { return flag("pr_desk") && !has("brass"); }, run:function () { take("brass"); sayKey("b4_brass"); if (has("keys") && D.T.b4_brass_onaji) sayKey("b4_brass_onaji"); playSe("kagi"); } },
  ], go:[ { to:"living" }, { to:"basement", ok:function () { return flag("flag_stairs"); } } ] },    

  basement: { d:"b5_basement", need:function () { return has("lantern"); }, needMsg:"b5_dark", hot:[
    { id:"bs_cross", run:function () { sayKey("b5_cross"); } },
    { id:"bs_drawer", ok:function () { return !flag("bs_drawer"); }, run:function () { setf("bs_drawer"); sayKey("b5_drawer"); } },
    { id:"bs_diary", ok:function () { return flag("bs_drawer"); }, run:function () {
      sayKey("b5_diary"); sayKey("b5_blank"); sayKey("b5_last"); setf("flag_diary");
      if (D.BLUE.nikki_kake === "ryouhou") mem("mem_long_stay");
      else if (D.BLUE.nikki_kake === "ichigyou") mem("mem_long_stay", { nolack:true });
      if (D.BLUE.body_nikki) mem("mem_body");
      if (D.BLUE.kake_umeru === "nikki") fillLacks(); } },
  ], go:[ { to:"private" } ] },

  barn: { d:"b6_barn", hot:[
    { id:"bn_look", run:function () { setf("bn_look"); sayKey("b6_look"); } },    
    { id:"bn_axe", ok:function () { return (D.BLUE.ono_motsu ? has("axe") : true) && !flag("flag_beast_hostile"); }, run:function () { setf("flag_beast_hostile"); sayKey("b6_axe"); } },
    { id:"bn_keys", ok:function () { return flag("bn_look") && !has("keys"); }, run:function () { take("keys"); sayKey("b6_keys"); if (has("brass") && D.T.b6_keys_onaji) sayKey("b6_keys_onaji"); playSe("kagi"); } },
    { id:"bn_safe", ok:function () { return flag("bn_look") && !has("ore"); }, run:function () { take("ore"); take("chromite"); take("mercury"); sayKey("b6_safe"); if (has("list")) sayKey("b6_safe_yohishi"); } },
    { id:"bn_paper", ok:function () { return flag("bn_look") && !has("paper"); }, run:function () { take("paper"); sayKey("b6_paper"); } },
  ], go:[ { to:"entrance" }, { to:"present" } ] },

  present: { d:"b7_present", need:function () { return has("brass") || has("keys"); }, needMsg:"b7_locked", hot:[
    { id:"ps_list", run:function () { setf("ps_list"); sayKey("b7_list"); } },
    { id:"ps_wish", ok:function () { return flag("ps_list") && !flag("flag_wish"); }, run:function () { setf("flag_wish"); sayKey("b7_wish"); } },
    { id:"ps_plate", run:function () { sayKey("b7_plate"); } },
    { id:"ps_box", ok:function () { return !has("redbox"); }, run:function () {
      if (D.BLUE.akaihako_wakeru && !flag("flag_diary")) return sayKey("b7_box_mae");    
      take("redbox"); setf("flag_red_box"); sayKey("b7_box_ato");
      if (D.BLUE.kake_umeru === "akaihako") fillLacks(); } },
    { id:"ps_egg", ok:function () { return !has("egg"); }, run:function () { if (search("found")) { takeOut("chromite"); take("egg"); sayKey("b7_egg"); warn(); } } },
    { id:"ps_butter", ok:function () { return !has("butter"); }, run:function () { if (search("found")) { takeOut("mercury"); take("butter"); sayKey("b7_butter"); warn(); } } },
     
    { id:"ps_bin", ok:function () { return !flag("flag_cake_made"); }, run:function () { setf("ps_bin"); sayKey("b7_bin"); } },
    { id:"ps_bin_a", ok:function () { return binOk("bin_a"); }, run:function () { takeBin("bin_a"); } },
    { id:"ps_bin_b", ok:function () { return binOk("bin_b"); }, run:function () { takeBin("bin_b"); } },
    { id:"ps_bin_c", ok:function () { return binOk("bin_c"); }, run:function () { takeBin("bin_c"); } },
    { id:"ps_other", run:function () { if (search("other")) { sayKey("b7_other"); warn(); } } },
  ], go:[ { to:"barn" } ] },

  entrance: { d:"b8_entrance", hot:[ { id:"en_out", run:goOut } ], go:[ { to:"barn" }, { to:"living" } ] },
};

 
function bake() {
  if (!has("list") && !has("grandma") && !has("muffin")) return sayKey("b3_bake_nanimo");
  var need = ["egg", "butter", "flour", "milk"].filter(function (k) { return !has(k); }).map(function (k) { return D.TARINAI[k]; });
  if (need.length) return sayKey("b3_bake_tarinai", null, { tarinai:need.join(D.TARINAI.to) });
  drop("egg"); drop("butter"); drop("flour"); drop("milk");
  setf("flag_cake_made");
  S.flags.flag_cake_type = has("grandma") ? "pannukakku" : has("muffin") && has("banana") ? "muffin" : "cake";
  if (S.flags.flag_cake_type === "muffin") drop("banana");
  take("cake");
   
  var bin = S.flags.flag_cake_type === "pannukakku" ? binNow() : null;
  if (bin) {
    drop(bin); if (bin === "bin_c") setf("flag_vanilla");
    sayKey(bin === "bin_c" ? "b3_bake_pannu_vanilla" : "b3_bake_pannu_chigau", null, { bin:D.ITEMS[bin].n });
  } else sayKey(S.flags.flag_cake_type === "pannukakku" ? "b3_bake_pannu" : S.flags.flag_cake_type === "muffin" ? "b3_bake_muffin" : "b3_bake_cake");
  if (D.BLUE.cake_mem_bake) mem("mem_cake");
}

 
function search(kind) {
  if (kind === "found" || D.BLUE.mayoi_count === "all") S.lostSteps++;
  if (S.lostSteps >= 3) { end(8); return false; }
  return true;
}
function binNow() { return ["bin_a", "bin_b", "bin_c"].filter(has)[0] || null; }
function binOk(k) { return flag("ps_bin") && !has(k) && !flag("flag_cake_made"); }
function takeBin(k) {
  var mae = binNow(), n = { bin:D.ITEMS[k].n };
  if (mae) { drop(mae); take(k); n.mae = D.ITEMS[mae].n; return sayKey("b7_bin_kaeru", null, n); }
  takeOut("ore"); take(k); sayKey("b7_bin_take", null, n);
}
function warn() { if (S.lostSteps === 2 && !flag("warned")) { setf("warned"); sayKey("b7_warn"); } }
 
function takeOut(pref) {
  var pay = pref && has(pref) ? pref : S.inv.filter(function (k) { return D.ITEMS[k].v >= 2 && k !== "redbox" && k !== "grandma"; })[0];
  if (pay) { drop(pay); sayKey("b7_pay", null, { mono:fill(D.ITEMS[pay].n) }); return; }
  var got = Object.keys(S.mems);
  if (got.length) { delete S.mems[got[got.length - 1]]; sayKey("b7_pay_kioku", "lack"); }
  else sayKey("b7_pay_nashi");
}

 
function goOut() {
  if (D.BLUE.genkan_kagi && !has("keys")) return sayKey("b8_locked");
  if (D.BLUE.genkan_hitokoto && !flag("genkan_warn")) { setf("genkan_warn"); return sayKey("b8_warn", "mem"); }
  end(!D.BLUE.tatakai && flag("flag_beast_hostile") ? 5 : 1);
}
 
function yuleReturns() {
  flush();
  S.room = "entrance"; S.yule = 1;
  sayKey("b8_yule"); playSe("kane");
  if (D.BLUE.tatakai && flag("flag_beast_hostile")) { S.yst = "fight"; sayKey("b8_fight"); }    
  else S.yst = "ask";
}
function yuleChoice(c) {
  if (S.ended || !S.yule) return;
  if (c === "kaeru") { sayKey("b8_kaeru"); S.yst = "pay"; return render(); }
  if (c === "cake") {
    if (!has("cake")) return;
    var lead = [T("b8_cake1", { hitokoto:flag("flag_vanilla") ? T("b8_cake1_vanilla") : "" })];
    if (!has("redbox")) { lead.push(T("b8_cake_box")); take("redbox"); }
    lead.push(T("b8_cake2"));
    drop("cake"); if (has("cocoa")) drop("cocoa");
    return end(S.flags.flag_cake_type === "pannukakku" ? 2 : 3, lead);
  }
  if (c === "item" || c === "none") return end(4, [T("b8_item")]);
  if (c === "fight") { if (!D.BLUE.tatakai) return end(6); S.yst = "fight"; sayKey("b8_fight"); return render(); }
  if (c === "out") return end(5);
  if (c === "kill") return end(6);
}

 
function endBody(n) {
  var B = D.BLUE, a = [];
  var diary = flag("flag_diary"), wish = flag("flag_wish");
  if (n === 1) { a.push("b9_1"); if (B.kamakura) a.push("b9_2", "b9_3"); a.push("b9_4"); }
  if (n === 2) { a.push("b10_mezame", wish ? "b10_box_wish" : "b10_box_nowish", "b10_3", "b10_4"); if (!B.end2_nikki || diary) a.push("b10_4_nikki"); a.push("b10_5"); }
  if (n === 3) { a.push("b10_mezame", wish ? "b11_box_wish" : "b11_box_nowish", "b11_3", "b11_4"); if (diary) a.push("b11_4_nikki"); a.push("b11_5"); }
  if (n === 4) a.push("b10_mezame", "b12_2", "b12_3");
  if (n === 5) { if (B.end5_koe) a.push("b13_1"); a.push("b13_2"); if (B.kamakura) a.push("b13_3", "b13_4", "b13_5"); a.push("b13_6"); }
  if (n === 6) { a.push("b14_1", "b14_2", "b14_3", "b14_4"); if (B.end6_ato === "koe") a.push("b14_5_koe"); if (B.end6_ato === "mezame") a.push("b14_5_mezame1", "b10_mezame", "b14_5_mezame2"); }
  if (n === 7) a.push("b15_1", "b15_2", "b10_mezame", "b15_3", "b15_4");
  if (n === 8) a.push("b16_1");
  return a.map(function (k) { return T(k); });
}
function end(n, lead) { if (S.ended) return; S.ended = n; S.lead = lead || null; S.yule = 0; markEnd(n); flush(); playSe("end"); render(); }

 
function store() { try { return window.localStorage; } catch (e) { return null; } }
function save() { var st = store(); if (!st) { UI.savemsg.textContent = ""; return; } try { st.setItem(SAVE_KEY, JSON.stringify({ v:3, S:S, LOG:LOG })); UI.savemsg.textContent = D.UI.saved; } catch (e) { UI.savemsg.textContent = ""; } }
function loadSave() { var st = store(); if (!st) return null; try { var d = JSON.parse(st.getItem(SAVE_KEY) || "null"); return d && d.v === 3 && d.S && ROOMS[d.S.room] ? d : null; } catch (e) { return null; } }
function clearSave() { var st = store(); if (!st) return; try { st.removeItem(SAVE_KEY); } catch (e) {} }
function seenEnds() { var st = store(); if (!st) return []; try { var a = JSON.parse(st.getItem(ENDS_KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function markEnd(n) { var st = store(); if (!st) return; try { var a = seenEnds(); if (a.indexOf(n) < 0) { a.push(n); a.sort(); st.setItem(ENDS_KEY, JSON.stringify(a)); } } catch (e) {} }
function resetGame() { clearSave(); S = fresh(); LOG = []; PENDING = []; UI.log.textContent = ""; closeAsk(); startNew(); }
function resume(d) { UI.tsuzuki = true; S = d.S; LOG = d.LOG || []; PENDING = []; UI.log.textContent = ""; LOG.forEach(putEntry); render(); }

 
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
 
function btn(label, fn, opt) {
  opt = opt || {};
  var b = el("div", "btn" + (opt.cls ? " " + opt.cls : "") + (opt.dis ? " dis" : ""), label);
  b.setAttribute("role", "button");
  b.setAttribute("tabindex", opt.dis ? "-1" : "0");
  if (opt.dis) b.setAttribute("aria-disabled", "true");
  b.onclick = function (ev) { if (ev && ev.detail > 0) KEYNAV = false; if (opt.dis) return; fn(); };
  b.onkeydown = function (ev) { if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { if (ev.preventDefault) ev.preventDefault(); KEYNAV = true; b.onclick(); } };
  return b;
}
function addBtn(parent, label, fn, opt) { var b = btn(label, fn, opt); parent.appendChild(b); UIBTN.push({ label:label, el:b, dis:!!(opt && opt.dis), kind:opt && opt.kind, to:opt && opt.to, id:opt && opt.id }); return b; }
function focusFirst() { if (!KEYNAV) return; for (var i = 0; i < UIBTN.length; i++) if (!UIBTN[i].dis) { if (UIBTN[i].el.focus) UIBTN[i].el.focus(); return; } }

 
function showAsk(text, onYes) {
  var box = UI.ask; box.textContent = ""; ASKBTN = [];
  box.appendChild(el("div", "askq", text));
  var row = el("div", "acts");
  var y = btn(D.UI.yes, function () { closeAsk(); onYes(); }, { cls:"hot" });
  var n = btn(D.UI.no, function () { closeAsk(); }, {});
  row.appendChild(y); row.appendChild(n); box.appendChild(row);
  ASKBTN = [{ label:D.UI.yes, el:y }, { label:D.UI.no, el:n }];
  box.className = "ask open";
  if (n.focus) n.focus();
}
function closeAsk() { if (!UI.ask) return; UI.ask.className = "ask"; UI.ask.textContent = ""; ASKBTN = []; }

 
var IMG = {};
function setBg(panel, src) {
  UI.panel = panel; UI.panelSrc = src;
  if (!src || typeof Image === "undefined") return;
  if (IMG[src] === true) return applyBg(panel, src);
  if (IMG[src] === false || IMG[src] === "load") return;
  IMG[src] = "load";
  var im = new Image();
  im.onload = function () { IMG[src] = true; if (UI.panel && UI.panelSrc === src) applyBg(UI.panel, src); };
  im.onerror = function () { IMG[src] = false; };
  im.src = src;
}
function applyBg(panel, src) {
  if (panel.className.indexOf(" e") < 0) panel.className += " e";
   
  if (D.CSS === "style_h.css" && panel.style.setProperty && typeof URL !== "undefined") { panel.style.setProperty("--e", 'url("' + new URL(src, document.baseURI).href + '")'); return; }
  panel.style.backgroundImage = 'linear-gradient(rgba(16,19,25,.8), rgba(16,19,25,.8)), url("' + src + '")';
}

 
var AU = {}, BGM = null, BGMKEY = "";
function audio(src, cb) {
  if (!src || typeof Audio === "undefined") return;
  var a = AU[src];
  if (a === false || a === "load") return;
  if (a) return cb(a);
  AU[src] = "load";
  var x = new Audio();
  x.preload = "auto";
  x.oncanplaythrough = function () { if (AU[src] === "load") { AU[src] = x; cb(x); } };
  x.onerror = function () { AU[src] = false; };
  x.src = src;
}
function playIt(a, vol, loop) { try { a.loop = !!loop; a.volume = vol; if (!loop) a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
function playSe(k) { if (!OTO_ON) return; audio(D.OTO.se[k], function (a) { playIt(a, D.OTO.vol.se, false); }); }
function playBgm(k) {
  if (k === BGMKEY) return;
  BGMKEY = k; if (BGM) { try { BGM.pause(); } catch (e) {} BGM = null; }
  if (!OTO_ON) return;
  audio(D.OTO.bgm[k], function (a) { if (BGMKEY !== k || !OTO_ON) return; BGM = a; playIt(a, D.OTO.vol.bgm, true); });
}
function toggleOto() { OTO_ON = !OTO_ON; var k = BGMKEY; BGMKEY = ""; if (!OTO_ON && BGM) { try { BGM.pause(); } catch (e) {} BGM = null; } else if (OTO_ON) playBgm(k); UI.otoBtn.textContent = OTO_ON ? D.UI.oto_on : D.UI.oto_off; }

 
function render() {
  flush();
   
  var rest = Math.max(0, MAX_TURN - S.turn);
  UI.clock.textContent = "";
  if (!S.ended) {
    if (S.yule) UI.clock.appendChild(el("b", null, D.UI.midnight));
    else { UI.clock.appendChild(el("span", null, D.UI.until + " ")); UI.clock.appendChild(el("b", null, left())); }
  }
  UI.clock.className = "clock" + (rest <= 6 ? " low" : "");
  UI.barfill.style.width = (S.ended ? 0 : rest / MAX_TURN * 100) + "%";
  UI.barfill.className = "barfill" + (rest <= 6 ? " low" : rest <= 12 ? " mid" : "");
  UI.resetBtn.style.display = S.ended ? "none" : "";
  UI.main.textContent = ""; UIBTN = [];
  if (S.ended) { renderEnd(); renderSide(); save(); playBgm("end"); focusFirst(); return; }

  var H = D.HEYA[S.room], R = ROOMS[S.room];
  var panel = el("div", "room");
  panel.style.backgroundColor = H.iro;
  setBg(panel, H.bg);
  var h2 = el("div", "heya", H.n); h2.setAttribute("role", "heading"); h2.setAttribute("aria-level", "2"); panel.appendChild(h2);
  if (DEBUG) panel.appendChild(el("div", "kari", "〔ブロック" + H.blk + "＝" + D.BLOCKS[H.blk].joutai + "〕"));
  panel.appendChild(el("div", "desc", T(R.d)));
  var acts = el("div", "acts");
  if (S.yule) yuleButtons(acts);
  else {
    R.hot.forEach(function (h, i) { if (!h.ok || h.ok()) addBtn(acts, L(h.id), function () { act(i); }, { cls:"hot", kind:"hot", id:h.id }); });
    R.go.forEach(function (g) { if (g.ok && !g.ok()) return; addBtn(acts, D.GO[S.room][g.to], function () { move(g.to, g.msg); }, { cls:"go", kind:"go", to:g.to }); });
  }
  panel.appendChild(acts);
  UI.main.appendChild(panel);
  renderSide(); save(); playBgm(H.bgm); focusFirst();
}
function yuleButtons(acts) {
  var y = function (id, c, dis) { addBtn(acts, L(id), function () { yuleChoice(c); }, { cls:"hot", kind:"yule", id:id, dis:dis }); };
  if (S.yst === "ask") { y("y_kaeru", "kaeru"); y("y_fight", "fight"); }
  else if (S.yst === "pay") {
    y(D.BLUE.cocoa && has("cocoa") ? "y_cake_cocoa" : "y_cake", "cake", !has("cake"));
    y("y_item", "item", !S.inv.some(function (k) { return k !== "cake"; }));
    y("y_none", "none"); y("y_fight", "fight");
  } else if (S.yst === "fight") { y("y_out", "out"); y("y_kill", "kill"); }
}
function renderEnd() {
  var n = S.ended, E = D.ENDS[n];
  var box = el("div", "room end");
  if (S.lead) S.lead.forEach(function (t) { box.appendChild(el("div", "desc lead", t)); });
  box.appendChild(el("div", "kari", "END" + n));
  var h2 = el("div", "heya endt", E.t); h2.setAttribute("role", "heading"); h2.setAttribute("aria-level", "2"); box.appendChild(h2);
  if (DEBUG) box.appendChild(el("div", "kari", "〔ブロック" + E.blk + "＝" + D.BLOCKS[E.blk].joutai + "〕"));
  endBody(n).forEach(function (t) { box.appendChild(el("div", "desc", t)); });
  var se = seenEnds();
  box.appendChild(el("div", "kari seen", D.UI.seen + "　" + se.length + "／8" + (se.length ? "（" + se.map(function (x) { return "END" + x; }).join("・") + "）" : "")));
  var acts = el("div", "acts center");
  addBtn(acts, D.UI.restart, function () { resetGame(); }, { cls:"go", kind:"restart" });
   
  if (D.UI.daimen && D.UI.daimen_he) addBtn(acts, D.UI.daimen_he, function () { clearSave(); S = fresh(); LOG = []; PENDING = []; UI.log.textContent = ""; UI.main.textContent = ""; closeAsk(); showDaimen(); window.scrollTo && window.scrollTo(0, 0); }, { kind:"daimen_he" });
  box.appendChild(acts);
  UI.main.appendChild(box);
}
function renderSide() {
  UI.inv.textContent = ""; UI.mems.textContent = "";
  S.inv.forEach(function (k) { UI.inv.appendChild(el("div", "li", fill(D.ITEMS[k].n))); });
  if (!S.inv.length) UI.inv.appendChild(el("div", "li kari", D.UI.none));
  var ks = Object.keys(S.mems);
  ks.forEach(function (k) { UI.mems.appendChild(el("div", "li", D.MEMS[k].t)); });
  if (!ks.length) UI.mems.appendChild(el("div", "li kari", D.UI.notyet));
  if (DEBUG) UI.debug.textContent = "〔確かめ用〕" + S.turn + "/" + MAX_TURN + "回　" + (S.yule ? "0時=" + S.yst + "　" : "") + "フラグ：" + (Object.keys(S.flags).filter(function (k) { return S.flags[k]; }).map(function (k) { return k + (k === "flag_cake_type" ? "=" + S.flags[k] : ""); }).join(" ") || "なし");
}
function act(i) {
  if (S.ended || S.yule) return;
  var h = ROOMS[S.room].hot[i];
  if (h.ok && !h.ok()) return;
  h.run();
  for (var k = 0; k < (h.cost || 1) && !S.ended && !S.yule; k++) tick();
  if (!S.ended) render();
}
function move(to, msg) {
  if (S.ended || S.yule) return;
  var R = ROOMS[to];
  if (R.need && !R.need()) { sayKey(R.needMsg); return render(); }    
  if (S.room === "present" && to !== "present") { S.lostSteps = 0; S.flags.warned = 0; }
  if (msg) sayKey(msg);
  S.room = to; playSe("door"); render();
}
function startNew() { sayKey("b1_intro"); render(); }

function build() {
  document.title = D.UI.title;
  var head = document.head || document.getElementsByTagName("head")[0];
  var css = document.createElement("link"); css.rel = "stylesheet"; css.href = D.CSS || "style.css"; head.appendChild(css);
  var font = document.createElement("link"); font.rel = "stylesheet"; font.href = D.FONT.web ? D.FONT.href : D.FONT.local; head.appendChild(font);

  var wrap = el("div", "wrap");
  var top = el("div", "top");
  var h1 = el("div", "title", D.UI.title); h1.setAttribute("role", "heading"); h1.setAttribute("aria-level", "1");
  UI.clock = el("div", "clock");
  var bar = el("div", "bar"); UI.barfill = el("div", "barfill"); bar.appendChild(UI.barfill);
  top.appendChild(h1); top.appendChild(UI.clock); top.appendChild(bar);
  UI.main = el("div", "main");
  UI.log = el("div", "log"); UI.log.setAttribute("aria-live", "polite");
  var side = el("div", "side");
  var b1 = el("div", "box"); b1.appendChild(el("div", "boxh", D.UI.inv)); UI.inv = el("div", "list"); b1.appendChild(UI.inv);
  var b2 = el("div", "box"); b2.appendChild(el("div", "boxh", D.UI.mems)); UI.mems = el("div", "list"); b2.appendChild(UI.mems);
  side.appendChild(b1); side.appendChild(b2);
  var foot = el("div", "foot");
  UI.savemsg = el("span", "savemsg");
  var right = el("div", "footr");
  UI.otoBtn = btn(D.UI.oto_on, toggleOto, { cls:"small" });
  UI.resetBtn = btn(D.UI.reset, function () { showAsk(D.UI.reset_ask, resetGame); }, { cls:"small" });
  right.appendChild(UI.otoBtn); right.appendChild(UI.resetBtn);
  foot.appendChild(UI.savemsg); foot.appendChild(right);
  UI.ask = el("div", "ask"); UI.ask.setAttribute("role", "group"); UI.ask.setAttribute("aria-label", D.UI.reset);
  UI.debug = el("div", "debug");
  [top, UI.main, UI.ask, UI.log, side, foot, UI.debug].forEach(function (x) { wrap.appendChild(x); });
  document.body.appendChild(wrap);
}

 
function showChuui() {
  var box = el("div", "room chuui");
  var h2 = el("div", "heya", D.UI.chuui_heya); h2.setAttribute("role", "heading"); h2.setAttribute("aria-level", "2"); box.appendChild(h2);
  box.appendChild(el("div", "desc", D.UI.chuui));
  var acts = el("div", "acts");
  UIBTN = [];
  addBtn(acts, D.UI.hajimeru, startNew, { cls:"go", kind:"hajimeru" });
  box.appendChild(acts); UI.main.appendChild(box);
  UI.resetBtn.style.display = "none";    
  renderSide();
}

 
 
function boot() { build(); if (D.UI.daimen) showDaimen(); else boot2(); }
function showDaimen() {
  var box = el("div", "room daimen ak");
  box.appendChild(el("div", "dai", D.UI.title));
  var acts = el("div", "acts");
  UIBTN = [];
  addBtn(acts, D.UI.daimen, function () { UI.main.textContent = ""; document.body.className = document.body.className.replace(" dai-chu", ""); boot2(); }, { cls:"go", kind:"daimen" });
  box.appendChild(acts); UI.main.appendChild(box);
  document.body.className += " dai-chu";
  UI.resetBtn.style.display = "none";
  renderSide();
}
function boot2() {
  var d = loadSave();
  if (d && !d.S.ended && d.S.turn > 0) {
    var box = el("div", "room end");
    box.appendChild(el("div", "desc", D.UI.resume_ask));
    var acts = el("div", "acts center");
    UIBTN = [];
    addBtn(acts, D.UI.resume, function () { resume(d); }, { cls:"hot", kind:"resume" });
    addBtn(acts, D.UI.restart, function () { resetGame(); }, { kind:"restart" });
    box.appendChild(acts); UI.main.appendChild(box);
  } else { clearSave(); if (D.UI.chuui) showChuui(); else startNew(); }
}
boot();

(function(){var t=setInterval(function(){if(typeof UI!=="undefined"&&UI.otoBtn){UI.otoBtn.classList.add("oto-nashi");clearInterval(t);}},50);})();
