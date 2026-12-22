// Squad Kitty prototype: UI, state and the budget planner.
// Swiggy calls go through window.MCP (simulated, real tool names and arguments).
// Pooling, voting and settlement go through window.KittyService (simulated, proposed new service).
{
  const S = window.SAMPLE;
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rs = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const COLORS = ["#fc8019", "#2457d6", "#0f8a4a", "#a1349a", "#c0392b", "#0b7d8c", "#7a5c00", "#5b3fd1", "#d14f7a", "#3d6b00"];
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

  const OCCASIONS = [
    { id: "birthday", label: "Birthday treat", food: ["pizza", "biryani", "north indian"], dine: ["dessert", "cafe", "italian"] },
    { id: "farewell", label: "Farewell", food: ["biryani", "north indian"], dine: ["north indian", "tibetan", "italian"] },
    { id: "case-prep", label: "Case-prep night", food: ["chinese", "pizza", "north indian"], dine: ["coffee", "cafe", "chinese"] },
    { id: "just-because", label: "Just because", food: ["north indian", "chinese"], dine: ["cafe", "tea", "italian"] }
  ];
  const DIETS = { "veg": "Veg", "non-veg": "Non-veg", "jain": "Jain" };
  const STEPS = ["Start a kitty", "Friends chip in", "Assistant builds plans", "Group votes", "Order or book", "Settle up"];

  const fresh = () => ({
    screen: "home", step: 0,
    k: null, locId: "addr-sample-pg", sheet: null, plans: [], chosen: null, result: null, settle: null, joinDraft: { name: "", diet: "veg", own: false, amt: "" }, toast: ""
  });
  let st = fresh();

  // ---------- persistence (one viewer's browser only) ----------
  const KEY = "squad-kitty-v1";
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  window.claude?.hot?.snapshot?.(() => st);

  // ---------- helpers ----------
  const payers = () => st.k.members.filter(m => !m.guest);
  const paid = () => payers().filter(m => m.status === "authorised");
  const eaters = () => st.k.members.filter(m => m.guest || m.status === "authorised");
  const amt = m => m.amt ?? st.k.perHead; // each person's own amount, or the suggested one
  const pool = () => paid().reduce((t, m) => t + amt(m), 0);
  const varied = () => paid().some(m => amt(m) !== st.k.perHead);
  const occ = () => OCCASIONS.find(o => o.id === st.k.occasion);
  const addr = () => S.addresses.find(a => a.id === st.k.addressId) || S.addresses[0];
  const place = id => S.addresses.find(a => a.id === id) || S.addresses[0];
  const kmFrom = (p, lat, lng) => KM(p.latitude, p.longitude, lat, lng);
  const initials = n => n.trim().slice(0, 1).toUpperCase();
  function go(screen, step) { st.screen = screen; if (step !== undefined) st.step = step; if (!["home", "about", "create"].includes(screen)) st.kscreen = screen; st.toast = ""; render(true); save(); }
  let toastT; function toast(t) { st.toast = t; render(); clearTimeout(toastT); toastT = setTimeout(() => { st.toast = ""; render(); }, 2600); }

  // ---------- look-and-feel helpers ----------
  // Real free-licence photos (photos.js) where we have one, else the drawn illustration.
  const DINE_PHOTO = { cafe: "cafetable", chai: "chaicafe", pizza: "pizza2", noodles: "noodles2", grill: "grill", rolls: "deli", cake: "cakeslice" };
  const photoKey = r => r.photo || DINE_PHOTO[r.art] || r.art;
  const artFor = id => { const r = S.food.find(x => x.id === id) || S.dineout.find(x => x.id === id); return r ? photoKey(r) : "thali"; };
  const IMG = (key, alt = "") => window.PHOTOS?.[key] ? `<img src="photos/${key}.jpg" alt="${esc(alt)}" loading="lazy">` : ART(key === "roll" ? "rolls" : key);
  const rep = `<span class="rep">Representative photo</span>`;
  const pic = (kind, cls = "") => `<div class="pic ${cls}">${IMG(kind)}</div>`;
  const vegMark = v => `<span class="vm ${v ? "veg" : "nv"}" title="${v ? "Veg" : "Non-veg"}"><i></i></span>`;
  const star = r => `<span class="rate">★ ${esc(r)}</span>`;
  const I = {
    back: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z" fill="#fc8019"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg>`,
    search: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>`,
    mic: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fc8019" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>`,
    food: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 11h16a8 8 0 0 1-16 0zM8 7q1-2 0-4M12 7q1-2 0-4M16 7q1-2 0-4"/></svg>`,
    dine: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v6M9 3v6M17 21V3c-2 1-3 4-3 8h3"/></svg>`,
    bag: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
    user: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`,
    share: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/></svg>`,
    check: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12l5 5 9-10"/></svg>`,
    home: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/></svg>`,
    gps: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fc8019" stroke-width="2.2"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="#fc8019"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/></svg>`,
    tag: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>`
  };
  const potSvg = s => `<svg viewBox="0 0 120 120" width="${s}" height="${s}" aria-hidden="true"><path d="M28 52h64l-6 40a10 10 0 0 1-10 8H44a10 10 0 0 1-10-8z" fill="#fff"/><rect x="22" y="44" width="76" height="10" rx="5" fill="#282c3f"/><circle cx="46" cy="30" r="9" fill="#ffd23f"/><circle cx="62" cy="24" r="9" fill="#ffd23f"/><circle cx="76" cy="33" r="9" fill="#ffd23f"/><text x="60" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#fc8019" font-family="Figtree">₹</text></svg>`;
  const head = (title, sub, back) => `<div class="head"><button class="iconbtn" data-go="${back}" aria-label="Back">${I.back}</button><div><h2>${esc(title)}</h2>${sub ? `<div class="sub">${esc(sub)}</div>` : ""}</div></div>`;
  const dock = (left, btn) => `<div class="dock">${left ? `<div class="dockl">${left}</div>` : ""}${btn}</div>`;
  const avs = (list, max = 6) => `<div class="avs">${list.slice(0, max).map(m => `<span class="av sm" style="background:${COLORS[st.k.members.indexOf(m) % COLORS.length]}">${esc(initials(m.name))}</span>`).join("")}${list.length > max ? `<span class="av sm more">+${list.length - max}</span>` : ""}</div>`;
  const nav = active => `<nav class="tabbar">${[["food", "Food", I.food], ["dine", "Dineout", I.dine], ["kitty", "Kitty", ""], ["orders", "Orders", I.bag], ["me", "Account", I.user]].map(([id, l, ic]) =>
    id === "kitty" ? `<button class="tab kittytab" data-act="${st.k ? "openKitty" : "new"}"><span class="kittyball">${potSvg(34)}</span>${l}</button>`
      : `<button class="tab ${active === id ? "on" : ""}" data-act="nav" data-label="${l}">${ic}${l}</button>`).join("")}</nav>`;
  const OCC_ART = { "birthday": "cake", "farewell": "biryani", "case-prep": "noodles", "just-because": "thali" };

  // ---------- screens: each returns [main, dock] ----------
  const V = {};

  V.home = () => {
    const a = place(st.locId);
    return [`
    <div class="homehead">
      <div class="loc"><button class="locbtn" data-act="pickLoc" data-for="home">${I.pin}<span><strong>${esc(a.label)} <span class="caret">▾</span></strong><span class="sub">${esc(a.line)}</span></span></button><span class="av me">S</span></div>
      <button class="searchbar" data-act="nav" data-label="Search">${I.search}<span>Search for “biryani”</span>${I.mic}</button>
    </div>
    <div class="content-pad">
      <button class="promo" data-act="${st.k ? "openKitty" : "new"}">
        <div><span class="newpill">NEW</span><h3>Squad Kitty</h3><p>Everyone chips in first.<br>Nobody fronts the bill.</p><span class="promocta">${st.k ? "Open your kitty" : "Start a kitty"} ›</span></div>
        ${potSvg(96)}
      </button>
      ${st.k ? `<button class="kittystrip" data-act="openKitty">${potSvg(40)}<div><strong>${esc(st.k.title)}</strong><div class="sub">${paid().length} chipped in · ${rs(pool())} in the kitty</div></div><span class="chev">›</span></button>` : ""}
      <h4 class="sect">What's on your mind?</h4>
      <div class="cuisines">${[["pizza", "Pizza"], ["biryani", "Biryani"], ["thali", "Thali"], ["noodles", "Chinese"], ["roll", "Rolls"], ["cake", "Cakes"]].map(([k, l]) => `<button class="cuis" data-act="nav" data-label="${l}"><span class="circ">${IMG(k)}</span>${l}</button>`).join("")}</div>
      <h4 class="sect">Restaurants delivering to you</h4>
      ${S.food.map(r => `<button class="rcard" data-act="nav" data-label="${esc(r.name)}">
        <div class="rimg">${IMG(r.photo, r.name)}${r.offer ? `<span class="roff">${esc(r.offer.replace("Sample offer: ", "").toUpperCase())}</span>` : ""}${r.availabilityStatus !== "OPEN" ? `<span class="closed">${esc(r.nextOpenTime)}</span>` : ""}</div>
        <div class="rinfo"><strong>${esc(r.name)}</strong><div class="rmeta">${star(r.avgRating)} · ${r.deliveryTimeMinutes}-${r.deliveryTimeMinutes + 5} mins</div><div class="sub">${esc(r.cuisines.join(", "))}</div><div class="sub">${esc(r.areaName)} · ${r.distanceKm} km</div></div></button>`).join("")}
      <p class="fine">Restaurants, offers and prices are sample data.</p>
    </div>`, nav("food")];
  };

  V.create = () => {
    const d = st.draft;
    return [`${head("Start a kitty", "Set it up in under a minute", "home")}
    <form class="content-pad form" id="createForm">
      <h4 class="sect">What's the occasion?</h4>
      <div class="occs">${OCCASIONS.map(o => `<button type="button" class="occ" aria-pressed="${d.occasion === o.id}" data-occ="${o.id}"><span class="occimg">${IMG(OCC_ART[o.id])}</span>${o.label}</button>`).join("")}</div>
      <div class="seg">
        <button type="button" aria-pressed="${d.mode === "delivery"}" data-mode="delivery">${I.food}<span><strong>Order in</strong><small>Swiggy Food</small></span></button>
        <button type="button" aria-pressed="${d.mode === "dineout"}" data-mode="dineout">${I.dine}<span><strong>Eat out</strong><small>Dineout</small></span></button>
      </div>
      <div class="box"><div class="spread"><span class="lbl">Each person chips in</span><span class="amt" id="phv">${rs(d.perHead)}</span></div>
        <input type="range" id="perHead" min="100" max="1000" step="10" value="${d.perHead}" aria-label="Amount per person">
        <div class="spread sub"><span>₹100</span><span>₹1,000</span></div></div>
      <div class="box grid2">
        <label for="title">Kitty name<input type="text" id="title" value="${esc(d.title)}" maxlength="40"></label>
        <label for="minHead">Unlocks at (people)<input type="number" id="minHead" min="2" max="20" value="${d.minHead}"></label>
        <label for="when">Date<input type="date" id="when" value="${esc(d.date)}"></label>
        <label for="time">Time<input type="time" id="time" value="${esc(d.time)}"></label>
        <div class="span2"><span class="lbl2">${d.mode === "delivery" ? "Deliver to" : "Find a table near"}</span>
          <button type="button" class="placebtn" data-act="pickLoc" data-for="draft">${I.pin}<span><strong>${esc(place(d.addressId).label)}</strong><span class="sub">${esc(place(d.addressId).line)}</span></span><span class="chg">Change</span></button></div>
      </div>
      <div class="box">
        <label class="switch" for="surprise"><span><strong>Surprise mode</strong><span class="sub">Hide it from one person. The group covers their share.</span></span><input type="checkbox" id="surprise" ${d.surprise ? "checked" : ""}></label>
        ${d.surprise ? `<div class="grid2" style="margin-top:12px"><label for="honoree">Who is it for?<input type="text" id="honoree" value="${esc(d.honoree)}" maxlength="20"></label>
          <label for="honoreeDiet">Their diet<select id="honoreeDiet">${Object.entries(DIETS).map(([k, v]) => `<option value="${k}" ${d.honoreeDiet === k ? "selected" : ""}>${v}</option>`).join("")}</select></label></div>` : ""}
      </div>
      <div class="box grid2">
        <label for="myName">Your name<input type="text" id="myName" value="${esc(d.myName)}" maxlength="20"></label>
        <label for="myDiet">Your diet<select id="myDiet">${Object.entries(DIETS).map(([k, v]) => `<option value="${k}" ${d.myDiet === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      </div>
      <p class="fine">Your share is authorised by UPI and charged only when the group confirms a plan. Nothing is charged in this prototype.</p>
    </form>`, dock(`<strong id="dockAmt">${rs(d.perHead)}</strong><span class="sub">your share</span>`, `<button class="cta" type="submit" form="createForm">Create and chip in ›</button>`)];
  };

  V.pool = () => {
    const k = st.k, need = Math.max(0, k.minHead - paid().length), pct = Math.min(100, paid().length / Math.max(k.minHead, payers().length) * 100);
    const link = "squadkitty.example/k/" + k.id;
    return [`${head(k.title, `${occ().label} · ${k.mode === "delivery" ? "Order in" : "Eat out"} · ${new Date(k.date + "T" + k.time).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}`, "home")}
    <div class="content-pad">
      <div class="kittyhero">
        ${potSvg(84)}
        <div><div class="sub light">In the kitty</div><div class="bigamt">${rs(pool())}</div><div class="light">${varied() ? `${rs(k.perHead)} suggested · some chose their own` : `${rs(k.perHead)} each`} · ${paid().length} paid${k.surprise ? ` · feeds ${eaters().length}` : ""}</div></div>
        <div class="meter"><i style="width:${pct}%"></i></div>
        <div class="light small">${need ? `${need} more to unlock plans (minimum ${k.minHead})` : "Unlocked. Build plans now or wait for more friends."}</div>
      </div>
      ${k.surprise ? `<div class="note">🤫 Surprise mode: ${esc(k.honoree)} can't see this kitty. Their share is covered.</div>` : ""}
      <div class="box">
        <div class="spread"><strong>Invite your squad</strong><span class="pill sim">sample link</span></div>
        <div class="linkrow"><code>${esc(link)}</code><button class="minibtn" data-act="copy" data-text="${esc(link)}">${I.share} Copy</button></div>
        <div class="row" style="margin-top:10px"><button class="ghost" style="flex:1" data-go="join">Join as a friend</button><button class="ghost" style="flex:1" data-act="addFriend">Add a sample friend</button></div>
      </div>
      <div class="box"><div class="spread"><strong>Who's in</strong>${avs(k.members.filter(m => m.guest || m.status === "authorised"))}</div>
        ${k.members.map((m, i) => `<div class="member"><span class="av" style="background:${COLORS[i % COLORS.length]}">${esc(initials(m.name))}</span>
          <div class="who"><strong>${esc(m.name)}</strong>${m.organiser ? " (you)" : ""}<div class="sub">${vegMark(m.diet !== "non-veg")} ${DIETS[m.diet]}${m.guest ? " · guest of honour" : ""}${m.amt != null && m.amt !== k.perHead ? " · own amount" : ""}</div></div>
          ${m.guest ? `<span class="pill sim">Covered</span>` : m.status === "authorised" ? `<span class="pill ok">${I.check} ${rs(amt(m))}</span>` : `<span class="pill wait">Invited</span>`}</div>`).join("")}
      </div>
    </div>`, dock(`<strong>${rs(pool())}</strong><span class="sub">${paid().length} paid</span>`, `<button class="cta" data-act="plan" ${need ? "disabled" : ""}>${need ? `Need ${need} more` : "Build plans ›"}</button>`)];
  };

  V.join = () => {
    const k = st.k, j = st.joinDraft, org = st.k.members.find(m => m.organiser);
    return [`${head("You're invited", "", "pool")}
    <form class="content-pad form" id="joinForm">
      <div class="invite">${pic(OCC_ART[k.occasion], "wide")}
        <div class="invbody"><div class="sub">${esc(org.name)} started a kitty</div><h3>${esc(k.title)}</h3>
        <div class="sub">${esc(occ().label)} · ${k.mode === "delivery" ? "ordering in" : "eating out"} · ${esc(new Date(k.date + "T" + k.time).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }))}</div>
        <div class="row" style="margin-top:8px">${avs(paid())}<span class="sub">${paid().length} already in</span></div></div></div>
      <div class="box"><span class="lbl">How much will you chip in?</span>
        <button type="button" class="opt ${j.own ? "" : "on"}" data-own="0"><span class="radio ${j.own ? "" : "on"}"></span><span><strong>Suggested share: ${rs(k.perHead)}</strong><span class="sub">What ${esc(org.name)} set for everyone</span></span></button>
        <button type="button" class="opt ${j.own ? "on" : ""}" data-own="1"><span class="radio ${j.own ? "on" : ""}"></span><span><strong>Choose my own amount</strong><span class="sub">Optional. Put in more or less; you only ever pay your part of the bill.</span></span></button>
        ${j.own ? `<label for="jamt" class="ownamt">Your amount (₹50 to ₹5,000)<input type="number" id="jamt" inputmode="numeric" min="50" max="5000" step="10" value="${esc(j.amt || k.perHead)}" required></label>` : ""}
        <p class="sub" style="margin:8px 0 0">Authorised now, charged only when the group confirms. If the kitty doesn't fill, nothing is charged. The bill is split in proportion to what each person put in, so if it's lower, you pay less.</p></div>
      <div class="box grid2">
        <label for="jname">Your name<input type="text" id="jname" value="${esc(j.name)}" maxlength="20" required></label>
        <label for="jdiet">Diet<select id="jdiet">${Object.entries(DIETS).map(([a, b]) => `<option value="${a}" ${j.diet === a ? "selected" : ""}>${b}</option>`).join("")}</select></label>
      </div>
      <div class="box"><strong>Pay with</strong><div class="upi"><span class="upiic">UPI</span><div><strong>Any UPI app</strong><div class="sub">One-time authorisation · simulated</div></div><span class="radio on"></span></div></div>
    </form>`, dock("", `<button class="cta" type="submit" form="joinForm" id="jcta">Authorise ${rs(joinAmt())} ›</button>`)];
  };

  V.planning = () => [`${head("Building your plans", `${rs(pool())} for ${eaters().length} people`, "pool")}
    <div class="content-pad">
      <div class="box thinking">${(st.thinking || []).map((t, i, a) => `<div>${i < a.length - 1 ? `<span class="okdot">${I.check}</span>` : `<span class="dot"></span>`}${esc(t)}</div>`).join("")}</div>
      ${[0, 1].map(() => `<div class="skel"><i></i><b></b><b class="short"></b></div>`).join("")}
    </div>`, ""];

  const planCard = (p, mode) => {
    const votes = st.k.votes ? Object.entries(st.k.votes).filter(([, v]) => v === p.id).map(([id]) => st.k.members.find(m => m.id === id)).filter(Boolean) : [];
    const n = eaters().length;
    return `<div class="plan ${mode === "vote" && st.k.myVote === p.id ? "pick" : ""}">
      <div class="planimg">${IMG(artFor(p.restaurantId), p.name)}${p.kind === "dineout" ? rep : ""}<span class="planlbl">${esc(p.title.split(":")[0])}</span><span class="fitchip ${p.fits ? "" : "bad"}">${p.fits ? "Fits your kitty" : "Over budget"}</span></div>
      <div class="planbody">
        <div class="spread"><strong class="pname">${esc(p.name)}</strong>${p.rating ? star(p.rating) : `<span class="pill real">Real listing</span>`}</div>
        <div class="sub">${esc(p.sub)}</div>
        ${mode === "vote" ? "" : `<ul class="items">${p.lines.map((l, i) => `<li>${p.kind === "delivery" ? vegMark(p.veg[i]) : `<span class="bul">•</span>`}<span>${esc(l)}</span></li>`).join("")}</ul>`}
        <div class="spread total"><span>${p.kind === "delivery" ? "Est. total" : "Est. bill"} <strong>${rs(p.total)}</strong></span><span class="sub">${rs(p.total / n)} / head</span></div>
        ${mode === "vote" ? "" : p.notes.map(x => `<div class="note">${esc(x)}</div>`).join("")}
        ${mode === "vote" ? `<div class="votebar"><div class="meter thin"><i style="width:${votes.length / Math.max(1, n) * 100}%"></i></div>${votes.length ? avs(votes, 4) : ""}<span class="sub">${votes.length} vote${votes.length === 1 ? "" : "s"}</span></div>
          ${st.k.voteOpen ? `<button class="ghost wide ${st.k.myVote === p.id ? "voted" : ""}" data-vote="${p.id}">${st.k.myVote === p.id ? "✓ Your vote" : "Vote for this"}</button>` : ""}` : ""}
      </div></div>`;
  };

  V.plans = () => [`${head(`${st.plans.length} plans for your squad`, `${rs(pool())} kitty · ${eaters().length} people · ${["veg", "non-veg", "jain"].map(d => eaters().filter(m => m.diet === d).length + " " + DIETS[d].toLowerCase()).filter(x => x[0] !== "0").join(", ")}`, "pool")}
    <div class="content-pad">
      ${st.plans.map(p => planCard(p)).join("")}
      ${st.skipped?.length ? `<div class="note">Skipped: ${esc(st.skipped.join("; "))}</div>` : ""}
      <p class="fine">Prices and slots come from the simulated Swiggy tools. Totals are estimates until the cart is built.</p>
    </div>`, dock(`<strong>${st.plans.filter(p => p.fits).length} fit</strong><span class="sub">of ${st.plans.length}</span>`, `<button class="cta" data-act="startVote" ${st.plans.some(p => p.fits) ? "" : "disabled"}>Send to group vote ›</button>`)];

  V.vote = () => {
    const k = st.k, n = Object.keys(k.votes || {}).length;
    return [`${head("Group vote", `${n} of ${eaters().length} voted · ties go to the organiser`, "plans")}
    <div class="content-pad">
      ${st.plans.filter(p => p.fits).map(p => planCard(p, "vote")).join("")}
      ${k.voteOpen ? `<button class="ghost wide" data-act="simVotes">Collect friends' votes (demo)</button>` : ""}
    </div>`, k.voteOpen ? dock(`<strong>${n}/${eaters().length}</strong><span class="sub">voted</span>`, `<button class="cta" data-act="closeVote" ${k.myVote ? "" : "disabled"}>${k.myVote ? "Close vote ›" : "Cast your vote first"}</button>`) : ""];
  };

  V.confirm = () => {
    const p = st.plans.find(x => x.id === st.chosen), c = st.cart;
    if (p.kind === "delivery") return [`${head("Checkout", "Paid from the kitty", "vote")}
      <div class="content-pad">
        <div class="box"><div class="restrow">${pic(artFor(p.restaurantId), "thumb")}<div><strong>${esc(p.name)}</strong><div class="sub">${esc(c.restaurant.deliverySubtitle)} · ${esc(c.restaurant.area)}</div></div><span class="pill sim">simulated</span></div>
          ${c.items.map(x => `<div class="citem">${vegMark(x.is_veg)}<span class="cname">${esc(x.name)}</span><span class="qty"><button data-qty="${esc(x.menu_item_id)}" data-d="-1" aria-label="One less">−</button>${x.quantity}<button data-qty="${esc(x.menu_item_id)}" data-d="1" aria-label="One more">+</button></span><span class="cpr">${rs(x.total)}</span></div>`).join("")}
          <div class="sub" style="margin-top:6px">Note to restaurant: pack portions separately</div></div>
        ${c.offers.coupon_discount > 0 ? `<div class="box save">${I.tag}<div><strong>You saved ${rs(c.offers.coupon_discount)}</strong><div class="sub">${esc(c.offers.coupon_applied)} applied (sample coupon)</div></div></div>` : ""}
        <div class="box"><strong>Bill details</strong>
          <table class="bill"><tr><td>Item total</td><td>${rs(c.pricing.item_total)}</td></tr><tr><td>Delivery fee</td><td>${rs(c.pricing.delivery_charge)}</td></tr>
          <tr><td>Taxes and charges</td><td>${rs(c.pricing.taxes_and_charges)}</td></tr>
          ${c.offers.coupon_discount > 0 ? `<tr class="g"><td>Coupon discount</td><td>−${rs(c.offers.coupon_discount)}</td></tr>` : ""}
          <tr class="tot"><td>To pay</td><td>${rs(c.pricing.to_pay)}</td></tr></table></div>
        ${c.pricing.to_pay > pool() ? topUpCard(c.pricing.to_pay) : `<div class="box kittypay">${potSvg(44)}<div><strong>${varied() ? `Split by what each put in` : `Split ${paid().length} ways: ${rs(c.pricing.to_pay / paid().length)} each`}</strong><div class="sub">${varied() ? `Everyone pays ${Math.round(c.pricing.to_pay / pool() * 100)}% of their amount. ` : ""}${rs(pool() - c.pricing.to_pay)} of authorised money is released. Nobody pays for anyone else.</div></div></div>`}
        <div class="box"><div class="restrow">${I.pin}<div><strong>Deliver to ${esc(addr().label)}</strong><div class="sub">${esc(addr().line)}</div></div></div></div>
      </div>`, dock(`<strong>${rs(c.pricing.to_pay)}</strong><span class="sub">${c.pricing.to_pay > pool() ? "kitty + top-up" : "from kitty"}</span>`, `<button class="cta" data-act="place" ${topUpReady(c.pricing.to_pay) ? "" : "disabled"}>${topUpReady(c.pricing.to_pay) ? "Capture shares and place order" : "Settle the extra first"}</button>`)];
    return [`${head("Confirm table", "Booking is free", "vote")}
      <div class="content-pad">
        <div class="ticket"><div class="pic wide">${IMG(artFor(p.restaurantId), p.name)}${rep}</div>
          <div class="tbody"><div class="spread"><strong class="pname">${esc(p.name)}</strong><span class="pill real">Real listing</span></div><div class="sub">${esc(p.sub)}</div>
          <div class="tgrid"><div><span class="sub">Date</span><strong>${esc(new Date(p.slot.dateStr + "T00:00").toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" }))}</strong></div><div><span class="sub">Time</span><strong>${esc(p.slot.displayTime)}</strong></div><div><span class="sub">Guests</span><strong>${eaters().length}</strong></div></div>
          <div class="dealrow">${I.tag}<span>${esc(p.deal.title)}</span></div><span class="pill sim">simulated slot</span></div></div>
        <div class="box kittypay">${potSvg(44)}<div><strong>The kitty pays the bill</strong><div class="sub">After the meal, each share is captured, up to what that person chipped in. Swiggy MCP books tables but can't take payment from several people; that part is the Squad Kitty service we propose.</div></div></div>
      </div>`, dock(`<strong>Free</strong><span class="sub">to book</span>`, `<button class="cta" data-act="book">Book table ›</button>`)];
  };

  const mapSvg = pct => {
    const pts = [[40, 150], [40, 90], [120, 90], [120, 40], [260, 40]], seg = [];
    let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let want = L * Math.min(1, pct / 100), x = pts[0][0], y = pts[0][1];
    for (let i = 1; i < pts.length; i++) { if (want <= seg[i - 1]) { const t = want / seg[i - 1]; x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t; y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t; break; } want -= seg[i - 1]; x = pts[i][0]; y = pts[i][1]; }
    return `<svg viewBox="0 0 300 180" class="map" role="img" aria-label="Simulated delivery map"><rect width="300" height="180" fill="var(--mapbg)"/>
      ${[30, 90, 150].map(v => `<path d="M0 ${v}H300" stroke="var(--road)" stroke-width="12"/>`).join("")}${[40, 120, 200, 260].map(v => `<path d="M${v} 0V180" stroke="var(--road)" stroke-width="10"/>`).join("")}
      <rect x="140" y="100" width="44" height="34" rx="4" fill="var(--park)"/><rect x="214" y="58" width="30" height="20" rx="3" fill="var(--block)"/><rect x="56" y="104" width="50" height="30" rx="3" fill="var(--block)"/>
      <polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="#fc8019" stroke-width="4" stroke-dasharray="7 5"/>
      <circle cx="40" cy="150" r="9" fill="#282c3f"/><path d="M36 150h8M40 146v8" stroke="#fff" stroke-width="2"/>
      <g transform="translate(260 40)"><path d="M0 -18a9 9 0 0 1 9 9c0 7-9 15-9 15s-9-8-9-15a9 9 0 0 1 9-9z" fill="#0f8a4a"/><circle cy="-9" r="3.5" fill="#fff"/></g>
      <g transform="translate(${x} ${y})"><circle r="13" fill="#fc8019" stroke="#fff" stroke-width="3"/><path d="M-6 3h12M-4 3a3 3 0 1 0 0 .1M4 3a3 3 0 1 0 0 .1M-2 -4h5l2 6" stroke="#fff" stroke-width="1.8" fill="none"/></g></svg>`;
  };

  V.done = () => {
    const p = st.plans.find(x => x.id === st.chosen), r = st.result;
    if (p.kind === "delivery") {
      const t = st.track || {};
      const stages = ["Order confirmed", "Food is being prepared", "Delivery partner picked up the order", "Arriving at your drop point", "Delivered"];
      const at = Math.max(0, stages.findIndex(s => (t.title || "").startsWith(s)));
      return [`<div class="trackhead">${mapSvg(+(t.progressPercentage || 0))}<button class="iconbtn floating" data-go="home" aria-label="Home">${I.back}</button></div>
      <div class="content-pad lift">
        <div class="box statuscard"><div class="spread"><div><div class="sub">${esc(r.restaurantName)} · simulated</div><h3>${esc(stages[at])}</h3></div><div class="eta"><strong>${esc((t.etaText || r.estimatedDelivery).replace(" (sample)", "").replace(" mins", ""))}</strong><span>mins</span></div></div>
          <div class="steps5">${stages.map((s, i) => `<i class="${i <= at ? "on" : ""}"></i>`).join("")}</div>
          <div class="sub">Order ${esc(r.orderId)} · ${rs(r.totalAmount)} · demo clock: 1 second = 1 minute</div></div>
        ${settleCard(r.totalAmount)}
      </div>`, ""];
    }
    return [`${head("Table booked", "", "home")}
      <div class="content-pad">
        <div class="ticket booked"><div class="pic wide">${IMG(artFor(p.restaurantId), p.name)}${rep}</div><div class="tbody"><div class="okbadge">${I.check} Booking confirmed · simulated</div>
          <strong class="pname">${esc(r.restaurantName)}</strong><div class="sub">${esc(r.restaurantLocation || "")}</div>
          <div class="tgrid"><div><span class="sub">Date</span><strong>${esc(new Date(p.slot.dateStr + "T00:00").toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" }))}</strong></div><div><span class="sub">Time</span><strong>${esc(r.reservationTime)}</strong></div><div><span class="sub">Guests</span><strong>${r.guestCount}</strong></div></div>
          <div class="sub">Booking ${esc(r.orderId)} · ${esc(p.deal.title)}</div></div></div>
        ${st.settle ? settleCard(st.settle.bill) : st.billDraft ? `${topUpCard(st.billDraft)}<button class="cta full" data-act="payBill" ${topUpReady(st.billDraft) ? "" : "disabled"}>${topUpReady(st.billDraft) ? `Pay ${rs(st.billDraft)} from kitty + top-up ›` : "Settle the extra first"}</button><button class="ghost wide" data-act="editBill">Change the bill amount</button>` : `<form class="box" id="billForm"><strong>After the meal</strong>
          <label for="bill" style="margin-top:8px">Final bill after the deal (₹)<input type="number" id="bill" min="1" value="${Math.round(p.total)}"></label>
          <button class="cta full" type="submit" style="margin-top:12px">Pay bill from the kitty ›</button></form>`}
      </div>`, ""];
  };

  // Who pays what. Under the kitty: an equal split of the real total. Over it: full shares plus the extra,
  // split equally or covered by the organiser, as the group chose.
  function shares(total) {
    const n = paid().length, out = {};
    // Shares are in proportion to what each person put in (an equal split when everyone used the suggested amount).
    if (total <= pool()) { paid().forEach(m => out[m.id] = total * amt(m) / pool()); return out; }
    const extra = total - pool(), t = st.topup || {};
    paid().forEach(m => out[m.id] = amt(m) + (t.mode === "split" ? extra * amt(m) / pool() : t.mode === "organiser" && m.organiser ? extra : 0));
    return out;
  }
  function topUpReady(total) {
    if (total <= pool()) return true;
    const t = st.topup; if (!t || !t.mode) return false;
    return t.mode === "organiser" || paid().every(m => m.organiser || t.ok?.[m.id]);
  }
  function topUpCard(total) {
    const extra = total - pool(), n = paid().length, t = st.topup || {}, me = paid().find(m => m.organiser);
    return `<div class="box over">
      <div class="spread"><strong>The bill is ${rs(extra)} over the kitty</strong><span class="pill warnp">${rs(total)} vs ${rs(pool())}</span></div>
      <p class="sub" style="margin:4px 0 10px">Nothing is charged until the group agrees how to cover the extra.</p>
      <button class="opt ${t.mode === "split" ? "on" : ""}" data-topup="split"><span class="radio ${t.mode === "split" ? "on" : ""}"></span><span><strong>${varied() ? "Split it in proportion" : "Split it equally"}</strong><span class="sub">${varied() ? `Everyone tops up ${Math.round(extra / pool() * 100)}% of what they put in` : `Everyone gets a top-up request for ${rs(extra / n)}`}</span></span></button>
      <button class="opt ${t.mode === "organiser" ? "on" : ""}" data-topup="organiser"><span class="radio ${t.mode === "organiser" ? "on" : ""}"></span><span><strong>I'll cover it</strong><span class="sub">${esc(me ? me.name : "You")} pays ${rs((me ? amt(me) : st.k.perHead) + extra)}, everyone else pays what they put in</span></span></button>
      ${st.screen === "confirm" ? `<p class="sub" style="margin:8px 0 0">Or tap − on an item to bring the order back under ${rs(pool())}.</p>` : ""}
      ${t.mode === "split" ? `<div class="approvals">${paid().map(m => { const ok = m.organiser || t.ok?.[m.id]; return `<div class="member"><span class="av" style="background:${COLORS[st.k.members.indexOf(m) % COLORS.length]}">${esc(initials(m.name))}</span><div class="who">${esc(m.name)}<div class="sub">+${rs(extra * amt(m) / pool())} top-up</div></div>${ok ? `<span class="pill ok">${I.check} Approved</span>` : `<span class="pill wait">Request sent</span>`}</div>`; }).join("")}
        ${paid().every(m => m.organiser || t.ok?.[m.id]) ? "" : `<button class="ghost wide" data-act="collectTopUps" style="margin-top:8px">Collect approvals (demo)</button>`}</div>` : ""}
    </div>`;
  }

  function settleCard(total) {
    const n = paid().length, sh = shares(total), vals = Object.values(sh), same = vals.every(v => Math.round(v) === Math.round(vals[0])), each = vals[0], back = st.k.perHead - each, unused = pool() - Math.min(total, pool());
    return `<div class="box settle"><div class="spread"><strong>Settled</strong><span class="pill ok">${I.check} ${n} shares</span></div>
      <div class="bigline">${same ? `${rs(each)} <span class="sub">each${st.k.surprise ? `, covering ${esc(st.k.honoree)}` : ""}</span>` : `${rs(total)} <span class="sub">total${total > pool() ? `, incl. ${rs(total - pool())} top-up` : ""}</span>`}</div>
      ${same && back > 0 ? `<div class="sub">${rs(back)} each was never charged.</div>` : !same && unused > 0 ? `<div class="sub">${rs(unused)} of the kitty was never charged; everyone paid in proportion to what they put in.</div>` : ""}
      ${total > pool() ? `<div class="sub">The bill was ${rs(total - pool())} over the kitty: ${st.topup?.mode === "split" ? (varied() ? "split in proportion as agreed" : "split equally as agreed") : "covered by the organiser"}.</div>` : ""}
      ${paid().map(m => `<div class="member"><span class="av" style="background:${COLORS[st.k.members.indexOf(m) % COLORS.length]}">${esc(initials(m.name))}</span><div class="who">${esc(m.name)}</div><span class="pill ok">Paid ${rs(sh[m.id])}</span></div>`).join("")}
      <div class="note">Nobody fronted the bill. Nobody chases a UPI request.</div>
      <div class="row" style="margin-top:10px"><button class="ghost" style="flex:1" data-act="again">Same squad, new kitty</button><button class="ghost" style="flex:1" data-act="reset">Start over</button></div></div>`;
  }

  V.dine = () => {
    const a = place(st.locId);
    const list = S.dineout.map(r => ({ r, km: kmFrom(a, r.lat, r.lng) })).sort((x, y) => x.km - y.km);
    return [`<div class="homehead">
      <div class="loc"><button class="locbtn" data-act="pickLoc" data-for="home">${I.pin}<span><strong>${esc(a.label)} <span class="caret">▾</span></strong><span class="sub">${esc(a.line)}</span></span></button><span class="av me">S</span></div></div>
    <div class="content-pad">
      <button class="promo dinepromo" data-act="newDine"><div><span class="newpill">SQUAD KITTY</span><h3>Eat out together</h3><p>Pool the bill first, book a table that fits.</p><span class="promocta">Plan an outing ›</span></div>${potSvg(84)}</button>
      <h4 class="sect">Places to eat out near ${esc(a.label)}</h4>
      ${list.map(({ r, km }) => `<button class="rcard" data-act="nav" data-label="${esc(r.name)}">
        <div class="rimg">${IMG(photoKey(r), r.name)}${rep}<span class="roff">${esc(r.deals[0].title.replace("Sample deal: ", "").toUpperCase())}*</span></div>
        <div class="rinfo"><strong>${esc(r.name)}</strong><div class="sub">${esc(r.cuisine.join(", "))}</div><div class="rmeta">${rs(r.costForTwo)} for two</div><div class="sub">${esc(r.locality)} · ${Math.max(0.2, km).toFixed(1)} km</div></div></button>`).join("")}
      <p class="fine">Names, localities, cuisines and cost for two are from public listings (District by Zomato, LBB), read 21 Dec 2026. *Deals, slots and availability are sample data, not real offers.</p>
    </div>`, nav("dine")];
  };

  function sheetHtml() {
    const sh = st.sheet; if (!sh) return "";
    const q = (sh.q || "").toLowerCase(), from = place(sh.for === "draft" ? st.draft.addressId : st.locId), fore = S.addresses[1];
    const match = a => !q || (a.label + " " + a.line).toLowerCase().includes(q);
    const row = a => `<button class="placerow ${a.id === from.id ? "on" : ""}" data-act="setLoc" data-id="${a.id}">${a.kind === "saved" ? I.home : I.pin}<span><strong>${esc(a.label)}</strong><span class="sub">${esc(a.line)} · ${kmFrom(fore, a.latitude, a.longitude).toFixed(1)} km from FORE</span></span>${a.id === from.id ? `<span class="tick">${I.check}</span>` : ""}</button>`;
    const saved = S.addresses.filter(a => a.kind === "saved" && match(a)), areas = S.addresses.filter(a => a.kind === "area" && match(a));
    const deliveryOnly = sh.for === "draft" && st.draft.mode === "delivery";
    return `<div class="scrim" data-act="closeSheet"></div><div class="sheet" role="dialog" aria-label="Select a location">
      <div class="grab"></div><div class="spread"><h3>Select a location</h3><button class="iconbtn" data-act="closeSheet" aria-label="Close">✕</button></div>
      <label class="sheetsearch">${I.search}<input type="text" id="locq" placeholder="Search for area, street name…" value="${esc(sh.q || "")}" autocomplete="off"></label>
      <button class="gps" data-act="gps">${I.gps}<span><strong>Use my current location</strong><span class="sub">Location access is off in this preview</span></span></button>
      <div class="sheetlist">
        ${saved.length ? `<div class="sheetsect">Saved addresses</div>${saved.map(row).join("")}` : ""}
        ${deliveryOnly ? (areas.length ? `<div class="sheetsect">Nearby areas</div><p class="fine" style="text-align:left">Delivery goes to a saved address. Areas work for eating out.</p>` : "") : (areas.length ? `<div class="sheetsect">Nearby areas</div>${areas.map(row).join("")}` : "")}
        ${!saved.length && !areas.length ? `<p class="fine">No place matches “${esc(sh.q)}”.</p>` : ""}
      </div></div>`;
  }

  V.about = () => [`${head("Real vs simulated", "", "home")}
    <div class="content-pad">
      <div class="box"><strong>Real</strong><ul class="sub" style="margin:6px 0 0;padding-left:18px">
        <li>Swiggy MCP tool names and argument shapes, from the official reference (read 21 Dec 2026): search_restaurants, get_restaurant_menu, update_food_cart, get_food_cart, fetch_food_coupons, apply_food_coupon, get_payment_options, place_food_order, track_food_order, search_restaurants_dineout, get_available_slots, book_table.</li>
        <li>Their constraints: one restaurant per cart, slots for 7 days, 1 to 20 guests per booking, cash-on-delivery coupons only, orders placed only after an explicit yes.</li></ul></div>
      <div class="box"><strong>Simulated</strong><ul class="sub" style="margin:6px 0 0;padding-left:18px">
        <li>Every restaurant, dish, price, fee, deal, slot and coupon is invented sample data.</li>
        <li>No call reaches Swiggy. No order is placed, no table is booked, no money moves.</li>
        <li>Pooling shares, voting and settling are the new Squad Kitty service. Swiggy MCP has no tool for collecting money from several people today.</li></ul></div>
      <div class="box"><strong>Photo credits</strong><p class="sub" style="margin:6px 0 8px">Free-licence photos from Wikimedia Commons. They show the type of dish or a café scene, not the named restaurant.</p>
        <ul class="credits">${Object.entries(window.PHOTOS || {}).map(([k, c]) => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.file)}</a> by ${esc(c.author)}, ${esc(c.license)}</li>`).join("")}</ul></div>
      <div class="box"><strong>Going live</strong><p class="sub" style="margin:6px 0 0">Swiggy MCP uses OAuth 2.1 with PKCE and phone OTP sign-in, so a live version runs from a small server that holds the organiser's token. Production use needs Swiggy's approval.</p></div>
    </div>`, nav("me")];

  // ---------- planner ----------
  async function buildPlans() {
    const k = st.k, a = addr();
    st.thinking = []; st.plans = []; st.skipped = [];
    go("planning", 2);
    const think = t => { st.thinking.push(t); render(); };
    const budget = pool(), people = eaters();
    if (k.mode === "delivery") {
      const seen = new Map();
      for (const q of occ().food) {
        think(`Searching Swiggy Food for “${q}” near ${a.label}`);
        const r = await MCP.call("food", "search_restaurants", { query: q, latitude: a.latitude, longitude: a.longitude }, d => d.restaurants.length + " restaurants");
        if (r.isError) continue;
        for (const x of r.structuredContent.data.restaurants) {
          if (x.availabilityStatus !== "OPEN") { if (!st.skipped.includes(x.name + " is closed")) st.skipped.push(x.name + " is closed"); continue; }
          if (!seen.has(x.id)) seen.set(x.id, x);
        }
      }
      const picks = [...seen.values()].sort((x, y) => y.avgRating - x.avgRating).slice(0, 3);
      for (const x of picks) {
        think(`Reading the menu at ${x.name}`);
        const m = await MCP.call("food", "get_restaurant_menu", { restaurantId: x.id, latitude: a.latitude, longitude: a.longitude }, d => d.categories.reduce((s, c) => s + c.items.length, 0) + " dishes");
        if (m.isError) continue;
        const menu = m.structuredContent.data.categories.flatMap(c => c.items.map(i => ({ ...i, category: c.title })));
        st.plans.push(planDelivery(x, menu, budget, people));
      }
    } else {
      const seen = new Map();
      for (const q of occ().dine) {
        think(`Searching Dineout for “${q}” near ${a.label}`);
        const r = await MCP.call("dineout", "search_restaurants_dineout", { query: q, latitude: a.latitude, longitude: a.longitude, limit: 10 }, d => d.restaurants.length + " restaurants");
        if (r.isError) continue;
        r.structuredContent.data.restaurants.forEach(x => seen.has(x.id) || seen.set(x.id, x));
      }
      for (const x of [...seen.values()].sort((p, q) => parseFloat(p.distance) - parseFloat(q.distance))) {
        if (people.length > 20) { st.skipped.push("Dineout books 1 to 20 guests per table"); break; }
        const perHead = x.costForTwo / 2;
        if (perHead * 0.8 > pool() / people.length) { st.skipped.push(`${x.name} (about ${rs(perHead)} a head) is over budget`); continue; }
        think(`Checking tables at ${x.name}`);
        const s = await MCP.call("dineout", "get_available_slots", { restaurantId: x.id, date: k.date, latitude: a.latitude, longitude: a.longitude }, d => d.slots.length + " slots over 7 days");
        if (s.isError) continue;
        const p = planDine(x, s.structuredContent.data, budget, people);
        if (p) st.plans.push(p); else st.skipped.push(`${x.name} has no free table near ${k.time}`);
        if (st.plans.length >= 3) break;
      }
    }
    st.plans.sort((p, q) => (q.fits - p.fits) || (q.score - p.score));
    st.plans.forEach((p, i) => p.title = "Plan " + "ABC"[i] + ": " + p.name);
    go("plans", 2);
  }

  function planDelivery(r, menu, budget, people) {
    const f = S.fees, room = (budget - f.delivery - f.platform) / (1 + f.taxRate);
    const by = c => menu.filter(i => i.category === c && i.inStock !== false);
    const mains = by("Mains"), notes = [];
    const cheapest = l => [...l].sort((a, b) => a.price - b.price)[0];
    const best = l => [...l].sort((a, b) => (b.isBestseller - a.isBestseller) || (a.price - b.price))[0];
    const vegM = mains.filter(i => i.isVeg), nonM = mains.filter(i => !i.isVeg), jainM = mains.filter(i => /jain/i.test(i.name));
    const pickFor = (d, fn) => d === "non-veg" ? fn(nonM.length ? nonM : vegM) : d === "jain" ? (jainM.length ? fn(jainM) : fn(vegM)) : fn(vegM);
    if (people.some(m => m.diet === "jain") && !jainM.length) notes.push("No Jain-marked dish here. A veg dish is used; confirm no onion or garlic with the restaurant.");
    let chosen = people.map(m => pickFor(m.diet, best));
    const sum = l => l.reduce((s, i) => s + i.price * (i.q || 1), 0);
    if (sum(chosen) > room) chosen = people.map(m => pickFor(m.diet, cheapest));
    const cart = new Map();
    const add = (i, q) => { const c = cart.get(i.id) || { ...i, q: 0 }; c.q += q; cart.set(i.id, c); };
    chosen.forEach(i => i && add(i, 1));
    let spent = sum([...cart.values()]);
    const n = people.length, anyVeg = people.some(m => m.diet !== "non-veg");
    const extras = [
      [anyVeg ? [...by("Starters"), ...by("Sides")].filter(i => i.isVeg) : [...by("Starters"), ...by("Sides")], Math.ceil(n / 3), best],
      [by("Drinks"), n, cheapest],
      [by("Desserts"), Math.ceil(n / 2), best]
    ];
    for (const [list, q, fn] of extras) {
      const i = list.length && fn(list);
      if (i && spent + i.price * q <= room) { add(i, q); spent += i.price * q; }
    }
    const items = [...cart.values()];
    const est = Math.round(spent * (1 + f.taxRate) + f.delivery + f.platform);
    const fits = est <= budget;
    return {
      id: "p-" + r.id, kind: "delivery", name: r.name, restaurantId: r.id, restaurantName: r.name,
      sub: `${r.cuisines.join(", ")} · ${r.deliveryTimeMinutes} min · ${r.areaName}`,
      lines: items.map(i => `${i.q} × ${i.name} · ${rs(i.price * i.q)}`), veg: items.map(i => i.isVeg), rating: r.avgRating,
      cartItems: items.map(i => ({ menu_item_id: i.id, quantity: i.q })),
      total: est, fits, score: r.avgRating * 10 + items.length - Math.max(0, est - budget) / 100,
      notes: [...notes, fits ? `${rs(budget - est)} under the kitty, so everyone pays less than they put in.` : "Even the cheapest mains don't fit this kitty."]
    };
  }

  function planDine(r, data, budget, people) {
    const k = st.k, [hh, mm] = k.time.split(":").map(Number), want = hh * 60 + mm;
    const mins = s => { const t = new Date(s.reservationTime * 1000); return t.getHours() * 60 + t.getMinutes(); };
    const slots = data.slots.filter(s => s.dateStr === k.date && s.availableInventory > 0 && s.deals.some(d => d.isFree && !d.soldOut))
      .sort((a, b) => Math.abs(mins(a) - want) - Math.abs(mins(b) - want));
    const slot = slots[0]; if (!slot || Math.abs(mins(slot) - want) > 90) return null;
    const deal = slot.deals.filter(d => d.isFree).sort((a, b) => b.discountPercentage - a.discountPercentage)[0];
    const est = Math.round(r.costForTwo / 2 * people.length * (1 - deal.discountPercentage / 100));
    const fits = est <= budget;
    return {
      id: "p-" + r.id, kind: "dineout", name: r.name, restaurantId: r.id, slot, deal, lat: data.latitude, lng: data.longitude,
      sub: `${r.cuisine.join(", ")} · ${r.locality} · ${r.distance}`,
      lines: [`Table for ${people.length} at ${slot.displayTime}${Math.abs(mins(slot) - want) ? " (closest free slot)" : ""}`, deal.title, `About ${rs(r.costForTwo)} for two (public listing)`],
      total: est, fits, score: 50 - parseFloat(r.distance) * 3 - Math.abs(mins(slot) - want) / 30,
      notes: [fits ? `Estimate leaves ${rs(budget - est)} unused. The real bill is known only after the meal.` : "Likely over the kitty."]
    };
  }

  // ---------- actions ----------
  async function placeOrder() {
    const p = st.plans.find(x => x.id === st.chosen), a = addr(), c = st.cart;
    const sh = shares(c.pricing.to_pay), over = c.pricing.to_pay > pool();
    await KittyService.act("capture_shares", { kittyId: st.k.id, amounts: Object.fromEntries(paid().map(m => [m.name, Math.round(sh[m.id])])), release: Math.max(0, Math.round(pool() - c.pricing.to_pay)), topUp: over ? Math.round(c.pricing.to_pay - pool()) : 0 }, `${paid().length} shares captured${over ? " incl. top-up" : ""}`);
    const r = await MCP.call("food", "place_food_order", { addressId: a.id, paymentMethod: "UPI", generateUPIQR: true, noteToRestaurant: "Group order: please pack portions separately" }, d => "order " + d.orderId);
    if (r.isError) return toast(r.structuredContent.error.message);
    st.result = r.structuredContent.data;
    go("done", 5);
    poll();
  }

  async function poll() {
    if (st.screen !== "done" || !st.result?.orderId?.startsWith("SIM-ORDER")) return;
    const r = await MCP.call("food", "track_food_order", { orderId: st.result.orderId }, d => d.orders[0]?.title || "");
    st.track = r.structuredContent.data.orders[0];
    render();
    if (st.track && !/^Delivered/.test(st.track.title)) setTimeout(poll, 10000); // docs: poll track_* no faster than every 10 s
  }

  async function prepareCart(items) {
    const p = st.plans.find(x => x.id === st.chosen), a = addr();
    st.cartItems = items || p.cartItems.map(x => ({ ...x }));
    if (!items) MCP.resetCart();
    await MCP.call("food", "update_food_cart", { restaurantId: p.restaurantId, restaurantName: p.restaurantName, cartItems: st.cartItems, addressId: a.id }, d => d.item_count + " items, " + rs(d.pricing.to_pay));
    const cp = await MCP.call("food", "fetch_food_coupons", { restaurantId: p.restaurantId, addressId: a.id }, d => d.summary.applicable_coupons + " applicable (COD only)");
    const best = cp.structuredContent.data.coupon_sections[0].coupons.filter(c => c.applicable).pop();
    if (best) await MCP.call("food", "apply_food_coupon", { couponCode: best.id, addressId: a.id }, d => "discount " + rs(d.offers.coupon_discount));
    const c = await MCP.call("food", "get_food_cart", { addressId: a.id, restaurantName: p.restaurantName }, d => "to pay " + rs(d.pricing.to_pay));
    if (!items) await MCP.call("food", "get_payment_options", { addressId: a.id }, d => d.allMethods.map(m => m.id).join(", "));
    st.cart = c.structuredContent.data;
    if (st.cart.pricing.to_pay <= pool()) st.topup = null;
  }

  // ---------- events ----------
  document.addEventListener("click", async e => {
    const t = e.target.closest("button"); if (!t) return;
    const d = t.dataset;
    if (d.go) { if (d.go === "join") st.joinDraft = { name: "", diet: "veg", own: false, amt: "" }; return go(d.go, { home: st.step, pool: 1, join: 1, plans: 2, vote: 3, about: st.step }[d.go]); }
    if (d.occ) { const o = OCCASIONS.find(x => x.id === d.occ); syncDraft(); st.draft.occasion = d.occ; if (!st.draft.titleEdited) st.draft.title = o.label + (st.draft.surprise && st.draft.honoree ? " for " + st.draft.honoree : ""); return render(); }
    if (d.mode) { syncDraft(); st.draft.mode = d.mode; if (d.mode === "dineout" && st.draft.perHead < 500) st.draft.perHead = 500; if (d.mode === "delivery" && place(st.draft.addressId).kind !== "saved") st.draft.addressId = S.addresses[0].id; return render(); }
    if (d.qty) {
      const items = (st.cartItems || []).map(x => ({ ...x }));
      const it = items.find(x => x.menu_item_id === d.qty); if (!it) return;
      it.quantity += +d.d; const next = items.filter(x => x.quantity > 0);
      if (!next.length) return toast("Keep at least one item in the cart");
      await prepareCart(next); save(); return render();
    }
    if (d.own !== undefined) { const j = st.joinDraft; j.name = $("jname")?.value ?? j.name; j.own = d.own === "1"; if (j.own && !j.amt) j.amt = String(st.k.perHead); render(); if (j.own) $("jamt")?.focus(); return; }
    if (d.topup) {
      const c = st.screen === "confirm" ? st.cart.pricing.to_pay : st.billDraft, extra = c - pool();
      st.topup = { mode: d.topup, ok: {} };
      await KittyService.act(d.topup === "split" ? "request_top_ups" : "organiser_covers_extra", { kittyId: st.k.id, extra: Math.round(extra), each: d.topup === "split" ? Object.fromEntries(paid().map(m => [m.name, Math.round(extra * amt(m) / pool())])) : undefined }, d.topup === "split" ? `${paid().length - 1} top-up requests sent` : "organiser covers " + rs(extra));
      save(); return render();
    }
    if (d.vote) { st.k.votes[st.k.members.find(m => m.organiser).id] = d.vote; st.k.myVote = d.vote; save(); return render(); }
    switch (d.act) {
      case "nav": return d.label === "Account" ? go("about") : d.label === "Dineout" ? go("dine") : d.label === "Food" ? go("home") : toast(`${d.label} is outside this demo. Tap Kitty to try Squad Kitty.`);
      case "pickLoc": syncDraft(); st.sheet = { for: d.for, q: "" }; return render();
      case "closeSheet": st.sheet = null; return render();
      case "gps": return toast("Location access is off in this preview. Pick a place from the list.");
      case "setLoc": if (st.sheet.for === "draft") st.draft.addressId = d.id; else st.locId = d.id; st.sheet = null; save(); return render();
      case "newDine": newDraft("dineout"); return go("create", 0);
      case "openKitty": return go(st.kscreen || "pool");
      case "new": newDraft("delivery"); return go("create", 0);
      case "copy": try { await navigator.clipboard.writeText(d.text); toast("Link copied"); } catch (err) { toast("Copy isn't allowed here"); } return;
      case "addFriend": {
        const used = new Set(st.k.members.map(m => m.name));
        const f = [...(st.squad || []), ...S.friends].find(([n]) => !used.has(n));
        if (!f) return toast("All sample friends have joined");
        await joinKitty(f[0], f[1]); return;
      }
      case "plan": return buildPlans();
      case "startVote": st.k.votes = {}; st.k.voteOpen = true; st.k.myVote = null;
        await KittyService.act("open_vote", { kittyId: st.k.id, planIds: st.plans.filter(p => p.fits).map(p => p.id), voters: eaters().length }, "vote sent to " + eaters().length);
        return go("vote", 3);
      case "simVotes": {
        const fit = st.plans.filter(p => p.fits);
        eaters().forEach((m, i) => { if (!m.organiser && !st.k.votes[m.id]) st.k.votes[m.id] = fit[i % 3 === 2 && fit[1] ? 1 : 0].id; });
        await KittyService.act("collect_votes", { kittyId: st.k.id, votes: Object.keys(st.k.votes).length }, Object.keys(st.k.votes).length + " votes in");
        save(); return render();
      }
      case "closeVote": {
        const tally = {}; Object.values(st.k.votes).forEach(v => tally[v] = (tally[v] || 0) + 1);
        const top = Math.max(...Object.values(tally));
        const leaders = Object.keys(tally).filter(id => tally[id] === top);
        st.chosen = leaders.includes(st.k.myVote) ? st.k.myVote : leaders[0];
        st.k.voteOpen = false;
        await KittyService.act("close_vote", { kittyId: st.k.id, winner: st.chosen, tally }, "winner " + st.plans.find(p => p.id === st.chosen).name);
        const p = st.plans.find(x => x.id === st.chosen);
        if (p.kind === "delivery") { toast("Building the cart…"); await prepareCart(); }
        return go("confirm", 4);
      }
      case "place": t.disabled = true; return placeOrder();
      case "collectTopUps": paid().forEach(m => { if (!m.organiser) st.topup.ok[m.id] = true; });
        await KittyService.act("collect_top_up_approvals", { kittyId: st.k.id, approved: paid().length - 1 }, "all top-ups approved"); save(); return render();
      case "payBill": {
        const bill = st.billDraft, sh = shares(bill);
        await KittyService.act("capture_shares", { kittyId: st.k.id, amounts: Object.fromEntries(paid().map(m => [m.name, Math.round(sh[m.id])])), topUp: Math.round(bill - pool()), purpose: "Dineout bill" }, `${paid().length} shares captured incl. top-up`);
        st.settle = { bill }; st.billDraft = null; save(); return render();
      }
      case "editBill": st.billDraft = null; st.topup = null; return render();
      case "book": {
        t.disabled = true;
        const p = st.plans.find(x => x.id === st.chosen);
        const r = await MCP.call("dineout", "book_table", { restaurantId: p.restaurantId, slotId: p.slot.slotId, itemId: p.deal.itemId, reservationTime: p.slot.reservationTime, guestCount: eaters().length, latitude: p.lat, longitude: p.lng, paymentMethod: "Cash" }, d => d.status + " " + d.orderId);
        if (r.isError) return toast(r.structuredContent.error.message);
        st.result = r.structuredContent.data; return go("done", 5);
      }
      case "again": { const names = st.k.members.filter(m => !m.guest && !m.organiser).map(m => [m.name, m.diet]); st = fresh(); st.squad = names; return go("home", 0); }
      case "reset": st = fresh(); return go("home", 0);
    }
  });

  function newDraft(mode) {
    const dt = new Date(); dt.setDate(dt.getDate() + 1);
    const here = place(st.locId);
    st.draft = { occasion: "birthday", title: "Birthday treat", titleEdited: false, mode, perHead: mode === "dineout" ? 500 : 300, minHead: 4,
      date: dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"),
      time: "20:00", addressId: mode === "delivery" && here.kind !== "saved" ? S.addresses[0].id : here.id, surprise: false, honoree: "Aarav", honoreeDiet: "non-veg", myName: "Shreya", myDiet: "veg" };
  }

  function joinAmt() { const j = st.joinDraft; return j.own ? Math.max(50, Math.min(5000, Math.round(+j.amt || st.k.perHead))) : st.k.perHead; }
  async function joinKitty(name, diet, amount) {
    const own = amount != null && amount !== st.k.perHead;
    const m = { id: "m" + Date.now().toString(36) + st.k.members.length, name, diet, status: "authorised", ...(own ? { amt: amount } : {}) };
    await KittyService.act("authorise_share", { kittyId: st.k.id, member: name, amount: amt(m), ownAmount: own, method: "UPI mandate (simulated)" }, name + " authorised " + rs(amt(m)) + (own ? " (own amount)" : ""));
    st.k.members.push(m); save(); render();
  }

  function syncDraft() {
    const d = st.draft; if (!d || !$("createForm")) return;
    const v = id => $(id)?.value;
    d.title = v("title") ?? d.title; d.perHead = +v("perHead"); d.minHead = Math.max(2, Math.min(20, +v("minHead") || 2));
    d.date = v("when"); d.time = v("time"); d.surprise = $("surprise").checked;
    if ($("honoree")) { d.honoree = v("honoree"); d.honoreeDiet = v("honoreeDiet"); }
    d.myName = v("myName"); d.myDiet = v("myDiet");
  }

  document.addEventListener("input", e => {
    if (e.target.id === "perHead") { $("phv").textContent = rs(e.target.value); $("dockAmt").textContent = rs(e.target.value); }
    if (e.target.id === "title") st.draft.titleEdited = true;
    if (e.target.id === "jname") st.joinDraft.name = e.target.value;
    if (e.target.id === "jamt") { st.joinDraft.amt = e.target.value; $("jcta").textContent = `Authorise ${rs(joinAmt())} ›`; }
    if (e.target.id === "locq") { st.sheet.q = e.target.value; const pos = e.target.selectionStart; render(); const f = $("locq"); f.focus(); f.setSelectionRange(pos, pos); }
  });
  document.addEventListener("change", e => {
    if (e.target.id === "surprise") { syncDraft(); render(); }
    if (e.target.id === "jdiet") st.joinDraft.diet = e.target.value;
  });

  document.addEventListener("submit", async e => {
    e.preventDefault();
    if (e.target.id === "createForm") {
      syncDraft(); const d = st.draft;
      if (!d.myName.trim()) return toast("Add your name");
      const id = Math.random().toString(36).slice(2, 8).toUpperCase();
      st.k = { id, title: d.title.trim() || occ2(d).label, occasion: d.occasion, mode: d.mode, perHead: d.perHead, minHead: d.minHead, date: d.date || today(), time: d.time || "20:00",
        addressId: d.addressId, surprise: d.surprise && !!d.honoree.trim(), honoree: d.honoree.trim(), votes: {}, members: [] };
      if (st.k.surprise) st.k.members.push({ id: "guest", name: st.k.honoree, diet: d.honoreeDiet, guest: true });
      await MCP.call("food", "get_addresses", {}, r => r.addresses.length + " saved addresses (sample)");
      await KittyService.act("create_kitty", { kittyId: id, occasion: d.occasion, mode: d.mode, perHead: d.perHead, minHead: d.minHead, surprise: st.k.surprise }, "kitty " + id);
      const me = { id: "me", name: d.myName.trim(), diet: d.myDiet, organiser: true, status: "pending" };
      st.k.members.push(me);
      await KittyService.act("authorise_share", { kittyId: id, member: me.name, amount: d.perHead, method: "UPI mandate (simulated)" }, me.name + " authorised " + rs(d.perHead));
      me.status = "authorised";
      return go("pool", 1);
    }
    if (e.target.id === "joinForm") {
      const n = st.joinDraft.name.trim(); if (!n) return toast("Add your name");
      if (st.k.members.some(m => m.name.toLowerCase() === n.toLowerCase())) return toast("Someone with that name already joined");
      if (st.joinDraft.own) { const a = +st.joinDraft.amt || st.k.perHead; if (a < 50 || a > 5000) return toast("Choose an amount from ₹50 to ₹5,000"); }
      await joinKitty(n, st.joinDraft.diet, joinAmt()); st.joinDraft = { name: "", diet: "veg", own: false, amt: "" }; return go("pool", 1);
    }
    if (e.target.id === "billForm") {
      const bill = Math.max(1, +$("bill").value || 0);
      if (bill > pool()) { st.billDraft = bill; st.topup = null; save(); return render(); }
      const sh = shares(bill);
      await KittyService.act("capture_shares", { kittyId: st.k.id, amounts: Object.fromEntries(paid().map(m => [m.name, Math.round(sh[m.id])])), release: Math.round(pool() - bill), purpose: "Dineout bill" }, `${paid().length} shares captured`);
      st.settle = { bill }; save(); render();
    }
  });
  const occ2 = d => OCCASIONS.find(o => o.id === d.occasion);

  // ---------- render ----------
  let lastScreen = null;
  function render(reset) {
    const old = $("content"), top = old && !reset && lastScreen === st.screen ? old.scrollTop : 0;
    const [main, dk] = (V[st.screen] || V.home)();
    const now = new Date();
    $("app").innerHTML = `<div class="status"><strong>${now.getHours() % 12 || 12}:${String(now.getMinutes()).padStart(2, "0")}</strong><span class="sicons"><i></i><i></i><i></i><b></b></span></div>
      <div class="content" id="content">${main}</div>${dk || ""}${sheetHtml()}${st.toast ? `<div class="toast" role="status">${esc(st.toast)}</div>` : ""}`;
    $("content").scrollTop = top; lastScreen = st.screen;
    $("steps").innerHTML = STEPS.map((s, i) => `<li class="${i === st.step && st.k ? "on" : i < st.step ? "done" : ""}"><b>${i < st.step ? "✓" : i + 1}</b>${s}</li>`).join("");
  }

  MCP.subscribe(log => {
    $("logCount").textContent = log.length;
    $("log").innerHTML = log.length ? log.map(x => `<li>
      <div class="spread"><code>${esc(x.tool)}</code><span class="tag ${x.kind === "kitty" ? "kitty" : x.kind === "mcp-error" ? "err" : "mcp"}">${x.kind === "kitty" ? "Squad Kitty · sim" : x.kind === "mcp-error" ? "error" : "Swiggy MCP · sim"}</span></div>
      <div class="srv">#${x.n} · ${esc(x.server)} · ${x.at.toLocaleTimeString()}</div>
      ${x.summary ? `<div>${esc(x.summary)}</div>` : ""}
      <details><summary>Arguments and response</summary><pre>${esc(JSON.stringify(x.args, null, 1))}</pre><pre>${esc(JSON.stringify(x.data, null, 1).slice(0, 2500))}</pre></details></li>`).join("")
      : `<li class="empty">No calls yet. Start a kitty to see the Swiggy tools it uses.</li>`;
  });
  $("openLog").onclick = () => $("logPanel").classList.add("open");
  $("closeLog").onclick = () => $("logPanel").classList.remove("open");

  // ---------- boot ----------
  function start(saved) {
    if (saved && saved.screen) st = { ...fresh(), ...saved };
    else { try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.screen) st = { ...fresh(), ...s }; } catch (e) {} }
    // In-flight screens can't resume after a reload: send them to a stable screen.
    st.sheet = null;
    if (st.screen === "planning") st.screen = st.k ? "pool" : "home";
    if ((st.screen === "confirm" && !st.cart && st.plans.find(p => p.id === st.chosen)?.kind === "delivery") || (st.screen === "done" && !st.result)) st.screen = st.k ? "pool" : "home";
    render();
    if (st.screen === "done") poll();
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
