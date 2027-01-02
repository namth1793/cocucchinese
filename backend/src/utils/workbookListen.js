const fs = require('fs');
const path = require('path');
const PAGES = require('../data/workbookListen.json');

/**
 * Trình nghe mới cho 15 file "Sách bài tập HSK 2" (workbookListen.client.js). File gốc trên ổ đĩa không bị sửa.
 * data/workbookListen.json: mã file -> phiên bản, độ dài file nghe, giây đầu/cuối từng câu thoại (lần đọc thứ nhất),
 * đo theo chỗ lặng trong giọng đọc. Giây chỉ đúng với đúng bản ghi âm đó, nên file mới tải lên vẫn có trình nghe
 * nhưng không có hàng "Nghe từng câu thoại" cho tới khi đo lại.
 */
const CLIENT = fs.readFileSync(path.join(__dirname, 'workbookListen.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Hai chỗ trong code của file: cuối trình nghe cũ, và hàm lật trang.
const ABAR = "function abar(a,b,key,lbl){return h('div',{class:'abar'},abtn(key,lbl,a,b),abtn('all','🎧 Nghe cả bài',0,null));}";
const GO = ["function go(i){if(AUS.key!=='all')pauseAU();", "render();window.scrollTo(0,0);}"];
const GO_BODY = 'st.page=Math.max(0,Math.min(P.length-1,i));';

/** Các cặp [đoạn cũ, đoạn mới] cho file này; null = không phải file trong danh sách. */
function listenPairs(page, version) {
  const info = page && PAGES[page.id];
  if (!info) return null;
  const data = info.v === version ? { dur: info.dur, s: info.s } : {};
  return [
    [ABAR, CLIENT.replace('__DATA__', () => JSON.stringify(data))],
    [GO[0] + GO_BODY + GO[1], `function go(i){var from=st.page;if(AUS.key!=='all')pauseAU();${GO_BODY}${GO[1].slice(0, -1)}afterGo(from);}`]
  ].map((pair) => pair.map((s) => Buffer.from(s)));
}

module.exports = { listenPairs };
