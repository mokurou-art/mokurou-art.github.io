 
 
 
(function () {
  function build() {
    var top = document.querySelector(".top"), log = document.querySelector(".log"), side = document.querySelector(".side"), foot = document.querySelector(".foot");
    if (!top || !log || document.querySelector(".menu-ov")) return;
    var btn = document.createElement("div");
    btn.className = "menu-btn"; btn.setAttribute("role", "button"); btn.setAttribute("tabindex", "0"); btn.textContent = "メニュー";
    var ov = document.createElement("div"); ov.className = "menu-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "メニュー");
    var inner = document.createElement("div"); inner.className = "menu-in";
    var close = document.createElement("div"); close.className = "menu-close"; close.setAttribute("role", "button"); close.setAttribute("tabindex", "0"); close.textContent = "とじる";
    var h = function (t) { var d = document.createElement("div"); d.className = "menu-h"; d.textContent = t; return d; };
    inner.appendChild(close);
    if (side) inner.appendChild(side);
    inner.appendChild(h("これまでの文")); inner.appendChild(log);
    if (foot) inner.appendChild(foot);
    ov.appendChild(inner);
    document.body.appendChild(ov);
    var clock = top.querySelector(".clock");
    if (clock && clock.nextSibling) top.insertBefore(btn, clock.nextSibling); else top.appendChild(btn);
    var open = function () { document.body.classList.add("menu-open"); close.focus(); };
    var shut = function () { document.body.classList.remove("menu-open"); btn.focus(); };
    var key = function (f) { return function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }; };
    btn.addEventListener("click", open); btn.addEventListener("keydown", key(open));
    close.addEventListener("click", shut); close.addEventListener("keydown", key(shut));
    ov.addEventListener("click", function (e) { if (e.target === ov) shut(); });
     
    if (foot) foot.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[role=button]"); if (b && !/^おと/.test(b.textContent)) document.body.classList.remove("menu-open"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("menu-open")) shut(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
