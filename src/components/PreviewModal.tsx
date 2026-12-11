import { useState } from 'react';
import { Download, ExternalLink, FileWarning, X } from 'lucide-react';
import { formatBytes, formatDateTime, getFileTypeCategory } from '../lib/format';
import type { FileRecord } from '../types/storage';
import { FileTypeIcon } from './FileTypeIcon';

interface PreviewModalProps {
  file: FileRecord | null;
  locationLabel?: string;
  onClose: () => void;
}

export function PreviewModal({ file, locationLabel, onClose }: PreviewModalProps) {
  const [imageError, setImageError] = useState(false);

  if (!file) return null;

  const category = getFileTypeCategory(file.name, file.mime_type);
  const canPreviewPdf = category === 'pdf';
  const canPreviewImage = category === 'image';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-modal-title"
        className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <FileTypeIcon fileName={file.name} mimeType={file.mime_type} />
            <div className="min-w-0">
              <h2
                id="preview-modal-title"
                className="truncate text-sm font-bold text-slate-900 sm:text-base"
              >
                {file.name}
              </h2>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {locationLabel && (
                  <>
                    <span className="font-medium text-[#0F766E]">{locationLabel}</span>
                    <span className="mx-1.5 text-slate-300">·</span>
                  </>
                )}
                <span className="font-mono tabular-nums">{formatBytes(file.size_bytes)}</span>
                <span className="mx-1.5 text-slate-300">·</span>
                <span className="font-mono tabular-nums">{formatDateTime(file.created_at)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={file.public_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Tab baru</span>
            </a>
            <a
              href={file.public_url}
              download={file.name}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 text-xs font-semibold text-white hover:bg-[#115E59] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Tutup pratinjau"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-100 p-4 sm:p-6">
          {canPreviewImage && !imageError ? (
            <div className="flex min-h-[360px] items-center justify-center">
              <img
                src={file.public_url}
                alt={file.name}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="max-h-[70vh] w-auto rounded-lg border border-slate-200 bg-white object-contain"
              />
            </div>
          ) : canPreviewPdf ? (
            <iframe
              src={file.public_url}
              title={`Pratinjau ${file.name}`}
              className="h-[70vh] w-full rounded-lg border border-slate-200 bg-white"
            />
          ) : (
            <div className="mx-auto flex max-w-md flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-10 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <FileWarning className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                {imageError
                  ? 'Gagal memuat pratinjau gambar'
                  : 'Pratinjau langsung tidak tersedia untuk format ini'}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Dokumen Office (.docx, .xlsx) dapat diunduh langsung ke perangkat Anda atau dibuka di
                tab baru untuk dilihat menggunakan aplikasi pendukung.
              </p>
              <a
                href={file.public_url}
                download={file.name}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
              >
                <Download className="h-4 w-4" />
                <span>Unduh {file.name}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
