import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { AlertCircle, CheckCircle2, Info, Plus, RefreshCw, X } from 'lucide-react';
import { DropZone } from './components/DropZone';
import {
  CreateBucketModal,
  CreateFolderModal,
  DeleteBucketModal,
  DeleteFileModal,
} from './components/Modals';
import { PreviewModal } from './components/PreviewModal';
import { Sidebar } from './components/Sidebar';
import { StorageList } from './components/StorageList';
import { TopBar } from './components/TopBar';
import { UploadProgressBar } from './components/UploadProgressBar';
import { buildStoragePath, isAllowedFileExtension } from './lib/format';
import { STORAGE_BUCKET_NAME, supabase } from './lib/supabase';
import type {
  BucketRecord,
  FileRecord,
  FolderRecord,
  SortDirection,
  SortField,
  ToastMessage,
  UploadQueueItem,
  ViewMode,
} from './types/storage';

export default function App() {
  const [buckets, setBuckets] = useState<BucketRecord[]>([]);
  const [folders, setFolders] = useState<FolderRecord[]>([]);
  const [files, setFiles] = useState<FileRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [activeBucketId, setActiveBucketId] = useState<string | null>(null);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [createBucketOpen, setCreateBucketOpen] = useState(false);
  const [createFolderOpen, setCreateFolderOpen] = useState(false);
  const [deleteBucketOpen, setDeleteBucketOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<FileRecord | null>(null);
  const [previewFile, setPreviewFile] = useState<FileRecord | null>(null);

  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const pushToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    [],
  );

  const loadStorageData = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const [bucketsRes, foldersRes, filesRes] = await Promise.all([
        supabase.from('buckets').select('*').order('created_at', { ascending: true }),
        supabase.from('folders').select('*').order('name', { ascending: true }),
        supabase.from('files').select('*').order('created_at', { ascending: false }),
      ]);

      if (bucketsRes.error) throw bucketsRes.error;
      if (foldersRes.error) throw foldersRes.error;
      if (filesRes.error) throw filesRes.error;

      const loadedBuckets = (bucketsRes.data ?? []) as BucketRecord[];
      const loadedFolders = (foldersRes.data ?? []) as FolderRecord[];
      const loadedFiles = (filesRes.data ?? []) as FileRecord[];

      setBuckets(loadedBuckets);
      setFolders(loadedFolders);
      setFiles(loadedFiles);

      setActiveBucketId((prev) => {
        if (prev && loadedBuckets.some((b) => b.id === prev)) return prev;
        return loadedBuckets[0]?.id ?? null;
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal memuat data penyimpanan dari Supabase.';
      setFetchError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStorageData();
  }, [loadStorageData]);

  const bucketsById = useMemo(() => {
    const map: Record<string, BucketRecord> = {};
    for (const bucket of buckets) {
      map[bucket.id] = bucket;
    }
    return map;
  }, [buckets]);

  const foldersById = useMemo(() => {
    const map: Record<string, FolderRecord> = {};
    for (const folder of folders) {
      map[folder.id] = folder;
    }
    return map;
  }, [folders]);

  const fileCountByBucket = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const file of files) {
      counts[file.bucket_id] = (counts[file.bucket_id] ?? 0) + 1;
    }
    return counts;
  }, [files]);

  const fileCountByFolder = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const file of files) {
      if (file.folder_id) {
        counts[file.folder_id] = (counts[file.folder_id] ?? 0) + 1;
      }
    }
    return counts;
  }, [files]);

  const totalBytesUsed = useMemo(
    () => files.reduce((sum, file) => sum + (Number(file.size_bytes) || 0), 0),
    [files],
  );

  const activeBucket = activeBucketId ? (bucketsById[activeBucketId] ?? null) : null;
  const activeFolder = activeFolderId ? (foldersById[activeFolderId] ?? null) : null;

  const activeBucketFolders = useMemo(() => {
    if (!activeBucketId) return [];
    const list = folders.filter((folder) => folder.bucket_id === activeBucketId);
    return [...list].sort((a, b) => {
      const compare =
        sortField === 'created_at'
          ? new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          : a.name.localeCompare(b.name, 'id', { sensitivity: 'base' });
      return sortDirection === 'asc' ? compare : -compare;
    });
  }, [folders, activeBucketId, sortField, sortDirection]);

  const activeScopeFiles = useMemo(() => {
    if (!activeBucketId) return [];
    const list = files.filter((file) => {
      if (file.bucket_id !== activeBucketId) return false;
      if (activeFolderId) return file.folder_id === activeFolderId;
      return file.folder_id === null;
    });

    return [...list].sort((a, b) => {
      let compare = 0;
      if (sortField === 'name') {
        compare = a.name.localeCompare(b.name, 'id', { sensitivity: 'base' });
      } else if (sortField === 'size_bytes') {
        compare = (a.size_bytes ?? 0) - (b.size_bytes ?? 0);
      } else {
        compare = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      return sortDirection === 'asc' ? compare : -compare;
    });
  }, [files, activeBucketId, activeFolderId, sortField, sortDirection]);

  const activeBucketTotalFolders = useMemo(
    () => (activeBucketId ? folders.filter((f) => f.bucket_id === activeBucketId).length : 0),
    [folders, activeBucketId],
  );

  const handleSelectBucket = (bucketId: string) => {
    setActiveBucketId(bucketId);
    setActiveFolderId(null);
  };

  const handleCreateBucket = async (name: string, description: string) => {
    const { data, error } = await supabase
      .from('buckets')
      .insert({ name, description: description || null })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    const created = data as BucketRecord;
    setBuckets((prev) => [...prev, created]);
    setActiveBucketId(created.id);
    setActiveFolderId(null);
    pushToast('success', 'Bucket berhasil dibuat', `Bucket "${created.name}" siap digunakan.`);
  };

  const handleCreateFolder = async (name: string) => {
    if (!activeBucket) return;
    const { data, error } = await supabase
      .from('folders')
      .insert({ bucket_id: activeBucket.id, name })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    const created = data as FolderRecord;
    setFolders((prev) => [...prev, created]);
    pushToast('success', 'Folder baru dibuat', `Folder "${created.name}" ditambahkan.`);
  };

  const handleUploadFiles = async (incomingFiles: FileList | File[]) => {
    if (!activeBucket) {
      pushToast('error', 'Pilih bucket terlebih dahulu', 'Buat atau pilih bucket sebelum mengunggah.');
      return;
    }

    const fileArray = Array.from(incomingFiles);
    if (fileArray.length === 0) return;

    const targetBucket = activeBucket;
    const targetFolder = activeFolder;

    const initialQueue: UploadQueueItem[] = fileArray.map((file, idx) => ({
      id: `${Date.now()}_${idx}_${file.name}`,
      file,
      fileName: file.name,
      sizeBytes: file.size,
      status: 'pending',
      progress: 0,
    }));

    setUploadQueue(initialQueue);

    const updateQueueItem = (id: string, patch: Partial<UploadQueueItem>) => {
      setUploadQueue((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      );
    };

    let successCount = 0;
    let errorCount = 0;

    for (const item of initialQueue) {
      const { file } = item;

      if (!isAllowedFileExtension(file.name)) {
        errorCount += 1;
        updateQueueItem(item.id, {
          status: 'error',
          progress: 100,
          errorMessage: 'Format tidak didukung (.pdf, .docx, .xlsx, .jpg, .jpeg)',
        });
        continue;
      }

      updateQueueItem(item.id, { status: 'uploading', progress: 25 });

      const storagePath = buildStoragePath(
        targetBucket.name,
        targetFolder ? targetFolder.name : null,
        file.name,
        Date.now(),
      );

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET_NAME)
        .upload(storagePath, file, {
          contentType: file.type || undefined,
          upsert: false,
        });

      if (uploadError) {
        errorCount += 1;
        updateQueueItem(item.id, {
          status: 'error',
          progress: 100,
          errorMessage: uploadError.message,
        });
        continue;
      }

      updateQueueItem(item.id, { progress: 70 });

      const { data: publicUrlData } = supabase.storage
        .from(STORAGE_BUCKET_NAME)
        .getPublicUrl(storagePath);

      const { data: insertedFile, error: dbError } = await supabase
        .from('files')
        .insert({
          bucket_id: targetBucket.id,
          folder_id: targetFolder ? targetFolder.id : null,
          name: file.name,
          size_bytes: file.size,
          mime_type: file.type || 'application/octet-stream',
          storage_path: storagePath,
          public_url: publicUrlData.publicUrl,
        })
        .select()
        .single();

      if (dbError) {
        await supabase.storage.from(STORAGE_BUCKET_NAME).remove([storagePath]);
        errorCount += 1;
        updateQueueItem(item.id, {
          status: 'error',
          progress: 100,
          errorMessage: dbError.message,
        });
        continue;
      }

      successCount += 1;
      setFiles((prev) => [insertedFile as FileRecord, ...prev]);
      updateQueueItem(item.id, { status: 'success', progress: 100 });
    }

    if (successCount > 0 && errorCount === 0) {
      pushToast('success', 'Unggahan berhasil', `${successCount} file berhasil disimpan.`);
    } else if (successCount > 0 && errorCount > 0) {
      pushToast(
        'info',
        'Unggahan selesai sebagian',
        `${successCount} berhasil, ${errorCount} file gagal.`,
      );
    } else if (errorCount > 0) {
      pushToast(
        'error',
        'Unggahan gagal',
        'Pastikan ekstensi file valid (.pdf, .docx, .xlsx, .jpg, .jpeg).',
      );
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void handleUploadFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleConfirmDeleteFile = async () => {
    if (!fileToDelete) return;
    const target = fileToDelete;

    if (target.storage_path) {
      const { error: storageErr } = await supabase.storage
        .from(STORAGE_BUCKET_NAME)
        .remove([target.storage_path]);
      if (storageErr) {
        pushToast('error', 'Gagal menghapus objek di Storage', storageErr.message);
        return;
      }
    }

    const { error: dbErr } = await supabase.from('files').delete().eq('id', target.id);
    if (dbErr) {
      pushToast('error', 'Gagal menghapus metadata file', dbErr.message);
      return;
    }

    setFiles((prev) => prev.filter((item) => item.id !== target.id));
    if (previewFile?.id === target.id) {
      setPreviewFile(null);
    }
    pushToast('success', 'File dihapus', `"${target.name}" telah dihapus permanen.`);
  };

  const handleConfirmDeleteBucket = async () => {
    if (!activeBucket) return;
    const targetBucket = activeBucket;

    const bucketFiles = files.filter((f) => f.bucket_id === targetBucket.id);
    const storagePaths = bucketFiles
      .map((f) => f.storage_path)
      .filter((path): path is string => Boolean(path));

    if (storagePaths.length > 0) {
      const chunkSize = 100;
      for (let i = 0; i < storagePaths.length; i += chunkSize) {
        const chunk = storagePaths.slice(i, i + chunkSize);
        const { error: storageErr } = await supabase.storage
          .from(STORAGE_BUCKET_NAME)
          .remove(chunk);
        if (storageErr) {
          pushToast('error', 'Gagal membersihkan file di Storage', storageErr.message);
          return;
        }
      }
    }

    const { error: filesDelErr } = await supabase
      .from('files')
      .delete()
      .eq('bucket_id', targetBucket.id);
    if (filesDelErr) {
      pushToast('error', 'Gagal menghapus data file', filesDelErr.message);
      return;
    }

    const { error: foldersDelErr } = await supabase
      .from('folders')
      .delete()
      .eq('bucket_id', targetBucket.id);
    if (foldersDelErr) {
      pushToast('error', 'Gagal menghapus data folder', foldersDelErr.message);
      return;
    }

    const { error: bucketDelErr } = await supabase
      .from('buckets')
      .delete()
      .eq('id', targetBucket.id);
    if (bucketDelErr) {
      pushToast('error', 'Gagal menghapus bucket', bucketDelErr.message);
      return;
    }

    const remainingBuckets = buckets.filter((b) => b.id !== targetBucket.id);
    setBuckets(remainingBuckets);
    setFolders((prev) => prev.filter((f) => f.bucket_id !== targetBucket.id));
    setFiles((prev) => prev.filter((f) => f.bucket_id !== targetBucket.id));
    setActiveBucketId(remainingBuckets[0]?.id ?? null);
    setActiveFolderId(null);

    pushToast('success', 'Bucket dihapus', `Bucket "${targetBucket.name}" beserta seluruh isinya telah dihapus.`);
  };

  const previewLocationLabel = previewFile
    ? `${bucketsById[previewFile.bucket_id]?.name ?? 'bucket'} / ${
        previewFile.folder_id
          ? (foldersById[previewFile.folder_id]?.name ?? 'folder')
          : 'root'
      }`
    : undefined;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F8FAFC] text-slate-900">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.docx,.xlsx,.jpg,.jpeg"
        onChange={handleFileInputChange}
        className="hidden"
      />

      <Sidebar
        buckets={buckets}
        activeBucketId={activeBucketId}
        fileCountByBucket={fileCountByBucket}
        totalBytesUsed={totalBytesUsed}
        loading={loading}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onSelectBucket={handleSelectBucket}
        onOpenCreateBucket={() => setCreateBucketOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          activeBucket={activeBucket}
          activeFolder={activeFolder}
          bucketsById={bucketsById}
          foldersById={foldersById}
          allFiles={files}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNavigateRoot={() => setActiveFolderId(null)}
          onOpenNewFolder={() => setCreateFolderOpen(true)}
          onTriggerUpload={() => fileInputRef.current?.click()}
          onOpenDeleteBucket={() => setDeleteBucketOpen(true)}
          onPreviewFile={(file) => setPreviewFile(file)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          <div className="mx-auto max-w-6xl space-y-5">
            {fetchError && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{fetchError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void loadStorageData()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100/50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Coba lagi</span>
                </button>
              </div>
            )}

            {!loading && buckets.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
                <h2 className="text-base font-bold text-slate-900">
                  Belum ada bucket penyimpanan
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-slate-500">
                  Mulai kelola berkas akademik dengan membuat bucket pertama Anda untuk menyimpan
                  folder dan dokumen.
                </p>
                <button
                  type="button"
                  onClick={() => setCreateBucketOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Buat bucket pertama</span>
                </button>
              </div>
            ) : (
              activeBucket && (
                <>
                  {activeBucket.description && (
                    <p className="text-xs text-slate-500">{activeBucket.description}</p>
                  )}

                  <DropZone
                    bucketName={activeBucket.name}
                    folderName={activeFolder?.name ?? null}
                    onFilesSelected={(selected) => void handleUploadFiles(selected)}
                    onClickBrowse={() => fileInputRef.current?.click()}
                  />

                  <UploadProgressBar
                    items={uploadQueue}
                    onDismiss={() => setUploadQueue([])}
                  />

                  <StorageList
                    folders={activeBucketFolders}
                    files={activeScopeFiles}
                    fileCountByFolder={fileCountByFolder}
                    isInsideFolder={Boolean(activeFolder)}
                    loading={loading}
                    viewMode={viewMode}
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onViewModeChange={setViewMode}
                    onSortChange={setSortField}
                    onToggleSortDirection={() =>
                      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))
                    }
                    onOpenFolder={(folder) => setActiveFolderId(folder.id)}
                    onPreviewFile={(file) => setPreviewFile(file)}
                    onDeleteFile={(file) => setFileToDelete(file)}
                    onTriggerUpload={() => fileInputRef.current?.click()}
                    onOpenNewFolder={() => setCreateFolderOpen(true)}
                  />
                </>
              )
            )}
          </div>
        </main>
      </div>

      <CreateBucketModal
        open={createBucketOpen}
        onClose={() => setCreateBucketOpen(false)}
        onSubmit={handleCreateBucket}
      />

      <CreateFolderModal
        open={createFolderOpen}
        bucketName={activeBucket?.name ?? ''}
        onClose={() => setCreateFolderOpen(false)}
        onSubmit={handleCreateFolder}
      />

      <DeleteBucketModal
        bucket={deleteBucketOpen ? activeBucket : null}
        fileCount={activeBucket ? (fileCountByBucket[activeBucket.id] ?? 0) : 0}
        folderCount={activeBucketTotalFolders}
        onClose={() => setDeleteBucketOpen(false)}
        onConfirm={handleConfirmDeleteBucket}
      />

      <DeleteFileModal
        file={fileToDelete}
        onClose={() => setFileToDelete(null)}
        onConfirm={handleConfirmDeleteFile}
      />

      <PreviewModal
        key={previewFile?.id ?? 'preview-empty'}
        file={previewFile}
        locationLabel={previewLocationLabel}
        onClose={() => setPreviewFile(null)}
      />

      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg"
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-slate-500">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== toast.id))
                }
                className="rounded p-0.5 text-slate-400 hover:text-slate-700"
                aria-label="Tutup notifikasi"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
