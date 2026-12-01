const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command, DeleteObjectsCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const client = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
  }
});

const MEDIA_BUCKET = process.env.R2_BUCKET_MEDIA;
const SLIDES_BUCKET = process.env.R2_BUCKET_SLIDES;
// Domain public (custom domain hoặc pub-xxxx.r2.dev) đã bật Public Access cho bucket media
const MEDIA_PUBLIC_BASE = (process.env.R2_MEDIA_PUBLIC_URL || '').replace(/\/$/, '');
const SLIDE_URL_TTL_SECONDS = parseInt(process.env.R2_SLIDE_URL_TTL || '90', 10);

function safeExt(originalname) {
  return path.extname(originalname || '') || '';
}

function randomName(prefix, originalname) {
  return `${prefix}${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt(originalname)}`;
}

/**
 * Lưu trên Cloudflare R2 (tương thích S3, KHÔNG tính phí băng thông ra) - dùng
 * khi đã khai báo đủ biến môi trường R2_*. Ảnh minh hoạ lưu ở bucket public,
 * phục vụ trực tiếp qua CDN. Trang PPT lưu ở bucket riêng (private), chỉ truy
 * cập được qua URL ký (presigned) sống ngắn hạn do server phát hành sau khi
 * đã xác thực JWT + phiên đăng nhập - giữ nguyên mức bảo mật như bản local.
 */
async function saveMedia(buffer, originalname, mimetype) {
  const key = randomName('media/', originalname);
  await client.send(new PutObjectCommand({
    Bucket: MEDIA_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: mimetype,
    CacheControl: 'public, max-age=31536000, immutable'
  }));
  return { url: `${MEDIA_PUBLIC_BASE}/${key}`, key };
}

/**
 * File lớn (đề thi thử tự chứa HTML/CSS/JS, có thể tới hàng trăm MB) - nhận
 * đường dẫn file tạm trên đĩa và stream thẳng lên R2 (bucket media, công khai
 * qua CDN), tránh giữ hết trong RAM như saveMedia.
 */
async function saveExamFile(tmpFilePath, originalname, mimetype) {
  const key = randomName('media/exam-', originalname);
  await client.send(new PutObjectCommand({
    Bucket: MEDIA_BUCKET,
    Key: key,
    Body: fs.createReadStream(tmpFilePath),
    ContentType: mimetype || 'text/html; charset=utf-8',
    ContentLength: fs.statSync(tmpFilePath).size,
    CacheControl: 'public, max-age=31536000, immutable'
  }));
  return { url: `${MEDIA_PUBLIC_BASE}/${key}` };
}

/** File đính kèm bài học (audio, tài liệu) - bucket media (công khai qua CDN), giống ảnh minh hoạ. */
async function saveFile(tmpFilePath, originalname, mimetype) {
  const key = randomName('media/file-', originalname);
  await client.send(new PutObjectCommand({
    Bucket: MEDIA_BUCKET,
    Key: key,
    Body: fs.createReadStream(tmpFilePath),
    ContentType: mimetype || 'application/octet-stream',
    ContentLength: fs.statSync(tmpFilePath).size,
    CacheControl: 'public, max-age=31536000, immutable'
  }));
  return { url: `${MEDIA_PUBLIC_BASE}/${key}` };
}

/**
 * Bài học HTML - lưu ở bucket slide (private) như trang PPT, chỉ xem được qua
 * URL ký ngắn hạn do server phát hành sau khi kiểm tra token + quyền khoá học.
 */
async function saveHtmlPage(pageId, tmpFilePath, originalname) {
  const filename = randomName('page-', originalname || 'bai-hoc.html');
  await client.send(new PutObjectCommand({
    Bucket: SLIDES_BUCKET,
    Key: `html/${pageId}/${filename}`,
    Body: fs.createReadStream(tmpFilePath),
    ContentType: 'text/html; charset=utf-8',
    ContentLength: fs.statSync(tmpFilePath).size
  }));
  return { key: filename };
}

async function sendHtmlPage(res, pageId, key) {
  const url = await getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: SLIDES_BUCKET,
      Key: `html/${pageId}/${key}`,
      ResponseContentType: 'text/html; charset=utf-8',
      ResponseCacheControl: 'no-store'
    }),
    { expiresIn: SLIDE_URL_TTL_SECONDS }
  );
  res.set('Cache-Control', 'no-store');
  res.redirect(302, url);
  return true;
}

/** Luồng đọc file HTML - dùng khi cần nối thêm nội dung lúc phục vụ. */
async function openHtmlPage(pageId, key) {
  try {
    return (await client.send(new GetObjectCommand({ Bucket: SLIDES_BUCKET, Key: `html/${pageId}/${key}` }))).Body;
  } catch (e) {
    if (e.name === 'NoSuchKey') return null;
    throw e;
  }
}

async function deleteHtmlPage(pageId, key) {
  if (key) {
    await client.send(new DeleteObjectsCommand({ Bucket: SLIDES_BUCKET, Delete: { Objects: [{ Key: `html/${pageId}/${key}` }] } }));
    return;
  }
  const list = await client.send(new ListObjectsV2Command({ Bucket: SLIDES_BUCKET, Prefix: `html/${pageId}/` }));
  const objects = (list.Contents || []).map((o) => ({ Key: o.Key }));
  if (objects.length > 0) await client.send(new DeleteObjectsCommand({ Bucket: SLIDES_BUCKET, Delete: { Objects: objects } }));
}

async function saveSlidePage(slideId, buffer, originalname, mimetype) {
  const filename = randomName('page-', originalname);
  await client.send(new PutObjectCommand({
    Bucket: SLIDES_BUCKET,
    Key: `slides/${slideId}/${filename}`,
    Body: buffer,
    ContentType: mimetype
  }));
  return { key: filename };
}

/** Chuyển hướng (302) sang URL ký ngắn hạn - trình duyệt tải trực tiếp từ R2/CDN, không qua Node. */
async function sendSlidePage(res, slideId, key) {
  const url = await getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: SLIDES_BUCKET, Key: `slides/${slideId}/${key}` }),
    { expiresIn: SLIDE_URL_TTL_SECONDS }
  );
  res.set('Cache-Control', 'no-store');
  res.redirect(302, url);
  return true;
}

/**
 * File PowerPoint/tài liệu gốc của bộ bài giảng - lưu ở bucket slide (private),
 * chỉ giáo viên/admin tải lên và tải về được qua URL ký ngắn hạn (route tự
 * kiểm tra role trước khi phát hành). Mỗi bộ bài giảng chỉ giữ 1 file gốc.
 * Nhận đường dẫn file tạm trên đĩa (route tự xoá sau khi gọi xong) và stream
 * thẳng lên R2 - file gốc có thể tới 500MB, tránh giữ hết trong bộ nhớ.
 */
async function saveSlideSource(slideId, tmpFilePath, originalname, mimetype) {
  const filename = `source${safeExt(originalname)}`;
  await client.send(new PutObjectCommand({
    Bucket: SLIDES_BUCKET,
    Key: `slides/${slideId}/${filename}`,
    Body: fs.createReadStream(tmpFilePath),
    ContentType: mimetype,
    ContentLength: fs.statSync(tmpFilePath).size
  }));
  return { fileName: filename };
}

async function sendSlideSource(res, slideId, fileName, downloadName) {
  const url = await getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: SLIDES_BUCKET,
      Key: `slides/${slideId}/${fileName}`,
      ResponseContentDisposition: `attachment; filename="${encodeURIComponent(downloadName || fileName)}"`
    }),
    { expiresIn: SLIDE_URL_TTL_SECONDS }
  );
  res.set('Cache-Control', 'no-store');
  res.redirect(302, url);
  return true;
}

/** Xoá toàn bộ object (trang ảnh + file gốc) của 1 bộ bài giảng trên R2 - dùng khi admin xoá deck để tải lại từ đầu. */
async function deleteSlideDeck(slideId) {
  const prefix = `slides/${slideId}/`;
  let continuationToken;
  do {
    const list = await client.send(new ListObjectsV2Command({
      Bucket: SLIDES_BUCKET, Prefix: prefix, ContinuationToken: continuationToken
    }));
    const objects = (list.Contents || []).map((o) => ({ Key: o.Key }));
    if (objects.length > 0) {
      await client.send(new DeleteObjectsCommand({ Bucket: SLIDES_BUCKET, Delete: { Objects: objects } }));
    }
    continuationToken = list.IsTruncated ? list.NextContinuationToken : undefined;
  } while (continuationToken);
}

// Bucket media đã công khai qua CDN nên ảnh bìa dùng chung cách lưu với ảnh minh hoạ.
const saveCover = saveMedia;

module.exports = { mode: 'r2', saveMedia, saveCover, saveExamFile, saveFile, saveHtmlPage, sendHtmlPage, openHtmlPage, deleteHtmlPage, saveSlidePage, sendSlidePage, saveSlideSource, sendSlideSource, deleteSlideDeck };
