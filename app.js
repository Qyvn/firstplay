// FIRSTPLAY prototype – hash-routed single page app, state in localStorage.
const $ = s => document.querySelector(s);
const R = n => "R" + Number(n).toFixed(2).replace(/\.00$/, "");
const artist = id => ARTISTS.find(a => a.id === id);
const release = id => RELEASES.find(r => r.id === id) || (state.uploads || []).find(r => r.id === id);
const allReleases = () => RELEASES.concat(state.uploads || []);

let state = JSON.parse(localStorage.getItem("fp_state") || "null") || { cart: [], library: [], sales: SEED_SALES.slice(), uploads: [] };
const save = () => { localStorage.setItem("fp_state", JSON.stringify(state)); $("#cartCount").textContent = state.cart.length; };

function coverStyle(r) {
  const c = (artist(r.artist) || {}).colors || ["#444", "#222"];
  return `background:linear-gradient(135deg,${c[0]},${c[1]})`;
}
function cover(r, cls = "cover") { return `<div class="${cls}" style="${coverStyle(r)}">${r.title}</div>`; }
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 2200); }
function priceLabel(r) { return r.price === 0 ? "Free / name your price" : (r.pwyw ? R(r.price) + "+" : R(r.price)); }

/* ---------- Preview player (synthesised 30s loop, no real audio files) ---------- */
let ctx, nodes = [], timer, started, playing = false;
function stopAudio() { nodes.forEach(n => { try { n.stop(); } catch (e) {} }); nodes = []; clearInterval(timer); playing = false; $("#pToggle").textContent = "▶"; }
function playPreview(rid, ti) {
  const r = release(rid); const a = artist(r.artist);
  stopAudio();
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  const seed = (r.title.length * 7 + ti * 13) % 12;
  const root = 110 * Math.pow(2, seed / 12);
  const chords = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [3, 7, 10]];
  const t0 = ctx.currentTime;
  for (let bar = 0; bar < 15; bar++) {
    const ch = chords[bar % 4];
    ch.forEach(st => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = root * Math.pow(2, st / 12) * 2;
      g.gain.setValueAtTime(0.0001, t0 + bar * 2); g.gain.exponentialRampToValueAtTime(0.05, t0 + bar * 2 + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t0 + bar * 2 + 1.9);
      o.connect(g).connect(ctx.destination); o.start(t0 + bar * 2); o.stop(t0 + bar * 2 + 2); nodes.push(o);
    });
    for (let b = 0; b < 4; b++) { // kick / log drum
      const k = ctx.createOscillator(), g = ctx.createGain(), t = t0 + bar * 2 + b * 0.5;
      k.frequency.setValueAtTime(r.artist === "nandi-sky" && b % 2 ? 90 : 150, t); k.frequency.exponentialRampToValueAtTime(40, t + 0.25);
      g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      k.connect(g).connect(ctx.destination); k.start(t); k.stop(t + 0.3); nodes.push(k);
    }
  }
  $("#player").classList.remove("hidden");
  $("#pCover").setAttribute("style", coverStyle(r));
  $("#pTitle").textContent = r.tracks[ti][0]; $("#pArtist").textContent = a ? a.name : "";
  started = Date.now(); playing = true; $("#pToggle").textContent = "❚❚";
  timer = setInterval(() => { const p = (Date.now() - started) / 300; $("#pProg").style.width = Math.min(p, 100) + "%"; if (p >= 100) stopAudio(); }, 200);
}
$("#pToggle").onclick = () => { if (playing) stopAudio(); else if (ctx) toast("Tap a track to play its preview"); };

/* ---------- Views ---------- */
function viewHome() {
  return `<section class="hero"><h1>Buy music straight<br>from the artist.</h1>
  <p>Every rand you spend goes to the people who made it. Artists keep ${100 - COMMISSION * 100}%, paid out weekly to their bank account.</p></section>
  <h2>New releases</h2><div class="grid">${allReleases().map(r => `
    <a class="card" href="#/release/${r.id}">${cover(r)}<div class="meta"><b>${r.title}</b><small>${(artist(r.artist) || {}).name} · ${r.type}</small><div class="price small">${priceLabel(r)}</div></div></a>`).join("")}</div>
  <h2>Artists</h2><div class="grid">${ARTISTS.map(a => `
    <a class="card" href="#/artist/${a.id}"><div class="cover" style="background:linear-gradient(135deg,${a.colors[0]},${a.colors[1]});border-radius:50%;margin:12px">${a.name.split(" ").map(w => w[0]).join("")}</div>
    <div class="meta"><b>${a.name}</b><small>${a.genre} · ${a.city}</small></div></a>`).join("")}</div>`;
}
function viewArtist(id) {
  const a = artist(id); if (!a) return `<div class="empty">Artist not found</div>`;
  const rs = allReleases().filter(r => r.artist === id);
  return `<div class="box" style="background:linear-gradient(135deg,${a.colors[0]}55,${a.colors[1]}55)"><span class="badge g">✓ Verified artist</span>
  <h1>${a.name}</h1><p class="mut">${a.genre} · ${a.city}</p><p style="margin-top:8px">${a.bio}</p></div>
  <h2>Releases</h2><div class="grid">${rs.map(r => `<a class="card" href="#/release/${r.id}">${cover(r)}<div class="meta"><b>${r.title}</b><small>${r.type} · ${r.year}</small><div class="price small">${priceLabel(r)}</div></div></a>`).join("")}</div>`;
}
function viewRelease(id) {
  const r = release(id); if (!r) return `<div class="empty">Release not found</div>`;
  const a = artist(r.artist); const owned = state.library.includes(r.id); const inCart = state.cart.some(c => c.id === r.id);
  return `<div class="rel-head">${cover(r)}<div>
    <span class="badge">${r.type}</span><span class="badge">${r.year}</span>
    <h1>${r.title}</h1><p>by <a href="#/artist/${a.id}"><b>${a.name}</b></a></p>
    <p class="mut small" style="margin:6px 0 14px">Download in MP3 320 + lossless FLAC · stream in your Library</p>
    ${owned ? `<a class="btn ok" href="#/library">✓ In your library</a>` : `
      ${r.pwyw ? `<label>Name your price (minimum ${R(r.price)})</label><input id="pw" type="number" min="${r.price}" value="${r.price || 20}" style="max-width:160px;margin-bottom:10px">` : ""}
      <div><button class="btn" id="buy" ${inCart ? "disabled" : ""}>${inCart ? "In cart" : (r.price === 0 && !r.pwyw ? "Get free" : "Buy " + r.type.toLowerCase() + (r.pwyw ? "" : " · " + R(r.price)))}</button>
      ${inCart ? ` <a class="btn ghost" href="#/cart">Go to cart</a>` : ""}</div>
      <div class="split">Artist gets ${100 - COMMISSION * 100}% of this sale. FIRSTPLAY keeps ${COMMISSION * 100}% to run the platform.</div>`}
  </div></div>
  <div class="tracks">${r.tracks.map((t, i) => `<div class="trk"><button class="play" data-i="${i}">▶</button><span class="n">${i + 1}</span><span class="t">${t[0]}</span><span class="d">${t[1]}</span>
    ${!owned && r.tracks.length > 1 && t[2] ? `<button class="mini" data-t="${i}">Track ${R(t[2])}</button>` : ""}</div>`).join("")}</div>`;
}
function bindRelease(id) {
  const r = release(id);
  document.querySelectorAll(".play").forEach(b => b.onclick = () => playPreview(id, +b.dataset.i));
  const buy = $("#buy");
  if (buy) buy.onclick = () => {
    let amt = r.price; if (r.pwyw) { amt = Math.max(+$("#pw").value || 0, r.price); }
    state.cart.push({ id: r.id, amount: amt, label: r.title + " (" + r.type + ")" }); save(); toast("Added to cart"); route();
  };
  document.querySelectorAll(".mini").forEach(b => b.onclick = () => {
    const t = r.tracks[+b.dataset.t]; state.cart.push({ id: r.id + "#" + b.dataset.t, amount: t[2], label: t[0] + " (track)" }); save(); toast("Track added to cart");
  });
}
function cartTotals() {
  const sub = state.cart.reduce((s, c) => s + c.amount, 0);
  return { sub, artist: sub * (1 - COMMISSION), fp: sub * COMMISSION };
}
function viewCart() {
  if (!state.cart.length) return `<h1>Cart</h1><div class="empty">Your cart is empty.<br><br><a class="btn" href="#/">Discover music</a></div>`;
  const t = cartTotals();
  return `<h1>Checkout</h1><div class="two"><div>
    <div class="box">${state.cart.map((c, i) => `<div class="row"><span>${c.label}</span><span>${R(c.amount)} <button class="mini" data-rm="${i}">✕</button></span></div>`).join("")}
    <div class="row tot"><span>Total (VAT incl.)</span><span>${R(t.sub)}</span></div></div>
    <div class="box"><b>Your details</b><label>Email for receipt & downloads</label><input id="em" type="email" placeholder="you@example.com">
    <label>Pay with</label><div class="pay-methods">
      <label><input type="radio" name="pm" checked>Card</label><label><input type="radio" name="pm">Instant EFT</label><label><input type="radio" name="pm">SnapScan / Zapper</label></div>
    <p class="small mut" style="margin-top:10px">In the live app this opens Paystack / PayFast secure checkout. This demo charges nothing.</p></div>
  </div><div><div class="box"><b>Where your money goes</b>
    <div class="row"><span>To the artists (${100 - COMMISSION * 100}%)</span><span>${R(t.artist.toFixed(2))}</span></div>
    <div class="row"><span>FIRSTPLAY (${COMMISSION * 100}%)</span><span>${R(t.fp.toFixed(2))}</span></div>
    <p class="small mut" style="margin-top:8px">Split automatically at payment. Artists are paid out weekly.</p>
    <button class="btn" id="pay" style="width:100%;margin-top:14px">Pay ${R(t.sub)}</button></div></div></div>`;
}
function bindCart() {
  document.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { state.cart.splice(+b.dataset.rm, 1); save(); route(); });
  const p = $("#pay"); if (!p) return;
  p.onclick = () => {
    p.disabled = true; p.textContent = "Processing…";
    setTimeout(() => {
      const today = new Date().toISOString().slice(0, 10);
      state.cart.forEach(c => { const rid = c.id.split("#")[0]; if (!state.library.includes(rid)) state.library.push(rid); state.sales.push({ release: rid, amount: c.amount, date: today, buyer: "you (demo)" }); });
      state.cart = []; save(); toast("Payment successful · receipt sent"); location.hash = "#/library";
    }, 1400);
  };
}
function viewLibrary() {
  if (!state.library.length) return `<h1>Your library</h1><div class="empty">Nothing yet. Music you buy lives here forever, re-download anytime.<br><br><a class="btn" href="#/">Discover music</a></div>`;
  return `<h1>Your library</h1><p class="mut">Stream or download anytime. Download links are private and expire after 24 hours; generate a new one whenever you need it.</p>
  ${state.library.map(id => { const r = release(id); if (!r) return ""; return `<div class="box" style="display:flex;gap:14px;align-items:center">${cover(r, "cover").replace('class="cover"', 'class="cover" style="width:70px;height:70px;font-size:10px;border-radius:8px;' + coverStyle(r) + '"')}
    <div style="flex:1"><b>${r.title}</b><br><small class="mut">${artist(r.artist).name} · ${r.tracks.length} track${r.tracks.length > 1 ? "s" : ""}</small></div>
    <button class="mini dl" data-f="MP3">MP3</button><button class="mini dl" data-f="FLAC">FLAC</button><a class="mini" href="#/release/${r.id}">Play</a></div>`; }).join("")}`;
}
function bindLibrary() { document.querySelectorAll(".dl").forEach(b => b.onclick = () => toast("Secure " + b.dataset.f + " link created (demo)")); }

const ME = "nandi-sky"; // demo: signed in as this artist
function viewStudio() {
  const a = artist(ME); const mine = allReleases().filter(r => r.artist === ME).map(r => r.id);
  const sales = state.sales.filter(s => mine.includes(s.release));
  const gross = sales.reduce((s, x) => s + x.amount, 0), net = gross * (1 - COMMISSION);
  const days = [...new Set(sales.map(s => s.date))].sort().slice(-7);
  const max = Math.max(1, ...days.map(d => sales.filter(s => s.date === d).reduce((s, x) => s + x.amount, 0)));
  return `<p class="mut small">Signed in as artist (demo)</p><h1>Artist Studio · ${a.name}</h1>
  <div class="stats" style="margin-top:14px"><div class="stat"><small class="mut">Sales</small><b>${sales.length}</b></div>
    <div class="stat"><small class="mut">Gross</small><b>${R(gross)}</b></div><div class="stat"><small class="mut">Your earnings (85%)</small><b>${R(net.toFixed(2))}</b></div>
    <div class="stat"><small class="mut">Next payout</small><b>Fri</b><small class="mut">to FNB ••4821</small></div></div>
  <div class="box" style="margin-top:16px"><b>Sales by day</b><div class="bars">${days.map(d => { const v = sales.filter(s => s.date === d).reduce((s, x) => s + x.amount, 0); return `<div style="height:${v / max * 100}%" title="${R(v)}"><span>${d.slice(5)}</span></div>`; }).join("")}</div><br></div>
  <div class="two"><div class="box"><b>Recent sales</b><table><tr><th>Date</th><th>Release</th><th>Paid</th><th>You get</th></tr>
    ${sales.slice().reverse().slice(0, 8).map(s => `<tr><td>${s.date.slice(5)}</td><td>${release(s.release).title}</td><td>${R(s.amount)}</td><td>${R((s.amount * (1 - COMMISSION)).toFixed(2))}</td></tr>`).join("")}</table></div>
  <div class="box"><b>Upload a new release</b>
    <label>Title</label><input id="ut" placeholder="e.g. Summer in Durban">
    <label>Type</label><select id="uty"><option>Single</option><option>EP</option><option>Album</option></select>
    <label>Price (R)</label><input id="up" type="number" value="25" min="0">
    <label><input type="checkbox" id="upw" style="width:auto"> Let fans pay more if they want</label>
    <label>Audio files (WAV / FLAC)</label><input type="file" multiple accept="audio/*">
    <label><input type="checkbox" id="urights" style="width:auto"> I own the rights to this music</label>
    <button class="btn" id="upl" style="margin-top:14px;width:100%">Publish release</button></div></div>`;
}
function bindStudio() {
  $("#upl").onclick = () => {
    const title = $("#ut").value.trim(); if (!title) return toast("Add a title first");
    if (!$("#urights").checked) return toast("Confirm you own the rights");
    const type = $("#uty").value, price = Math.max(0, +$("#up").value || 0);
    const n = type === "Single" ? 1 : type === "EP" ? 4 : 8;
    const r = { id: "up-" + Date.now(), artist: ME, title, type, year: 2026, price, pwyw: $("#upw").checked,
      tracks: Array.from({ length: n }, (_, i) => [n === 1 ? title : "Track " + (i + 1), "4:00", Math.min(15, price)]) };
    state.uploads.push(r); save(); toast("Published! Live on FIRSTPLAY"); location.hash = "#/release/" + r.id;
  };
}

/* ---------- Router ---------- */
function route() {
  const [, page, id] = (location.hash || "#/").split("/");
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#/" + (page || "")));
  const app = $("#app");
  if (page === "artist") app.innerHTML = viewArtist(id);
  else if (page === "release") { app.innerHTML = viewRelease(id); bindRelease(id); }
  else if (page === "cart") { app.innerHTML = viewCart(); bindCart(); }
  else if (page === "library") { app.innerHTML = viewLibrary(); bindLibrary(); }
  else if (page === "studio") { app.innerHTML = viewStudio(); bindStudio(); }
  else app.innerHTML = viewHome();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
save(); route();
