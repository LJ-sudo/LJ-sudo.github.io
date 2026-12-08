import { useRef, useState, type ChangeEvent } from 'react';
import { ExternalLink, FileText, Image as ImageIcon, Link2, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { formatBytes } from '../../lib/format';
import {
  DOCS_BUCKET,
  IMAGE_BUCKET,
  deleteStorageFileByUrl,
  uploadFileWithProgress,
  validateFile,
  type UploadKind,
} from '../../lib/storage';

interface FileUploadFieldProps {
  label: string;
  kind: UploadKind;
  folder: string;
  value: string | null;
  onChange: (url: string | null) => void;
  required?: boolean;
  helperText?: string;
}

export function FileUploadField({
  label,
  kind,
  folder,
  value,
  onChange,
  required = false,
  helperText,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedName, setSelectedName] = useState<string>('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [manualUrl, setManualUrl] = useState('');

  const accept = kind === 'image' ? 'image/jpeg,image/png,image/webp,image/gif' : 'application/pdf,.pdf';
  const maxHint = kind === 'image' ? 'Maksimum 5 MB (JPG, PNG, WEBP)' : 'Maksimum 25 MB (Yalnız PDF)';
  const loadingText = kind === 'image' ? 'Şəkil yüklənir...' : 'Sənəd yüklənir...';

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateFile(file, kind);
    if (validationError) {
      toast.error(validationError);
      e.target.value = '';
      return;
    }

    setUploading(true);
    setProgress(1);
    setSelectedName(`${file.name} (${formatBytes(file.size)})`);

    try {
      const result = await uploadFileWithProgress(file, kind, folder, (pct) => {
        setProgress(pct);
      });
      onChange(result.publicUrl);
      setShowUrlInput(false);
      toast.success(kind === 'image' ? 'Şəkil uğurla yükləndi.' : 'PDF sənəd uğurla yükləndi.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Fayl yüklənə bilmədi.';
      toast.error(msg);
    } finally {
      setUploading(false);
      setProgress(0);
      e.target.value = '';
    }
  }

  async function handleClear() {
    if (value) {
      const bucket = kind === 'image' ? IMAGE_BUCKET : DOCS_BUCKET;
      await deleteStorageFileByUrl(value, bucket);
    }
    onChange(null);
    setSelectedName('');
  }

  function handleApplyManualUrl() {
    const trimmed = manualUrl.trim();
    if (!trimmed) {
      toast.error('URL ünvanını daxil edin.');
      return;
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      toast.error('Düzgün URL daxil edin (https://... ilə başlamalıdır).');
      return;
    }
    onChange(trimmed);
    setManualUrl('');
    setShowUrlInput(false);
    toast.success('Keçid əlavə edildi.');
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-slate-700">
          {label} {required && <span className="text-rose-600">*</span>}
        </label>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400">{maxHint}</span>
          {!uploading && !value && (
            <button
              type="button"
              onClick={() => setShowUrlInput((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:underline"
            >
              <Link2 className="w-3 h-3" /> {showUrlInput ? 'Fayl yüklə' : 'URL ilə əlavə et'}
            </button>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(e) => void handleFileSelect(e)}
        className="hidden"
      />

      {uploading ? (
        <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/70 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0D2B58]">
            <span className="flex items-center gap-2 truncate">
              <Loader2 className="w-4 h-4 animate-spin text-[#2563EB] shrink-0" />
              <span className="truncate">{loadingText}</span>
            </span>
            <span className="text-[#2563EB] font-bold shrink-0">{progress}%</span>
          </div>
          <div className="w-full h-2 bg-blue-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2563EB] transition-all duration-150 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          {selectedName && <p className="text-[11px] text-slate-500 truncate">{selectedName}</p>}
        </div>
      ) : value ? (
        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
          {kind === 'image' ? (
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={value}
                alt="Önizləmə"
                className="w-14 h-14 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">Şəkil əlavə olunub</p>
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] hover:underline"
                >
                  Tam bax <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">PDF sənəd hazırdır</p>
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] hover:underline"
                >
                  Sənədi aç <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#0D2B58] bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
            >
              Dəyiş
            </button>
            <button
              type="button"
              onClick={() => void handleClear()}
              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors"
              aria-label="Faylı sil"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : showUrlInput ? (
        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-2">
          <input
            type="url"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            placeholder="https://..."
            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="button"
            onClick={handleApplyManualUrl}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700"
          >
            Təsdiqlə
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full py-5 px-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-[#2563EB] hover:bg-blue-50/40 transition-colors flex flex-col items-center justify-center gap-1.5 text-center group"
        >
          <div className="w-9 h-9 rounded-full bg-slate-100 group-hover:bg-blue-100 text-slate-500 group-hover:text-[#2563EB] flex items-center justify-center transition-colors">
            {kind === 'image' ? <ImageIcon className="w-4 h-4" /> : <UploadCloud className="w-4 h-4" />}
          </div>
          <span className="text-xs font-semibold text-slate-700 group-hover:text-[#0D2B58]">
            {kind === 'image' ? 'Şəkil seçmək üçün klikləyin' : 'PDF fayl seçmək üçün klikləyin'}
          </span>
          {helperText && <span className="text-[11px] text-slate-400">{helperText}</span>}
        </button>
      )}
    </div>
  );
}
