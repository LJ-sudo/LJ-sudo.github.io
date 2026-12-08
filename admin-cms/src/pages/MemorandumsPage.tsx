import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { ExternalLink, FileSignature, FileText, Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDeleteModal } from '../components/ui/ConfirmDeleteModal';
import { EmptyState } from '../components/ui/EmptyState';
import { FileUploadField } from '../components/ui/FileUploadField';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TableSkeleton } from '../components/ui/TableSkeleton';
import { useCrudTable } from '../hooks/useCrudTable';
import { formatDateAz, todayInputDate, truncateText } from '../lib/format';
import type { LanguageCode, MemorandumItem } from '../types/database';

interface MemorandumFormState {
  partner_name: string;
  description: string;
  doc_url: string | null;
  sign_date: string;
  logo_url: string | null;
  language: LanguageCode;
  is_published: boolean;
}

const INITIAL_FORM: MemorandumFormState = {
  partner_name: '',
  description: '',
  doc_url: null,
  sign_date: todayInputDate(),
  logo_url: null,
  language: 'AZ',
  is_published: true,
};

export function MemorandumsPage() {
  const location = useLocation();
  const { items, loading, saving, createItem, updateItem, togglePublished, deleteItem } =
    useCrudTable<MemorandumItem>('memorandums', { orderBy: 'sign_date', ascending: false });

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MemorandumItem | null>(null);
  const [form, setForm] = useState<MemorandumFormState>(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<MemorandumItem | null>(null);

  useEffect(() => {
    const state = location.state as { openCreate?: boolean } | null;
    if (state?.openCreate) {
      openCreateModal();
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.partner_name} ${item.description}`.toLowerCase().includes(q)
    );
  }, [items, search]);

  function openCreateModal() {
    setEditingItem(null);
    setForm({ ...INITIAL_FORM, sign_date: todayInputDate() });
    setModalOpen(true);
  }

  function openEditModal(item: MemorandumItem) {
    setEditingItem(item);
    setForm({
      partner_name: item.partner_name,
      description: item.description,
      doc_url: item.doc_url,
      sign_date: item.sign_date || todayInputDate(),
      logo_url: item.logo_url,
      language: item.language,
      is_published: item.is_published,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.partner_name.trim() || !form.description.trim()) {
      toast.error('Qurumun adı və qısa təsvir sahələri daxil edilməlidir.');
      return;
    }

    const payload = {
      partner_name: form.partner_name.trim(),
      description: form.description.trim(),
      doc_url: form.doc_url,
      sign_date: form.sign_date,
      logo_url: form.logo_url,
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
          <h2 className="text-lg font-display font-bold text-[#0D2B58]">
            Memorandumlar və Əməkdaşlıq
          </h2>
          <p className="text-xs text-slate-500">
            Beynəlxalq və yerli tərəfdaşlıq sazişləri, memorandumlar
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Yeni Memorandum
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-card">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tərəfdaş qurum üzrə axtar..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileSignature}
          title="Memorandum tapılmadı"
          description="Tərəfdaş qurumlarla imzalanmış memorandum və əməkdaşlıq sənədlərini əlavə edin."
          actionLabel="Yeni Memorandum əlavə et"
          onAction={openCreateModal}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Tərəfdaş Qurum</th>
                  <th className="py-3 px-4 font-semibold">Saziş tarixi</th>
                  <th className="py-3 px-4 font-semibold">Dil</th>
                  <th className="py-3 px-4 font-semibold">Sənəd (PDF)</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 max-w-md">
                        {item.logo_url ? (
                          <img
                            src={item.logo_url}
                            alt={item.partner_name}
                            className="w-10 h-10 rounded-lg object-contain border border-slate-200 bg-white p-1 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                            <FileSignature className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0D2B58] truncate">
                            {item.partner_name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {truncateText(item.description, 65)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                      {formatDateAz(item.sign_date)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-600">
                      {item.language}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.doc_url ? (
                        <a
                          href={item.doc_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold border border-rose-200/70"
                        >
                          <FileText className="w-3.5 h-3.5" /> PDF Bax{' '}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">Yoxdur</span>
                      )}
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
        title={editingItem ? 'Memoranduma Düzəliş Et' : 'Yeni Memorandum Əlavə Et'}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Qurumun adı <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={form.partner_name}
              onChange={(e) => setForm((f) => ({ ...f, partner_name: e.target.value }))}
              placeholder="Məs: ALT Logistika və Nəqliyyat Akademiyası"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Sənəd tarixi</label>
              <input
                type="date"
                value={form.sign_date}
                onChange={(e) => setForm((f) => ({ ...f, sign_date: e.target.value }))}
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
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

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Qısa təsvir <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Əməkdaşlıq istiqamətləri, birgə layihələr və saziş şərtləri..."
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <FileUploadField
            label="PDF Saziş sənədi"
            kind="pdf"
            folder="memorandums"
            value={form.doc_url}
            onChange={(url) => setForm((f) => ({ ...f, doc_url: url }))}
          />

          <FileUploadField
            label="Qurum loqosu / şəkli"
            kind="image"
            folder="memorandum-logos"
            value={form.logo_url}
            onChange={(url) => setForm((f) => ({ ...f, logo_url: url }))}
          />

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-[#0D2B58]">Yayın Statusu</p>
              <p className="text-[11px] text-slate-500">Saytın Memorandumlar bölməsində göstər</p>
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
        itemLabel={deleteTarget?.partner_name}
        loading={saving}
      />
    </div>
  );
}
