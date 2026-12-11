/* Connezt Electrical – site interactions (no dependencies). Forms write a ready-made WhatsApp / text message to SITE.phone, so no email or server is needed. */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = window.SITE || {};
  const params = new URLSearchParams(location.search);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Header + mobile menu */
  const hdr = $('.hdr');
  const onScroll = () => hdr && hdr.classList.toggle('scrolled', window.scrollY > 10);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  const burger = $('.burger'), nav = $('.nav');
  if (burger && nav) {
    const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); document.body.style.overflow = ''; };
    burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); document.body.style.overflow = o ? 'hidden' : ''; });
    $$('a', nav).forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* Reveal on scroll – never leaves content hidden */
  const rv = $$('.rv'); const show = (el) => el.classList.add('in');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    rv.forEach((el) => io.observe(el));
    let tk = false;
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; rv.forEach((el) => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) show(el); }); }); } }, { passive: true });
  } else rv.forEach(show);
  setTimeout(() => rv.forEach(show), 2500);

  /* Tabs with sliding indicator + arrow keys (?tab=lead opens a tab) */
  $$('[role=tablist]').forEach((list) => {
    const tabs = $$('[role=tab]', list), ind = $('.ind', list);
    const cur = () => tabs.find((x) => x.getAttribute('aria-selected') === 'true');
    const move = (tb) => { if (ind && tb) { ind.style.width = tb.offsetWidth + 'px'; ind.style.transform = `translateX(${tb.offsetLeft}px)`; } };
    const select = (tb, focus) => {
      tabs.forEach((x) => { const on = x === tb; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      move(tb); if (focus) tb.focus();
    };
    tabs.forEach((tb, i) => {
      tb.addEventListener('click', () => select(tb));
      tb.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); } });
    });
    const want = tabs.find((x) => x.dataset.id === params.get('tab'));
    select(want || cur() || tabs[0]);
    if (want && location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 60); }
    addEventListener('resize', () => move(cur())); addEventListener('load', () => move(cur()));
    if (document.fonts) document.fonts.ready.then(() => move(cur()));
  });

  /* Job planner: tap rooms on the floor plan, tick what's needed, send the list */
  const plan = $('.plan');
  if (plan) {
    const rooms = $$('.rm', plan), list = $('[data-jl]'), count = $('[data-jl-count]'), waBtn = $('#jl-wa'), qBtn = $('#jl-quote');
    const picked = new Map(); // room key -> Set of ticked jobs (insertion order = order tapped)
    const name = (k) => $(`.rm[data-room="${k}"]`, plan).dataset.name;
    const text = () => [...picked].map(([k, set]) => `• ${name(k)}: ${set.size ? [...set].join(', ') : 'not sure yet'}`).join('\n');
    const links = () => {
      const jobs = [...picked.values()].reduce((n, s) => n + s.size, 0);
      count.textContent = picked.size ? `${picked.size} room${picked.size > 1 ? 's' : ''} · ${jobs} job${jobs === 1 ? '' : 's'}` : 'empty';
      const t = text();
      waBtn.href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(`Hi ${S.name}, I’ve planned a job on your website:\n${t}\n\nMy postcode is: `)}`;
      qBtn.href = `quote.html?issue=${encodeURIComponent('Planned on the floor plan:\n' + t + '\n')}`;
      [waBtn, qBtn].forEach((x) => x.setAttribute('aria-disabled', String(!picked.size)));
    };
    const render = () => {
      rooms.forEach((r) => { const on = picked.has(r.dataset.room); r.setAttribute('aria-pressed', String(on)); const c = $(`.cable[data-room="${r.dataset.room}"]`, plan); if (c) c.classList.toggle('on', on); });
      if (!picked.size) list.innerHTML = '<p class="jl-empty">Tap a room on the plan to start your list.</p>';
      else list.innerHTML = [...picked].map(([k, set]) => { const r = $(`.rm[data-room="${k}"]`, plan); return `<div class="jl-room" data-k="${esc(k)}"><b>${esc(r.dataset.name)}<button type="button" aria-label="Remove ${esc(r.dataset.name)}">×</button></b><div class="pills">${r.dataset.jobs.split('|').map((j) => `<label><input type="checkbox" value="${esc(j)}"${set.has(j) ? ' checked' : ''}><span>${esc(j)}</span></label>`).join('')}</div></div>`; }).join('');
      links();
    };
    const toggle = (r) => { const k = r.dataset.room; if (picked.has(k)) picked.delete(k); else picked.set(k, new Set()); render(); };
    rooms.forEach((r) => {
      r.addEventListener('click', () => toggle(r));
      r.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(r); } });
    });
    list.addEventListener('change', (e) => { const box = e.target.closest('.jl-room'); if (!box) return; const set = picked.get(box.dataset.k); if (e.target.checked) set.add(e.target.value); else set.delete(e.target.value); links(); });
    list.addEventListener('click', (e) => { const b = e.target.closest('.jl-room b button'); if (!b) return; picked.delete(b.closest('.jl-room').dataset.k); render(); });
    render();
  }

  /* Prefill from links: ?service=key ticks a service, ?issue=… (from the planner) starts the job description */
  const svc = params.get('service');
  if (svc) $$(`input[name="service"]`).forEach((r) => { if (r.dataset.key === svc) r.checked = true; });
  const issue = params.get('issue'), det = $('#q-details');
  if (issue && det && !det.value) det.value = issue + ' ';
  const topic = params.get('topic');
  if (topic) $$('input[name="topic"]').forEach((r) => { if (r.value === topic) r.checked = true; });

  /* Forms */
  const rules = {
    name: (v) => v.trim().length >= 2 || 'Please enter your name.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
    phone: (v) => { const d = v.replace(/\D/g, ''); return (d.length >= 10 && d.length <= 13) || 'Please enter a valid phone number, e.g. 07700 900123.'; },
    postcode: (v) => /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(v.trim()) || 'Please enter a valid postcode, e.g. SW1A 1AA.',
    details: (v) => v.trim().length >= 10 || 'Please describe the problem in a few words (10+ characters).',
    message: (v) => v.trim().length >= 5 || 'Please tell us a little more.',
  };
  $$('form[data-send]').forEach((form) => {
    const fields = $$('input, textarea, select', form).filter((el) => rules[el.name] && el.required);
    const check = (el) => { const r = rules[el.name](el.value), box = el.closest('.f'), err = box && $('.err', box), ok = r === true; if (box) box.classList.toggle('bad', !ok); if (err) err.textContent = ok ? '' : r; el.setAttribute('aria-invalid', String(!ok)); return ok; };
    fields.forEach((el) => {
      el.addEventListener('blur', (e) => { if (e.relatedTarget && e.relatedTarget.closest('.form-foot')) return; const bx = el.closest('.f'); if (!el.value.trim() && !(bx && bx.classList.contains('bad'))) return; check(el); });
      el.addEventListener('input', () => { const bx = el.closest('.f'); if (bx && bx.classList.contains('bad')) check(el); });
    });
    const status = $('.status', form), btn = $('button[type=submit]', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.elements._honey && form.elements._honey.value) return;
      if (fields.map(check).includes(false)) { status.className = 'status bad'; status.textContent = 'Please fix the highlighted fields and try again.'; const f = $('.f.bad input, .f.bad textarea, .f.bad select', form); if (f) f.focus(); return; }
      const via = (e.submitter && e.submitter.value) || 'wa';
      const fd = new FormData(form);
      $$('fieldset[data-multi]', form).forEach((fs) => { const n = fs.dataset.multi, vals = fd.getAll(n); fd.set(n, vals.join(', ')); });
      const labels = { service: 'Work needed', topic: 'Property', when: 'When', details: 'Job', postcode: 'Postcode', name: 'Name', phone: 'Phone', message: 'Message', subject: 'About' };
      const lines = [...fd].filter(([k, v]) => labels[k] && String(v).trim()).map(([k, v]) => `${labels[k]}: ${String(v).trim()}`);
      const msg = `Hi ${S.name}, ${form.dataset.send} from your website.\n\n${lines.join('\n')}`;
      const waUrl = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`, smsUrl = `sms:${S.phoneIntl}?&body=${encodeURIComponent(msg)}`;
      const first = String(fd.get('name') || '').trim().split(' ')[0];
      status.className = 'status ok';
      status.innerHTML = `<strong>Nearly there${first ? ', ' + esc(first) : ''}!</strong> Your message is written and waiting in ${via === 'sms' ? 'your messages app' : 'WhatsApp'}. Just press <b>send</b>. Didn’t open? <a href="${waUrl}" target="_blank" rel="noopener" data-via="wa">Open WhatsApp</a>, <a href="${smsUrl}" data-via="sms">send it as a text</a> or call <a href="${S.phoneHref}">${S.phone}</a>.`;
      if (via === 'sms') location.href = smsUrl; else window.open(waUrl, '_blank', 'noopener');
      status.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  });

  /* Cookie notice + year */
  const ck = $('.cookie');
  if (ck) {
    let seen = false; try { seen = localStorage.getItem('connezt-cookie-ok') === '1'; } catch (e) {}
    if (!seen) ck.hidden = false;
    $('button', ck).addEventListener('click', () => { ck.hidden = true; try { localStorage.setItem('connezt-cookie-ok', '1'); } catch (e) {} });
  }
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
