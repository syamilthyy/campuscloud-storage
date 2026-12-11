import { FileImage, FileSpreadsheet, FileText, File } from 'lucide-react';
import { getFileTypeCategory } from '../lib/format';

interface FileTypeIconProps {
  fileName: string;
  mimeType?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

export function FileTypeIcon({ fileName, mimeType, size = 'md' }: FileTypeIconProps) {
  const category = getFileTypeCategory(fileName, mimeType);

  const boxSize =
    size === 'sm' ? 'w-7 h-7 rounded-md' : size === 'lg' ? 'w-11 h-11 rounded-lg' : 'w-8 h-8 rounded-md';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  switch (category) {
    case 'pdf':
      return (
        <span
          className={`inline-flex items-center justify-center shrink-0 bg-red-50 text-red-600 border border-red-200/70 ${boxSize}`}
          aria-hidden="true"
        >
          <FileText className={iconSize} />
        </span>
      );
    case 'docx':
      return (
        <span
          className={`inline-flex items-center justify-center shrink-0 bg-blue-50 text-blue-600 border border-blue-200/70 ${boxSize}`}
          aria-hidden="true"
        >
          <FileText className={iconSize} />
        </span>
      );
    case 'xlsx':
      return (
        <span
          className={`inline-flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-700 border border-emerald-200/70 ${boxSize}`}
          aria-hidden="true"
        >
          <FileSpreadsheet className={iconSize} />
        </span>
      );
    case 'image':
      return (
        <span
          className={`inline-flex items-center justify-center shrink-0 bg-amber-50 text-amber-700 border border-amber-200/70 ${boxSize}`}
          aria-hidden="true"
        >
          <FileImage className={iconSize} />
        </span>
      );
    default:
      return (
        <span
          className={`inline-flex items-center justify-center shrink-0 bg-slate-100 text-slate-600 border border-slate-200 ${boxSize}`}
          aria-hidden="true"
        >
          <File className={iconSize} />
        </span>
      );
  }
}
