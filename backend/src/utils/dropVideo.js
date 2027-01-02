const { Transform } = require('stream');

/**
 * Bài HSK 2 bỏ video bài khóa, chỉ giữ giọng đọc và chữ chạy theo. File gốc trên ổ đĩa không bị sửa.
 * File có sẵn giọng đọc riêng (khối "b64") trùng từng giây với tiếng trong video (khối "vids"), nên khối video
 * và ảnh bìa video không được gửi đi, trình phát đổi sang dùng giọng đọc đó. Video trùng giọng đọc cùng mã,
 * riêng bài 1 thì video a-d trùng giọng đọc z1-z4 (giọng đọc mã a-d là bản thu khác, mốc thời gian khác): xem VOICE.
 * 4 bài hội thoại a-d của bài 1 trước đây chỉ có danh sách câu, giờ cũng có chữ chạy theo như các bài kể lại.
 * Mục "Bài giảng" khoá mật khẩu (khoảng 12 MB) cũng tách ra, chỉ tải khi có người nhập đúng mật khẩu.
 *
 * Mỗi bài phải được kiểm tra trước khi thêm vào đây: đủ giọng đọc, khớp mốc từng câu.
 * Ghi kèm phiên bản file: tải file mới lên thì file mới được giữ nguyên.
 */
const PAGES = {
  '6b6887b7-3bc3-4ec3-a651-8475cf512b11': 3, // Bài 1
  'f804f9b3-7d54-43bd-8f0a-15c12b90789a': 1, // Bài 2
  'e3679ebd-7774-4fc6-8669-72e9c84f1b06': 1, // Bài 3
  'cab8b55d-a9d9-4689-bcac-cc8c5e430b40': 1, // Bài 4
  '6f7ec10d-effd-4673-a821-2fe7e6ed0572': 1, // Bài 5
  '2a92ce97-5401-4818-a677-ab794decd8d9': 1, // Bài 6
  '7e90fb4c-1eab-4b2d-af9b-bc1fbab57d69': 1, // Bài 7
  '80cd6f65-22af-408f-bb8c-dc0fe8c7b9b7': 1, // Bài 8
  '5cdd9d96-6bd6-4cea-a54b-9a5278fb05fe': 1, // Bài 9
  '6f0a07f0-2407-4a40-9a43-e3a20f839da5': 1, // Bài 10
  'c0620127-0451-4dfb-a158-64a5c2391ddc': 1, // Bài 11
  '2d77ee4b-07fb-4ec5-a607-9997a6f40d5f': 1, // Bài 12
  '54c4f9c7-9999-4738-868a-7ff2df44c597': 1, // Bài 13
  '47c62abe-b1bb-479b-a62d-4332f3c5fed7': 1, // Bài 14
  'bc544dc3-cee4-4066-aed1-645b41aba54f': 1 // Bài 15
};
const dropsVideo = (page, version) => !!page && PAGES[page.id] !== undefined && PAGES[page.id] === version;

// Bài 1: mã video -> mã giọng đọc. Bài khác không có giọng đọc z1-z4 thì dùng cùng mã.
const VOICE = { a: 'z1', b: 'z2', c: 'z3', d: 'z4' };
// Giây bắt đầu của từng chữ trong 4 bài hội thoại (mã giọng đọc:giây đầu câu), đo theo các chỗ nghỉ trong giọng đọc.
const CHAR_TIMES = {
  'z1:0.56': [0.75, 1.07, 1.82, 2.04, 2.27, 2.49, 2.71, 2.94, 3.16, 3.39, 3.61, 3.83, 4.06],
  'z1:5.57': [5.74, 5.98, 7.01, 7.19, 7.37, 7.55, 7.73, 7.91, 8.09, 8.27, 8.45],
  'z1:9.85': [10.01, 10.95, 11.23, 11.5, 11.78, 12.05, 13.03, 13.33, 13.63, 13.93],
  'z1:15.61': [15.77, 16, 16.23, 17.07, 17.32, 17.57, 17.81, 18.06, 19.54, 19.71, 19.89, 20.07, 20.24, 20.42, 20.6, 20.77, 21.31, 21.48, 21.65, 21.82, 22, 22.17],
  'z1:23.72': [23.98, 24.24, 24.5],
  'z1:25.81': [25.98, 26.18, 26.39],
  'z2:0.36': [0.53, 0.73, 0.93, 1.13, 1.33, 1.53, 1.73, 1.93, 2.13, 2.33],
  'z2:3.45': [3.62, 3.87, 4.62, 4.84, 5.07, 5.29, 5.52, 5.74, 5.97, 6.19],
  'z2:7.65': [7.82, 8.01, 8.2, 8.39, 8.58, 8.76, 8.95, 9.14, 9.33],
  'z2:10.8': [10.97, 11.2, 12.05, 12.25, 12.46, 12.66, 12.87, 13.07, 13.28],
  'z2:14.82': [14.98, 15.19, 15.4, 15.6, 15.81, 16.01, 16.22, 16.97, 17.19, 17.4, 17.62, 17.83, 18.05, 18.26],
  'z2:20.19': [20.36, 20.58, 21.24, 21.48, 21.73],
  'z3:0.27': [0.44, 1.38, 1.6, 2.34, 2.54, 2.75, 2.95, 3.15, 3.35, 3.56, 4.38, 4.62, 4.86, 5.1, 5.34, 5.58, 5.82],
  'z3:7.45': [7.62, 7.83, 8.04, 8.26, 8.82, 9.08, 9.85, 10.07, 10.29, 10.52, 10.74, 10.96, 11.18],
  'z3:12.81': [12.98, 13.17, 13.37, 13.57, 13.77, 13.97, 14.17, 14.37],
  'z3:15.96': [16.12, 16.34, 16.56, 16.78, 17, 17.22, 17.44, 17.66, 18.72, 18.96, 19.19, 19.43, 19.67, 19.9, 20.14, 20.38, 20.61, 20.85, 21.7, 21.91, 22.12, 22.33, 22.54, 22.74],
  'z3:24.12': [24.36, 24.53, 25.2, 25.4, 25.61, 25.81, 26.02, 26.22, 26.43, 26.63],
  'z3:28.23': [28.4, 29.37, 29.63],
  'z4:0.36': [0.52, 0.77, 1.02, 1.66, 1.88, 2.09, 2.3, 2.51, 2.72, 2.93, 3.14, 3.99, 4.2, 4.41, 4.62, 4.83, 5.04, 5.25, 5.46, 5.67],
  'z4:6.58': [6.74, 6.97, 7.19, 7.41, 7.63, 7.85, 8.07, 8.29, 8.51, 8.73, 9.45, 9.65, 9.86, 10.06, 10.27, 10.47, 10.67, 10.88, 11.08, 11.29, 11.49],
  'z4:12.39': [12.56, 12.76, 12.97, 13.18, 13.39, 13.6, 13.81, 14.02, 14.76, 14.99, 15.23, 15.46, 15.7, 15.94, 16.18, 16.41, 16.65]
};

const CLOSE = Buffer.from('</script>');
const DECK = '<script id="deckenc"';

const CSS = '.shp{scroll-margin-top:calc(var(--hh,0px) + 12px)}.shv audio{display:block;width:100%;max-width:640px;height:48px;margin:0 auto}'
  + '@media(min-width:900px){.shp.pres{display:block!important}'
  + '.shp.pres>.shstick{position:sticky!important;top:0!important;background:#f4f9ff!important;padding:8px 120px 8px 0!important}}'
  + '@media(max-width:899px){.shp.pres .shstick{padding-top:58px!important}}';

const PAIRS = [
  ['.wg{display:inline-flex;align-items:flex-end;flex-wrap:nowrap}', `${CSS}.wg{display:inline-flex;align-items:flex-end;flex-wrap:nowrap}`],
  ['function vidUrl(k){', `const VOICE=${JSON.stringify(VOICE)},voiceOf=k=>B64[VOICE[k]]?VOICE[k]:k;function vidUrl(k){return audioEl(voiceOf(k)).src;`],
  ['const WT={};', `const WT=${JSON.stringify(CHAR_TIMES)};`],
  ['l.c[0]===u.vid', 'l.c[0]===voiceOf(u.vid)'],
  ['document.querySelector(`.spkc[data-u="${b.dataset.jump}"]`)', 'document.querySelector(`.shp[data-u="${b.dataset.jump}"]`)'],
  ['Bật “Nghe &amp; đọc theo cả bài”', 'Bật “🗣️ Đọc theo”'],
  ['<video controls playsinline webkit-playsinline="true" x5-playsinline="true" preload="metadata" data-vk="${u.vid}" poster="${PS[u.vid]||\'\'}" src="${vidUrl(u.vid)}"></video>',
    '<audio controls controlslist="nodownload" preload="metadata" data-vk="${voiceOf(u.vid)}" src="${vidUrl(u.vid)}"></audio>'],
  ["const v=card.querySelector('video');", "const v=card.querySelector('audio');"],
  ["const v=c.querySelector('video');", "const v=c.querySelector('audio');"],
  // Trước câu đầu có 3-18 giây lặng (lúc video hiện từ khoá): bấm nghe là vào câu đầu luôn.
  ["v.addEventListener('play',()=>{v.playbackRate=st.rate;",
    "v.addEventListener('play',()=>{if(lines.length&&v.currentTime<lines[0].s-.5)v.currentTime=Math.max(0,lines[0].s-.3);v.playbackRate=st.rate;"],
  // Trình phát không mở được kiểu thường thì thử lại bằng cách nhúng thẳng.
  ["if(!k||!VB[k])", "if(!k||!B64[k])"],
  ["v.src='data:video/mp4;base64,'+VB[k]", "v.src='data:audio/mpeg;base64,'+B64[k]"],
  ["v.tagName==='VIDEO'&&v.dataset.vk", "v.tagName==='AUDIO'&&v.dataset.vk"],
  ['App này chưa phát được video.', 'App này chưa phát được giọng đọc.'],
  ['(nút ⋯ → Mở bằng trình duyệt) để xem video.', '(nút ⋯ → Mở bằng trình duyệt) để nghe.'],
  ['title:`Video ${n} · Bài khóa', 'title:`Bài khóa'],
  ['Xem video, đọc theo từng đoạn', 'Nghe và đọc theo từng đoạn'],
  ['Xem video, nghe từng câu', 'Nghe từng câu'],
  ["u.vid?'🎬':'📝'", "u.vid?'🎧':'📝'"],
  ['<h2>🎬 ${u.title}', '<h2>🎧 ${u.title}'],
  ['video tạm dừng sau mỗi câu', 'giọng đọc tạm dừng sau mỗi câu'],
  ['video chạy liền một mạch', 'giọng đọc chạy liền một mạch'],
  ['câu ví dụ lấy từ video thì dùng giọng trong video', 'câu ví dụ lấy từ bài khóa thì dùng giọng đọc bài khóa'],
  ['câu ví dụ lấy từ video dùng giọng trong video', 'câu ví dụ lấy từ bài khóa dùng giọng đọc bài khóa'],
  // Bỏ "Lỗi hay nhầm"; Luyện tập gộp thành một mục làm liền một mạch, chấm theo kỹ năng (xem hsk2Practice.client.js).
  [",['err','⚠️','Lỗi hay nhầm']", ''],
  ["['quiz','📝','Bài kiểm tra'],['weak','🔍','Lỗi hay nhầm']", "['quiz','📝','Đề 1'],['quiz2','📝','Đề 2']"],
  ['quiz:vQuiz,', 'quiz:()=>window.__hskQuiz?window.__hskQuiz(1):vQuiz(),quiz2:()=>window.__hskQuiz?window.__hskQuiz(2):vQuiz(),'],
  ["practice:[['lis','🎧','1 · Nghe – chọn'],['cloze','✅','2 · Điền từ'],['tf','⌨️','3 · Đánh máy dịch'],['order','🔤','4 · Sắp xếp câu'],['match','🔗','5 · Ghép từ']]",
    "practice:[['flow','🎯','Luyện tập']]"],
  ['lis:vLis,', 'flow:()=>(window.__hskFlow||vLis)(),lis:vLis,'],
  ["style.display=SUBS[S.main].length?'flex':'none'", "style.display=SUBS[S.main].length>1?'flex':'none'"],
  // Chỗ đang học đã ghi từ trước có thể là mục vừa bỏ: về mục đầu.
  ['function render(){', 'function render(){if(SUBS[S.main][0]&&!SUBS[S.main].some(x=>x[0]===S.sub))S.sub=SUBS[S.main][0][0];'],
  [' <button class="btn2 alt" id="toWeak">🔍 Lỗi bạn hay nhầm</button>', ''],
  ["$('#toWeak').onclick=()=>go('test','weak');", ''],
  // Điểm bài đánh máy tính theo số câu thật (không phải lúc nào cũng 15).
  ['$(\'#rres\').innerHTML=`<div class="box ${total>=12?\'ok\':\'tip\'} res"><div class="big">${total}/15</div><p>${total>=14?\'Xuất sắc!\':total>=12?\'Rất tốt! Xem lại các câu sai ở trên.\':total>=8?',
    'const of=total/tr.items.length;$(\'#rres\').innerHTML=`<div class="box ${of>=.8?\'ok\':\'tip\'} res"><div class="big">${total}/${tr.items.length}</div><p>${of>=.93?\'Xuất sắc!\':of>=.8?\'Rất tốt! Xem lại các câu sai ở trên.\':of>=.53?'],
  ['$(\'#tres\').innerHTML=`<div class="box ${total>=12?\'ok\':\'tip\'} res"><div class="big">${total}/15</div><p>${total>=14?\'Xuất sắc!\':total>=12?\'Rất tốt! Xem lại các câu sai ở trên.\':total>=8?',
    'const of=total/(tp.A.length+tp.B.length);$(\'#tres\').innerHTML=`<div class="box ${of>=.8?\'ok\':\'tip\'} res"><div class="big">${total}/${tp.A.length+tp.B.length}</div><p>${of>=.93?\'Xuất sắc!\':of>=.8?\'Rất tốt! Xem lại các câu sai ở trên.\':of>=.53?'],
  ['Nghe và gõ lại (10 câu)', 'Nghe và gõ lại (${tp.A.length} câu)'],
  ['Dịch sang tiếng Trung (5 câu)', 'Dịch sang tiếng Trung (${tp.B.length} câu)'],
  ['CÂU ${i+11}', 'CÂU ${i+1+tp.A.length}'],
  ['const pool=pick(quizPool(),10);', 'const pool=window.__hskFlow?shuffle(quizPool()):pick(quizPool(),10);'],
  // Sắp xếp câu: sai 2 lần thì cho xem đáp án.
  ['const P=shuffle(LV.ORDER);', 'const P=shuffle(LV.ORDER),miss=P.map(()=>0);'],
  ['const ok=got===P[i][1];', 'const ok=got===P[i][1];if(!ok)miss[i]++;'],
  ["'✗ Chưa đúng, thử lại nhé.'", "(miss[i]>1?`✗ Chưa đúng. Đáp án: <span class=\"hz\" style=\"font-size:1.3rem\">${q[1]}</span><br><span class=\"py\">${q[2]}</span>`:'✗ Chưa đúng, thử lại nhé.')"],
  // Điểm cao nhất tính cả bài Kiểm tra; ghi tên mới vì số cũ là của bài 10 câu trắc nghiệm.
  ["const best=store('best'),N=", "const best=store('bestAll'),N="],
  ['<b>${best}/${N}</b>', '<b>${best}</b>'],
  ["if(!best||n>best)store('best',n);", "{const all=n+(tp&&tp.done?tp.sc:0);if(!best||all>best)store('bestAll',all);}"],
  ['total+=sc;rec(tag,sc===1);', 'total+=sc;q.sc=sc;q.u=u;rec(tag,sc===1);'],
  // Kiểm tra: không gợi ý pinyin, làm xong hết mới biết đúng sai.
  [' <button class="btn2 alt" data-tpy="${i}">💡 Gợi ý pinyin</button>', ''],
  ['qz.i++;beep(ok);vQuiz();', 'qz.i++;vQuiz();'],
  ['<div class="prog"><i style="width:${qz.i/N*100}%"></i></div><span class="sc streak">🔥 ${streak}</span>', '<div class="prog"><i style="width:${qz.i/N*100}%"></i></div>'],
  // Luyện tập: số thứ tự đã có trên thanh "Dạng 1/5".
  ['🎧 Luyện 1 · Nghe – chọn', '🎧 Nghe và chọn'], ['✅ Luyện 2 · Điền từ', '✅ Điền từ'], ['⌨️ Luyện 3 · Đánh máy: dịch', '⌨️ Dịch'],
  ['🔤 Luyện 4 · Sắp xếp', '🔤 Sắp xếp'], ['🔗 Luyện 5 · Ghép chữ', '🔗 Ghép chữ'],
  ['<div class="big">${n}/${N}</div><p>${msg}</p>${tp&&tp.done?`<p style="font-weight:800;color:#1d4ed8">Nghe gõ & Dịch: ${tp.sc}/15 · Tổng: ${n+tp.sc}/${N+15}</p>`:\'\'}',
    '<div class="big">${tp&&tp.done?`${n+tp.sc}/${N+tp.A.length+tp.B.length}`:`${n}/${N}`}</div>${window.__hskSkills?window.__hskSkills():`<p>${msg}</p>`}']
].map((pair) => pair.map((s) => Buffer.from(s)));

/**
 * Lúc gửi bài: bỏ ruột các khối video, ảnh bìa video và "Bài giảng" khi dữ liệu chảy qua, nên các khối này
 * không đi tiếp, cũng không nằm lại trong bộ nhớ.
 * deckUrl: nơi lấy "Bài giảng". Code có sẵn trong file chỉ gọi địa chỉ này sau khi mật khẩu đúng.
 */
function emptyBlocks(deckUrl) {
  return scanBlocks([
    { mark: '<script id="pst"', body: '{}' },
    { mark: '<script id="vids"', body: '{}' },
    ...(deckUrl ? [{ mark: DECK, body: '', attr: ` data-src="${deckUrl}"` }] : [])
  ]);
}
/** Ngược lại: chỉ lấy ruột khối "Bài giảng" (vẫn ở dạng mã hoá). */
const deckOnly = () => scanBlocks([{ mark: DECK, body: '' }], true);

function scanBlocks(blocks, takeBody = false) {
  const marks = blocks.map((b) => ({ ...b, mark: Buffer.from(b.mark) }));
  const keepMax = Math.max(...marks.map((b) => b.mark.length)) - 1;
  let tail = Buffer.alloc(0);
  let inside = false;
  return new Transform({
    transform(chunk, enc, cb) {
      let buf = tail.length ? Buffer.concat([tail, chunk]) : chunk;
      const out = [];
      const pass = (b) => { if (!takeBody) out.push(b); };
      for (;;) {
        if (inside) {
          const end = buf.indexOf(CLOSE);
          const upTo = end < 0 ? Math.max(0, buf.length - CLOSE.length + 1) : end;
          if (takeBody) out.push(buf.subarray(0, upTo));
          buf = buf.subarray(upTo);
          if (end < 0) break;
          inside = false;
        }
        const next = marks.map((b) => ({ ...b, at: buf.indexOf(b.mark) })).filter((b) => b.at >= 0).sort((x, y) => x.at - y.at)[0];
        if (!next) {
          const keep = Math.min(buf.length, keepMax);
          pass(buf.subarray(0, buf.length - keep));
          buf = buf.subarray(buf.length - keep);
          break;
        }
        const attrs = next.at + next.mark.length;
        const open = buf.indexOf('>', attrs);
        if (open < 0) { pass(buf.subarray(0, next.at)); buf = buf.subarray(next.at); break; } // chờ hết thẻ mở
        pass(buf.subarray(0, attrs));
        pass(Buffer.from(next.attr || ''));
        pass(buf.subarray(attrs, open + 1));
        pass(Buffer.from(next.body));
        buf = buf.subarray(open + 1);
        inside = true;
      }
      tail = Buffer.from(buf);
      cb(null, Buffer.concat(out));
    },
    flush(cb) { cb(null, takeBody ? null : tail); }
  });
}

module.exports = { dropsVideo, emptyBlocks, deckOnly, PAIRS };
