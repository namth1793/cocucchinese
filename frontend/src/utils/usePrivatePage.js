import { useEffect } from 'react';

/** Trang mở bằng đường dẫn bí mật: đặt tiêu đề và báo Google không lập chỉ mục. */
export function usePrivatePage(title) {
  useEffect(() => {
    document.title = `${title} | HSK 360`;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [title]);
}
