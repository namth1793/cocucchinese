const fmt = (n) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });

/** "38/40", "85 điểm" hoặc "Không có điểm" (bài lưu thủ công, file không hiện điểm). */
export function scoreText({ score, max }) {
  if (score === null || score === undefined) return 'Không có điểm';
  return max ? `${fmt(score)}/${fmt(max)}` : `${fmt(score)} điểm`;
}

export const formatTime = (iso) => new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
