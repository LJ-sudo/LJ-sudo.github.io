import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { Loader2, Newspaper, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDeleteModal } from '../components/ui/ConfirmDeleteModal';
import { EmptyState } from '../components/ui/EmptyState';
import { FileUploadField } from '../components/ui/FileUploadField';
import { Modal } from '../components/ui/Modal';
import { RichTextEditor } from '../components/ui/RichTextEditor';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TableSkeleton } from '../components/ui/TableSkeleton';
import { useCrudTable } from '../hooks/useCrudTable';
import { formatDateAz, todayInputDate, truncateText } from '../lib/format';
import type { LanguageCode, NewsCategory, NewsItem } from '../types/database';

interface NewsFormState {
  title: string;
  content: string;
  image_url: string | null;
  category: NewsCategory;
  language: LanguageCode;
  date: string;
  is_published: boolean;
}

const INITIAL_FORM: NewsFormState = {
  title: '',
  content: '',
  image_url: null,
  category: 'Xəbər',
  language: 'AZ',
  date: todayInputDate(),
  is_published: true,
};

export function NewsPage() {
  const location = useLocation();
  const { items, loading, saving, createItem, updateItem, togglePublished, deleteItem } = useCrudTable<NewsItem>(
    'news',
    { orderBy: 'date', ascending: false }
  );

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Hamısı' | NewsCategory>('Hamısı');
  const [langFilter, setLangFilter] = useState<'Hamısı' | LanguageCode>('Hamısı');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);
  const [form, setForm] = useState<NewsFormState>(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<NewsItem | null>(null);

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
      if (langFilter !== 'Hamısı' && item.language !== langFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.content}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [categoryFilter, items, langFilter, search]);

  function openCreateModal() {
    setEditingItem(null);
    setForm({ ...INITIAL_FORM, date: todayInputDate() });
    setModalOpen(true);
  }

  function openEditModal(item: NewsItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      content: item.content,
      image_url: item.image_url,
      category: item.category,
      language: item.language,
      date: item.date || todayInputDate(),
      is_published: item.is_published,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Xəbər başlığı daxil edilməlidir.');
      return;
    }
    if (!form.content.trim()) {
      toast.error('Xəbər mətni daxil edilməlidir.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      content: form.content.trim(),
      image_url: form.image_url,
      category: form.category,
      language: form.language,
      date: form.date,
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
      {/* Sticky Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-[#0D2B58]">Xəbərlər və Elanlar</h2>
          <p className="text-xs text-slate-500">
            Kollec xəbərləri, rəsmi elanlar və tədbirlərin idarə olunması
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Yeni Xəbər
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-card flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Başlıq və ya mətn üzrə axtar..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'Hamısı' | NewsCategory)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:border-[#2563EB]"
          aria-label="Kateqoriya filtri"
        >
          <option value="Hamısı">Bütün kateqoriyalar</option>
          <option value="Xəbər">Xəbər</option>
          <option value="Elan">Elan</option>
          <option value="Tədbir">Tədbir</option>
        </select>

        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as 'Hamısı' | LanguageCode)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:border-[#2563EB]"
          aria-label="Dil filtri"
        >
          <option value="Hamısı">Bütün dillər</option>
          <option value="AZ">AZ</option>
          <option value="RU">RU</option>
          <option value="EN">EN</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Newspaper}
          title="Xəbər və ya elan tapılmadı"
          description="Seçilmiş filtrlərə uyğun məlumat yoxdur və ya hələ əlavə edilməyib."
          actionLabel="İlk xəbəri əlavə et"
          onAction={openCreateModal}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Başlıq</th>
                  <th className="py-3 px-4 font-semibold">Kateqoriya</th>
                  <th className="py-3 px-4 font-semibold">Dil</th>
                  <th className="py-3 px-4 font-semibold">Tarix</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 max-w-md">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center shrink-0">
                            <Newspaper className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0D2B58] truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {truncateText(item.content, 65)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge label={item.category} tone="blue" />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-600">
                      {item.language}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                      {formatDateAz(item.date)}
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
                          className="p-1.5 rounded-lg text-slate-600 hover:text-[#2563EB] hover:bg-blue-50 transition-colors"
                          title="Düzəliş et"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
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

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Xəbərə Düzəliş Et' : 'Yeni Xəbər / Elan Əlavə Et'}
        subtitle="Bütün sahələri diqqətlə doldurun və statusu təsdiqləyin."
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Başlıq <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Məs: Kollecdə yeni tədris ili üzrə açıq qapı günü keçirildi"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Kateqoriya</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value as NewsCategory }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="Xəbər">Xəbər</option>
                <option value="Elan">Elan</option>
                <option value="Tədbir">Tədbir</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Dil seçimi</label>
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

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Tarix</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <RichTextEditor
            label="Mətn"
            value={form.content}
            onChange={(next) => setForm((f) => ({ ...f, content: next }))}
            required
            placeholder="Xəbər və ya elanın tam mətnini yazın..."
          />

          <FileUploadField
            label="Şəkil yüklə"
            kind="image"
            folder="news"
            value={form.image_url}
            onChange={(url) => setForm((f) => ({ ...f, image_url: url }))}
            helperText="Xəbər kartı üçün əsas foto (maks. 5 MB)"
          />

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-[#0D2B58]">Yayın Statusu</p>
              <p className="text-[11px] text-slate-500">
                Aktiv olduqda ictimai saytda görünür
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
