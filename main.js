// IFALI Technologies — site interactions
(() => {
  const $ = s => document.querySelector(s);

  // sticky nav + mobile menu
  const nav = $("#nav"), links = $("#links"), burger = $("#burger");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const closeMenu = () => { links.classList.remove("on"); burger.setAttribute("aria-expanded", "false"); };
  burger.addEventListener("click", () => { const on = links.classList.toggle("on"); burger.setAttribute("aria-expanded", on); });
  links.addEventListener("click", e => { if (e.target.tagName === "A") closeMenu(); });
  addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

  // active section in nav
  const navLinks = [...links.querySelectorAll("a")];
  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach(s => spy.observe(s));

  // reveal on scroll (staggered inside grids)
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => {
    const grid = el.parentElement.matches(".services,.products,.work,.steps");
    if (grid) el.style.transitionDelay = ([...el.parentElement.children].indexOf(el) % 4) * 80 + "ms";
    io.observe(el);
  });

  // service card glow follows cursor
  if (matchMedia("(hover:hover)").matches) {
    document.querySelectorAll(".svc").forEach(c => c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
    }));
  }

  // "Join early access" pre-fills the form
  document.querySelectorAll("[data-subject]").forEach(a => a.addEventListener("click", () => {
    $("#subject").value = a.dataset.subject;
    const sel = document.querySelector('select[name="service"]');
    sel.value = "Early access to an IFALI product";
  }));

  // contact form → Formspree
  const form = $("#form"), msg = $("#msg");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    let bad = false;
    form.querySelectorAll("[required]").forEach(f => { const ok = f.checkValidity(); f.classList.toggle("err", !ok); if (!ok) bad = true; });
    if (bad) { msg.className = "msg bad"; msg.textContent = "Please add your name, a valid email and a few project details."; return; }
    const btn = form.querySelector("button"); btn.disabled = true;
    msg.className = "msg"; msg.textContent = "Sending…";
    try {
      const r = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error();
      form.reset(); msg.className = "msg ok"; msg.textContent = "✓ Thank you! Your enquiry has reached IFALI. We'll reply by email soon.";
    } catch { msg.className = "msg bad"; msg.textContent = "Something went wrong. Please try again in a moment."; }
    btn.disabled = false;
  });

  $("#yr").textContent = new Date().getFullYear();
})();
