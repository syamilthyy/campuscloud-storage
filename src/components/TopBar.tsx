import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  FolderPlus,
  Menu,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatBytes } from '../lib/format';
import type { BucketRecord, FileRecord, FolderRecord } from '../types/storage';
import { FileTypeIcon } from './FileTypeIcon';

interface TopBarProps {
  activeBucket: BucketRecord | null;
  activeFolder: FolderRecord | null;
  bucketsById: Record<string, BucketRecord>;
  foldersById: Record<string, FolderRecord>;
  allFiles: FileRecord[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onNavigateRoot: () => void;
  onOpenNewFolder: () => void;
  onTriggerUpload: () => void;
  onOpenDeleteBucket: () => void;
  onPreviewFile: (file: FileRecord) => void;
  onOpenMobileSidebar: () => void;
}

export function TopBar({
  activeBucket,
  activeFolder,
  bucketsById,
  foldersById,
  allFiles,
  searchQuery,
  onSearchChange,
  onNavigateRoot,
  onOpenNewFolder,
  onTriggerUpload,
  onOpenDeleteBucket,
  onPreviewFile,
  onOpenMobileSidebar,
}: TopBarProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const searchResults =
    trimmedQuery.length > 0
      ? allFiles.filter((file) => file.name.toLowerCase().includes(trimmedQuery)).slice(0, 12)
      : [];

  const showDropdown = searchFocused && trimmedQuery.length > 0;

  return (
    <header className="border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
            aria-label="Buka daftar bucket"
          >
            <Menu className="h-4 w-4" />
          </button>

          {activeBucket ? (
            <div className="flex min-w-0 items-center gap-2">
              {activeFolder && (
                <button
                  type="button"
                  onClick={onNavigateRoot}
                  title="Kembali ke root bucket"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                  aria-label="Kembali ke root bucket"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
              )}

              <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
                <button
                  type="button"
                  onClick={onNavigateRoot}
                  className={`truncate rounded-md px-1.5 py-1 transition-colors ${
                    activeFolder
                      ? 'font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                      : 'font-semibold text-slate-900'
                  }`}
                >
                  {activeBucket.name}
                </button>

                {activeFolder && (
                  <>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate font-semibold text-[#0F766E]">
                      {activeFolder.name}
                    </span>
                  </>
                )}
              </nav>
            </div>
          ) : (
            <span className="text-sm font-medium text-slate-500">
              Belum ada bucket dipilih
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
          <div ref={searchContainerRef} className="relative w-full sm:w-64 md:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Cari nama..."
              aria-label="Cari nama file di seluruh bucket"
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/60 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0F766E] focus:bg-white focus:outline-none"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                aria-label="Hapus pencarian"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {showDropdown && (
              <div className="absolute right-0 left-0 z-30 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg sm:left-auto sm:w-96">
                <div className="border-b border-slate-100 px-3.5 py-2 text-xs font-medium text-slate-500">
                  Hasil pencarian di seluruh bucket ({searchResults.length})
                </div>
                {searchResults.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-slate-500">
                    Tidak ada file yang cocok dengan &ldquo;{searchQuery.trim()}&rdquo;.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {searchResults.map((file) => {
                      const bucketName = bucketsById[file.bucket_id]?.name ?? 'bucket';
                      const folderName = file.folder_id
                        ? foldersById[file.folder_id]?.name ?? 'folder'
                        : 'root';

                      return (
                        <li key={file.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onPreviewFile(file);
                              setSearchFocused(false);
                            }}
                            className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-emerald-50/60"
                          >
                            <FileTypeIcon
                              fileName={file.name}
                              mimeType={file.mime_type}
                              size="sm"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-slate-900">
                                {file.name}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-slate-500">
                                <span className="font-medium text-[#0F766E]">{bucketName}</span>
                                <span className="mx-1 text-slate-400">/</span>
                                <span>{folderName}</span>
                                <span className="mx-1.5 text-slate-300">·</span>
                                <span className="font-mono tabular-nums">
                                  {formatBytes(file.size_bytes)}
                                </span>
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!activeBucket}
            onClick={onOpenNewFolder}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <FolderPlus className="h-4 w-4 text-slate-500" />
            <span>Folder baru</span>
          </button>

          <button
            type="button"
            disabled={!activeBucket}
            onClick={onTriggerUpload}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#15803D] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <Upload className="h-4 w-4" />
            <span>Unggah file</span>
          </button>

          <button
            type="button"
            disabled={!activeBucket}
            onClick={onOpenDeleteBucket}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-4 w-4" />
            <span>Hapus bucket</span>
          </button>
        </div>
      </div>
    </header>
  );
}
