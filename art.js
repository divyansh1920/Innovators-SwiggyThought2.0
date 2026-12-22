// Hand-drawn SVG food illustrations for the prototype (no remote images: the page can't load them).
window.ART = (() => {
  const bg = (a, b, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="120" fill="url(#${id})"/>`;
  const steam = `<g stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"><path d="M86 30q-6-8 0-16"/><path d="M100 28q-6-8 0-16"/><path d="M114 30q-6-8 0-16"/></g>`;
  const A = {
    pizza: g => `${bg("#ffb347", "#e8541e", g)}<circle cx="100" cy="66" r="46" fill="#f4c26b"/><circle cx="100" cy="66" r="39" fill="#e0452b"/><circle cx="100" cy="66" r="36" fill="#ffd76a"/>
      ${[[84, 52], [112, 50], [98, 72], [122, 76], [78, 80], [104, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#c0392b"/>`).join("")}
      ${[[92, 60], [116, 64], [86, 70], [110, 84]].map(([x, y]) => `<rect x="${x}" y="${y}" width="6" height="3" rx="1.5" fill="#2e7d32"/>`).join("")}
      <path d="M100 66L146 58A46 46 0 0 1 140 92Z" fill="#f4c26b" opacity=".25"/>`,
    biryani: g => `${bg("#ffd27a", "#c86b12", g)}${steam}<ellipse cx="100" cy="94" rx="58" ry="12" fill="#7a3b0c"/><path d="M44 66h112l-8 28a10 10 0 0 1-10 6H62a10 10 0 0 1-10-6z" fill="#a0521a"/>
      <ellipse cx="100" cy="66" rx="56" ry="16" fill="#fff3d6"/>${[[78, 62], [96, 58], [116, 63], [130, 68], [70, 70], [104, 70]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 5 : 4}" fill="${i % 3 ? "#f39c12" : "#d35400"}"/>`).join("")}
      <path d="M86 64l8-3M120 60l6 4" stroke="#2e7d32" stroke-width="3" stroke-linecap="round"/><rect x="40" y="62" width="12" height="8" rx="3" fill="#7a3b0c"/><rect x="148" y="62" width="12" height="8" rx="3" fill="#7a3b0c"/>`,
    thali: g => `${bg("#9fd36b", "#2f8f4e", g)}<ellipse cx="100" cy="64" rx="70" ry="44" fill="#d9d9d9"/><ellipse cx="100" cy="64" rx="62" ry="38" fill="#f2f2f2"/>
      <circle cx="68" cy="50" r="13" fill="#e67e22"/><circle cx="68" cy="50" r="13" fill="none" stroke="#bbb" stroke-width="3"/>
      <circle cx="100" cy="42" r="13" fill="#f1c40f"/><circle cx="100" cy="42" r="13" fill="none" stroke="#bbb" stroke-width="3"/>
      <circle cx="132" cy="50" r="13" fill="#fff"/><circle cx="132" cy="50" r="13" fill="none" stroke="#bbb" stroke-width="3"/><circle cx="132" cy="50" r="5" fill="#2e7d32" opacity=".5"/>
      <ellipse cx="84" cy="80" rx="22" ry="10" fill="#fffaf0"/><ellipse cx="122" cy="80" rx="16" ry="12" fill="#e9b872"/><circle cx="118" cy="77" r="2" fill="#a0521a"/><circle cx="126" cy="82" r="2" fill="#a0521a"/>`,
    noodles: g => `${bg("#ff8a65", "#b71c1c", g)}${steam}<path d="M46 60h108a54 40 0 0 1-108 0z" fill="#fff"/><path d="M46 60h108" stroke="#c62828" stroke-width="5"/>
      <path d="M62 62q10 14 20 0t20 0 20 0 20 0" stroke="#f7c873" stroke-width="5" fill="none"/><path d="M66 72q10 12 20 0t20 0 20 0" stroke="#f0b75a" stroke-width="5" fill="none"/>
      <circle cx="82" cy="58" r="5" fill="#43a047"/><circle cx="118" cy="57" r="4" fill="#ef6c00"/>
      <path d="M124 20l34 44M136 16l28 48" stroke="#6d4c41" stroke-width="4" stroke-linecap="round"/>`,
    rolls: g => `${bg("#ffcc80", "#ef6c00", g)}<g transform="rotate(-18 100 64)"><rect x="40" y="48" width="120" height="34" rx="17" fill="#f3d19c"/><rect x="40" y="48" width="120" height="34" rx="17" fill="none" stroke="#c49352" stroke-width="3"/>
      <ellipse cx="156" cy="65" rx="9" ry="15" fill="#e74c3c"/><circle cx="154" cy="60" r="3" fill="#2e7d32"/><circle cx="158" cy="70" r="3" fill="#fff"/>
      <path d="M70 50v30M96 50v30M122 50v30" stroke="#c49352" stroke-width="2" opacity=".6"/></g>`,
    cafe: g => `${bg("#a1887f", "#4e342e", g)}${steam}<rect x="64" y="42" width="64" height="56" rx="10" fill="#fff"/><path d="M128 54h8a12 12 0 0 1 0 24h-8" stroke="#fff" stroke-width="7" fill="none"/>
      <ellipse cx="96" cy="46" rx="30" ry="6" fill="#6d4c41"/><path d="M88 46q8-6 16 0q-8 5-16 0z" fill="#d7ccc8"/><ellipse cx="96" cy="102" rx="48" ry="6" fill="#3e2723" opacity=".5"/>`,
    chai: g => `${bg("#ffe0b2", "#a1572b", g)}${steam}<path d="M70 44h52l-6 48a8 8 0 0 1-8 7H84a8 8 0 0 1-8-7z" fill="#fff" opacity=".9"/><path d="M73 56h46l-4 34a6 6 0 0 1-6 5H83a6 6 0 0 1-6-5z" fill="#c68642"/>
      <rect x="132" y="70" width="34" height="24" rx="3" fill="#2e4a7d"/><rect x="136" y="74" width="26" height="16" fill="#fff" opacity=".85"/><path d="M149 74v16" stroke="#2e4a7d"/>
      <rect x="34" y="78" width="28" height="18" rx="3" fill="#fff"/><circle cx="41" cy="84" r="2"/><circle cx="55" cy="90" r="2"/><circle cx="48" cy="87" r="2"/>`,
    grill: g => `${bg("#ff7043", "#3e2723", g)}<path d="M30 90h140" stroke="#212121" stroke-width="8"/>
      ${[0, 1, 2].map(i => `<g transform="translate(0 ${i * 16})"><path d="M38 ${40} L162 ${40}" stroke="#8d6e63" stroke-width="3"/>${[56, 82, 108, 134].map((x, j) => `<rect x="${x - 9}" y="31" width="18" height="18" rx="5" fill="${(i + j) % 2 ? "#c0392b" : "#ef9a4b"}"/>`).join("")}</g>`).join("")}
      <path d="M60 100q6-10 0-18M100 102q6-12 0-20M140 100q6-10 0-18" stroke="#ffca28" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    salad: g => `${bg("#c5e1a5", "#33691e", g)}<path d="M42 58h116a58 42 0 0 1-116 0z" fill="#fff"/>
      ${[[70, 56, "#7cb342"], [90, 50, "#558b2f"], [112, 52, "#8bc34a"], [130, 58, "#689f38"], [80, 60, "#e53935"], [122, 60, "#fdd835"], [100, 58, "#ff7043"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}"/>`).join("")}
      <path d="M48 64h104" stroke="#e0e0e0" stroke-width="3"/>`,
    cake: g => `${bg("#f8bbd0", "#ad1457", g)}<rect x="60" y="56" width="80" height="40" rx="6" fill="#fff3e0"/><rect x="60" y="56" width="80" height="12" rx="6" fill="#d81b60"/>
      <path d="M60 68q10 8 20 0t20 0 20 0 20 0" fill="#d81b60"/><rect x="96" y="34" width="6" height="22" fill="#ffeb3b"/><path d="M99 22q6 6 0 12q-6-6 0-12z" fill="#ff9800"/>`
  };
  let n = 0;
  return kind => `<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${kind} illustration">${(A[kind] || A.thali)("g" + (++n))}</svg>`;
})();
