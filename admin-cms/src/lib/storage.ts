import { isSupabaseConfigured, supabase, supabaseAnonKey, supabaseUrl } from './supabase';

export const IMAGE_BUCKET = 'bdrnk-images';
export const DOCS_BUCKET = 'bdrnk-documents';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export type UploadKind = 'image' | 'pdf';

export interface UploadResult {
  publicUrl: string;
  path: string;
}

export function validateFile(file: File, kind: UploadKind): string | null {
  if (kind === 'image') {
    const isImageMime = ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase());
    const isImageExt = /\.(jpe?g|png|webp|gif)$/i.test(file.name);
    if (!isImageMime && !isImageExt) {
      return 'Yalnız JPG, PNG, WEBP və ya GIF formatlı şəkil yükləyə bilərsiniz.';
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return 'Şəkil faylı maksimum 5 MB ola bilər.';
    }
    return null;
  }

  const isPdfMime = file.type === 'application/pdf';
  const isPdfExt = /\.pdf$/i.test(file.name);
  if (!isPdfMime && !isPdfExt) {
    return 'Yalnız PDF formatlı sənəd yüklənə bilər.';
  }
  if (file.size > MAX_PDF_BYTES) {
    return 'PDF sənəd maksimum 25 MB ola bilər.';
  }
  return null;
}

function sanitizeFileName(name: string): string {
  const parts = name.split('.');
  const ext = parts.length > 1 ? `.${parts.pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') ?? ''}` : '';
  const base = parts
    .join('.')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return `${base || 'fayl'}${ext}`;
}

export async function uploadFileWithProgress(
  file: File,
  kind: UploadKind,
  folder: string,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase bağlantısı konfiqurasiya edilməyib (.env faylını yoxlayın).');
  }

  const validationError = validateFile(file, kind);
  if (validationError) {
    throw new Error(validationError);
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData.session?.access_token) {
    throw new Error('Fayl yükləmək üçün aktiv sessiya tələb olunur.');
  }

  const bucket = kind === 'image' ? IMAGE_BUCKET : DOCS_BUCKET;
  const cleanFolder = folder.replace(/[^a-z0-9/_-]/gi, '').replace(/^\/+|\/+$/g, '');
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const objectPath = `${cleanFolder}/${uniqueSuffix}-${sanitizeFileName(file.name)}`;

  const endpoint = `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/${bucket}/${objectPath}`;
  const accessToken = sessionData.session.access_token;

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);
    xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
    xhr.setRequestHeader('apikey', supabaseAnonKey);
    xhr.setRequestHeader('x-upsert', 'true');
    if (file.type) {
      xhr.setRequestHeader('Content-Type', file.type);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(99, Math.max(1, Math.round((event.loaded / event.total) * 100)));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (onProgress) onProgress(100);
        resolve();
        return;
      }
      let message = 'Fayl yüklənərkən server xətası baş verdi.';
      try {
        const parsed = JSON.parse(xhr.responseText) as { message?: string; error?: string };
        message = parsed.message || parsed.error || message;
      } catch {
        // Response is not JSON
      }
      reject(new Error(message));
    };

    xhr.onerror = () => {
      reject(new Error('Şəbəkə xətası səbəbindən fayl yüklənmədi.'));
    };

    xhr.onabort = () => {
      reject(new Error('Fayl yüklənməsi dayandırıldı.'));
    };

    xhr.send(file);
  });

  const { data: pubData } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return {
    publicUrl: pubData.publicUrl,
    path: objectPath,
  };
}

export async function deleteStorageFileByUrl(url: string | null | undefined, bucket: string): Promise<void> {
  if (!url || !isSupabaseConfigured) return;
  const marker = `/object/public/${bucket}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return;
  const objectPath = decodeURIComponent(url.slice(idx + marker.length).split('?')[0]);
  if (!objectPath) return;

  try {
    await supabase.storage.from(bucket).remove([objectPath]);
  } catch {
    // Non-fatal cleanup
  }
}
