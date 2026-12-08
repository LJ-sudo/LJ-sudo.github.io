import { useMemo, useState, type FormEvent } from 'react';
import { Briefcase, ExternalLink, FileText, Loader2, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDeleteModal } from '../components/ui/ConfirmDeleteModal';
import { EmptyState } from '../components/ui/EmptyState';
import { FileUploadField } from '../components/ui/FileUploadField';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TableSkeleton } from '../components/ui/TableSkeleton';
import { useCrudTable } from '../hooks/useCrudTable';
import { truncateText } from '../lib/format';
import type { InternshipItem } from '../types/database';

interface InternshipFormState {
  enterprise_name: string;
  specialty: string;
  student_count: number;
  details: string;
  doc_url: string | null;
  is_published: boolean;
}

const INITIAL_FORM: InternshipFormState = {
  enterprise_name: '',
  specialty: '',
  student_count: 15,
  details: '',
  doc_url: null,
  is_published: true,
};

export function InternshipsPage() {
  const { items, loading, saving, createItem, updateItem, togglePublished, deleteItem } =
    useCrudTable<InternshipItem>('internships', { orderBy: 'created_at', ascending: false });

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InternshipItem | null>(null);
  const [form, setForm] = useState<InternshipFormState>(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<InternshipItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.enterprise_name} ${item.specialty} ${item.details}`.toLowerCase().includes(q)
    );
  }, [items, search]);

  function openCreateModal() {
    setEditingItem(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  }

  function openEditModal(item: InternshipItem) {
    setEditingItem(item);
    setForm({
      enterprise_name: item.enterprise_name,
      specialty: item.specialty,
      student_count: item.student_count,
      details: item.details,
      doc_url: item.doc_url,
      is_published: item.is_published,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.enterprise_name.trim() || !form.specialty.trim() || !form.details.trim()) {
      toast.error('Müəssisə adı, ixtisas və təcrübə detalları daxil edilməlidir.');
      return;
    }

    const payload = {
      enterprise_name: form.enterprise_name.trim(),
      specialty: form.specialty.trim(),
      student_count: Math.max(0, Math.floor(Number(form.student_count) || 0)),
      details: form.details.trim(),
      doc_url: form.doc_url,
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
          <h2 className="text-lg font-display font-bold text-[#0D2B58]">İstehsalat Təcrübəsi</h2>
          <p className="text-xs text-slate-500">
            Təcrübə bazası müəssisələri, göndərilən tələbə sayı və rəsmi əmrlər
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Yeni Təcrübə Bazası
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-card">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Müəssisə və ya ixtisas üzrə axtar..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="İstehsalat təcrübəsi qeydi tapılmadı"
          description="Müəssisələrlə bağlanan təcrübə müqavilələri və kvotaları əlavə edin."
          actionLabel="İlk müəssisəni əlavə et"
          onAction={openCreateModal}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Müəssisə</th>
                  <th className="py-3 px-4 font-semibold">İxtisas</th>
                  <th className="py-3 px-4 font-semibold">Tələbə sayı</th>
                  <th className="py-3 px-4 font-semibold">Sənəd</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-[#0D2B58]">{item.enterprise_name}</div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {truncateText(item.details, 60)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{item.specialty}</td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0D2B58] font-bold">
                        <Users className="w-3 h-3 text-[#2563EB]" /> {item.student_count}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.doc_url ? (
                        <a
                          href={item.doc_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold border border-rose-200/70"
                        >
                          <FileText className="w-3.5 h-3.5" /> PDF <ExternalLink className="w-3 h-3" />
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
        title={editingItem ? 'Təcrübə Məlumatına Düzəliş Et' : 'Yeni İstehsalat Təcrübəsi'}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Müəssisə adı <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={form.enterprise_name}
              onChange={(e) => setForm((f) => ({ ...f, enterprise_name: e.target.value }))}
              placeholder="Məs: Aztelekom MMC / Baktelecom"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                İxtisas / Sahə <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.specialty}
                onChange={(e) => setForm((f) => ({ ...f, specialty: e.target.value }))}
                placeholder="Məs: Kompüter sistemləri və kompleksləri"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Tələbə sayı</label>
              <input
                type="number"
                min={0}
                value={form.student_count}
                onChange={(e) =>
                  setForm((f) => ({ ...f, student_count: Number(e.target.value) || 0 }))
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Təcrübə detalları <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={4}
              value={form.details}
              onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
              placeholder="Təcrübə müddəti, rəhbərlik, tələb olunan sənədlər və proqram..."
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <FileUploadField
            label="PDF qaydalar / əmrlər"
            kind="pdf"
            folder="internships"
            value={form.doc_url}
            onChange={(url) => setForm((f) => ({ ...f, doc_url: url }))}
          />

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-[#0D2B58]">Yayın Statusu</p>
              <p className="text-[11px] text-slate-500">İstehsalat təcrübəsi səhifəsində görünsün</p>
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
        itemLabel={deleteTarget?.enterprise_name}
        loading={saving}
      />
    </div>
  );
}
