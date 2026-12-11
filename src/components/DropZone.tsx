import { useState, type DragEvent } from 'react';
import { UploadCloud } from 'lucide-react';

interface DropZoneProps {
  bucketName: string;
  folderName: string | null;
  disabled?: boolean;
  onFilesSelected: (files: FileList | File[]) => void;
  onClickBrowse: () => void;
}

export function DropZone({
  bucketName,
  folderName,
  disabled = false,
  onFilesSelected,
  onClickBrowse,
}: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const targetPath = folderName ? `${bucketName}/${folderName}/` : `${bucketName}/`;

  function handleDragEnter(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isDragging) setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    const related = e.relatedTarget as Node | null;
    if (!related || !e.currentTarget.contains(related)) {
      setIsDragging(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  }

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={() => {
        if (!disabled) onClickBrowse();
      }}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClickBrowse();
        }
      }}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-6 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
        isDragging
          ? 'border-[#0F766E] bg-emerald-50/70'
          : 'border-slate-300 bg-white hover:border-[#0F766E]/60 hover:bg-emerald-50/25'
      } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      <div
        className={`mb-2.5 flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
          isDragging
            ? 'bg-[#0F766E] text-white'
            : 'bg-emerald-50 text-[#0F766E] group-hover:bg-emerald-100'
        }`}
      >
        <UploadCloud className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-slate-800">
        Seret file ke sini untuk mengunggah ke{' '}
        <span className="font-mono font-semibold text-[#0F766E]">{targetPath}</span>
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Atau klik area ini untuk memilih banyak berkas (.pdf, .docx, .xlsx, .jpg, .jpeg)
      </p>
    </div>
  );
}
