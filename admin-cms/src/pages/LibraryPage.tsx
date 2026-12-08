import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { BookOpen, ExternalLink, FileText, Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDeleteModal } from '../components/ui/ConfirmDeleteModal';
import { EmptyState } from '../components/ui/EmptyState';
import { FileUploadField } from '../components/ui/FileUploadField';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TableSkeleton } from '../components/ui/TableSkeleton';
import { useCrudTable } from '../hooks/useCrudTable';
import type { LanguageCode, LibraryItem } from '../types/database';

interface LibraryFormState {
  title: string;
  author: string;
  subject: string;
  file_url: string | null;
  cover_url: string | null;
  language: LanguageCode;
  is_published: boolean;
}

const INITIAL_FORM: LibraryFormState = {
  title: '',
  author: '',
  subject: '',
  file_url: null,
  cover_url: null,
  language: 'AZ',
  is_published: true,
};

export function LibraryPage() {
  const location = useLocation();
  const { items, loading, saving, createItem, updateItem, togglePublished, deleteItem } = useCrudTable<LibraryItem>(
    'library',
    { orderBy: 'created_at', ascending: false }
  );

  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState<'Hamısı' | LanguageCode>('Hamısı');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LibraryItem | null>(null);
  const [form, setForm] = useState<LibraryFormState>(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<LibraryItem | null>(null);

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
      if (langFilter !== 'Hamısı' && item.language !== langFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.author} ${item.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, langFilter, search]);

  function openCreateModal() {
    setEditingItem(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  }

  function openEditModal(item: LibraryItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      author: item.author,
      subject: item.subject,
      file_url: item.file_url,
      cover_url: item.cover_url,
      language: item.language,
      is_published: item.is_published,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim() || !form.subject.trim()) {
      toast.error('Kitab adı, müəllif və fənn sahələri boş ola bilməz.');
      return;
    }
    if (!form.file_url) {
      toast.error('PDF dərs vəsaitini yükləyin.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      author: form.author.trim(),
      subject: form.subject.trim(),
      file_url: form.file_url,
      cover_url: form.cover_url,
      language: form.language,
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
          <h2 className="text-lg font-display font-bold text-[#0D2B58]">E-Kitabxana (PDF Dərsliklər)</h2>
          <p className="text-xs text-slate-500">
            Elektron dərsliklər, mühazirə vəsaitləri və tədris ədəbiyyatı
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Yeni PDF Dərslik
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-card flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Kitab adı, müəllif və ya fənn üzrə axtar..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
          />
        </div>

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

      {loading ? (
        <TableSkeleton rows={5} cols={7} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="E-Kitabxanada uyğun dərslik tapılmadı"
          description="Yeni PDF dərslik əlavə edərək tələbələr üçün elektron kitabxananı zənginləşdirin."
          actionLabel="Yeni PDF Dərslik əlavə et"
          onAction={openCreateModal}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Kitab adı</th>
                  <th className="py-3 px-4 font-semibold">Müəllif</th>
                  <th className="py-3 px-4 font-semibold">Fənn</th>
                  <th className="py-3 px-4 font-semibold">Dil</th>
                  <th className="py-3 px-4 font-semibold">PDF Faylı</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 max-w-xs">
                        {item.cover_url ? (
                          <img
                            src={item.cover_url}
                            alt={item.title}
                            className="w-10 h-12 rounded-md object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-12 rounded-md bg-blue-50 text-[#0D2B58] flex items-center justify-center shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                        )}
                        <span className="font-semibold text-[#0D2B58] line-clamp-2">
                          {item.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{item.author}</td>
                    <td className="py-3.5 px-4 text-slate-600">{item.subject}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-600">{item.language}</td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <a
                        href={item.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold border border-rose-200/70 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" /> PDF Aç <ExternalLink className="w-3 h-3" />
                      </a>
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Dərsliyə Düzəliş Et' : 'Yeni PDF Dərslik Əlavə Et'}
        subtitle="PDF sənədlər 25 MB, üzlük şəkilləri isə 5 MB limitinə qədər dəstəklənir."
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Kitabın adı <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Məs: Çoxkanallı telekommunikasiya sistemləri"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Müəllif <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                placeholder="Müəllifin ad və soyadı"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Mövzu / Fənn <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                placeholder="Məs: Telekommunikasiya"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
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

          <FileUploadField
            label="PDF fayl yükləmə"
            kind="pdf"
            folder="library"
            value={form.file_url}
            onChange={(url) => setForm((f) => ({ ...f, file_url: url }))}
            required
            helperText="Dərsliyin tam elektron PDF versiyası"
          />

          <FileUploadField
            label="Üzlük şəkli (İxtiyari)"
            kind="image"
            folder="library-covers"
            value={form.cover_url}
            onChange={(url) => setForm((f) => ({ ...f, cover_url: url }))}
          />

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-[#0D2B58]">Yayında</p>
              <p className="text-[11px] text-slate-500">Kitabxana bölməsində dərhal əlçatan olsun</p>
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
