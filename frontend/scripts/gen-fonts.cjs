const fs = require('fs'), path = require('path');
const root = process.argv[2];
const srcs = [
  ['@fontsource-variable/noto-serif-sc/index.css', 'Noto Serif SC'],
  ['@fontsource-variable/noto-sans-sc/index.css', 'Noto Sans SC'],
  ['@fontsource-variable/plus-jakarta-sans/index.css', 'Plus Jakarta Sans'],
  ['@fontsource-variable/fraunces/opsz.css', 'Fraunces'],
  ['@fontsource-variable/fraunces/opsz-italic.css', 'Fraunces'],
];
let out = '/* Tự sinh từ gói @fontsource-variable: đổi tên family về tên gốc (giống Google Fonts trước đây)\n   để tự host font, không tải từ fonts.googleapis.com. Sinh lại: node scripts/gen-fonts.cjs . */\n';
for (const [rel, name] of srcs) {
  const file = path.join(root, 'node_modules', rel);
  const dir = path.posix.dirname('../../node_modules/' + rel);
  let css = fs.readFileSync(file, 'utf8');
  css = css.replace(/font-family:\s*'[^']+';/g, `font-family: '${name}';`)
           .replace(/url\(\.\/files\//g, `url(${dir}/files/`)
           .replace(/^\/\*.*?\*\/\s*/gms, '');
  out += `\n/* ${rel} */\n` + css.trim() + '\n';
}
fs.writeFileSync(path.join(root, 'src/styles/fonts.css'), out);
