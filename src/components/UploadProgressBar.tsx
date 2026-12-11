import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { formatBytes } from '../lib/format';
import type { UploadQueueItem } from '../types/storage';

interface UploadProgressBarProps {
  items: UploadQueueItem[];
  onDismiss: () => void;
}

export function UploadProgressBar({ items, onDismiss }: UploadProgressBarProps) {
  if (items.length === 0) return null;

  const totalCount = items.length;
  const completedCount = items.filter(
    (item) => item.status === 'success' || item.status === 'error',
  ).length;
  const errorCount = items.filter((item) => item.status === 'error').length;
  const isUploading = items.some(
    (item) => item.status === 'pending' || item.status === 'uploading',
  );
  const overallPercent =
    totalCount === 0
      ? 0
      : Math.round(items.reduce((acc, item) => acc + item.progress, 0) / totalCount);

  return (
    <section
      aria-label="Progres unggah file"
      className="rounded-xl border border-slate-200 bg-white p-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {isUploading ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#0F766E]" />
            ) : errorCount > 0 ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
            )}
            <p className="text-sm font-semibold text-slate-900">
              {isUploading
                ? `Mengunggah ${completedCount} dari ${totalCount} file...`
                : `Unggahan selesai (${totalCount - errorCount} berhasil${
                    errorCount > 0 ? `, ${errorCount} gagal` : ''
                  })`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
            {overallPercent}%
          </span>
          {!isUploading && (
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup ringkasan unggah"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full transition-all duration-200 ${
            errorCount > 0 && !isUploading ? 'bg-amber-500' : 'bg-[#0F766E]'
          }`}
          style={{ width: `${overallPercent}%` }}
        />
      </div>

      <ul className="mt-3 max-h-40 divide-y divide-slate-100 overflow-y-auto">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 py-2 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              {item.status === 'uploading' || item.status === 'pending' ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#0F766E]" />
              ) : item.status === 'success' ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" />
              )}
              <span className="truncate font-medium text-slate-800">{item.fileName}</span>
              <span className="text-slate-400">·</span>
              <span className="shrink-0 font-mono text-slate-500 tabular-nums">
                {formatBytes(item.sizeBytes)}
              </span>
            </div>

            <span
              className={`shrink-0 font-medium ${
                item.status === 'error'
                  ? 'text-red-600'
                  : item.status === 'success'
                    ? 'text-[#15803D]'
                    : 'text-slate-500'
              }`}
            >
              {item.status === 'error'
                ? item.errorMessage || 'Gagal'
                : item.status === 'success'
                  ? 'Selesai'
                  : item.status === 'uploading'
                    ? 'Mengunggah...'
                    : 'Menunggu'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
