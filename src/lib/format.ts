export const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.xlsx', '.jpg', '.jpeg'] as const;

export type FileExtensionType = 'pdf' | 'docx' | 'xlsx' | 'image' | 'other';

export function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.');
  if (lastDot === -1) return '';
  return fileName.slice(lastDot).toLowerCase();
}

export function isAllowedFileExtension(fileName: string): boolean {
  const ext = getFileExtension(fileName);
  return (ALLOWED_EXTENSIONS as readonly string[]).includes(ext);
}

export function getFileTypeCategory(fileName: string, mimeType?: string | null): FileExtensionType {
  const ext = getFileExtension(fileName);
  if (ext === '.pdf' || mimeType === 'application/pdf') return 'pdf';
  if (
    ext === '.docx' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return 'docx';
  }
  if (
    ext === '.xlsx' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ) {
    return 'xlsx';
  }
  if (ext === '.jpg' || ext === '.jpeg' || (mimeType && mimeType.startsWith('image/'))) {
    return 'image';
  }
  return 'other';
}

export function sanitizeStorageSegment(segment: string): string {
  return segment
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9._-]/g, '');
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 100 ? 1 : 2)} MB`;
}

export function formatDateTime(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function buildStoragePath(
  bucketName: string,
  folderName: string | null,
  originalFileName: string,
  timestamp: number = Date.now(),
): string {
  const safeBucket = sanitizeStorageSegment(bucketName) || 'bucket';
  const safeFolder = folderName ? sanitizeStorageSegment(folderName) || 'folder' : 'root';
  const safeFile = sanitizeStorageSegment(originalFileName) || `file_${timestamp}`;
  return `${safeBucket}/${safeFolder}/${timestamp}_${safeFile}`;
}
