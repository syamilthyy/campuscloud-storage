import { Cloud, Database, Plus, X } from 'lucide-react';
import { formatBytes } from '../lib/format';
import type { BucketRecord } from '../types/storage';

interface SidebarProps {
  buckets: BucketRecord[];
  activeBucketId: string | null;
  fileCountByBucket: Record<string, number>;
  totalBytesUsed: number;
  loading: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectBucket: (bucketId: string) => void;
  onOpenCreateBucket: () => void;
}

export function Sidebar({
  buckets,
  activeBucketId,
  fileCountByBucket,
  totalBytesUsed,
  loading,
  mobileOpen,
  onCloseMobile,
  onSelectBucket,
  onOpenCreateBucket,
}: SidebarProps) {
  const sidebarBody = (
    <aside className="flex h-full w-[272px] shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-start justify-between border-b border-slate-200/80 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F766E] text-white">
            <Cloud className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-tight text-slate-900">CampusCloud</h1>
            <p className="text-xs font-medium text-slate-500">Academic Bucket Storage</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Tutup navigasi"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-3">
        <button
          type="button"
          onClick={onOpenCreateBucket}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] whitespace-nowrap"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Buat bucket</span>
        </button>
      </div>

      <div className="px-4 pt-2 pb-1.5">
        <span className="text-xs font-semibold text-slate-500">Daftar Bucket</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Daftar bucket penyimpanan">
        {loading ? (
          <div className="space-y-1.5 px-1 pt-1">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-10 animate-pulse rounded-lg bg-slate-100"
                aria-hidden="true"
              />
            ))}
          </div>
        ) : buckets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 px-3 py-5 text-center">
            <p className="text-xs leading-relaxed text-slate-500">
              Belum ada bucket. Klik &ldquo;Buat bucket&rdquo; untuk memulai.
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {buckets.map((bucket) => {
              const isActive = bucket.id === activeBucketId;
              const count = fileCountByBucket[bucket.id] ?? 0;

              return (
                <li key={bucket.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBucket(bucket.id);
                      onCloseMobile();
                    }}
                    title={bucket.description || bucket.name}
                    className={`group flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                      isActive
                        ? 'border border-emerald-200 bg-emerald-50 font-semibold text-[#0F766E]'
                        : 'border border-transparent font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Database
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-[#0F766E]' : 'text-slate-400 group-hover:text-slate-600'
                        }`}
                      />
                      <span className="truncate">{bucket.name}</span>
                    </span>
                    <span
                      className={`shrink-0 font-mono text-xs tabular-nums ${
                        isActive ? 'text-[#0F766E]' : 'text-slate-500'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <footer className="border-t border-slate-200 bg-slate-50/70 px-4 py-3.5">
        <p className="text-xs leading-relaxed text-slate-600 tabular-nums">
          Total terpakai:{' '}
          <span className="font-mono font-semibold text-slate-900">
            {formatBytes(totalBytesUsed)}
          </span>{' '}
          di <span className="font-mono font-semibold text-slate-900">{buckets.length}</span> bucket
        </p>
      </footer>
    </aside>
  );

  return (
    <>
      <div className="hidden h-full lg:block">{sidebarBody}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
