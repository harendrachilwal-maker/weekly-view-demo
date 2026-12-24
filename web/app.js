// The whole page: first screen, the example, the run on pasted text, and the weekly view.
// Everything from messages is added as plain text, never as HTML. Nothing is kept in the browser.
(function () {
  const MAX = 12000;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const initials = (name) => name.split(/\s+/).filter(Boolean).map((w) => [...w][0]).join("").slice(0, 2).toUpperCase();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((done) => setTimeout(done, calm ? 0 : ms));
  const HOME_TITLE = document.title;

  function show(id) {
    for (const s of ["start", "working", "raw", "view"]) $(s).hidden = s !== id;
    scrollTo(0, 0);
    if (id !== "view") document.title = HOME_TITLE;
  }

  /* ---------- the weekly view ---------- */
  const LABEL = { done: "Shipped", review: "In review", blocked: "Blocked", planned: "Planned" };

  // v: { brand, note, eyebrow, foot, people: [{name, role}], needsYou, items } with people named, not numbered.
  function drawView(v) {
    let filter = "all";
    const count = (s) => v.items.filter((i) => i.status === s).length;

    function top() {
      const bar = el("header", "top"), brand = el("div", "brand");
      brand.append(el("span", "logo", v.brand[0]), el("span", "brand-name", v.brand));
      if (v.note) brand.append(el("span", "brand-note", v.note));
      const more = el("details", "more"), panel = el("div", "panel"), chips = el("div", "chips");
      more.append(el("summary", null, "Filter"));
      for (const s of ["all", "done", "review", "blocked", "planned"]) {
        const b = el("button", "chip" + (filter === s ? " on" : ""), s === "all" ? "Everything" : LABEL[s]);
        b.type = "button";
        b.setAttribute("aria-pressed", String(filter === s));
        b.onclick = () => { filter = s; draw(true); };
        chips.append(b);
      }
      panel.append(el("p", "panel-label", "Show"), chips);
      more.append(panel);
      const again = el("button", "ghost small home", "Start over"), actions = el("div", "actions");
      again.type = "button";
      actions.append(more, again);
      bar.append(brand, actions);
      return bar;
    }

    function hero(still) {
      const shipped = count("done"), needs = v.needsYou.length, sec = el("section", "hero");
      const h = el("h1", "headline" + (still ? " still" : ""));
      h.append(
        el("span", "h-shipped", shipped ? `${shipped} ${shipped === 1 ? "thing" : "things"} shipped.` : "Nothing shipped yet."), " ",
        el("span", "h-needs", needs ? `${needs} ${needs === 1 ? "needs" : "need"} you.` : "Nothing needs you."));
      const sub = el("p", "sub");
      [["blocked", "blocked"], ["review", "in review"], ["planned", "planned next"]].filter(([s]) => count(s)).forEach(([s, words], i) => {
        if (i) sub.append(" · ");
        sub.append(el("span", s === "blocked" ? "is-blocked" : null, `${count(s)} ${words}`));
      });
      sec.append(el("p", "eyebrow", v.eyebrow), h, sub);
      return sec;
    }

    function asks() {
      const sec = el("section", "needs-you");
      sec.append(el("h2", "sec-title", "Needs you"));
      if (!v.needsYou.length) { sec.append(el("p", "empty", "Nothing is waiting on you this week.")); return sec; }
      const list = el("ol", "asks");
      for (const a of v.needsYou) {
        const li = el("li", "ask");
        li.append(el("p", "ask-title", a.title), el("p", "ask-meta", `${a.who} is waiting${a.since ? `, since ${a.since}` : ""}`));
        if (a.next) {
          const next = el("p", "ask-next");
          next.append(el("span", "next-label", "Next step"), el("span", "next-text", a.next));
          li.append(next);
        }
        list.append(li);
      }
      sec.append(list);
      return sec;
    }

    function team() {
      const sec = el("section", "people"), grid = el("div", "grid");
      sec.append(el("h2", "sec-title", "The team this week"));
      const order = ["done", "review", "blocked"];
      for (const p of v.people) {
        const mine = v.items.filter((i) => i.who === p.name && (filter === "all" || i.status === filter));
        if (!mine.length) continue;
        const card = el("article", "person"), head = el("header", "person-head"), who = el("div", "who");
        who.append(el("h3", "name", p.name));
        if (p.role) who.append(el("p", "role", p.role));
        head.append(el("span", "avatar", initials(p.name)), who);
        card.append(head);
        // Finished work first, then what's waiting, then planned work, smaller.
        const main = mine.filter((i) => order.includes(i.status)).sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
        if (main.length) {
          const ul = el("ul", "work");
          for (const i of main) {
            const li = el("li", "item s-" + i.status), body = el("span", "item-body");
            if (i.status !== "done") body.append(el("span", "tag", LABEL[i.status]));
            body.append(el("span", "item-text", i.text));
            li.append(el("span", "mark", i.status === "done" ? "✓" : i.status === "blocked" ? "!" : "…"), body, el("span", "day", i.day || ""));
            ul.append(li);
          }
          card.append(ul);
        }
        const planned = mine.filter((i) => i.status === "planned");
        if (planned.length) {
          const next = el("div", main.length ? "next" : null), ul = el("ul", "planned");
          for (const i of planned) ul.append(el("li", null, i.text));
          next.append(el("p", "next-head", "Next"), ul);
          card.append(next);
        }
        grid.append(card);
      }
      sec.append(grid.children.length ? grid : el("p", "empty", "Nothing here."));
      return sec;
    }

    function draw(still) {
      const bar = top(), main = el("main", "page");
      if (still) bar.querySelector("details").open = true;
      main.append(hero(still), asks(), team(), el("p", "foot", v.foot));
      $("view").replaceChildren(bar, main);
    }
    draw(false);
    show("view");
    document.title = `${v.brand} · weekly view`;
  }

  /* ---------- the example ---------- */
  const E = window.EXAMPLE, RAW = window.RAW, byId = Object.fromEntries(E.people.map((p) => [p.id, p]));
  const FACES = { aarav: "#7FB2FF", lena: "#8EE0B0", ishaan: "#C9A6FF", sofia: "#FF9FBF", tom: "#FFC68A" };
  const TILT = [-1.3, 0.9, -0.5, 1.4, -0.9, 0.4, 1.1, -1.5, 0.6], SHIFT = [0, 4, -3, 2, -4, 3];

  $("raw-sub").textContent = `${RAW.length} messages, ${new Set(RAW.map((m) => m.ch)).size} channels, ${new Set(RAW.map((m) => m.who)).size} people`;
  RAW.forEach((m, i) => {
    const name = byId[m.who].name, box = el("article", "msg " + (m.keep ? "keep" : "noise"));
    box.style.setProperty("--tilt", TILT[i % TILT.length] + "deg");
    box.style.setProperty("--shift", SHIFT[i % SHIFT.length] + "px");
    const face = el("span", "msg-face", initials(name)), body = el("div"), head = el("p", "msg-top"), text = el("p");
    face.style.background = FACES[m.who];
    head.append(el("b", null, name.split(" ")[0]), `${m.ch} · ${m.at}`);
    m.text.split(/(@\w+)/).forEach((part) => text.append(part[0] === "@" ? el("span", "at", part) : part));
    body.append(head, text);
    box.append(face, body);
    $("wall").append(box);
  });

  $("see-example").onclick = () => { $("raw").classList.remove("sorting", "leaving"); $("sort").disabled = false; show("raw"); };
  $("sort").onclick = async () => {
    $("sort").disabled = true;
    $("raw").classList.add("sorting");
    await wait(1100);
    $("raw").classList.add("leaving");
    await wait(450);
    if ($("raw").hidden) return; // they went back meanwhile
    const week = E.weeks[0], named = (x) => ({ ...x, who: byId[x.who].name });
    drawView({
      brand: E.company, note: E.note, eyebrow: `Week of ${week.label} · updated ${week.updated}`,
      foot: "Everything here is made up. Tap Start over to try your own messages.",
      people: E.people, needsYou: week.needsYou.map(named), items: week.items.map(named),
    });
  };
  document.addEventListener("click", (e) => { if (e.target.closest(".home")) show("start"); });

  /* ---------- the run on pasted text ---------- */
  const box = $("messages"), go = $("go");
  const complain = (words) => { $("problem").textContent = words; };
  function counted() {
    const n = box.value.trim().length;
    $("count").textContent = `${n.toLocaleString("en-US")} of 12,000 characters`;
    $("count").classList.toggle("over", n > MAX);
    return n;
  }
  box.addEventListener("input", () => { counted(); complain(""); });
  addEventListener("pageshow", counted);

  const STEPS = [[0, "Reading the messages…"], [6, "Working out who did what…"], [14, "Finding what needs you…"], [24, "Writing your page…"], [45, "Nearly there…"]];
  let run = null;
  $("cancel").onclick = () => { run?.abort(); };

  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (run) return;
    const n = counted();
    const stop = (words) => { complain(words); box.focus(); };
    if (!n) return stop("Paste a few team messages first.");
    if (n > MAX) return stop(`That's ${(n - MAX).toLocaleString("en-US")} characters too long. Please keep it under 12,000.`);
    complain("");
    run = new AbortController();
    show("working");
    document.querySelector(".working").focus();
    const began = Date.now();
    const tick = () => {
      const s = Math.floor((Date.now() - began) / 1000), step = STEPS.filter(([at]) => s >= at).pop()[1];
      if ($("step").textContent !== step) $("step").textContent = step;
      $("clock").textContent = `${s}s`;
    };
    tick();
    const timer = setInterval(tick, 500);
    let failed = "";
    try {
      const res = await fetch("/api/week", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: box.value }), signal: run.signal,
      });
      const data = await res.json();
      if (res.ok) {
        drawView({
          brand: "Weekly View", eyebrow: "Your week, from the messages you pasted", ...data.view,
          foot: `This page isn't saved: it goes away when you close or refresh it. ${data.left === 0 ? "That was your last try today." : `${data.left} ${data.left === 1 ? "try" : "tries"} left today.`} AI can make mistakes, so check anything important.`,
        });
      } else failed = data.message || "Something went wrong. Please try again.";
    } catch (err) {
      failed = err.name === "AbortError" ? "Cancelled. It may still count as one of today's tries." : "Couldn't reach the server. Check your connection and try again.";
    }
    clearInterval(timer);
    run = null;
    if (failed) { show("start"); complain(failed); go.focus(); $("problem").scrollIntoView({ block: "center" }); }
  });
})();
