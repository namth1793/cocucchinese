/**
 * Đọc file sách ngay trên trình duyệt của admin (không tốn máy chủ):
 *  - ảnh bìa: trang 1 của PDF / ảnh lớn nhất của slide 1 trong PPTX / chính ảnh chụp sách
 *  - chữ + ảnh vài trang đầu: gửi cho AI viết bài giới thiệu.
 * Thư viện PDF/PPTX chỉ tải về khi cần (không làm nặng trang).
 */
const IMG_RE = /\.(jpe?g|png|webp|gif)$/i;
const MAX_BYTES = 250 * 1024 * 1024; // file quá lớn thì bỏ qua (máy yếu đọc không nổi)
const TEXT_PAGES = 14;
const MAX_TEXT = 14000;

export const extractKind = (name) => {
  if (/\.pdf$/i.test(name)) return 'pdf';
  if (/\.pptx$/i.test(name)) return 'pptx';
  if (IMG_RE.test(name)) return 'image';
  return '';
};

const toBlob = (canvas, quality = 0.86) => new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', quality));

/** Thu nhỏ ảnh (blob) về rộng tối đa maxW -> { blob, dataUrl } JPEG. */
async function shrink(blob, maxW, quality) {
  const bmp = await createImageBitmap(blob);
  const scale = Math.min(1, maxW / bmp.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close?.();
  return { blob: await toBlob(canvas, quality), dataUrl: canvas.toDataURL('image/jpeg', quality) };
}

async function readPdf(file) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')).default;
  }
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const doc = await task.promise;
  const render = async (n, width) => {
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: width / base.width });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, canvas, viewport }).promise;
    return canvas;
  };
  let text = '';
  for (let n = 1; n <= Math.min(doc.numPages, TEXT_PAGES) && text.length < MAX_TEXT; n += 1) {
    const tc = await (await doc.getPage(n)).getTextContent();
    text += `${tc.items.map((it) => it.str + (it.hasEOL ? '\n' : '')).join('')}\n`;
  }
  const coverCanvas = await render(1, 900);
  const cover = await toBlob(coverCanvas);
  // Sách scan (gần như không có chữ): gửi thêm ảnh vài trang đầu (thường có mục lục) để AI đọc.
  const images = [coverCanvas.toDataURL('image/jpeg', 0.7)];
  const scanned = text.replace(/\s/g, '').length < 400;
  for (let n = 2; scanned && n <= Math.min(doc.numPages, 4); n += 1) images.push((await render(n, 800)).toDataURL('image/jpeg', 0.7));
  const pages = doc.numPages;
  task.destroy();
  return { cover, images, text, pages };
}

async function readPptx(file) {
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(file);
  const slideNo = (p) => Number(p.match(/slide(\d+)\.xml$/)[1]);
  const slides = Object.keys(zip.files).filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p)).sort((a, b) => slideNo(a) - slideNo(b));
  /** Ảnh (png/jpg...) của 1 slide, lớn nhất trước. */
  const slideImages = async (slidePath) => {
    const rels = zip.file(slidePath.replace('slides/', 'slides/_rels/') + '.rels');
    if (!rels) return [];
    const xml = await rels.async('string');
    const targets = [...xml.matchAll(/Target="([^"]+)"/g)].map((m) => m[1])
      .filter((t) => /\.(png|jpe?g|gif|webp)$/i.test(t))
      .map((t) => `ppt/${t.replace(/^\.\.\//, '')}`);
    const files = [...new Set(targets)].map((t) => zip.file(t)).filter(Boolean);
    const sized = await Promise.all(files.map(async (f) => ({ f, size: (await f.async('uint8array')).length })));
    return sized.sort((a, b) => b.size - a.size).map((x) => x.f);
  };
  let text = '';
  for (const p of slides.slice(0, 40)) {
    if (text.length >= MAX_TEXT) break;
    const xml = await zip.file(p).async('string');
    const paras = xml.split(/<\/a:p>/).map((para) => [...para.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]).join('')).filter(Boolean);
    if (paras.length) text += `${paras.join('\n')}\n`;
  }
  text = text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
  const mime = (name) => (/\.png$/i.test(name) ? 'image/png' : /\.gif$/i.test(name) ? 'image/gif' : /\.webp$/i.test(name) ? 'image/webp' : 'image/jpeg');
  const asBlob = async (f) => new Blob([await f.async('uint8array')], { type: mime(f.name) });
  // Bìa: ảnh lớn nhất ở slide 1 (sách chụp/scan đặt vào slide), không có thì ảnh thu nhỏ PowerPoint tự lưu.
  const first = slides[0] ? await slideImages(slides[0]) : [];
  const thumb = zip.file('docProps/thumbnail.jpeg');
  const coverFile = first[0] || thumb;
  let cover = null;
  const images = [];
  if (coverFile) {
    const s = await shrink(await asBlob(coverFile), 900, 0.86);
    cover = s.blob;
    images.push((await shrink(s.blob, 800, 0.7)).dataUrl);
  }
  if (text.replace(/\s/g, '').length < 400) {
    for (const p of slides.slice(1, 4)) {
      const [img] = await slideImages(p);
      if (img) images.push((await shrink(await asBlob(img), 800, 0.7)).dataUrl);
    }
  }
  return { cover, images, text, pages: slides.length };
}

async function readImage(file) {
  const big = await shrink(file, 1200, 0.88);
  return { cover: big.blob, images: [(await shrink(file, 900, 0.75)).dataUrl], text: '', pages: 0 };
}

/**
 * Trả { kind, cover: Blob|null, images: [dataUrl], text, pages } hoặc null nếu loại file không đọc được.
 * Lỗi (file hỏng, có mật khẩu...) -> ném lỗi, nơi gọi tự báo.
 */
export async function extractBook(file) {
  const kind = extractKind(file.name);
  if (!kind || file.size > MAX_BYTES) return null;
  const r = kind === 'pdf' ? await readPdf(file) : kind === 'pptx' ? await readPptx(file) : await readImage(file);
  return { kind, ...r, text: r.text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX_TEXT) };
}

/**
 * Ảnh N trang đầu để khách đọc thử (sách có bản quyền): PDF dựng từng trang, PPTX lấy ảnh lớn nhất
 * của từng slide, ảnh chụp sách dùng chính ảnh đó. Trả [Blob JPEG] (rỗng nếu không đọc được).
 */
export async function extractPreview(file, count = 10) {
  const kind = extractKind(file.name);
  const n = Math.max(1, Math.min(30, count));
  if (!kind || file.size > MAX_BYTES) return [];
  if (kind === 'image') return [(await shrink(file, 1400, 0.85)).blob];
  if (kind === 'pdf') {
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')).default;
    }
    const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
    const doc = await task.promise;
    const out = [];
    for (let p = 1; p <= Math.min(doc.numPages, n); p += 1) {
      const page = await doc.getPage(p);
      const viewport = page.getViewport({ scale: 1200 / page.getViewport({ scale: 1 }).width });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, canvas, viewport }).promise;
      out.push(await toBlob(canvas, 0.82));
    }
    task.destroy();
    return out;
  }
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(file);
  const slideNo = (p) => Number(p.match(/slide(\d+)\.xml$/)[1]);
  const slides = Object.keys(zip.files).filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p)).sort((a, b) => slideNo(a) - slideNo(b));
  const out = [];
  for (const sp of slides.slice(0, n)) {
    const rels = zip.file(sp.replace('slides/', 'slides/_rels/') + '.rels');
    if (!rels) continue;
    const targets = [...(await rels.async('string')).matchAll(/Target="([^"]+\.(?:png|jpe?g|gif|webp))"/gi)].map((m) => `ppt/${m[1].replace(/^\.\.\//, '')}`);
    let best = null;
    for (const t of new Set(targets)) {
      const f = zip.file(t);
      if (!f) continue;
      const data = await f.async('uint8array');
      if (!best || data.length > best.length) best = data;
    }
    if (best) out.push((await shrink(new Blob([best]), 1400, 0.85)).blob);
  }
  return out;
}
