import {
  ArrowDownUp,
  Download,
  Eye,
  Folder,
  FolderPlus,
  LayoutGrid,
  List,
  Trash2,
  Upload,
} from 'lucide-react';
import { formatBytes, formatDateTime } from '../lib/format';
import type {
  FileRecord,
  FolderRecord,
  SortDirection,
  SortField,
  ViewMode,
} from '../types/storage';
import { FileTypeIcon } from './FileTypeIcon';

interface StorageListProps {
  folders: FolderRecord[];
  files: FileRecord[];
  fileCountByFolder: Record<string, number>;
  isInsideFolder: boolean;
  loading: boolean;
  viewMode: ViewMode;
  sortField: SortField;
  sortDirection: SortDirection;
  onViewModeChange: (mode: ViewMode) => void;
  onSortChange: (field: SortField) => void;
  onToggleSortDirection: () => void;
  onOpenFolder: (folder: FolderRecord) => void;
  onPreviewFile: (file: FileRecord) => void;
  onDeleteFile: (file: FileRecord) => void;
  onTriggerUpload: () => void;
  onOpenNewFolder: () => void;
}

export function StorageList({
  folders,
  files,
  fileCountByFolder,
  isInsideFolder,
  loading,
  viewMode,
  sortField,
  sortDirection,
  onViewModeChange,
  onSortChange,
  onToggleSortDirection,
  onOpenFolder,
  onPreviewFile,
  onDeleteFile,
  onTriggerUpload,
  onOpenNewFolder,
}: StorageListProps) {
  const visibleFolders = isInsideFolder ? [] : folders;
  const totalItems = visibleFolders.length + files.length;

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 tabular-nums">
          {!isInsideFolder && (
            <>
              <span>{visibleFolders.length} folder</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>{files.length} file</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <label htmlFor="sort-field" className="text-xs font-medium text-slate-500">
              Urutkan:
            </label>
            <select
              id="sort-field"
              value={sortField}
              onChange={(e) => onSortChange(e.target.value as SortField)}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#0F766E] focus:outline-none"
            >
              <option value="name">Nama</option>
              <option value="size_bytes">Ukuran</option>
              <option value="created_at">Tanggal unggah</option>
            </select>
            <button
              type="button"
              onClick={onToggleSortDirection}
              title={sortDirection === 'asc' ? 'Urutan naik (A-Z / Kecil-Besar)' : 'Urutan turun'}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <ArrowDownUp className="h-3.5 w-3.5 text-slate-500" />
              <span>{sortDirection === 'asc' ? 'Naik' : 'Turun'}</span>
            </button>
          </div>

          <div
            className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5"
            role="group"
            aria-label="Mode tampilan"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Daftar</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="divide-y divide-slate-100 p-4">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 animate-pulse rounded-md bg-slate-100" />
                <div className="h-4 w-48 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : totalItems === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
            <Folder className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-700">
            Folder ini kosong. Unggah file atau buat folder baru.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {!isInsideFolder && (
              <button
                type="button"
                onClick={onOpenNewFolder}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                <span>Buat folder baru</span>
              </button>
            )}
            <button
              type="button"
              onClick={onTriggerUpload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#115E59]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Unggah file</span>
            </button>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-4 pl-5">Nama</th>
                <th className="w-32 px-4 py-2.5 text-right">Ukuran</th>
                <th className="w-44 px-4 py-2.5">Tanggal Unggah</th>
                <th className="w-44 py-2.5 pr-5 pl-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleFolders.map((folder) => {
                const count = fileCountByFolder[folder.id] ?? 0;
                return (
                  <tr
                    key={folder.id}
                    className="group transition-colors hover:bg-emerald-50/40"
                  >
                    <td className="py-2.5 pr-4 pl-5">
                      <button
                        type="button"
                        onClick={() => onOpenFolder(folder)}
                        className="flex w-full items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#0F766E]"
                      >
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-emerald-200/70 bg-emerald-50 text-[#0F766E]">
                          <Folder className="h-4 w-4" />
                        </span>
                        <span className="truncate font-medium text-slate-900 group-hover:text-[#0F766E]">
                          {folder.name}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {count} file
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-500 tabular-nums">
                      {formatDateTime(folder.created_at)}
                    </td>
                    <td className="py-2.5 pr-5 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenFolder(folder)}
                        className="rounded-md px-2.5 py-1 text-xs font-medium text-[#0F766E] hover:bg-emerald-50 whitespace-nowrap"
                      >
                        Buka folder
                      </button>
                    </td>
                  </tr>
                );
              })}

              {files.map((file) => (
                <tr key={file.id} className="group transition-colors hover:bg-slate-50/80">
                  <td className="py-2.5 pr-4 pl-5">
                    <button
                      type="button"
                      onClick={() => onPreviewFile(file)}
                      className="flex max-w-md items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#0F766E]"
                    >
                      <FileTypeIcon fileName={file.name} mimeType={file.mime_type} />
                      <span className="truncate font-medium text-slate-900 group-hover:text-[#0F766E]">
                        {file.name}
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-600 tabular-nums">
                    {formatBytes(file.size_bytes)}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-500 tabular-nums">
                    {formatDateTime(file.created_at)}
                  </td>
                  <td className="py-2.5 pr-5 pl-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onPreviewFile(file)}
                        title="Lihat pratinjau file"
                        className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-emerald-50 hover:text-[#0F766E] whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Lihat</span>
                      </button>
                      <a
                        href={file.public_url}
                        download={file.name}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Unduh file"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        aria-label={`Unduh ${file.name}`}
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onDeleteFile(file)}
                        title="Hapus file"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label={`Hapus ${file.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleFolders.map((folder) => {
            const count = fileCountByFolder[folder.id] ?? 0;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => onOpenFolder(folder)}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-[#0F766E]/40 hover:bg-emerald-50/30"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-200/70 bg-emerald-50 text-[#0F766E]">
                  <Folder className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{folder.name}</p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                    {count} file
                  </p>
                </div>
              </button>
            );
          })}

          {files.map((file) => (
            <div
              key={file.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-slate-300"
            >
              <button
                type="button"
                onClick={() => onPreviewFile(file)}
                className="flex items-start gap-3 text-left"
              >
                <FileTypeIcon fileName={file.name} mimeType={file.mime_type} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 hover:text-[#0F766E]">
                    {file.name}
                  </p>
                  <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                    {formatBytes(file.size_bytes)} · {formatDateTime(file.created_at)}
                  </p>
                </div>
              </button>

              <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => onPreviewFile(file)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#0F766E] hover:bg-emerald-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Lihat</span>
                </button>
                <a
                  href={file.public_url}
                  download={file.name}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Unduh</span>
                </a>
                <button
                  type="button"
                  onClick={() => onDeleteFile(file)}
                  className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  aria-label={`Hapus ${file.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
