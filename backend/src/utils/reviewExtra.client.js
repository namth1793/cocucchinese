/* Chạy BÊN TRONG file "Ôn đề trước khi thi" (services/reviewKit.js chèn lúc gửi đi, file gốc không bị sửa).
 * Dữ liệu: window.__hskKit = { level, paper, pool: địa chỉ tải các đề cùng cấp, logo }; biến của file: window.__hskExam.
 *  - Nghe riêng từng câu, có sẵn cả lúc làm bài. Thanh "Nghe cả bài" của file giữ nguyên.
 *  - Nộp bài xong: bảng kết quả, dưới mỗi câu có lời nghe, vì sao đúng / sai, từ mới, ngữ pháp.
 *  - Làm lại câu sai, luyện thêm 5 câu cùng dạng lấy từ các đề khác cùng cấp.
 * Phần luyện không ghi điểm vào lịch sử: chữ trong đó tránh dạng "3/5" để resultCapture.client.js không nhận nhầm. */
(function () {
  'use strict';
  var KIT = window.__hskKit;
  var X = window.__hskExam || (KIT && oldExam());
  if (!X || !KIT) return;

  /** Khuôn đề HSK 3 cũ: biến để ở ngoài, nộp được từng phần, câu 66-70 giáo viên chấm 0 đến 15 điểm ngay trong bảng của file. */
  function oldExam() {
    /* global ANSWERS, LISTENING, READING, WRITING, MANUAL_GRADES, SECTION_SUBMITTED, SECTION_META, examSubmitted, timerLeft, currentQ, setCurrent:writable,
       autoCorrectFor, getSectionScores, getManualStats, resetExamForRetry */
    if (typeof LISTENING === 'undefined' || typeof resetExamForRetry !== 'function') return null;
    var nums = [], reg = {}, audio = document.getElementById('audio'), quiet = false, jump = setCurrent;
    for (var n = 1; n <= 70; n++) { nums.push(n); reg[n] = { card: document.getElementById('q-' + n), kind: n > 65 ? 'essay' : '' }; }
    // File cuộn câu hỏi ra giữa màn hình mỗi lần bấm vào ô: bấm nút của phần thêm thì đứng yên.
    window.addEventListener('click', function (e) { quiet = Boolean(e.target.closest && e.target.closest('.rx-clip,.rx-box')); }, true);
    setCurrent = function (k) { if (!quiet) jump(k); };
    var has = function (k) { return String(ANSWERS[k] || '').trim(); };
    return {
      old: true, answers: ANSWERS, QREG: reg, NUMS: nums, CONFIG: { maxScore: 300, passScore: 180 },
      key: function (k) {
        if (k > 65) return '';
        if (k > 60) return WRITING.part1.filter(function (x) { return x.num === k; })[0].answer;
        return READING.group4.officialLetters[k] || LISTENING.answers[k] || READING.answers[k];
      },
      isRight: autoCorrectFor,
      essayGrade: function (k) { var g = MANUAL_GRADES[k]; return !has(k) ? 'blank' : g === null ? 'wait' : g >= 8 ? 'T' : 'F'; },
      score: function () { return Math.round(getSectionScores(getManualStats().points).total); },
      goTo: function (k) { quiet = false; setCurrent(k); }, reset: resetExamForRetry,
      current: function () { return currentQ; }, submitted: function () { return examSubmitted; }, used: function () { return 83 * 60 - timerLeft; },
      done: function (k) { return examSubmitted || SECTION_SUBMITTED[k <= 30 ? 'listening' : k <= 60 ? 'reading' : 'writing']; },
      pause: function () { audio.pause(); }, onAudio: function (f) { audio.addEventListener('play', f); }
    };
  }

  // Dạng bài theo số câu (khuôn 40 câu của đề HSK 1, hai khuôn 70 câu của đề HSK 3, HSK 4). to: câu cuối của dạng.
  // trait: listen nghe, bank chọn đáp án chung để điền / ghép, read đọc đoạn văn, type gõ chữ Hán, essay viết rồi tự chấm.
  var FORMS = {
    'hsk-1': [
      { id: 'n1', to: 5, trait: 'listen', name: 'Nghe phần 1: nghe cụm từ, chọn tranh' }, { id: 'n2', to: 10, trait: 'listen', name: 'Nghe phần 2: chọn câu trả lời' },
      { id: 'n3', to: 15, trait: 'listen', name: 'Nghe phần 3: hội thoại, chọn tranh' }, { id: 'n4', to: 20, trait: 'listen', name: 'Nghe phần 4: nghe câu và câu hỏi' },
      { id: 'd1', to: 25, trait: 'bank', name: 'Đọc phần 1: đọc câu, chọn tranh' }, { id: 'd2', to: 30, trait: 'bank', name: 'Đọc phần 2: ghép câu trả lời' },
      { id: 'd3', to: 35, trait: 'bank', name: 'Đọc phần 3: điền từ' }, { id: 'd4', to: 40, trait: 'read', name: 'Đọc phần 4: đọc đoạn văn' }
    ],
    'hsk-3': [
      { id: 'n1', to: 10, trait: 'listen', name: 'Nghe phần 1: nghe, chọn tranh' }, { id: 'n2', to: 20, trait: 'listen', name: 'Nghe phần 2: hội thoại' },
      { id: 'n3', to: 30, trait: 'listen', name: 'Nghe phần 3: đoạn văn' }, { id: 'd1', to: 40, trait: 'bank', name: 'Đọc phần 1: ghép câu' },
      { id: 'd2', to: 50, trait: 'bank', name: 'Đọc phần 2: điền từ' }, { id: 'd3', to: 60, trait: 'read', name: 'Đọc phần 3: đọc đoạn văn' },
      { id: 'v1', to: 65, trait: 'type', name: 'Viết phần 1: viết chữ Hán' }, { id: 'v2', to: 70, trait: 'essay', name: 'Viết phần 2: đặt câu theo tranh' }
    ],
    'hsk-4': [
      { id: 'n1', to: 14, trait: 'listen', name: 'Nghe phần 1: hội thoại' }, { id: 'n2', to: 19, trait: 'listen', name: 'Nghe phần 2: đoạn ngắn 1 câu hỏi' },
      { id: 'n3', to: 32, trait: 'listen', name: 'Nghe phần 2: đoạn dài nhiều câu hỏi' }, { id: 'd1', to: 42, trait: 'bank', name: 'Đọc phần 1: điền từ' },
      { id: 'd2', to: 58, trait: 'read', name: 'Đọc phần 2: đọc đoạn văn' }, { id: 'd3', to: 64, trait: 'read', name: 'Đọc phần 3: chọn câu điền vào đoạn văn' },
      { id: 'v1', to: 69, trait: 'essay', name: 'Viết phần 1: đặt câu theo tranh' }, { id: 'v2', to: 70, trait: 'essay', name: 'Viết phần 2: viết đoạn văn' }
    ],
    'hsk-6': [
      { id: 'n1', to: 8, trait: 'listen', name: 'Nghe phần 1: đoạn ngắn' }, { id: 'n2', to: 28, trait: 'listen', name: 'Nghe phần 2: đoạn văn' },
      { id: 'n3', to: 40, trait: 'listen', name: 'Nghe phần 3: phỏng vấn' }, { id: 'd1', to: 50, trait: 'read', name: 'Đọc phần 1: điền từ' },
      { id: 'd2', to: 60, trait: 'read', name: 'Đọc phần 2: điền câu' }, { id: 'd3', to: 80, trait: 'read', name: 'Đọc phần 3: đọc hiểu' }
    ]
  };
  var FORM = FORMS[KIT.level];
  var KINDS = {}, TRAIT = {};
  FORM.forEach(function (k) { KINDS[k.id] = k.name; TRAIT[k.id] = k.trait; });
  var kindOf = function (n) { return FORM.filter(function (k) { return n <= k.to; })[0].id; };
  var KIND_IDS = Object.keys(KINDS);
  var ROUND = 5;

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var make = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var clock = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  var HAN = /[\u3400-\u9fff]+(?:[，。、？！：；“”（）…\s]*[\u3400-\u9fff]+)*/g;
  /** Chữ Việt lẫn chữ Hán: chữ Hán bọc riêng để dùng đúng phông và cỡ chữ của file. */
  var mixed = function (s) { return esc(s).replace(HAN, '<span class="zh">$&</span>'); };
  var plain = function (s) { return String(s || '').replace(/[\s，。、？！?!,.；;：:"'‘’“”（）()《》]/g, ''); };

  var index = {};
  function addExam(exam) {
    exam.sections.forEach(function (sec) {
      sec.qs.forEach(function (q) {
        var n = Number(q.id.slice(1));
        if (n > FORM[FORM.length - 1].to) return; // HSK 6: hai bài viết không nằm trong phần thi thử của file
        index[exam.id + ':' + n] = { key: exam.id + ':' + n, exam: exam, sec: sec, q: q, n: n, kind: kindOf(n), trait: TRAIT[kindOf(n)] };
      });
    });
  }
  addExam(KIT.paper);
  // Các đề khác cùng cấp chỉ tải khi cần luyện thêm, để mở đề không phải chờ.
  var pool = null;
  function loadPool() {
    if (!pool) {
      pool = fetch(KIT.pool).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
        .then(function (list) { list.forEach(addExam); }).catch(function () { pool = null; throw new Error('pool'); });
    }
    return pool;
  }
  function drillMore(kind) {
    loadPool().then(function () { start('Luyện thêm 5 câu', pick(kind), kind); })
      .catch(function () { window.alert('Chưa tải được câu luyện thêm. Em kiểm tra mạng rồi bấm lại nhé.'); });
  }
  var mine = function (n) { return index[KIT.paper.id + ':' + n]; };
  // Khuôn cũ: file trên web đã thay bằng đề khác thì lời giải không còn khớp, để file chạy như bản gốc.
  if (X.key && !X.NUMS.every(function (n) { return (X.app || X.QREG[n].card) && mine(n) && X.key(n) === mine(n).q.answer; })) return;

  /* ---------- nghe từng câu ---------- */
  var player = new Audio();
  player.preload = 'none';
  var now = null; // câu đang mở trong máy nghe
  var hasClip = function (it) { return it && it.sec.audio && it.q.to > it.q.from; };
  function clipBar(it) {
    if (!hasClip(it)) return '';
    return '<div class="rx-clip" data-rx-clip="' + it.key + '">' +
      '<button type="button" class="rx-play" data-rx-play="' + it.key + '" aria-label="Nghe câu ' + it.n + '">▶</button>' +
      '<span class="rx-clip-name">Nghe câu ' + it.n + '</span>' +
      '<input type="range" min="0" max="' + (it.q.to - it.q.from) + '" step="0.1" value="0" data-rx-seek="' + it.key + '" aria-label="Tua">' +
      '<span class="rx-time">0:00 / ' + clock(it.q.to - it.q.from) + '</span></div>';
  }
  function paintClips() {
    [].forEach.call(document.querySelectorAll('[data-rx-clip]'), function (bar) {
      var it = index[bar.getAttribute('data-rx-clip')];
      var on = it === now;
      var at = on ? Math.max(0, Math.min(it.q.to, player.currentTime) - it.q.from) : 0;
      bar.classList.toggle('on', on && !player.paused);
      bar.querySelector('.rx-play').textContent = on && !player.paused ? '⏸' : '▶';
      bar.querySelector('input').value = at;
      bar.querySelector('.rx-time').textContent = clock(at) + ' / ' + clock(it.q.to - it.q.from);
    });
  }
  function seekTo(t) {
    if (player.readyState > 0) { player.currentTime = t; return; }
    player.addEventListener('loadedmetadata', function go() { player.removeEventListener('loadedmetadata', go); player.currentTime = t; });
  }
  function playClip(it) {
    if (now === it && !player.paused) { player.pause(); return; }
    X.pause();
    if (now !== it) {
      var src = new URL(it.sec.audio, location.href).href;
      if (player.src !== src) player.src = src;
      now = it;
      seekTo(it.q.from);
    } else if (player.currentTime < it.q.from || player.currentTime >= it.q.to - 0.2) seekTo(it.q.from);
    var p = player.play();
    if (p && p.catch) p.catch(function () { paintClips(); });
    paintClips();
  }
  player.addEventListener('timeupdate', function () {
    if (now && player.currentTime >= now.q.to && !player.paused) player.pause();
    paintClips();
  });
  player.addEventListener('play', paintClips);
  player.addEventListener('pause', paintClips);
  X.onAudio(function () { player.pause(); });

  /* ---------- lời nghe, giải thích ---------- */
  /** Dòng chữ Hán, rồi [py] phiên âm, [vi] nghĩa. Phần "## 选项" bỏ qua vì đã có ở bảng đáp án. */
  function lines(text) {
    return String(text || '').split('\n## ')[0].split('\n').filter(Boolean).map(function (l) {
      if (l.indexOf('[py]') === 0) return '<div class="rx-py">' + esc(l.slice(5)) + '</div>';
      if (l.indexOf('[vi]') === 0) return '<div class="rx-vi">' + esc(l.slice(5)) + '</div>';
      return '<div class="rx-zh zh">' + esc(l) + '</div>';
    }).join('');
  }
  var fold = function (title, body, open) { return body ? '<details class="rx-fold"' + (open ? ' open' : '') + '><summary>' + title + '</summary><div class="rx-in">' + body + '</div></details>' : ''; };
  var optionsOf = function (it) { return it.q.options.length ? it.q.options : it.sec.bank; };
  function answerText(it) {
    var o = optionsOf(it).filter(function (x) { return x.k === it.q.answer; })[0];
    return it.q.type === 'text' ? it.q.answer : it.q.answer + (o && o.t ? '. ' + o.t : '');
  }
  /** Từ mới, ngữ pháp để ở câu; bài nhiều câu hỏi của HSK 6 thì để chung cả bài. */
  function detail(it, t) {
    if (!t) return '';
    var html = '';
    if (t.question) html += '<p><b>' + (it.trait === 'essay' ? 'Đề bài' : it.trait === 'type' || it.trait === 'bank' ? 'Dịch đề bài' : 'Câu hỏi') + ':</b> ' + mixed(t.question) + '</p>';
    if (t.why) html += '<p><b>' + (it.q.type === 'text' ? 'Cách làm' : 'Vì sao chọn ' + it.q.answer) + ':</b> ' + mixed(t.why) + '</p>';
    if (t.options) {
      html += '<ul class="rx-opts">' + t.options.map(function (o) {
        var src = optionsOf(it).filter(function (x) { return x.k === o.key; })[0] || {};
        var ok = o.key === it.q.answer;
        return '<li class="' + (ok ? 'ok' : '') + '"><b>' + (ok ? '✓' : '✗') + ' ' + o.key + '</b><div>' + (src.t ? '<span class="zh">' + esc(src.t) + '</span><br>' : '') + mixed(o.text) + '</div></li>';
      }).join('') + '</ul>';
    }
    if (t.words && t.words.length) {
      html += '<h4>Từ mới</h4><div class="rx-words">' + t.words.map(function (w) { return '<div><b class="zh">' + esc(w.zh) + '</b><i>' + esc(w.py) + '</i><span>' + esc(w.vi) + '</span></div>'; }).join('') + '</div>';
    }
    if (t.grammar && t.grammar.length) {
      html += '<h4>Ngữ pháp</h4>' + t.grammar.map(function (g) { return '<div class="rx-gram"><b>' + mixed(g.pattern) + '</b><p>' + mixed(g.use) + '</p>' + lines(g.example) + '</div>'; }).join('');
    }
    return html;
  }
  /** Các ô dưới một câu đã có đáp án. own: chỉ phần riêng của câu, phần chung của cả bài đã hiện ở chỗ khác. */
  function notes(it, open, own) {
    var t = it.q.teach || {};
    var script = lines(t.transcript || it.q.script);
    var study = own ? '' : lines(it.sec.study);
    var vi = function (html) { return html.indexOf('rx-vi') >= 0; };
    var sample = lines(t.sample || it.q.sample);
    return (it.trait === 'listen' ? fold('Lời nghe', script || study) : '') +
      (it.trait === 'read' ? fold(vi(study || script) ? 'Dịch bài đọc' : 'Phiên âm bài đọc', study || script) : '') +
      (it.trait === 'bank' || it.trait === 'type' ? fold(vi(script) ? 'Phiên âm và dịch cả câu' : 'Phiên âm cả câu', script) : '') +
      (it.trait === 'essay' ? fold(it.q.long ? 'Bài mẫu' : 'Câu mẫu', sample, true) : '') +
      fold(it.sec.teach ? 'Giải thích từng đáp án' : 'Giải thích, từ mới, ngữ pháp', detail(it, it.q.teach), open) +
      (it.sec.teach && !own ? fold('Từ mới, ngữ pháp của bài', detail(it, it.sec.teach)) : '');
  }

  /* ---------- trong đề ---------- */
  var state = function (n) {
    if (X.app) return !X.given(n) ? 'skip' : X.isRight(n) ? 'ok' : 'no';
    var r = X.QREG[n];
    if (r.kind === 'essay') return { T: 'ok', F: 'no', blank: 'skip', wait: 'wait' }[X.essayGrade(n)];
    return !X.answers[n] ? 'skip' : X.isRight(n) ? 'ok' : 'no';
  };
  if (!X.app) X.NUMS.forEach(function (n) {
    var html = clipBar(mine(n));
    if (html) X.QREG[n].card.querySelector('.q-head').insertAdjacentHTML('afterend', html);
  });
  /** HSK 6: màn kết quả vẽ lại từ đầu mỗi lần mở, nên tìm lại ô của từng câu; câu điền chỗ trống không có ô riêng thì tạo. */
  function appCards() {
    X.QREG = {};
    X.groups().forEach(function (g) {
      var card = document.getElementById('p-' + g.id);
      var rows = card.querySelectorAll(':scope>.fb');
      for (var n = g.from; n <= g.to; n++) {
        var spot = document.getElementById('q' + n);
        if (!spot) { spot = make('div', 'rx-row'); spot.id = 'q' + n; rows[n - g.from].before(spot); spot.appendChild(rows[n - g.from]); }
        X.QREG[n] = { card: spot };
      }
      var it = mine(g.from);
      if (!it.sec.teach) return;
      var box = make('div', 'rx-box rx-whole', fold(it.trait === 'listen' ? 'Lời nghe và dịch cả bài' : 'Phiên âm và dịch bài đọc', lines(it.sec.study)) + fold('Từ mới, ngữ pháp của bài', detail(it, it.sec.teach)));
      X.QREG[g.from].card.before(box);
    });
  }
  function annotate() {
    if (X.app) appCards();
    X.NUMS.forEach(function (n) {
      if (X.done && !X.done(n)) return;
      var card = X.QREG[n].card;
      var s = state(n);
      var box = card.querySelector('.rx-box');
      if (!box) {
        box = make('div', 'rx-box');
        box.innerHTML = notes(mine(n), s !== 'ok', Boolean(X.app && mine(n).sec.teach));
        card.appendChild(box);
      }
      var more = box.querySelector('.rx-more');
      if ((s === 'no') === !!more) return;
      if (more) more.remove();
      else box.insertAdjacentHTML('beforeend', '<button type="button" class="btn rx-more" data-rx-kind="' + kindOf(n) + '">Luyện 5 câu cùng dạng</button>');
    });
  }

  /* ---------- bảng kết quả ---------- */
  var icon = { ok: '✓', no: '✕', skip: '–' };
  function summary() {
    var by = { ok: [], no: [], skip: [], wait: [] };
    X.NUMS.forEach(function (n) { by[state(n)].push(n); });
    var total = X.NUMS.length;
    var score = 0;
    if (X.score) score = X.score();
    else X.CONFIG.sections.forEach(function (k) {
      var nums = [];
      X.DATA[k].parts.forEach(function (p) { p.questions.forEach(function (q) { nums.push(q.num); }); });
      score += nums.filter(function (n) { return state(n) === 'ok'; }).length / nums.length * (X.DATA[k].maxScore || 100);
    });
    score = Math.round(score);
    var pass = score >= X.CONFIG.passScore;
    var used = X.used();
    var time = Math.floor(used / 3600) + ':' + ('0' + Math.floor(used % 3600 / 60)).slice(-2) + ':' + ('0' + used % 60).slice(-2);
    var kinds = KIND_IDS.map(function (id) {
      var nums = X.NUMS.filter(function (n) { return kindOf(n) === id; });
      return { id: id, all: nums.length, ok: nums.filter(function (n) { return state(n) === 'ok'; }).length, no: nums.filter(function (n) { return state(n) === 'no'; }).length };
    });
    var worst = kinds.filter(function (k) { return k.no; }).sort(function (a, b) { return b.no / b.all - a.no / a.all; })[0];
    var card = function (cls, name, list) { return '<div class="rx-card ' + cls + '"><i>' + icon[cls] + '</i><b>' + name + '</b><strong>' + list.length + '</strong><span>câu hỏi</span></div>'; };
    var root = document.getElementById('rxSum');
    if (!root) {
      root = make('div', 'result on rx-sum');
      root.id = 'rxSum';
      watchSummary(root);
      var old = X.app ? document.querySelector('#view>.res') : document.getElementById('result');
      old.parentNode.insertBefore(root, old);
      if (X.app) old.hidden = true; else document.body.classList.add('rx-done');
    }
    root.innerHTML =
      '<h2>Kết quả làm bài: ' + KIT.level.replace('hsk-', 'HSK ') + ', ' + esc(KIT.paper.title.replace('số', 'đề số')) + '</h2>' +
      '<div class="rx-acts"><button type="button" class="btn primary" data-rx="answers">Xem đáp án</button>' +
        (by.no.length ? '<button type="button" class="btn" data-rx="wrong">Làm lại ' + by.no.length + ' câu sai</button>' : '') +
        (by.skip.length ? '<button type="button" class="btn" data-rx="skip">Làm ' + by.skip.length + ' câu bỏ qua</button>' : '') +
        (worst ? '<button type="button" class="btn" data-rx-kind="' + worst.id + '">Luyện thêm 5 câu dạng sai</button>' : '') +
        (X.copy ? '<button type="button" class="btn" data-rx="copy">Chép kết quả gửi giáo viên</button>' : '') +
        '<button type="button" class="btn" data-rx="reset">Làm lại từ đầu</button></div>' +
      (by.wait.length ? '<p class="wait-note">Điểm tạm tính: còn ' + by.wait.length + ' câu viết chờ ' + (X.old ? 'thầy cô chấm' : 'em tự chấm') + '. <button type="button" class="btn" data-rx="grade">Chấm ngay</button></p>' : '') +
      '<div class="rx-top"><dl class="rx-facts">' +
        '<div><dt>Tổng điểm</dt><dd class="rx-score"><span class="score">Tổng điểm ' + score + '/' + X.CONFIG.maxScore + '</span><em class="' + (pass ? 'ok' : 'no') + '">' + (pass ? 'Đạt' : 'Chưa đạt') + '</em></dd></div>' +
        '<div><dt>Số câu đúng</dt><dd>' + by.ok.length + '/' + total + '</dd></div>' +
        '<div><dt>Độ chính xác</dt><dd>' + (by.ok.length / total * 100).toFixed(1).replace('.', ',') + '%</dd></div>' +
        '<div><dt>Thời gian làm</dt><dd>' + time + '</dd></div></dl>' +
        card('ok', 'Trả lời đúng', by.ok) + card('no', 'Trả lời sai', by.no) + card('skip', 'Bỏ qua', by.skip) + '</div>' +
      '<h3>Kết quả từng dạng bài</h3><div class="rx-kinds">' + kinds.map(function (k) {
        return '<div class="rx-kind"><span>' + KINDS[k.id] + '</span><span class="track"><span class="fill" style="width:' + (k.ok / k.all * 100) + '%"></span></span><b>' + k.ok + '/' + k.all + '</b>' +
          '<button type="button" class="btn" data-rx-kind="' + k.id + '">Luyện 5 câu</button></div>';
      }).join('') + '</div>' +
      '<details class="rx-fold"><summary>Cách chấm điểm</summary><div class="rx-in">' +
        '<p>Mỗi phần ' + (KIT.level === 'hsk-1' || X.app ? 'Nghe, Đọc' : 'Nghe, Đọc, Viết') + ' tối đa 100 điểm. ' + (X.old ? 'Nghe, Đọc tính theo số câu đúng. Viết: câu 61 đến 65 mỗi câu 5 điểm, câu 66 đến 70 mỗi câu tối đa 15 điểm.'
          : 'Điểm của phần bằng số câu đúng chia cho số câu của phần, nhân 100.') + '</p>' +
        '<p>Tổng tối đa ' + X.CONFIG.maxScore + ' điểm, từ ' + X.CONFIG.passScore + ' điểm là đạt. Câu bỏ qua không có điểm, cũng không bị trừ.</p>' +
        (KIT.level === 'hsk-1' ? '' : X.app ? '<p>Hai bài viết và phần nói không tính vào điểm này, em luyện ở mục Luyện tập.</p>' : X.old ? '<p>Câu 66 đến 70 thầy cô chấm ở bảng bên dưới, điểm sẽ tự cập nhật.</p>' : KIT.level === 'hsk-4' ? '<p>Phần Viết (câu 65 đến 70): em so với câu mẫu, bài mẫu rồi bấm Đạt hoặc Chưa đạt, điểm sẽ tự cập nhật.</p>'
          : '<p>Câu 61 đến 65 phải viết đúng chữ Hán. Câu 66 đến 70 em so với câu mẫu rồi bấm Đạt hoặc Chưa đạt, điểm sẽ tự cập nhật.</p>') + '</div></details>';
  }
  X.onResult = function () {
    player.pause(); annotate(); summary(); loadPool().catch(function () { /* bấm luyện sẽ tải lại */ });
    // Điện thoại: nộp bài từ phiếu trả lời thì phiếu vẫn che màn hình, đóng lại để thấy kết quả.
    var sheet = document.getElementById('sheet');
    if (sheet && sheet.classList.contains('open')) document.getElementById('scrim').click();
  };
  if (X.old) {
    // Không có chỗ nối vào hàm chấm của file: theo dõi bảng kết quả hiện ra (cả bài, hoặc từng phần nộp riêng).
    var board = document.getElementById('result');
    var cards = [].slice.call(document.querySelectorAll('.section-result-card'));
    var known = '';
    new MutationObserver(function () {
      var now = cards.concat(board).map(function (e) { return e.classList.contains('on') ? 1 : 0; }).join('');
      if (now === known) return;
      known = now;
      if (X.submitted()) { X.onResult(); document.getElementById('rxSum').scrollIntoView({ block: 'start' }); } else if (now.indexOf('1') >= 0) annotate();
      else { // làm lại đề
        [].forEach.call(document.querySelectorAll('.rx-box,#rxSum'), function (e) { e.remove(); });
        document.body.classList.remove('rx-done', 'rx-atsum');
      }
    }).observe(document.querySelector('.layout'), { subtree: true, attributes: true, attributeFilter: ['class'] });
    var regrade = function () { setTimeout(function () { if (X.submitted()) { annotate(); summary(); } }, 0); };
    cards.concat(board).forEach(function (e) { e.addEventListener('input', regrade); e.addEventListener('click', regrade); });
    document.body.classList.add('rx-old');
    window.scrollTo({ top: 0, behavior: 'instant' }); // file tự cuộn tới câu 1 theo bố cục cũ, lệch chỗ khi bố cục đổi
  }
  // Nút nổi "Phiếu trả lời" đè lên các nút của bảng kết quả trên điện thoại: ẩn khi bảng đang hiện.
  function watchSummary(node) {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (list) {
      document.body.classList.toggle('rx-atsum', list[list.length - 1].isIntersecting && node.isConnected);
    }).observe(node);
  }
  if (X.submitted()) X.onResult();

  // Bản chép lời cả bài: gấp lại, vì mỗi câu đã có lời nghe riêng. Khuôn HSK 1 không có lớp bọc transcript-full.
  var script = document.getElementById('transcript');
  if (script) {
    var full = script.querySelector('.transcript-full');
    var box = make('details', 'rx-fold', '<summary>Lời nghe cả bài</summary>');
    if (!full) { full = make('div', 'rx-in'); while (script.firstChild) full.appendChild(script.firstChild); }
    script.innerHTML = '';
    script.appendChild(box);
    box.appendChild(full);
  }

  /* ---------- trình chiếu ---------- */
  X.onPresent = function (revealed) {
    var stage = document.getElementById('presentStage');
    [].forEach.call(stage.querySelectorAll('.rx-box'), function (b) { b.remove(); });
    if (revealed) (document.getElementById('presentQuestion') || stage).appendChild(make('div', 'rx-box', notes(mine(X.current()), true)));
    stage.scrollTop = 0;
    paintClips();
  };

  /* ---------- luyện: làm lại câu sai, 5 câu cùng dạng ---------- */
  var SEEN = '__hsk360_rx_seen';
  var seen = {};
  try { seen = JSON.parse(localStorage.getItem(SEEN)) || {}; } catch (e) { /* không lưu được thì thôi */ }
  /** 5 câu cùng dạng ở các đề khác: câu chưa làm trước, câu có giải thích trước. Hết câu mới thì quay lại từ đầu. */
  function pick(kind) {
    var all = Object.keys(index).map(function (k) { return index[k]; }).filter(function (it) { return it.kind === kind && it.exam !== KIT.paper; });
    var fresh = all.filter(function (it) { return !seen[it.key]; });
    if (fresh.length < ROUND) { all.forEach(function (it) { delete seen[it.key]; }); fresh = all; }
    // HSK 6: một bài có nhiều câu hỏi, lấy trọn bài để chỉ phải nghe hoặc đọc một lần.
    if (X.app) {
      var first = fresh[Math.floor(Math.random() * fresh.length)];
      var from = all.indexOf(all.filter(function (it) { return it.sec === first.sec; })[0]);
      var set = all.slice(from, from + ROUND);
      if (set.length < ROUND) set = all.slice(-ROUND);
      set.forEach(function (it) { seen[it.key] = 1; });
      try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) { /* bỏ qua */ }
      return set;
    }
    var order = fresh.map(function (it) { return { it: it, r: Math.random() - (it.q.teach ? 1 : 0) }; }).sort(function (a, b) { return a.r - b.r; });
    var list = order.slice(0, ROUND).map(function (x) { return x.it; });
    list.forEach(function (it) { seen[it.key] = 1; });
    try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) { /* bỏ qua */ }
    return list;
  }

  var drill = null; // { title, list, at, done: { key: true | false }, given, kind }
  var pane = make('div', 'rx-drill');
  pane.setAttribute('role', 'dialog');
  pane.setAttribute('aria-modal', 'true');
  pane.hidden = true;
  document.body.appendChild(pane);
  var back = null;

  function start(title, list, kind) {
    if (!list.length) return;
    X.pause(); player.pause();
    if (pane.hidden) back = document.activeElement;
    drill = { title: title, list: list, at: 0, done: {}, given: {}, kind: kind || '' };
    pane.hidden = false;
    document.body.classList.add('rx-open');
    draw();
  }
  function close() {
    player.pause();
    pane.hidden = true;
    pane.innerHTML = '';
    drill = null;
    document.body.classList.remove('rx-open');
    if (back && back.focus) back.focus();
  }
  var words = function (o) { return '<span class="zh">' + esc(o.t) + '</span>' + (o.py ? '<span class="rx-py">' + esc(o.py) + '</span>' : ''); };
  function bankHtml(it) {
    if (!it.sec.bank.length) return '';
    if (it.sec.bank[0].img) return '<div class="rx-imgs">' + it.sec.bank.map(function (o) { return '<figure><img src="' + esc(o.img) + '" alt="Tranh ' + o.k + '"><figcaption>' + o.k + '</figcaption></figure>'; }).join('') + '</div>';
    return '<div class="bank-box"><div class="bank-grid">' + it.sec.bank.map(function (o) { return '<div class="bank-item"><span class="ll">' + o.k + '</span><span class="hanzi">' + words(o) + '</span></div>'; }).join('') + '</div></div>';
  }
  function draw() {
    if (drill.at >= drill.list.length) { finish(); return; }
    var it = drill.list[drill.at];
    var q = it.q;
    var body = '';
    if (it.sec.passage) body += '<div class="passage-box"><span class="zh">' + esc(it.sec.passage) + '</span></div>';
    body += bankHtml(it);
    if (q.img) body += '<img class="rx-pic" src="' + esc(q.img) + '" alt="Tranh của câu hỏi">';
    if (!q.prompt && it.trait === 'read' && it.n <= 60 && X.app) body += '<p class="rx-gap">Chọn đáp án cho chỗ trống (' + it.n + ')</p>';
    if (q.prompt) body += '<div class="q-prompt rx-prompt"><span class="zh">' + esc(q.prompt) + '</span></div>';
    if (q.type === 'text') {
      body += (q.long ? '<textarea class="write-input long" id="rxInput" rows="7" placeholder="Viết ít nhất 80 chữ"></textarea>'
        : '<input class="write-input" id="rxInput" type="text" autocomplete="off" placeholder="' + (it.trait === 'essay' ? 'Viết một câu có từ cho sẵn' : 'Gõ chữ Hán') + '">') +
        '<button type="button" class="btn primary rx-check" data-rx="check">' + (it.trait === 'essay' ? (q.long ? 'Xem bài mẫu' : 'Xem câu mẫu') : 'Kiểm tra') + '</button>';
    } else if (q.options.length) {
      body += '<div class="opts' + (q.options[0].img ? ' rx-pics' : '') + '">' + q.options.map(function (o) { return '<button type="button" class="opt" data-rx-pick="' + o.k + '"><span class="L">' + o.k + '</span>' + (o.img ? '<img src="' + esc(o.img) + '" alt="Tranh ' + o.k + '">' : '<span class="txt">' + words(o) + '</span>') + '</button>'; }).join('') + '</div>';
    } else {
      body += '<div class="letters">' + it.sec.bank.map(function (o) { return '<button type="button" class="letter" data-rx-pick="' + o.k + '">' + o.k + '</button>'; }).join('') + '</div>';
    }
    pane.innerHTML =
      '<div class="rx-bar"><b>' + esc(drill.title) + '</b><span>Câu ' + (drill.at + 1) + ' trong ' + drill.list.length + '</span><button type="button" class="btn" data-rx="close">✕ Đóng</button></div>' +
      '<div class="rx-page"><p class="rx-kindname">' + KINDS[it.kind] + (it.exam === KIT.paper ? ', câu ' + it.n : ' (đề ' + esc(it.exam.title) + ', câu ' + it.n + ')') + '</p>' +
      '<article class="q">' + clipBar(it) + body + '<div id="rxAfter"></div></article>' +
      '<div class="rx-next"><button type="button" class="btn" data-rx="next">' + (drill.at < drill.list.length - 1 ? 'Bỏ qua câu này' : 'Kết thúc') + '</button></div></div>';
    pane.scrollTop = 0;
    (pane.querySelector('.rx-play') || pane.querySelector('[data-rx=close]')).focus({ preventScroll: true });
  }
  /** Chấm câu đang luyện. ok = null: câu viết theo tranh, học viên tự chấm. */
  function mark(given) {
    var it = drill.list[drill.at];
    if (it.key in drill.given) return;
    drill.given[it.key] = given;
    var q = it.q;
    var ok = null;
    if (it.trait !== 'essay') ok = q.type === 'text' ? plain(given) === plain(q.answer) : given === q.answer;
    [].forEach.call(pane.querySelectorAll('[data-rx-pick]'), function (b) {
      var k = b.getAttribute('data-rx-pick');
      b.disabled = true;
      if (k === q.answer) b.classList.add('correct'); else if (k === given) b.classList.add('wrong');
    });
    var input = document.getElementById('rxInput');
    if (input) { input.disabled = true; if (ok !== null) input.classList.add(ok ? 'correct' : 'wrong'); pane.querySelector('.rx-check').remove(); }
    var after = document.getElementById('rxAfter');
    if (ok === null) {
      after.innerHTML = '<div class="verdict">' + (q.long ? 'So bài của em với bài mẫu' : 'So câu của em với câu mẫu') + ' rồi tự chấm.<div class="self-bar"><button type="button" class="btn" data-rx-self="1">✓ Đạt</button><button type="button" class="btn" data-rx-self="0">✗ Chưa đạt</button></div></div>';
    } else {
      drill.done[it.key] = ok;
      after.innerHTML = '<div class="verdict ' + (ok ? 'right' : 'wrongv') + '">' + (ok ? 'Đúng rồi' : 'Sai. Đáp án đúng: ' + mixed(answerText(it))) + '</div>';
    }
    after.insertAdjacentHTML('beforeend', '<div class="rx-box">' + notes(it, true) + '</div>');
    var next = pane.querySelector('[data-rx=next]');
    next.textContent = drill.at < drill.list.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả luyện';
    next.classList.add('primary');
    next.focus({ preventScroll: true });
  }
  function finish() {
    player.pause();
    var left = drill.list.filter(function (it) { return drill.done[it.key] !== true; });
    var right = drill.list.length - left.length;
    pane.innerHTML =
      '<div class="rx-bar"><b>' + esc(drill.title) + '</b><button type="button" class="btn" data-rx="close">✕ Đóng</button></div>' +
      '<div class="rx-page"><div class="rx-end"><h2>Em làm đúng ' + right + ' trong ' + drill.list.length + ' câu</h2>' +
      '<p>' + (left.length ? 'Còn ' + left.length + ' câu chưa đúng, em làm lại ngay cho nhớ nhé.' : 'Em đã làm đúng hết.') + '</p><div class="rx-acts">' +
      (left.length ? '<button type="button" class="btn primary" data-rx="again">Làm lại ' + left.length + ' câu chưa đúng</button>' : '') +
      (drill.kind ? '<button type="button" class="btn' + (left.length ? '' : ' primary') + '" data-rx-kind="' + drill.kind + '">Luyện 5 câu khác</button>' : '') +
      '<button type="button" class="btn" data-rx="close">Về bài làm</button></div></div></div>';
    pane.querySelector('.rx-end .btn').focus();
  }

  var items = function (want) { return X.NUMS.filter(function (n) { return state(n) === want; }).map(mine); };
  var ACTS = {
    answers: X.app ? function () { document.getElementById('rxSum').nextElementSibling.nextElementSibling.scrollIntoView({ block: 'start' }); } : function () { X.goTo(X.NUMS[0]); },
    copy: X.copy,
    wrong: function () { start('Làm lại câu sai', items('no')); },
    skip: function () { start('Làm câu bỏ qua', items('skip')); },
    grade: X.old ? function () { document.getElementById('manualGradeSection').scrollIntoView({ block: 'start' }); } : function () { X.goTo(X.NUMS.filter(function (n) { return state(n) === 'wait'; })[0]); },
    reset: X.reset,
    close: close,
    next: function () { player.pause(); drill.at += 1; draw(); },
    again: function () { start(drill.title, drill.list.filter(function (it) { return drill.done[it.key] !== true; }), drill.kind); },
    check: function () { var v = document.getElementById('rxInput').value.trim(); if (v) mark(v); else document.getElementById('rxInput').focus(); }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-rx],[data-rx-play],[data-rx-kind],[data-rx-pick],[data-rx-self]') : null;
    if (!b) return;
    var get = function (k) { return b.getAttribute('data-rx' + k); };
    if (get('-play')) playClip(index[get('-play')]);
    else if (get('-kind')) drillMore(get('-kind'));
    else if (get('-pick')) mark(get('-pick'));
    else if (get('-self')) {
      drill.done[drill.list[drill.at].key] = get('-self') === '1';
      [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle('primary', x === b); });
    } else ACTS[get('')]();
  });
  document.addEventListener('input', function (e) {
    var key = e.target.getAttribute && e.target.getAttribute('data-rx-seek');
    if (!key) return;
    var it = index[key];
    var at = it.q.from + Number(e.target.value);
    if (now === it) seekTo(at);
    else { playClip(it); seekTo(at); }
  });
  // Phím tắt của file (A–F, mũi tên, phím cách) không được chạy khi đang ở phần luyện hoặc đang bấm nút của phần thêm.
  window.addEventListener('keydown', function (e) {
    var t = e.target;
    var own = t.closest && t.closest('.rx-clip,.rx-sum,.rx-box');
    if (!drill && !own) return;
    if (drill) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Enter' && t.id === 'rxInput' && t.tagName === 'INPUT') ACTS.check();
      if (e.key === 'Tab') {
        var f = [].filter.call(pane.querySelectorAll('button,input,textarea,summary'), function (x) { return !x.disabled && x.getClientRects().length; });
        var edge = e.shiftKey ? f[0] : f[f.length - 1];
        if (t === edge || !pane.contains(t)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      }
    }
    if (own && !drill && e.key === 'Escape') return;
    e.stopPropagation();
  }, true);

  /* ---------- logo, kiểu chữ ---------- */
  var bar = document.querySelector(X.app ? '.hdr' : '.topbar-right');
  if (bar) bar.insertAdjacentHTML('beforeend', '<span class="rx-logo"><img src="' + KIT.logo + '" alt="HSK360" width="79" height="46"></span>');

  /* ---------- điện thoại: thanh nút cuộn theo trang, phiếu trả lời và đồng hồ nằm gọn ở đáy màn hình ---------- */
  if (!X.app) phoneDock();
  function phoneDock() {
    var phone = window.matchMedia('(max-width:640px)');
    var dock = make('div', 'rx-dock');
    var docked = [X.old ? 'sheetToggle' : 'fab', 'timer', 'btnPause'].map(function (id) { return document.getElementById(id); });
    var spots = docked.map(function (e) { var mark = document.createComment(''); e.parentNode.insertBefore(mark, e); return mark; });
    docked[0].insertBefore(make('span', 'rx-dock-name', 'Phiếu trả lời'), document.getElementById(X.old ? 'sheetToggleCount' : 'fabTxt'));
    document.body.appendChild(dock);
    function placeDock() {
      docked.forEach(function (e, i) { if (phone.matches) dock.appendChild(e); else spots[i].parentNode.insertBefore(e, spots[i]); });
      document.body.classList.toggle('rx-phone', phone.matches);
      hideWhole();
    }
    // Qua phần nghe rồi thì cất thanh "Nghe cả bài" cho rộng chỗ đọc, trừ khi đang phát.
    var firstRead = document.getElementById('q-' + (FORM.filter(function (k) { return k.trait === 'listen'; }).pop().to + 1));
    var wholeOn = false;
    X.onAudio(function (e) {
      wholeOn = true; hideWhole();
      if (!e.target.rxBound) { e.target.rxBound = true; e.target.addEventListener('pause', function () { wholeOn = false; hideWhole(); }); }
    });
    function hideWhole() {
      var past = firstRead && firstRead.getClientRects().length && firstRead.getBoundingClientRect().top < window.innerHeight * 0.6;
      document.body.classList.toggle('rx-past', Boolean(phone.matches && past && !wholeOn));
    }
    addEventListener('scroll', hideWhole, { passive: true });
    if (phone.addEventListener) phone.addEventListener('change', placeDock); else phone.addListener(placeDock);
    placeDock();
  }

  // Khuôn cũ chưa có hai biến này.
  [['--fu', '1'], ['--brand-ink', '#fff']].forEach(function (v) {
    if (!getComputedStyle(document.body).getPropertyValue(v[0])) document.documentElement.style.setProperty(v[0], v[1]);
  });
  document.head.appendChild(make('style', '', [
    '.rx-page .q{background:var(--card);border-radius:14px}.rx-page .passage-box,.rx-page .bank-box{background:var(--field);border:1px solid var(--line2);border-radius:14px;padding:12px 15px}.rx-page .bank-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.rx-page .bank-item{display:flex;gap:10px;align-items:baseline}.rx-page .bank-item .ll{font-weight:800;color:var(--brand-d)}.rx-page .rx-prompt,.rx-page .passage-box,.rx-page .hanzi{font-size:calc(19px*var(--fu));line-height:1.7}.rx-page .opt .txt>.rx-py,.rx-page .hanzi>.rx-py{display:block;font-size:calc(14px*var(--fu));line-height:1.4}',
    '.rx-page .write-input{border:1.5px solid var(--line2);border-radius:13px;background:var(--card);color:var(--ink);font-size:20px;padding:12px 14px}.rx-page .write-input.correct{border-color:var(--ok);background:var(--ok-l)}.rx-page .write-input.wrong{border-color:var(--no);background:var(--no-l)}.rx-pics{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:10px}.rx-pics .opt{flex-direction:column;min-width:0;padding:8px}.rx-pics .opt img{width:100%;aspect-ratio:4/3;object-fit:contain;background:#fff;border-radius:8px}',
    '.split-bank-layout>*{min-width:0}body.rx-done .letter.dup:not(.correct):not(.wrong){border:2px solid var(--line)}',
    'body.rx-old.rx-done .qzone{display:grid!important;grid-template-columns:minmax(0,1fr)!important;max-height:none!important;overflow:visible!important}body.rx-old.rx-done .listening-match-group .qzone .q{min-width:0!important}',
    'body.rx-old.rx-done #result{display:block!important}body.rx-old.rx-done #result>:not(#manualGradeSection){display:none!important}.rx-old .rx-sum{padding:22px 24px}.rx-old #manualGradeSection{scroll-margin-top:120px}',
    '.rx-dock,.rx-dock-name{display:none}.cz-q{flex-wrap:wrap}.cz-q>.verdict,.cz-q>.rx-box{flex:1 1 100%;min-width:0}.cz-q>.rx-box{order:4;margin-top:0}',
    '.rx-logo{flex:none;display:flex;margin-left:4px}.rx-logo img{height:46px;width:auto;display:block}',
    'body.dark .rx-logo{background:#fff;border-radius:10px;padding:3px 7px}body.dark .rx-logo img{height:40px}',
    'body.rx-done.rx-atsum .fab{display:none}body.rx-done :is(.split-questions,.split-q-scroll,.fixed-q-scroll){max-height:none!important;overflow:visible!important}.rx-sum .wait-note{margin:0 0 14px}body.rx-done #result{display:none!important}body.rx-open{overflow:hidden}',
    '.rx-clip{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px;padding:8px 12px;border:1px solid var(--line2);border-radius:14px;background:var(--field)}',
    '.rx-clip.on{border-color:var(--brand)}.rx-play{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:var(--brand);color:var(--brand-ink);font-size:17px;line-height:1;cursor:pointer}',
    '.rx-clip-name{font-weight:600;font-size:calc(14px*var(--fu))}.rx-clip input{flex:1 1 120px;min-width:90px;height:28px;margin:0;-webkit-appearance:none;appearance:none;background:none;cursor:pointer}.rx-clip input::-webkit-slider-runnable-track{height:6px;border-radius:6px;background:var(--line2)}.rx-clip input::-moz-range-track{height:6px;border-radius:6px;background:var(--line2)}.rx-clip input::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-6px;border-radius:50%;background:var(--brand)}.rx-clip input::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:var(--brand)}.rx-time{font-variant-numeric:tabular-nums;font-size:calc(13px*var(--fu));color:var(--ink2)}',
    '.rx-box{margin-top:12px;display:grid;gap:8px;text-align:left}.rx-fold{border:1px solid var(--line2);border-radius:12px;background:var(--card)}',
    '.rx-fold summary{cursor:pointer;padding:11px 14px;font-weight:600;font-size:calc(14px*var(--fu));color:var(--brand-d)}body.dark .rx-fold summary{color:var(--brand)}',
    '.rx-in{padding:2px 14px 14px;font-size:calc(14px*var(--fu));line-height:1.65}.rx-in p{margin:0 0 8px}.rx-in .zh{font-size:1.12em}.rx-in h4{margin:14px 0 6px;font-size:calc(14px*var(--fu))}',
    '.rx-in .rx-zh{font-size:calc(17px*var(--fu));margin-top:8px}.rx-py{color:var(--brand-d)}body.dark .rx-py{color:var(--brand)}.rx-vi{color:var(--ink2)}',
    '.rx-opts{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:6px}.rx-opts li{display:flex;gap:12px;padding:8px 12px;border-radius:10px;background:var(--field2)}.rx-opts li>b{flex:none;color:var(--no)}.rx-opts li.ok{background:var(--ok-l)}.rx-opts li.ok>b{color:var(--ok)}',
    '.rx-words{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px}.rx-words>div{padding:7px 12px;border-radius:10px;background:var(--field2);display:flex;flex-wrap:wrap;gap:0 10px;align-items:baseline}.rx-words i{color:var(--brand-d);font-style:normal}body.dark .rx-words i{color:var(--brand)}.rx-words span{flex:1 1 100%;color:var(--ink2)}',
    '.rx-gram+.rx-gram{margin-top:10px}.rx-gram p{margin:2px 0}.rx-more{justify-self:start;min-height:44px;padding:10px 16px}',
    '.rx-sum h2{font-size:calc(20px*var(--fu));margin:0 0 14px}.rx-sum h3{font-size:calc(16px*var(--fu));margin:22px 0 10px}.rx-acts{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px}.rx-acts .btn,.rx-drill .btn{padding:10px 16px;min-height:44px}',
    '.rx-top{display:grid;grid-template-columns:minmax(260px,1.5fr) repeat(3,1fr);gap:14px}.rx-facts{margin:0;padding:14px 18px;border:1px solid var(--line);border-radius:14px;background:var(--field2);display:grid;gap:9px;font-size:calc(14px*var(--fu))}',
    '.rx-facts>div{display:flex;justify-content:space-between;align-items:center;gap:10px}.rx-facts dt{color:var(--ink2)}.rx-facts dd{margin:0;font-weight:700}.rx-facts>div:first-child{display:block}.rx-facts>div:first-child dt{display:none}',
    '.rx-score{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.rx-score .score{font-size:calc(19px*var(--fu));color:var(--brand-d)}body.dark .rx-score .score{color:var(--brand)}.rx-score em{font-style:normal;font-size:calc(13px*var(--fu));padding:3px 10px;border-radius:99px}.rx-score .ok{background:var(--ok-l);color:var(--ok)}.rx-score .no{background:var(--no-l);color:var(--no)}',
    '.rx-card{border:1px solid var(--line);border-radius:14px;padding:16px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;font-size:calc(14px*var(--fu))}.rx-card i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:#fff;font-style:normal;font-weight:700}.rx-card strong{font-size:calc(28px*var(--fu));line-height:1.1}.rx-card span{color:var(--ink2)}',
    '.rx-card.ok i{background:var(--ok)}.rx-card.ok b{color:var(--ok)}.rx-card.no i{background:var(--no)}.rx-card.no b{color:var(--no)}.rx-card.skip i{background:var(--ink3)}.rx-card.skip b{color:var(--ink2)}',
    '.rx-kinds{display:grid;gap:8px;margin-bottom:16px}.rx-kind{display:grid;grid-template-columns:minmax(200px,1.2fr) 1fr 56px auto;align-items:center;gap:12px;font-size:calc(14px*var(--fu))}.rx-kind .track{height:9px;border-radius:9px;background:var(--line);overflow:hidden}.rx-kind .fill{display:block;height:100%;background:var(--brand)}.rx-kind b{text-align:right}.rx-kind .btn{min-height:44px;padding:8px 14px}',
    '.rx-drill{position:fixed;inset:0;z-index:150;overflow:auto;background:var(--bg1);color:var(--ink)}.rx-drill[hidden]{display:none}.rx-bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:14px;padding:10px 18px;background:var(--card);border-bottom:1px solid var(--line)}.rx-bar b{font-size:calc(15px*var(--fu))}.rx-bar span{color:var(--ink2);font-size:calc(14px*var(--fu))}.rx-bar .btn{margin-left:auto}',
    '.rx-page{max-width:900px;margin:0 auto;padding:18px}.rx-kindname{color:var(--ink2);margin:0 0 10px;font-size:calc(14px*var(--fu))}.rx-page .q{padding:18px}.rx-page .bank-box,.rx-page .passage-box,.rx-prompt{margin-bottom:14px}.rx-prompt{white-space:pre-line}.rx-imgs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px}.rx-imgs figure{margin:0;text-align:center;font-weight:700}.rx-imgs img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;display:block}',
    '.rx-pic{display:block;max-width:100%;max-height:300px;margin:0 auto 14px;border-radius:12px}.rx-page .write-input{width:100%}.rx-check{margin-top:12px}.rx-page .opt:disabled,.rx-page .letter:disabled{opacity:1;cursor:default}.rx-page .letter.correct{background:var(--ok);border-color:var(--ok);color:#fff}.rx-page .letter.wrong{background:var(--no);border-color:var(--no);color:#fff}',
    '.rx-next{display:flex;justify-content:flex-end;padding:14px 0 30px}.rx-end{background:var(--card);border-radius:18px;padding:30px 22px;text-align:center}.rx-end h2{margin:0 0 8px}.rx-end .rx-acts{justify-content:center;margin:18px 0 0}',
    '.present-question:has(.rx-box){flex-direction:column;justify-content:flex-start}.present-question .rx-box{width:100%;max-width:980px}.present-question .rx-in,.present-question .rx-fold summary{font-size:20px}.present-question .rx-in .rx-zh{font-size:26px}',
    '.presenter-stage .rx-box{width:min(1180px,100%)}.presenter-stage .rx-in,.presenter-stage .rx-fold summary{font-size:22px}.presenter-stage .rx-in .rx-zh{font-size:28px}.presenter-stage:has(.rx-box){justify-content:flex-start}',
    '@media (max-width:900px){.rx-top{grid-template-columns:repeat(3,1fr)}.rx-facts{grid-column:1/-1}}',
    '@media (max-width:640px){.rx-logo img,body.dark .rx-logo img{height:27px}.rx-logo{margin-left:0}body.dark .rx-logo{padding:2px 3px}.topbar-right{gap:5px!important}.topbar-right .icon-btn{flex:none}.rx-sum{padding:18px 14px}.rx-top{gap:8px}.rx-card{padding:12px 4px}.rx-kind{grid-template-columns:1fr auto auto}.rx-kind>span:first-child{grid-column:1/-1}.rx-page{padding:12px}.rx-bar{padding:8px 12px;gap:8px;flex-wrap:wrap}.rx-imgs{gap:6px}.rx-acts .btn{flex:1 1 auto}}',
    '@media (max-width:640px){.topbar{position:static;padding:7px 8px}.player{top:0;padding:6px 10px;transition:transform .2s}.player .pl-btn{width:36px;height:36px}.rx-past .player{transform:translateY(-110%)}.pause-lock{top:0}body.rx-phone{padding-bottom:calc(58px + env(safe-area-inset-bottom))}' +
      '.rx-dock{position:fixed;left:0;right:0;bottom:0;z-index:64;display:flex;align-items:center;gap:8px;padding:6px 10px calc(6px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line)}body.presenting .rx-dock{display:none}' +
      '.rx-dock-name{display:inline}body.rx-done .rx-dock .fab,.rx-dock .fab{position:static;display:flex;flex:1;justify-content:center;min-height:44px;padding:8px 12px;border-radius:12px;box-shadow:none;font-size:15px}.rx-dock .timer,.rx-dock .icon-btn{flex:none;min-height:44px;min-width:44px;box-shadow:none;font-size:15px;justify-content:center}.rx-done .rx-dock .timer,.rx-done .rx-dock .icon-btn{display:none}.toast{bottom:74px}' +
      '.layout{padding:8px 0}.paper,.rx-sum{border-radius:16px}.part,.section-band,.notice,footer.credit{padding-left:10px;padding-right:10px}.qzone{padding:8px;border-radius:14px}.q{padding:12px 11px;scroll-margin-top:64px}.legend-box,.bank-box,.example{padding:10px;margin-bottom:12px}.legend-grid{gap:7px!important}' +
      // Phần nghe chọn tranh: cả trang cuộn một dòng, 6 tranh thu nhỏ dính ở trên để vừa nghe vừa nhìn.
      '.paper{overflow:clip}:is(.fixed-visual-layout,.fixed-match-layout){display:block}:is(.scroll-questions,.fixed-q-scroll){min-width:0;max-height:none!important;overflow:visible!important;padding-right:0!important}:is(.fixed-bank,.fixed-ref-column){position:sticky!important;top:50px;z-index:5;margin-bottom:12px}:is(.fixed-bank,.fixed-ref-column) .legend-box{margin:0;padding:6px}:is(.fixed-bank,.fixed-ref-column) .legend-box>:not(.legend-grid){display:none}:is(.fixed-bank,.fixed-ref-column) .legend-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important}:is(.fixed-bank,.fixed-ref-column) .legend-item{position:relative;border-radius:9px}:is(.fixed-bank,.fixed-ref-column) .legend-item img{height:auto!important;aspect-ratio:16/10!important;object-fit:cover!important}:is(.fixed-bank,.fixed-ref-column) .legend-item .ll{position:absolute;left:4px;bottom:4px;padding:0 7px!important;border-radius:7px;font-size:14px!important;line-height:22px;background:var(--brand);color:var(--brand-ink)}:is(.fixed-visual-layout,.fixed-match-layout) .q{scroll-margin-top:260px}' +
      // Khuôn HSK 3 cũ: thanh Nghe / Đọc / Viết trôi theo trang, bảng đáp án không cuộn trong khung nhỏ nữa.
      '.rx-old .exam-nav{position:static}.rx-old .player{position:sticky;top:0}.rx-old .rx-dock .sheet-toggle{position:static;transform:none;display:flex;flex:1;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 12px;border-radius:12px;box-shadow:none;background:var(--brand);color:#fff;font-size:15px}.rx-old .rx-dock .sheet-toggle .zh{display:none}.rx-old :is(.part,.reading-part,.writing-part,.part-card){padding-left:6px;padding-right:6px}.rx-old .q{scroll-margin-top:64px}' +
      '.rx-old .exam-image-grid{position:sticky;top:50px;z-index:5;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important;padding:6px;margin-bottom:12px;border-radius:12px;background:var(--card);box-shadow:var(--shadow-s)}.rx-old .exam-choice-image{margin:0;min-width:0;min-height:0!important;padding:0!important}.rx-old .exam-choice-image img{width:100%!important;height:auto!important;max-height:none!important;aspect-ratio:16/10;object-fit:contain!important}.rx-old .listening-match-group .q{scroll-margin-top:260px}' +
      '.rx-old .qzone{display:grid!important;grid-template-columns:minmax(0,1fr)!important;overflow:visible!important;max-height:none!important}.rx-old .listening-match-group .qzone .q{width:auto!important;min-width:0!important;max-width:none!important}.rx-old .fixed-task-split{display:block!important;height:auto!important;max-height:none!important;overflow:visible!important}.rx-old :is(.fixed-task-reference,.fixed-task-questions){position:static!important;height:auto!important;max-height:none!important;overflow:visible!important;margin-bottom:12px}' +
      '.letters{display:flex!important;flex-wrap:nowrap;gap:6px}.cz-q .letters{flex:1}.letters .letter,.qzone.part-w1 .letters .letter{flex:1 1 0;min-width:0;max-width:56px;width:auto;height:46px}' +
      '.rx-clip{flex-wrap:nowrap;gap:8px;padding:6px 10px 6px 6px}.rx-clip-name{white-space:nowrap}.rx-clip input{flex:1 1 40px;min-width:40px}.rx-time{white-space:nowrap}}'
  ].join('\n')));
  // File HSK 6 đặt tên màu, nút khác hẳn: khai báo lại những gì phần thêm cần, chỉ trong các khối của phần thêm.
  if (X.app) document.head.appendChild(make('style', '', [
    ':root{--card:#fff;--bg1:#EAF6FF;--field:#F5FAFF;--field2:#F1F7FD;--line2:#D3E0EF;--line:#DDE8F3;--ink2:#5A6880;--ink3:#8A97AB;--brand:#2E9E44;--brand-d:#1F7A34;--ok:#1F7A34;--ok-l:#DFF3E4;--no:#C62828;--no-l:#FDE3E3}',
    '.rx-sum,.rx-drill,.rx-box{--fu:1.08}.rx-sum{grid-column:1/-1;background:#fff;border:2px solid #E3ECF6;border-radius:1.5rem;padding:1.2rem 1.3rem;box-shadow:0 4px 0 #D3E6F5;min-width:0}.rx-sum h2{color:var(--navy)}#view>.res[hidden]{display:none}',
    ':is(.rx-sum,.rx-drill,.rx-box) .btn{border:2px solid #D3E0EF;border-bottom-width:4px;background:#fff;color:var(--navy);border-radius:1rem;font:700 1rem/1.3 inherit;font-family:inherit;padding:10px 16px;min-height:44px;cursor:pointer}:is(.rx-sum,.rx-drill) .btn.primary{background:#2E7D32;border-color:#2E7D32;border-bottom-color:#1B5E20;color:#fff}',
    '.rx-drill .zh,.rx-box .zh{font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif}.rx-py{font-family:"Be Vietnam Pro",Arial,sans-serif}.rx-page .q{border:2px solid #E3ECF6}.rx-page .passage-box{white-space:pre-line;font-size:20px}.rx-gap{font-weight:700;margin:0 0 10px}',
    '.rx-page .opts{display:grid;gap:10px;margin:0}.rx-page .opts .opt{display:flex;gap:12px;align-items:baseline;width:100%;min-height:48px;font-size:20px;font-weight:500}.opt .L{font-weight:800;color:var(--brand-d)}.rx-page .opt.correct{background:var(--ok-l);border-color:var(--ok)}.rx-page .opt.wrong{background:var(--no-l);border-color:var(--no)}',
    '.rx-page .letters{display:flex;gap:8px}.rx-page .letter{flex:1 1 0;max-width:64px;height:48px;border:2px solid #D3E0EF;border-radius:12px;background:#fff;font:700 18px inherit;color:var(--ink);cursor:pointer}.rx-page .bank-grid{grid-template-columns:1fr}',
    '.rx-page .verdict{margin-top:14px;padding:12px 14px;border-radius:12px;font-weight:700}.verdict.right{background:var(--ok-l);color:var(--ok)}.verdict.wrongv{background:var(--no-l);color:var(--no)}.rx-row{margin-top:10px}.rx-whole{margin:0 0 14px}.rx-in ul{margin-left:0}.hdr .rx-logo{order:3}',
    '@media(max-width:640px){.exbar{position:sticky!important;top:4px!important;z-index:5;padding:.6rem .9rem}.exbar .btn2{padding:.45rem .8rem}.hdr{position:static;gap:6px 8px;padding:8px 12px}.hdr .lt{font-size:15px;line-height:1.3;min-width:0;flex:1 1 0}.hdr .lt small{display:none}.hdr .rx-logo{order:0}.hdr .rx-logo img{height:30px}.hdr .pill,.hdr>.ib:not(#menu){order:2}.hdr::after{content:"";order:1;flex:0 0 100%}.hero{margin:0!important;padding:8px 0!important}.hero h1{font-size:19px!important;margin:0 0 4px}.hero p{font-size:14px!important;margin:0}.hdr .pill{padding:4px 8px;font-size:13px}.rx-page .opts .opt{font-size:18px}.rx-page .passage-box{font-size:18px}}'
  ].join('\n')));
}());
