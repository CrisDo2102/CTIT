/** Imagery là tài nguyên trong repo, không dùng Google Sheets và không nhận upload qua HTTP. */
export type ImageryPhoto = {
  filename: string;
  title: string;
  url: string;
};

export type ImageryCategory = {
  name: string;
  slug: string;
  href: string;
  photos: ImageryPhoto[];
  cover: string | null;
};

const EXTENSIONS = /\.(?:jpe?g|png|webp|avif|gif)$/i;

/** Tên folder/file hiển thị đúng trên máy, bỏ qua tên ẩn và ký tự không an toàn. */
export function isSafeName(name: string): boolean {
  return name.length > 0 && !name.startsWith(".") && !/[\\/\u0000-\u001f\u007f]/.test(name);
}

export function isImageryFile(name: string): boolean {
  return isSafeName(name) && EXTENSIONS.test(name);
}

export function titleFromFilename(filename: string) {
  return filename.replace(EXTENSIONS, "").replace(/[_-]+/g, " ").trim() || filename;
}

/** URL-encode từng phần đường dẫn để hỗ trợ tên ảnh có dấu, dấu cách và dấu #. */
export function imageryPhotoUrl(category: string, filename: string): string {
  return `/images/Imagery/${encodeURIComponent(category)}/${encodeURIComponent(filename)}`;
}

