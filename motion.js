// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The baskets stack up, steam builds, the lid flies off and the floors open to show who is inside
  const NS = "http://www.w3.org/2000/svg", tr = [...document.querySelectorAll(".tr")], dm = [...document.querySelectorAll(".dm")], pf = [...Array(16)].map((_, i) => { const c = document.createElementNS(NS, "circle"); $("puff").append(c); return c; });
  function scene(p) {
    const open = part(p, 0.6, 0.86), lid = part(p, 0.2, 0.27), hot = part(p, 0.27, 0.36), off = part(p, 0.56, 0.7), sh = p > 0.4 && p < 0.57 ? Math.sin(p * 500) * 3 : 0;
    const Y = (i) => 456 - i * (72 + open * 58);
    tr.forEach((t, i) => { const s = part(p, i * 0.06, i * 0.06 + 0.08); t.setAttribute("transform", `translate(${300 + sh * (i % 2 ? 1 : -1)} ${Y(i) - (1 - s) * 520})`); dm[i].setAttribute("transform", `translate(0 ${4 + (1 - open) * 58 - Math.sin(part(p, 0.84 + i * 0.03, 0.94 + i * 0.03) * Math.PI) * 16})`); dm[i].style.opacity = open > 0.05 ? 1 : 0; });
    $("lid").setAttribute("transform", `translate(${300 + sh + off * 210} ${Y(2) - 2 - (1 - lid) * 420 - Math.sin(off * Math.PI * 0.6) * 240}) rotate(${off * 70})`); $("lid").style.opacity = 1 - part(off, 0.7, 1);
    $("fire").setAttribute("transform", `translate(0 ${572}) scale(1 ${hot * (1 - part(p, 0.6, 0.66)) * (1 + Math.sin(p * 260) * 0.12)})`);
    pf.forEach((c, i) => { const on = hot * (1 - part(p, 0.78, 0.96)), t = (p * 6 + i / 16) % 1, big = 1 + off * 1.6; c.setAttribute("cx", 300 + Math.sin(i * 2.4) * (170 + t * 70)); c.setAttribute("cy", Y(2) + 40 - t * 300); c.setAttribute("r", (14 + t * 30) * big * on); c.style.opacity = (1 - t) * 0.75; });
  }
  const AT = [0, 0.27, 0.55, 0.8]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
