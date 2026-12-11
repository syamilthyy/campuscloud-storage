export interface BucketRecord {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface FolderRecord {
  id: string;
  bucket_id: string;
  name: string;
  created_at: string;
}

export interface FileRecord {
  id: string;
  bucket_id: string;
  folder_id: string | null;
  name: string;
  size_bytes: number;
  mime_type: string | null;
  storage_path: string;
  public_url: string;
  created_at: string;
}

export type SortField = 'name' | 'size_bytes' | 'created_at';
export type SortDirection = 'asc' | 'desc';
export type ViewMode = 'table' | 'grid';

export type UploadItemStatus = 'pending' | 'uploading' | 'success' | 'error';

export interface UploadQueueItem {
  id: string;
  file: File;
  fileName: string;
  sizeBytes: number;
  status: UploadItemStatus;
  progress: number;
  errorMessage?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
