/**
 * Vẽ ảnh đại diện 1200x630 cho bài viết trong data/dailyPosts/<ngày>.js (đọc trường `art` của từng bài).
 * Dùng: node scripts/postCover.js 2026-12-23   -> ghi vào seed-assets/posts/<cover>
 */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

const ROOT = path.join(__dirname, '..');
const KIT = path.join(ROOT, 'seed-assets', 'lesson-cover-kit');
[['nunito-900.ttf', 'Nunito900'], ['nunito-700.ttf', 'Nunito700'], ['noto-sc-700.ttf', 'NotoSC']]
  .forEach(([f, n]) => GlobalFonts.registerFromPath(path.join(KIT, f), n));

async function draw({ badge, title, sub, hanzi }) {
  const c = createCanvas(1200, 630);
  const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, 1200, 630);
  bg.addColorStop(0, '#DC2626'); bg.addColorStop(1, '#991B1B');
  x.fillStyle = bg; x.fillRect(0, 0, 1200, 630);
  x.fillStyle = 'rgba(255,255,255,.2)'; x.font = '330px NotoSC'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(hanzi, 1030, 320);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(60, 60, 800, 510, 36); x.fill();
  const logo = await loadImage(path.join(ROOT, '..', 'frontend', 'public', 'logo.png'));
  const h = 90; x.drawImage(logo, 100, 88, (logo.width / logo.height) * h, h);
  x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.font = '28px Nunito700';
  const w = x.measureText(badge).width;
  x.fillStyle = '#FEE2E2'; x.beginPath(); x.roundRect(100, 205, w + 40, 50, 25); x.fill();
  x.fillStyle = '#B91C1C'; x.fillText(badge, 120, 240);
  let size = 82;
  do { size -= 2; x.font = `${size}px Nunito900, NotoSC`; } while (Math.max(...title.map((t) => x.measureText(t).width)) > 715);
  x.fillStyle = '#1F2937';
  title.forEach((t, i) => x.fillText(t, 100, 345 + i * (size + 12)));
  x.font = '32px Nunito700'; x.fillStyle = '#4B5563'; x.fillText(sub, 100, 490);
  x.font = '26px Nunito700'; x.fillStyle = '#B91C1C'; x.fillText('hsk360.com.vn', 100, 540);
  return c.toBuffer('image/jpeg', 88);
}

(async () => {
  const { posts } = require(path.join(ROOT, 'src', 'data', 'dailyPosts', `${process.argv[2]}.js`));
  for (const p of posts) {
    fs.writeFileSync(path.join(ROOT, 'seed-assets', 'posts', p.cover), await draw(p.art));
    console.log('Đã vẽ', p.cover);
  }
})();
