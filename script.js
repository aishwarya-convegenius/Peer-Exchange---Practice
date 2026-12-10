/* AAI-E-MC2-S02-COMM01 · Peer Exchange - Deep Practice in Your Arena
   Guided buddy-pair activity. English only. Nothing is saved or sent anywhere.
   Mapped criteria: PC 3.1 to 3.5 (metadata only). */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function wc(s) { return (s || '').trim().split(/\s+/).filter(Boolean).length; }
  function looksPrivate(s) {
    return /\d[\d\s-]{5,}\d/.test(s) || /@/.test(s) || /password|passcode|\botp\b|aadhaar|aadhar|account number|\bpan card\b/i.test(s);
  }
  function today() { try { return new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return new Date().toDateString(); } }

  /* ---------- state: only what the activity needs. No names. ---------- */
  var S = {
    role: '', ticks: [false, false, false], arena: '', type: '',
    out: '', src: '', cmp: '', corr: '', hasNum: '', numChk: '', dec: '',
    partner: { out: '', src: '', cmp: '', dec: '' },
    heardDec: '',
    fb: { rub: ['', '', '', '', ''], ev: '', strength: '', risk: '', change: '' },
    hear: { strength: '', risk: '', change: '' },
    heard: ['', '', '', '', ''],
    resp: [{ act: '', why: '' }, { act: '', why: '' }, { act: '', why: '' }, { act: '', why: '' }, { act: '', why: '' }],
    after: '', changed: '', checked: false,
    fac: [false, false, false, false, false], facNote: ''
  };
  function get(path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, S); }
  function set(path, v) {
    var ks = path.split('.'), o = S;
    for (var i = 0; i < ks.length - 1; i++) { o = o[ks[i]]; }
    o[ks[ks.length - 1]] = v;
  }

  /* ---------- option sets ---------- */
  var ARENAS = [['work', 'Work or trade', 'assets/icons/arena-work.svg'], ['study', 'Study', 'assets/icons/arena-study.svg'], ['life', 'Life admin', 'assets/icons/arena-life.svg']];
  var ARENANAME = { work: 'Work or trade', study: 'Study', life: 'Life admin' };
  var TYPES = {
    work:  [['jobcard', 'Job-card draft'], ['estimate', 'Estimate structure'], ['materials', 'Materials table'], ['safety', 'Safety-brief layout']],
    study: [['notes', 'Syllabus notes'], ['qset', 'Question set'], ['revplan', 'Revision plan'], ['project', 'Project structure']],
    life:  [['checklist', 'Application checklist'], ['scheme', 'Scheme summary'], ['budget', 'Budget']]
  };
  var TYPENAME = {};
  Object.keys(TYPES).forEach(function (k) { TYPES[k].forEach(function (t) { TYPENAME[t[0]] = t[1]; }); });
  var DEC = [['fit', 'Fit for use'], ['after', 'Fit after my changes'], ['notfit', 'Not fit for use']];
  var DECNAME = { fit: 'Fit for use', after: 'Fit after my changes', notfit: 'Not fit for use' };
  var YN = [['yes', 'Yes'], ['partly', 'Partly'], ['not', 'Not yet']];
  var YNNA = YN.concat([['na', 'No numbers here']]);
  var YNNAME = { yes: 'Yes', partly: 'Partly', not: 'Not yet', na: 'No numbers here' };
  var EVNAME = { source: 'The source', comparison: 'The comparison', numbers: 'The numbers' };
  var RUB = [
    'The output follows the format and terms of its arena.',
    'A named, current source with authority is used.',
    'The record says what was compared with what.',
    'Numbers and dates were worked out without the AI.',
    'The final decision matches the evidence.'
  ];
  var RUBSHORT = ['Format', 'Source', 'Comparison', 'Numbers', 'Decision'];
  var ACTNAME = { accept: 'Accept', reject: 'Reject', modify: 'Modify' };
  var FRAME = {
    dis: 'I see this differently. I marked __ as __ because __. What do you think?'
  };
  var SRC_HINT = { work: 'e.g. approved manual, specification, rate list', study: 'e.g. current syllabus, teacher instruction', life: 'e.g. current official portal or notice' };

  /* ---------- templates ---------- */
  function pg(path, opts) {
    return '<div class="pg" data-k="' + path + '" role="group">' + opts.map(function (o) {
      return '<button type="button" class="pgb" data-v="' + o[0] + '">' + (o[2] ? '<img src="' + o[2] + '" alt="">' : '') + '<span>' + o[1] + '</span></button>';
    }).join('') + '</div>';
  }
  var TPL = {
    arena: function (el) { return pg(el.getAttribute('data-k'), ARENAS); },
    dec: function (el) { return pg(el.getAttribute('data-k'), DEC); },
    types: function () {
      return '<div>' + Object.keys(TYPES).map(function (k) {
        return '<div data-types="' + k + '" hidden>' + pg('type', TYPES[k]) + '</div>';
      }).join('') + '<p class="help" id="type-none">Choose your arena first.</p></div>';
    },
    rub: function (el) {
      var i = +el.getAttribute('data-i');
      return '<div class="rub-row"><span class="rub-q">' + RUB[i] + '</span>' + pg('fb.rub.' + i, i === 3 ? YNNA : YN) + '</div>';
    },
    hrub: function (el) {
      var i = +el.getAttribute('data-i');
      return '<div class="rub-row"><span class="rub-q">' + RUB[i] + '</span>' + pg('heard.' + i, i === 3 ? YNNA : YN) + '</div>';
    },
    resp: function (el) {
      var i = +el.getAttribute('data-i');
      return '<div class="tcard resp-row" data-resp="' + i + '" hidden><div class="tcap">' + RUBSHORT[i] + ' · <span data-flag="' + i + '"></span></div>' +
        '<p class="rub-q">' + RUB[i] + '</p>' + pg('resp.' + i + '.act', [['accept', 'Accept'], ['reject', 'Reject'], ['modify', 'Modify']]) +
        '<label class="fld"><span class="lab">My reason</span><input class="pe-t" type="text" maxlength="180" data-k="resp.' + i + '.why"></label></div>';
    }
  };
  function build() {
    $$('[data-tpl]').forEach(function (el) {
      var html = TPL[el.getAttribute('data-tpl')](el);
      var d = document.createElement('div'); d.innerHTML = html;
      el.parentNode.replaceChild(d.firstChild, el);
    });
  }

  /* ---------- flags: a check is flagged when the partner did not give a full Yes ---------- */
  function flagged(i) { var h = S.heard[i]; return h === 'partly' || h === 'not'; }
  function flagList() { return [0, 1, 2, 3, 4].filter(flagged); }
  function counts(arr) {
    var c = { yes: 0, partly: 0, not: 0, na: 0 };
    arr.forEach(function (v) { if (c[v] != null) { c[v]++; } });
    return c;
  }

  /* ---------- sync state <-> screen ---------- */
  function sync() {
    $$('[data-k]').forEach(function (el) {
      var v = get(el.getAttribute('data-k'));
      if (el.classList.contains('pg')) {
        $$('.pgb', el).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); });
      } else if (el.type === 'checkbox') { el.checked = !!v; }
      else if (el.value !== v) { el.value = v == null ? '' : v; }
    });
    $$('[data-bind]').forEach(function (el) {
      var p = el.getAttribute('data-bind');
      if (p === 'round') { el.textContent = roundLabel(); return; }
      var v = get(p);
      el.textContent = v ? v : (p === 'partner.out' ? 'Partner output' : '');
    });
    $$('[data-cmp]').forEach(function (el) {
      var mine = S.partner.dec, said = S.heardDec;
      if (!mine || !said) { el.textContent = ''; el.className = 'cmp-res'; return; }
      var same = mine === said;
      el.className = 'cmp-res ' + (same ? 'same' : 'diff');
      el.textContent = same ? 'Same decision. Say which evidence led you both there.' : 'Different decisions. Ask your partner what evidence they used. This is worth a check.';
    });
    /* arena-specific output types */
    $$('[data-types]').forEach(function (d) { d.hidden = d.getAttribute('data-types') !== S.arena; });
    var tn = $('type-none'); if (tn) { tn.hidden = !!S.arena; }
    var sh = $$('input[data-k="src"]')[0]; if (sh) { sh.placeholder = S.arena ? SRC_HINT[S.arena] : 'Name it. Say the edition or date.'; }
    /* numbers box only when the output has numbers */
    $$('[data-show="num"]').forEach(function (el) { el.hidden = S.hasNum !== 'yes'; });
    /* one answer row for each flagged check */
    var fl = flagList();
    $$('[data-resp]').forEach(function (el) {
      var i = +el.getAttribute('data-resp'); el.hidden = fl.indexOf(i) < 0;
      var f = $$('[data-flag]', el)[0]; if (f) { f.textContent = 'Partner said: ' + (YNNAME[S.heard[i]] || ''); }
    });
    var rn = $('resp-none'); if (rn) { rn.hidden = fl.length > 0; }
    drawMeter();
  }
  /* small live bar of the five scores, so the reviewer sees the picture */
  function drawMeter() {
    var m = $('meter'); if (!m) { return; }
    var c = counts(S.fb.rub), done = S.fb.rub.filter(Boolean).length;
    m.innerHTML = S.fb.rub.map(function (v, i) { return '<span class="mt ' + (v || 'empty') + '" title="' + RUBSHORT[i] + '"><i>' + RUBSHORT[i] + '</i></span>'; }).join('') +
      '<span class="mt-sum">' + done + ' of 5 scored · ' + c.yes + ' yes · ' + (c.partly + c.not) + ' to flag</span>';
  }

  /* ---------- pages, order, rotation ---------- */
  var BASE = ['cover', 'pair', 'prep', 'observe', 'compare', 'give', 'hear', 'respond', 'revise', 'close', 'done'];
  var order = BASE.slice(), idx = 0;
  var pages = {};
  $$('.page').forEach(function (p) { pages[p.getAttribute('data-id')] = p; });
  function setOrder() {
    order = BASE.slice();
    if (S.role === 'B') { var a = order.indexOf('give'), b = order.indexOf('hear'); order[a] = 'hear'; order[b] = 'give'; }
  }
  function roundLabel() {
    var id = order[idx], a = order.indexOf('give'), b = order.indexOf('hear'), first = Math.min(a, b);
    var n = order.indexOf(id) === first ? 1 : 2;
    return 'Round ' + n + ' of 2 · ' + (id === 'give' ? 'You give feedback' : 'You listen');
  }

  /* ---------- gates ---------- */
  function noNew(after, before) {
    var b = {}; (before.toLowerCase().match(/\S+/g) || []).forEach(function (w) { b[w] = 1; });
    return (after.toLowerCase().match(/\S+/g) || []).filter(function (w) { return !b[w]; }).length;
  }
  var GATE = {
    cover: function () { return null; },
    pair: function () {
      if (!S.role) { return 'Choose Partner A or Partner B.'; }
      if (!S.ticks.every(Boolean)) { return 'Tick all three boxes to go on.'; }
      return null;
    },
    prep: function () {
      if (!S.arena) { return 'Choose your arena.'; }
      if (!S.type) { return 'Choose what kind of output you have.'; }
      if (wc(S.out) < 4) { return 'Say what the output says (at least 4 words).'; }
      if (wc(S.src) < 2) { return 'Name the source you checked against (at least 2 words).'; }
      if (wc(S.cmp) < 6) { return 'Say what you compared with what (at least 6 words).'; }
      if (/__/.test(S.cmp)) { return 'Fill in the blanks (__) in your comparison.'; }
      if (wc(S.corr) < 1) { return 'Write the correction you made, or "none needed".'; }
      if (!S.hasNum) { return 'Say if the output has numbers, totals or dates.'; }
      if (S.hasNum === 'yes' && wc(S.numChk) < 4) { return 'Write the numbers you worked out yourself (at least 4 words).'; }
      if (!S.dec) { return 'Choose your final decision.'; }
      return null;
    },
    observe: function () {
      var p = S.partner;
      if (wc(p.out) < 2) { return 'Note their output in a few words.'; }
      if (wc(p.src) < 1) { return 'Note the source they named.'; }
      if (wc(p.cmp) < 3) { return 'Note what they compared (at least 3 words).'; }
      if (!p.dec) { return 'Choose the decision you would reach.'; }
      return null;
    },
    compare: function () { return S.heardDec ? null : 'Tap the decision your partner said.'; },
    give: function () {
      var f = S.fb;
      if (f.rub.some(function (r) { return !r; })) { return 'Score all five checks.'; }
      if (!f.ev) { return 'Choose what your strongest evidence is about.'; }
      if (wc(f.strength) < 4) { return 'Write one strength (at least 4 words).'; }
      if (wc(f.risk) < 4) { return 'Write one risk (at least 4 words).'; }
      if (wc(f.change) < 4) { return 'Write one change to try (at least 4 words).'; }
      if (/__/.test(f.strength + f.risk + f.change)) { return 'Fill in the blanks (__) in your feedback.'; }
      return null;
    },
    hear: function () {
      if (S.heard.some(function (r) { return !r; })) { return 'Tap your partner’s score for all five checks.'; }
      var h = S.hear;
      if (wc(h.strength) < 3 || wc(h.risk) < 3 || wc(h.change) < 3) { return 'Write the strength, the risk and the change you heard (at least 3 words each).'; }
      return null;
    },
    respond: function () {
      var fl = flagList();
      for (var k = 0; k < fl.length; k++) {
        var r = S.resp[fl[k]], n = RUBSHORT[fl[k]];
        if (!r.act) { return 'Choose accept, reject or modify for ' + n + '.'; }
        if (wc(r.why) < 4) { return 'Write your reason for ' + n + ' (at least 4 words).'; }
        if (/__/.test(r.why)) { return 'Fill in the blanks (__) in your reason for ' + n + '.'; }
      }
      return null;
    },
    revise: function () {
      if (wc(S.after) < 6) { return 'Write your new comparison line (at least 6 words).'; }
      if (/__/.test(S.after)) { return 'Fill in the blanks (__) in your new line.'; }
      if (noNew(S.after, S.cmp) < 3) { return 'Your new line needs at least 3 words that are not in the first one.'; }
      if (wc(S.changed) < 4) { return 'Say what you changed, and why (at least 4 words).'; }
      return null;
    },
    close: function () { return S.checked ? null : 'Read your record, then tick the box.'; },
    done: function () { return null; }
  };
  function privateFlag(page) {
    var bad = null;
    $$('.pe-t', page).forEach(function (el) {
      if (el.offsetParent === null && el.closest('[hidden]')) { return; }
      var flag = looksPrivate(el.value);
      el.classList.toggle('is-flag', flag);
      var nx = el.nextElementSibling;
      if (flag && !(nx && nx.classList.contains('flagline'))) {
        var d = document.createElement('div'); d.className = 'flagline';
        d.textContent = 'This looks like a private detail. Remove it, or use a made-up one.';
        el.parentNode.insertBefore(d, el.nextSibling);
      } else if (!flag && nx && nx.classList.contains('flagline')) { nx.parentNode.removeChild(nx); }
      if (flag && !bad) { bad = el; }
    });
    return bad;
  }
  function problem() {
    var page = pages[order[idx]];
    if (privateFlag(page)) { return 'Remove the private detail first. Use made-up details only.'; }
    return GATE[order[idx]]();
  }
  function updateGate(shake) {
    var m = problem(), g = $('gate'), nx = $('next');
    g.textContent = m || '';
    g.classList.toggle('is-bad', !!m && !!shake);
    nx.setAttribute('aria-disabled', m ? 'true' : 'false');
    if (shake && m) { g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake'); }
    return m;
  }

  /* ---------- timer ---------- */
  var T = { left: 0, run: false, h: null, btn: null };
  function fmtTime(s) { var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
  function stopTimer() { clearInterval(T.h); T.h = null; T.run = false; }
  function drawTimer() {
    if (!T.btn) { return; }
    T.btn.classList.toggle('is-up', T.left <= 0);
    T.btn.textContent = T.left <= 0 ? 'Time is up. Wrap up.' : (T.run ? 'Pause ' + fmtTime(T.left) : (T.left === T.total ? 'Start timer ' + fmtTime(T.left) : 'Resume ' + fmtTime(T.left)));
  }
  function setupTimer(page) {
    stopTimer();
    $$('.pe-timer').forEach(function (b) { b.parentNode.removeChild(b); });
    var min = parseInt(page.getAttribute('data-min'), 10);
    T.btn = null;
    if (!min) { return; }
    var eb = $$('.saa-eyebrow', page)[0];
    if (!eb) { return; }
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pe-timer';
    eb.appendChild(b); T.btn = b; T.total = T.left = min * 60;
    b.addEventListener('click', function () {
      if (T.left <= 0) { return; }
      if (T.run) { stopTimer(); } else {
        T.run = true;
        T.h = setInterval(function () { T.left--; if (T.left <= 0) { T.left = 0; stopTimer(); } drawTimer(); }, 1000);
      }
      drawTimer();
    });
    drawTimer();
  }

  /* ---------- show a page ---------- */
  var dotsEl = $('dots');
  function buildDots() { dotsEl.innerHTML = ''; order.forEach(function () { dotsEl.appendChild(document.createElement('span')); }); }
  function show(i) {
    idx = Math.max(0, Math.min(order.length - 1, i));
    Object.keys(pages).forEach(function (k) { pages[k].hidden = true; });
    var id = order[idx], page = pages[id];
    page.hidden = false;
    sync(); setupTimer(page);
    $$('span', dotsEl).forEach(function (d, k) { d.className = k < idx ? 'is-done' : (k === idx ? 'is-current' : ''); });
    $('count').textContent = (idx + 1) + ' / ' + order.length;
    $('back').style.visibility = idx === 0 ? 'hidden' : 'visible';
    var nx = $('next');
    nx.style.display = id === 'done' ? 'none' : '';
    nx.textContent = id === 'cover' ? 'Start' : (id === 'close' ? 'Finish' : 'Next');
    $('stage').scrollTop = 0;
    updateGate(false);
  }
  function next() { if (updateGate(true)) { focusFirstBad(); return; } show(idx + 1); }
  function focusFirstBad() {
    var page = pages[order[idx]], f = $$('.is-flag', page)[0];
    if (f) { f.focus(); }
  }

  /* ---------- evidence file ---------- */
  function lines() {
    var o = [];
    o.push('Peer Exchange · Deep Practice in Your Arena');
    o.push('Schema: AAI-E-MC2-S02-COMM01');
    o.push('Mapped criteria: PC 3.1 to 3.5');
    o.push('Date: ' + today());
    o.push('Role: Partner ' + (S.role || '-') + '   Arena: ' + (ARENANAME[S.arena] || '-'));
    o.push('');
    o.push('MY OUTPUT AND VERIFICATION RECORD (before the exchange)');
    o.push('Output: ' + (TYPENAME[S.type] || '-') + ' | ' + S.out);
    o.push('Source checked against: ' + S.src);
    o.push('What I compared: ' + S.cmp);
    o.push('Correction: ' + S.corr);
    o.push('Numbers or dates: ' + (S.hasNum === 'yes' ? 'Yes. I worked out: ' + S.numChk : (S.hasNum === 'no' ? 'None in this output' : '-')));
    o.push('Final decision: ' + (DECNAME[S.dec] || '-'));
    o.push('');
    o.push("WHAT I HEARD IN MY PARTNER'S RECORD");
    o.push('Output: ' + S.partner.out);
    o.push('Source named: ' + S.partner.src);
    o.push('Compared: ' + S.partner.cmp);
    o.push('Decision I would reach: ' + (DECNAME[S.partner.dec] || '-') + ' | Partner said: ' + (DECNAME[S.heardDec] || '-') + (S.partner.dec && S.heardDec ? (S.partner.dec === S.heardDec ? ' (same)' : ' (different)') : ''));
    o.push('');
    o.push('FEEDBACK I GAVE');
    RUB.forEach(function (r, i) { o.push('  ' + (i + 1) + '. ' + r + ' ' + (YNNAME[S.fb.rub[i]] || '-')); });
    o.push('Strongest evidence is about: ' + (EVNAME[S.fb.ev] || '-'));
    o.push('Strength: ' + S.fb.strength);
    o.push('Risk: ' + S.fb.risk);
    o.push('Change to try: ' + S.fb.change);
    o.push('');
    o.push('FEEDBACK I RECEIVED (in my words)');
    RUB.forEach(function (r, i) { o.push('  ' + (i + 1) + '. ' + RUBSHORT[i] + ': ' + (YNNAME[S.heard[i]] || '-')); });
    o.push('Strength: ' + S.hear.strength);
    o.push('Risk: ' + S.hear.risk);
    o.push('Change: ' + S.hear.change);
    var fl = flagList();
    o.push('My answer to each flag:' + (fl.length ? '' : ' none were flagged'));
    fl.forEach(function (i) { o.push('  ' + RUBSHORT[i] + ': ' + (ACTNAME[S.resp[i].act] || '-') + ' | ' + S.resp[i].why); });
    o.push('');
    o.push('MY REVISION');
    o.push('Before: ' + S.cmp);
    o.push('After: ' + S.after);
    o.push('What I changed, and why: ' + S.changed);
    o.push('');
    o.push('FACILITATOR CLOSE-OUT');
    ['Both partners spoke, reviewed and revised.', 'Both gave one strength, one risk and one change.', 'Feedback was about the evidence, not the arena or the person.', 'No private details were seen or shared.', 'Each learner kept a before-and-after record.'].forEach(function (t, i) {
      o.push((S.fac[i] ? '[x] ' : '[ ] ') + t);
    });
    if (S.facNote) { o.push('Note: ' + S.facNote); }
    o.push('');
    o.push('This record has no names. Do not add private details before you share it.');
    return o;
  }
  function recordText() { return lines().join('\r\n'); }
  function download() {
    var blob = new Blob(['﻿' + recordText()], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'peer-exchange-deep-practice-record-partner-' + (S.role || 'x') + '.txt';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 500);
  }
  function copyRecord() {
    var t = recordText(), msg = $('cp-msg');
    function done(ok) { msg.textContent = ok ? 'Copied.' : 'Copy did not work. Use Download.'; }
    function fallback() {
      try {
        var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta); done(ok);
      } catch (e) { done(false); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(function () { done(true); }, fallback); } else { fallback(); }
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.pgb');
    if (b) {
      var g = b.closest('.pg'), path = g.getAttribute('data-k'), v = b.getAttribute('data-v');
      var prev = get(path);
      set(path, v);
      if (path === 'role') { setOrder(); buildDots(); show(idx); return; }
      if (path === 'arena' && prev !== v) { S.type = ''; }   /* output types belong to one arena */
      sync(); updateGate(false); return;
    }
    var ins = e.target.closest && e.target.closest('[data-ins]');
    if (ins) {
      var into = ins.getAttribute('data-into'), cur = get(into) || '', add = FRAME[ins.getAttribute('data-ins')];
      if (cur.indexOf(add) < 0) { set(into, cur ? cur + ' ' + add : add); }
      sync(); updateGate(false);
      var el = document.querySelector('[data-k="' + into + '"]'); if (el) { el.focus(); }
    }
  });
  document.addEventListener('input', function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute('data-k');
    if (!k || el.type === 'checkbox') { return; }
    set(k, el.value); dirty = true; updateGate(false);
  });
  document.addEventListener('change', function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute('data-k');
    if (!k || el.type !== 'checkbox') { return; }
    set(k, el.checked); updateGate(false);
  });
  var dirty = false;
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  $('next').addEventListener('click', next);
  $('back').addEventListener('click', function () { show(idx - 1); });
  $('dl').addEventListener('click', download);
  $('dl2').addEventListener('click', download);
  $('cp').addEventListener('click', copyRecord);

  /* ---------- start ---------- */
  build();
  setOrder(); buildDots(); show(0);

  /* test hook: reads state only */
  window.__pe = { state: function () { return JSON.parse(JSON.stringify({ S: S, page: order[idx], order: order, flags: flagList() })); }, text: recordText };
})();
