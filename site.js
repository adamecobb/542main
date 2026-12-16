/* 542 Main Street. No frameworks, no tracking, no build step. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---------- Edit these if the listing changes ---------- */
const PRICE = 2895000, SQFT = 7560;
const COSTS = { "Property tax": 15074.14, "Insurance": 24000, "Utilities": 6000 + 3360 + 2460 };
const EXPENSES = Object.values(COSTS).reduce((a, b) => a + b, 0);

/* ---------- The sign ---------- */
const sign = $("#sign"), nameIn = $("#signname"), next = $("#nextname"), note = $("#signnote");
const noteText = note.textContent, MAXW = 1040;
const face = () => $("[name=face]:checked").value;
function paint() {
  const f = face(), raw = nameIn.value.trim().slice(0, 26);
  let t = raw || "Your name here";
  next.textContent = raw || "Your name here.";
  if (f === "block" || f === "theater") t = t.toUpperCase();
  sign.dataset.face = f; sign.textContent = t; sign.style.fontSize = "";
  const size = parseFloat(getComputedStyle(sign).fontSize), w = sign.getComputedTextLength();
  if (w > MAXW) sign.style.fontSize = size * MAXW / w + "px";
}
const q = new URLSearchParams(location.search);
if (q.get("sign")) nameIn.value = q.get("sign").slice(0, 26);
const wanted = $$("[name=face]").find(r => r.value === q.get("letters")); if (wanted) wanted.checked = true;
nameIn.addEventListener("input", paint);
$$("[name=face]").forEach(r => r.addEventListener("change", () => { paint(); document.fonts?.load(`50px ${{serif:"Bodoni",script:"Yellowtail",theater:"Limelight",block:"Archivo"}[r.value]}`).then(paint); }));
$("#signform").addEventListener("submit", e => { e.preventDefault(); nameIn.blur(); });
$("#copysign").addEventListener("click", async () => {
  if (!nameIn.value.trim()) { note.textContent = "Type a business name first, then copy the link."; nameIn.focus(); return; }
  const url = `${location.origin}${location.pathname}?sign=${encodeURIComponent(nameIn.value.trim())}&letters=${face()}`;
  try { await navigator.clipboard.writeText(url); note.textContent = "Link copied. Anyone who opens it sees this name on the building."; }
  catch { note.textContent = "Copy this link: " + url; }
  setTimeout(() => note.textContent = noteText, 9000);
});
paint(); document.fonts?.ready.then(paint);

/* ---------- The model: zones in floor-plan units, street at y = max ---------- */
const FLOORS = [
  { name: "Main floor", z: 0 }, { name: "Mezzanine", z: 780 }, { name: "Upper floor", z: 1560 }];
const ZONES = {
  showroom:  { f: 0, r: [31, 946, 547, 1580], label: "Showroom" },
  back:      { f: 0, r: [31, 30, 547, 936],  label: "Offices" },
  warehouse: { f: 0, r: [559, 30, 1213, 1580], label: "Warehouse" },
  mezz:      { f: 1, r: [31, 30, 547, 944],  label: "Mezzanine" },
  studio:    { f: 2, r: [31, 722, 562, 1580], label: "Front hall" },
  suite:     { f: 2, poly: [[31,30],[1213,30],[1213,410],[562,410],[562,712],[31,712]], r: [31, 30, 1213, 410], label: "Back rooms" },
  gallery:   { f: 2, r: [574, 421, 1213, 1580], label: "Gallery" }
};
const C = .866, S = .3, T = 46;
const P = (x, y, z) => [(x - y) * C, (x + y) * S - z];
const pts = a => a.map(p => p.map(n => n.toFixed(1)).join()).join(" ");
const shade = (hex, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
function model(box, opt) {
  let h = "";
  FLOORS.forEach((fl, i) => {
    // footprint outline so every level reads as the same building
    h += `<polygon points="${pts([[25,24],[1219,24],[1219,1586],[25,1586]].map(([x,y]) => P(x,y,fl.z)))}" fill="#ffffff" fill-opacity="${i ? .55 : 1}" stroke="#7b8490" stroke-width="4"/>`;
    for (const [id, z] of Object.entries(ZONES)) {
      if (z.f !== i) continue;
      const c = opt.color(id), [x0, y0, x1, y1] = z.r;
      const poly = z.poly || [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
      let sides = "";
      poly.forEach((a, k) => { const b = poly[(k + 1) % poly.length];
        const south = a[1] === b[1] && b[0] < a[0], west = a[0] === b[0] && b[1] > a[1];
        if (south || west) sides += `<polygon points="${pts([P(...a,fl.z),P(...b,fl.z),P(...b,fl.z+T),P(...a,fl.z+T)])}" fill="${shade(c, south ? .62 : .78)}"/>`; });
      const [tx, ty] = P((x0 + x1) / 2, (y0 + y1) / 2, fl.z + T), label = opt.label(id);
      const light = parseInt(c.slice(1, 3), 16) * .3 + parseInt(c.slice(3, 5), 16) * .59 + parseInt(c.slice(5), 16) * .11 > 150;
      const fs = Math.min(104, (x1 - x0) * 1.42 / Math.max(label.length, 5));
      h += `<g class="zone" data-id="${id}" ${opt.pick ? `tabindex="0" role="button" aria-label="${label}"` : ""}>${sides}<polygon class="lid" points="${pts(poly.map(p => P(...p, fl.z + T)))}" fill="${c}"/>` +
        `<text transform="matrix(${C} ${S} ${-C} ${S} ${tx.toFixed(1)} ${ty.toFixed(1)})" text-anchor="middle" dominant-baseline="central" font-size="${fs.toFixed(0)}" fill="${light ? "#23272f" : "#fff"}">${label}</text></g>`;
    }
    const [lx, ly] = P(25, 1586, fl.z);
    h += `<text class="floorname" x="${(lx - 10).toFixed(0)}" y="${(ly - 180).toFixed(0)}">${fl.name}</text>`;
  });
  const [sx, sy] = P(622, 1586, 0);
  h += `<text class="floorname" transform="matrix(${C} ${S} ${-C} ${S} ${sx - 70} ${sy + 34})" text-anchor="middle" font-size="62">Main Street</text>`;
  box.innerHTML = `<svg viewBox="-1400 -1620 2480 2530" role="group" aria-label="${opt.title}">${h}</svg>`;
  if (opt.pick) box.querySelectorAll(".zone").forEach(g => {
    g.addEventListener("click", () => opt.pick(g.dataset.id));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); opt.pick(g.dataset.id, true); } });
  });
}

/* ---------- Rooms ---------- */
const ROOMS = {
  showroom: { name: "Street showroom", dim: "22′4″ × 27′4″", text: "A high-ceilinged room behind double wood doors and storefront glass. The front stair to the upper floor starts here.", pics: [["showroom","Showroom with storefront windows and wood entry doors"],["showroom2","Showroom looking toward the back rooms"],["showroom3","Showroom looking out to Main Street"],["entry","Covered Main Street entry at 542"]] },
  back: { name: "Offices and storage", dim: "Six rooms, the largest 11′0″ × 21′11″", text: "A line of small rooms behind the showroom, with their own entry at the rear and doors through to the warehouse.", pics: [["plan-main","Measured plan of the main floor",1],["showroom2","Looking from the showroom toward the back rooms"]] },
  warehouse: { name: "Warehouse and garage", dim: "28′3″ × 67′2″, about 1,900 sq ft", text: "Runs the full depth of the building beside the showroom. It has a concrete floor, a roll-up door, a man door and a loading gate on the alley.", pics: [["warehouse","Warehouse with racking and a forklift"],["alley","Rear of the building on the alley, with roll-up door"]] },
  mezz: { name: "Mezzanine", dim: "22′3″ × 39′4″, about 875 sq ft", text: "One open room above the offices, reached by a stair from the warehouse. Useful for stock, files or a workroom.", pics: [["plan-mezz","Measured plan of the mezzanine",1]] },
  studio: { name: "Front hall", dim: "23′0″ × 37′3″, about 850 sq ft", text: "Where the front stair arrives. Windows over Main Street and a wide opening into the gallery.", pics: [["studio","Front hall with stair, opening to the gallery and Main Street window"]] },
  suite: { name: "Back rooms", dim: "Five rooms and a bath", text: "Separate rooms along the rear of the upper floor, the largest 17′5″ × 12′3″. The rear stair connects them to the alley side.", pics: [["plan-upper","Measured plan of the upper floor",1]] },
  gallery: { name: "Upper gallery", dim: "27′9″ × 50′6″, about 1,400 sq ft", text: "The biggest room upstairs. Original wood windows on two sides, period wainscoting, track lighting and built-in reception counters.", pics: [["gallery","Upper gallery with tall wood windows and wainscoting"],["gallery2","Upper gallery from the reception counter"],["window","Gallery windows looking toward Puget Sound"],["olympics","The Olympic Mountains from an upstairs window"]] }
};
const roomImg = $("#roomimg");
function shot([f, alt, plan]) { roomImg.src = `img/${f}.webp`; roomImg.alt = alt; $("#roomzoom").classList.toggle("plan", !!plan); }
function enter(id, refocus) {
  const r = ROOMS[id];
  model($("#model"), { title: "Model of the building. Choose a space.", pick: enter, color: z => z === id ? "#1763b6" : "#aab4bf", label: z => ZONES[z].label });
  $("#roomname").textContent = r.name; $("#roomdim").textContent = r.dim; $("#roomtext").textContent = r.text;
  shot(r.pics[0]);
  const th = $("#thumbs"); th.innerHTML = "";
  if (r.pics.length > 1) r.pics.forEach((p, i) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", p[1]); b.setAttribute("aria-pressed", i === 0);
    const im = document.createElement("img"); im.src = `img/${p[0]}${p[2] || p[0] === "olympics" ? "" : "-900"}.webp`; im.alt = ""; b.append(im);
    b.onclick = () => { shot(p); [...th.children].forEach(x => x.setAttribute("aria-pressed", x === b)); }; th.append(b);
  });
  $$("#roomlist button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === id));
  if (refocus) $(`#model [data-id=${id}]`).focus();
}
for (const [id, r] of Object.entries(ROOMS)) {
  const b = document.createElement("button"); b.type = "button"; b.dataset.id = id; b.textContent = r.name; b.onclick = () => enter(id); $("#roomlist").append(b);
}
enter("gallery");
const box = $("#box");
$("#roomzoom").onclick = () => { $("#boximg").src = roomImg.src; $("#boximg").alt = roomImg.alt; box.showModal(); };
$("#boxclose").onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); };

/* ---------- Layouts ---------- */
const B = "#1763b6", R = "#a4523f", G = "#b5bec7", D = "#2b303a", W = "#e0a94f";
const LAYOUTS = [
  { name: "One company on every floor", map: { showroom: [B,"Showroom"], back: [B,"Offices"], warehouse: [G,"Stock"], mezz: [G,"Stock"], studio: [B,"Team"], suite: [B,"Private offices"], gallery: [B,"Studio"] },
    html: "<p>Sell on the street, stock behind it, and run the company from the view floor. This is closest to how the building works today.</p><p><b>Good for</b>Furniture, kitchens and interiors, outdoor gear, wine, a design-build firm.</p><p><b>Ask about</b>How much can stay as it is, and what your use would trigger.</p>" },
  { name: "Your shop below, a tenant above", map: { showroom: [B,"Your shop"], back: [B,"Back office"], warehouse: [B,"Your stock"], mezz: [B,"Storage"], studio: [W,"Tenant"], suite: [W,"Offices"], gallery: [W,"Tenant"] },
    html: "<p>Keep the street level and let the upper floor help with the payment. It has stairs at the front and the rear, its own rooms and a bath.</p><p><b>Good for</b>A retailer with a design, media or professional office upstairs.</p><p><b>Ask about</b>Separate entry, exits, accessibility and utility metering.</p>" },
  { name: "Three tenants, one owner", map: { showroom: [B,"Retail"], back: [B,"Retail"], warehouse: [R,"Maker"], mezz: [R,"Maker"], studio: [W,"Office"], suite: [W,"Suites"], gallery: [W,"Office"] },
    html: "<p>Three rents from three kinds of tenant: a storefront, a workshop off the alley, and the view floor.</p><p><b>Good for</b>An investor who wants income spread across several leases.</p><p><b>Ask about</b>Fire separation, restrooms, and whether the warehouse’s Main Street windows can become a second shopfront.</p>" },
  { name: "A gathering place again", map: { showroom: [B,"Tasting room"], back: [D,"Prep"], warehouse: [G,"Back of house"], mezz: [G,"Storage"], studio: [R,"Lobby"], suite: [D,"Green rooms"], gallery: [R,"Hall"] },
    html: "<p>The building was a hall for dances, plays and silent films. Bring people back to it: events on the view floor, food and drink on the street, loading from the alley.</p><p><b>Good for</b>Events, classes, a gallery, live performance.</p><p><b>Ask about</b>Assembly occupancy, sprinklers, exits, accessibility and noise.</p>" }
];
function layout(i) {
  const L = LAYOUTS[i];
  model($("#model2"), { title: L.name, color: z => L.map[z][0], label: z => L.map[z][1] });
  $("#model2").classList.add("static"); $("#why").innerHTML = L.html;
  $$("#picks button").forEach((b, k) => b.setAttribute("aria-pressed", k === i));
}
LAYOUTS.forEach((L, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = L.name; b.onclick = () => layout(i); $("#picks").append(b); });
layout(0);

/* ---------- Numbers ---------- */
const usd = (n, d = 0) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const v = id => +$("#" + id).value;
function own() {
  const down = v("down") / 100, r = v("rate") / 1200, n = v("term") * 12, loan = PRICE * (1 - down);
  const pay = loan * r / (1 - Math.pow(1 + r, -n)), total = pay + EXPENSES / 12;
  $("#o-down").textContent = v("down") + "%"; $("#o-rate").textContent = v("rate") + "%"; $("#o-term").textContent = v("term") + " years";
  $("#r-month").textContent = usd(total); $("#r-sf").textContent = usd(total * 12 / SQFT, 2); $("#r-cash").textContent = usd(PRICE * down);
  const parts = [["Loan payment", pay, "#6db3ff"], ["Insurance", COSTS.Insurance / 12, "#e0a94f"], ["Property tax", COSTS["Property tax"] / 12, "#f0cfc4"], ["Utilities", COSTS.Utilities / 12, "#b5bec7"]].filter(p => p[1] > 0);
  $("#stack").innerHTML = parts.map(p => `<i style="width:${p[1] / total * 100}%;background:${p[2]}"></i>`).join("");
  $("#key").innerHTML = parts.map(p => `<li><i style="background:${p[2]}"></i>${p[0]} ${usd(p[1])}</li>`).join("");
}
function invest() {
  const noi = PRICE * v("cap") / 100, ownerPays = $("[name=who]:checked").value === "owner";
  const gross = (noi + (ownerPays ? EXPENSES : 0)) / (1 - v("vac") / 100);
  $("#o-cap").textContent = v("cap") + "%"; $("#o-vac").textContent = v("vac") + "%";
  $("#i-sf").textContent = usd(gross / SQFT, 2); $("#i-mo").textContent = usd(gross / 12); $("#i-noi").textContent = usd(noi);
}
$$("#own input").forEach(i => i.addEventListener("input", own)); $$("#invest input").forEach(i => i.addEventListener("input", invest)); own(); invest();
function mode(m) { $("#own").hidden = m !== "own"; $("#invest").hidden = m !== "invest"; $$(".tabs [data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === m)); }
$$("[data-mode]").forEach(b => b.addEventListener("click", () => mode(b.dataset.mode)));

/* ---------- Aerials ---------- */
const AIR = {
  west: ["Labeled aerial looking down Main Street past the historic downtown core to the marina, Puget Sound and the Olympic Mountains", .25],
  east: ["Labeled aerial looking up Main Street past Main Street Commons and the 6th and Main corner to the Edmonds Bowl neighborhoods", .7],
  north: ["Labeled aerial from behind the building looking across Main Street to Civic Park and Puget Sound", .75] };
function air(k) {
  const im = $("#aerialimg"), a = $("#aerial");
  im.src = `img/${k}.webp`; im.alt = AIR[k][0]; a.scrollLeft = (a.scrollWidth - a.clientWidth) * AIR[k][1];
  $$("#dirs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === k));
}
$$("#dirs button").forEach(b => b.addEventListener("click", () => air(b.dataset.v)));
$("#aerial").scrollLeft = ($("#aerial").scrollWidth - $("#aerial").clientWidth) * AIR.west[1];

/* ---------- Contact: opens the visitor's own email or text app ---------- */
$("#ask").addEventListener("submit", e => {
  e.preventDefault();
  const d = new FormData(e.target), biz = nameIn.value.trim();
  const body = `Hi Adam,\n\n${d.get("msg")}\n\nI'm looking at 542 Main for: ${d.get("plan")}${biz ? `\nBusiness: ${biz}` : ""}\n\n${d.get("name")}`;
  const text = e.submitter?.value === "text";
  $("#askstat").textContent = text ? "Opening your messages app. If nothing happens, text 206.854.9454." : "Opening your email app. If nothing happens, write to adamcobb@windermere.com.";
  location.href = text ? `sms:+12068549454?&body=${encodeURIComponent(body)}` : `mailto:adamcobb@windermere.com?subject=${encodeURIComponent("542 Main Street")}&body=${encodeURIComponent(body)}`;
});
})();
