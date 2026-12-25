import path from 'path';

export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

/**
 * Accepted MIME types and the extension each one is stored with. The extension never comes
 * from the client's file name: a ".html" sent as "text/plain" is saved as ".txt".
 */
export const ALLOWED_UPLOADS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.ms-excel': '.xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'text/plain': '.txt',
  'text/csv': '.csv',
};

export function storedFileName(mimetype: string): string {
  const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  return `${unique}${ALLOWED_UPLOADS[mimetype]}`;
}

/**
 * The name shown and used on download. multer 1.x hands the original name over as latin1,
 * which garbles accents. When the extension does not match the accepted type, the right
 * one is appended, so the downloaded file never opens as something else.
 */
export function downloadName(name: string, mimetype: string): string {
  const decoded = Buffer.from(name, 'latin1').toString('utf8');
  const expected = ALLOWED_UPLOADS[mimetype];
  const lower = decoded.toLowerCase();
  const matches = lower.endsWith(expected) || (expected === '.jpg' && lower.endsWith('.jpeg'));

  return matches ? decoded : `${decoded}${expected}`;
}
