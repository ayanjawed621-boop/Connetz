/* Connezt Electrical – scripted chat assistant (no AI service; nothing leaves the page until the visitor taps WhatsApp/call). */
(function () {
  'use strict';
  const S = window.SITE || {};
  const css = `
.lt-btn{position:fixed;right:18px;bottom:18px;z-index:70;display:flex;align-items:center;gap:10px;padding:10px 18px 10px 10px;border:0;border-radius:14px;background:#0c3a8a;color:#fff;font:600 .95rem 'Space Grotesk',system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 30px -12px rgba(7,42,102,.8);transition:transform .35s cubic-bezier(.22,.7,.2,1),background .3s}
.lt-btn:hover{transform:translateY(-3px);background:#072a66}.lt-btn i{width:34px;height:34px;border-radius:10px;background:#ff5a1f;display:grid;place-items:center;font-style:normal;font-size:1.05rem}
.lt-box{position:fixed;right:18px;bottom:84px;z-index:80;width:min(370px,calc(100vw - 24px));height:min(520px,calc(100vh - 120px));display:flex;flex-direction:column;background:#f4f2ed;border-radius:16px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(7,42,102,.6);transform-origin:bottom right;animation:ltIn .35s cubic-bezier(.22,.7,.2,1)}
@keyframes ltIn{from{opacity:0;transform:scale(.92) translateY(10px)}to{opacity:1;transform:none}}
.lt-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#0c3a8a;color:#fff;background-image:linear-gradient(rgba(143,180,255,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(143,180,255,.18) 1px,transparent 1px);background-size:16px 16px}
.lt-head b{font:700 1.15rem 'Space Grotesk',system-ui,sans-serif;display:block;letter-spacing:.02em}.lt-head small{color:#ffb08f;font:500 .74rem 'IBM Plex Mono',monospace}
.lt-head button{margin-left:auto;background:transparent;border:0;color:#fff;font-size:1.5rem;cursor:pointer;width:36px;height:36px;border-radius:50%}.lt-head button:hover{background:rgba(255,255,255,.15)}
.lt-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.lt-msg{max-width:86%;padding:10px 14px;border-radius:12px;font:.93rem/1.5 'IBM Plex Sans',system-ui,sans-serif;white-space:pre-line;animation:ltIn .3s ease}
.lt-bot{background:#fff;color:#12151b;border:1px solid #e2ded5;border-bottom-left-radius:4px;align-self:flex-start}.lt-bot a{color:#c43c00;font-weight:600}
.lt-me{background:#0c3a8a;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}
.lt-chips{display:flex;flex-wrap:wrap;gap:6px}.lt-chips button{border:1.5px solid #0c3a8a;background:#fff;color:#0c3a8a;border-radius:999px;padding:6px 12px;font:500 .84rem 'IBM Plex Sans',system-ui,sans-serif;cursor:pointer;transition:background .25s,color .25s}.lt-chips button:hover{background:#0c3a8a;color:#fff}
.lt-form{display:flex;gap:8px;padding:12px;border-top:1px solid #e2ded5;background:#fff}.lt-form input{flex:1;min-width:0;border:2px solid #e2ded5;border-radius:10px;padding:10px 12px;font:inherit}.lt-form input:focus{outline:0;border-color:#0c3a8a}
.lt-form button{border:0;background:#ff5a1f;color:#fff;border-radius:10px;padding:0 14px;font-weight:600;cursor:pointer}
.lt-typing{display:inline-flex;gap:4px}.lt-typing span{width:6px;height:6px;border-radius:50%;background:#8b949c;animation:ltDot 1s infinite}.lt-typing span:nth-child(2){animation-delay:.15s}.lt-typing span:nth-child(3){animation-delay:.3s}
@keyframes ltDot{0%,100%{opacity:.3}50%{opacity:1}}
@media(max-width:640px){.lt-btn{bottom:84px;right:12px;padding:8px}.lt-btn span{display:none}.lt-box{right:12px;bottom:144px;height:min(480px,calc(100vh - 170px))}}
@media(prefers-reduced-motion:reduce){.lt-box,.lt-msg{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement('button');
  btn.className = 'lt-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Chat with Connezt Electrical'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i aria-hidden="true">⚡</i><span>Ask Connezt</span>';
  document.body.appendChild(btn);
  let box, log, input, started = false;

  const tel = () => `<a href="${S.phoneHref}">${S.phone}</a>`;
  const wa = (t) => `<a href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t || `Hi ${S.name}, I’d like a quote for `)}" target="_blank" rel="noopener">WhatsApp</a>`;
  const MAIN = ['Plan my job', 'Services', 'Something’s not working', 'Areas', 'Contact'];
  const MAP = { 'Plan my job': 'plan', 'Services': 'services', 'Something’s not working': 'fault', 'Areas': 'area', 'Contact': 'contact', 'Quick checks': 'checks', 'Fuse board': 'consumer unit', 'Lighting': 'lighting', 'Sockets': 'socket', 'Get a quote': 'quote' };
  const intents = [
    { re: /emergenc|burning|smell|smok(?!e alarm)|spark|shock|hot to touch|melt|fire(?! alarm)|gas/i, run: () => say(`If you can smell burning, see sparks or smoke, or something is hot to touch: switch off at the fuse board if it’s safe to, and keep away. If there’s a fire or someone is hurt, call 999. If you smell gas, call the gas emergency line on 0800 111 999. Then call us on ${tel()}.`).then(() => chips(['Quick checks', 'Contact'])) },
    { re: /check|power cut|no power|whole house|nothing works/i, run: () => say(`Three quick checks before you call:\n1. Do the neighbours have power? If not, it’s probably a power cut. Call 105.\n2. Look at your fuse board. Is a switch or RCD down?\n3. Unplug everything on that circuit, then try switching it back up.\nStill tripping? That’s a job for us. <a href="index.html#checks">More detail</a>`).then(() => chips(['Something’s not working', 'Contact'])) },
    { re: /fault|trip|rcd|keeps going|flicker|not working|dead|stopped|broken|fix|repair/i, run: () => say(`We can track that down. Tell us what’s happening (which room, what trips, when it started) on ${wa('Hi Connezt Electrical, I have an electrical fault: ')} or call ${tel()}. Photos of your fuse board help.`).then(() => chips(['Quick checks', 'Get a quote'])) },
    { re: /plan|floor ?plan|room|list/i, run: () => say(`Try our <a href="index.html#planner">job planner</a>: tap the rooms on the floor plan, tick what you need, and send the list straight to us on WhatsApp.`).then(() => chips(['Services', 'Contact'])) },
    { re: /consumer unit|fuse ?box|fuse ?board|board|breaker|upgrade/i, run: () => say(`Fuse box looking old? Ask us about a consumer unit upgrade. <a href="services.html?tab=upgrades#consumer-units">Consumer units</a>`).then(() => chips(['Get a quote', 'Contact'])) },
    { re: /rewire|re-wire|old wiring|renovat|extension/i, run: () => say(`Rewires and renovation work: tell us about the property and we’ll arrange a look. <a href="services.html?tab=upgrades#rewires">Rewires</a>`).then(() => chips(['Get a quote', 'Plan my job'])) },
    { re: /light|led|spot|downlight|dimmer|pendant|garden|outside|outdoor|security/i, run: () => say(`Indoor and outdoor lighting: new fittings, downlights, dimmers, garden and security lights. <a href="services.html?tab=installs#lighting">Lighting</a>`).then(() => chips(['Get a quote', 'Plan my job'])) },
    { re: /socket|switch|usb|cooker|hob|shower|extractor|fan|appliance/i, run: () => say(`Extra sockets, USB points, switches, cooker, shower and extractor fan circuits. <a href="services.html?tab=installs#sockets">Sockets & circuits</a>`).then(() => chips(['Get a quote', 'Plan my job'])) },
    { re: /eicr|landlord|test|inspection|certif|report|smoke alarm|alarm/i, run: () => say(`Ask us about testing, inspection reports and smoke alarms. Let us know what you need it for (selling, letting or peace of mind). <a href="services.html?tab=upgrades#testing">Testing</a>`).then(() => chips(['Get a quote', 'Contact'])) },
    { re: /\bev\b|charger|\bcar\b|solar|battery|heat pump/i, run: () => say(`For that, please message us on ${wa()} with the details and we’ll let you know if it’s something we can help with.`).then(() => chips(MAIN)) },
    { re: /qualif|insur|niceic|napit|part p|registered|approved|review/i, run: () => say(`Ask us about our qualifications and paperwork for your job when you get in touch. We’re happy to talk you through it. Call ${tel()}.`).then(() => chips(MAIN)) },
    { re: /quote|price|cost|how much|estimate|£|cheap/i, run: () => say(`Every job is different, so we price it once we know what’s involved. The quickest way: send a description and a few photos on ${wa()}, or use the <a href="quote.html">quote form</a>.`).then(() => chips(['Plan my job', 'Contact'])) },
    { re: /area|where|cover|near|local|postcode|location|based/i, run: () => say(`Send us your postcode on ${wa('Hi Connezt Electrical, do you cover my area? My postcode is ')} and we’ll confirm straight away.`).then(() => chips(MAIN)) },
    { re: /service|what do you do|offer|help with|do you do/i, run: () => say(`Fault finding and repairs, sockets and switches, indoor and outdoor lighting, consumer unit upgrades, rewires, testing and smoke alarms. <a href="services.html">All services</a>`).then(() => chips(['Fuse board', 'Lighting', 'Sockets'])) },
    { re: /contact|phone|call|number|whatsapp|text|message|hours|open|facebook/i, run: () => say(`📞 Call ${tel()}\n💬 ${wa()}\n✉️ Text the same number\nOr <a href="contact.html">see all the ways to reach us</a>.`).then(() => chips(MAIN)) },
    { re: /^(hi|hello|hey|hiya|alright|yo|good (morning|afternoon|evening))\b/i, run: () => say('Hi! What can we help you get connected?').then(() => chips(MAIN)) },
    { re: /thank|cheers|\bta\b|great|perfect|nice/i, run: () => say('No problem. Speak soon! ⚡').then(() => chips(MAIN)) },
  ];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function say(html, ms = 550) {
    const t = document.createElement('div'); t.className = 'lt-msg lt-bot'; t.innerHTML = '<span class="lt-typing"><span></span><span></span><span></span></span>';
    log.appendChild(t); log.scrollTop = log.scrollHeight; await wait(ms); t.innerHTML = html; log.scrollTop = log.scrollHeight;
  }
  function me(text) { const m = document.createElement('div'); m.className = 'lt-msg lt-me'; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; }
  function chips(list) {
    const c = document.createElement('div'); c.className = 'lt-chips';
    list.forEach((l) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => { c.remove(); me(l); handle(MAP[l] || l); }); c.appendChild(b); });
    log.appendChild(c); log.scrollTop = log.scrollHeight;
  }
  async function handle(q) {
    const hit = intents.find((i) => i.re.test(q));
    if (hit) return hit.run();
    await say(`Good question for the electrician. Message us on ${wa()} or call ${tel()}.`); chips(MAIN);
  }
  function open() {
    if (!box) {
      box = document.createElement('div'); box.className = 'lt-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chat with Connezt Electrical');
      box.innerHTML = '<div class="lt-head"><div><b>CONNEZT</b><small>Electrical · ask us anything</small></div><button type="button" aria-label="Close chat">×</button></div><div class="lt-log" aria-live="polite"></div><form class="lt-form"><label for="lt-in" style="position:absolute;left:-9999px">Your message</label><input id="lt-in" autocomplete="off" placeholder="Type a question…" maxlength="300"><button type="submit">Send</button></form>';
      document.body.appendChild(box); log = box.querySelector('.lt-log'); input = box.querySelector('#lt-in');
      box.querySelector('.lt-head button').addEventListener('click', close);
      box.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; log.querySelectorAll('.lt-chips').forEach((c) => c.remove()); me(v); handle(v); });
    }
    box.hidden = false; btn.setAttribute('aria-expanded', 'true'); input.focus();
    if (!started) { started = true; say('Hi! Welcome to <strong>Connezt Electrical</strong>. Ask about a fault, a new install, or plan your job and send it to us.', 300).then(() => chips(MAIN)); }
  }
  function close() { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', () => (box && !box.hidden ? close() : open()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) close(); });
})();
