import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { ExternalLink, Film, Images, Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDeleteModal } from '../components/ui/ConfirmDeleteModal';
import { EmptyState } from '../components/ui/EmptyState';
import { FileUploadField } from '../components/ui/FileUploadField';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TableSkeleton } from '../components/ui/TableSkeleton';
import { useCrudTable } from '../hooks/useCrudTable';
import { formatDateAz, todayInputDate } from '../lib/format';
import type {
  GalleryCategory,
  GalleryItem,
  GalleryMediaType,
  LanguageCode,
} from '../types/database';

const CATEGORY_LABELS: Record<GalleryCategory, string> = {
  events: 'Tədbirlər',
  exam: 'İmtahan Prosesi',
  rooms: 'Auditoriyalar və Laboratoriyalar',
  study: 'Tədris Prosesi',
};

interface GalleryFormState {
  title: string;
  category: GalleryCategory;
  media_type: GalleryMediaType;
  media_url: string | null;
  poster_url: string | null;
  badge: string;
  language: LanguageCode;
  event_date: string;
  is_published: boolean;
}

const INITIAL_FORM: GalleryFormState = {
  title: '',
  category: 'events',
  media_type: 'image',
  media_url: null,
  poster_url: null,
  badge: 'TƏDBİR',
  language: 'AZ',
  event_date: todayInputDate(),
  is_published: true,
};

export function GalleryPage() {
  const location = useLocation();
  const { items, loading, saving, createItem, updateItem, togglePublished, deleteItem } =
    useCrudTable<GalleryItem>('gallery_items', { orderBy: 'event_date', ascending: false });

  const [categoryFilter, setCategoryFilter] = useState<'Hamısı' | GalleryCategory>('Hamısı');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [form, setForm] = useState<GalleryFormState>(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);

  useEffect(() => {
    const state = location.state as { openCreate?: boolean } | null;
    if (state?.openCreate) {
      openCreateModal();
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== 'Hamısı' && item.category !== categoryFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.badge ?? ''} ${CATEGORY_LABELS[item.category]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [categoryFilter, items, search]);

  function openCreateModal() {
    setEditingItem(null);
    setForm({ ...INITIAL_FORM, event_date: todayInputDate() });
    setModalOpen(true);
  }

  function openEditModal(item: GalleryItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      category: item.category,
      media_type: item.media_type,
      media_url: item.media_url,
      poster_url: item.poster_url,
      badge: item.badge ?? '',
      language: item.language,
      event_date: item.event_date || todayInputDate(),
      is_published: item.is_published,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Media başlığı / təsviri daxil edilməlidir.');
      return;
    }
    if (!form.media_url?.trim()) {
      toast.error(
        form.media_type === 'image'
          ? 'Şəkil yükləyin və ya URL daxil edin.'
          : 'Video URL ünvanını daxil edin.'
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      media_type: form.media_type,
      media_url: form.media_url.trim(),
      poster_url: form.media_type === 'video' ? form.poster_url : null,
      badge: form.badge.trim() || null,
      language: form.language,
      event_date: form.event_date,
      is_published: form.is_published,
    };

    const result = editingItem
      ? await updateItem(editingItem.id, payload)
      : await createItem(payload);

    if (result) {
      setModalOpen(false);
      setEditingItem(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const ok = await deleteItem(deleteTarget.id);
    if (ok) setDeleteTarget(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-[#0D2B58]">
            Qalereya (Tədbirlər və Bölmələr)
          </h2>
          <p className="text-xs text-slate-500">
            Tədbirlər, İmtahan Prosesi, Auditoriyalar və Tədris Prosesi üzrə foto və video əlavələri
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Yeni Media / Tədbir
        </button>
      </div>

      {/* Category Filter Pills + Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['Hamısı', 'events', 'exam', 'rooms', 'study'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#0D2B58] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'Hamısı' ? 'Hamısı' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[210px] max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Başlıq və ya bölmə üzrə axtar..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Images}
          title="Qalereya elementi tapılmadı"
          description="Tədbirlər, imtahan prosesi, auditoriyalar və ya tədris prosesi üçün yeni foto və ya video əlavə edin."
          actionLabel="İlk media əlavəsini et"
          onAction={openCreateModal}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Media və Başlıq</th>
                  <th className="py-3 px-4 font-semibold">Bölmə</th>
                  <th className="py-3 px-4 font-semibold">Növ</th>
                  <th className="py-3 px-4 font-semibold">Tarix</th>
                  <th className="py-3 px-4 font-semibold">Status (1 klik)</th>
                  <th className="py-3 px-4 font-semibold text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 max-w-md">
                        {item.media_type === 'image' ? (
                          <img
                            src={item.media_url}
                            alt={item.title}
                            className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        ) : item.poster_url ? (
                          <img
                            src={item.poster_url}
                            alt={item.title}
                            className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                            <Film className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0D2B58] line-clamp-2">
                            {item.title}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            {item.badge && (
                              <span className="text-[10px] font-bold uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                                {item.badge}
                              </span>
                            )}
                            <a
                              href={item.media_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 text-[11px] text-[#2563EB] hover:underline"
                            >
                              Bax <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge label={CATEGORY_LABELS[item.category]} tone="blue" />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-slate-600">
                      {item.media_type === 'video' ? 'Video' : 'Şəkil'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                      {formatDateAz(item.event_date)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void togglePublished(item.id, !item.is_published)}
                        title="Statusu dəyişmək üçün klikləyin"
                      >
                        <StatusBadge
                          label={item.is_published ? 'Yayında' : 'Qaralama'}
                          tone={item.is_published ? 'emerald' : 'amber'}
                        />
                      </button>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-[#2563EB] hover:bg-blue-50"
                          title="Düzəliş et"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                          title="Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Qalereya Elementinə Düzəliş Et' : 'Qalereyaya Yeni Media Əlavə Et'}
        subtitle="Əlavə edilən foto və videolar avtomatik olaraq ictimai saytın Qalereya bölməsində görünəcək."
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Başlıq / Tədbir təsviri <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Məs: Kollecdə Respublika günü münasibətilə tədbir keçirildi"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Qalereya bölməsi</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value as GalleryCategory }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="events">Tədbirlər</option>
                <option value="exam">İmtahan Prosesi</option>
                <option value="rooms">Auditoriyalar və Laboratoriyalar</option>
                <option value="study">Tədris Prosesi</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Media növü</label>
              <select
                value={form.media_type}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    media_type: e.target.value as GalleryMediaType,
                    media_url: null,
                  }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="image">Şəkil (Foto)</option>
                <option value="video">Video (MP4 / Link)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Tarix</label>
              <input
                type="date"
                value={form.event_date}
                onChange={(e) => setForm((f) => ({ ...f, event_date: e.target.value }))}
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Nişan / Etiket (İxtiyari)
              </label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => setForm((f) => ({ ...f, badge: e.target.value }))}
                placeholder="Məs: TƏDBİR, İMTAHAN, DƏRS"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Dil</label>
              <select
                value={form.language}
                onChange={(e) =>
                  setForm((f) => ({ ...f, language: e.target.value as LanguageCode }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="AZ">AZ (Azərbaycan)</option>
                <option value="RU">RU (Rus)</option>
                <option value="EN">EN (İngilis)</option>
              </select>
            </div>
          </div>

          {form.media_type === 'image' ? (
            <FileUploadField
              label="Foto yüklə"
              kind="image"
              folder={`gallery/${form.category}`}
              value={form.media_url}
              onChange={(url) => setForm((f) => ({ ...f, media_url: url }))}
              required
              helperText="Tədbir və ya auditoriya şəkli (maks. 5 MB)"
            />
          ) : (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Video URL (MP4, Facebook Reel və ya xarici link){' '}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  type="url"
                  value={form.media_url ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, media_url: e.target.value }))}
                  placeholder="https://..."
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <FileUploadField
                label="Video üz qabığı şəkli (İxtiyari)"
                kind="image"
                folder={`gallery/${form.category}-posters`}
                value={form.poster_url}
                onChange={(url) => setForm((f) => ({ ...f, poster_url: url }))}
              />
            </div>
          )}

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-[#0D2B58]">Yayın Statusu</p>
              <p className="text-[11px] text-slate-500">
                Aktiv olduqda ictimai saytdakı Qalereya bölməsində görünür
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
              className="w-4 h-4 accent-[#2563EB] rounded"
            />
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200"
            >
              Ləğv et
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingItem ? 'Yadda saxla' : 'Əlavə et'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        itemLabel={deleteTarget?.title}
        loading={saving}
      />
    </div>
  );
}
