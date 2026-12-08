import { useState, type FormEvent } from 'react';
import { ExternalLink, FileText, GraduationCap, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDeleteModal } from '../components/ui/ConfirmDeleteModal';
import { EmptyState } from '../components/ui/EmptyState';
import { FileUploadField } from '../components/ui/FileUploadField';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TableSkeleton } from '../components/ui/TableSkeleton';
import { useCrudTable } from '../hooks/useCrudTable';
import type { AdmissionItem, AdmissionSpecialty, AdmissionStatus } from '../types/database';

interface AdmissionFormState {
  year: string;
  quota_info: string;
  admission_rules_pdf: string | null;
  specialty_list: AdmissionSpecialty[];
  status: AdmissionStatus;
}

const DEFAULT_SPECIALTY: AdmissionSpecialty = {
  code: '',
  name: '',
  quota: 30,
  tuition: '1200 AZN',
};

const INITIAL_FORM: AdmissionFormState = {
  year: '2026/2027',
  quota_info: '',
  admission_rules_pdf: null,
  specialty_list: [{ ...DEFAULT_SPECIALTY }],
  status: 'Aktiv',
};

export function AdmissionsPage() {
  const { items, loading, saving, createItem, updateItem, deleteItem } =
    useCrudTable<AdmissionItem>('admissions', { orderBy: 'year', ascending: false });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdmissionItem | null>(null);
  const [form, setForm] = useState<AdmissionFormState>(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AdmissionItem | null>(null);

  function openCreateModal() {
    setEditingItem(null);
    setForm({ ...INITIAL_FORM, specialty_list: [{ ...DEFAULT_SPECIALTY }] });
    setModalOpen(true);
  }

  function openEditModal(item: AdmissionItem) {
    setEditingItem(item);
    setForm({
      year: item.year,
      quota_info: item.quota_info,
      admission_rules_pdf: item.admission_rules_pdf,
      specialty_list:
        Array.isArray(item.specialty_list) && item.specialty_list.length > 0
          ? item.specialty_list
          : [{ ...DEFAULT_SPECIALTY }],
      status: item.status,
    });
    setModalOpen(true);
  }

  function updateSpecialtyRow(idx: number, patch: Partial<AdmissionSpecialty>) {
    setForm((prev) => ({
      ...prev,
      specialty_list: prev.specialty_list.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    }));
  }

  function addSpecialtyRow() {
    setForm((prev) => ({
      ...prev,
      specialty_list: [...prev.specialty_list, { ...DEFAULT_SPECIALTY }],
    }));
  }

  function removeSpecialtyRow(idx: number) {
    setForm((prev) => ({
      ...prev,
      specialty_list: prev.specialty_list.filter((_, i) => i !== idx),
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.year.trim() || !form.quota_info.trim()) {
      toast.error('Tədris ili və kvota məlumatı daxil edilməlidir.');
      return;
    }

    const cleanedSpecialties = form.specialty_list
      .filter((s) => s.code.trim() || s.name.trim())
      .map((s) => ({
        code: s.code.trim(),
        name: s.name.trim(),
        quota: Math.max(0, Math.floor(Number(s.quota) || 0)),
        tuition: s.tuition?.trim() || '',
      }));

    const payload = {
      year: form.year.trim(),
      quota_info: form.quota_info.trim(),
      admission_rules_pdf: form.admission_rules_pdf,
      specialty_list: cleanedSpecialties,
      status: form.status,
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

  function statusTone(status: AdmissionStatus): 'emerald' | 'slate' | 'amber' {
    if (status === 'Aktiv') return 'emerald';
    if (status === 'Qaralama') return 'amber';
    return 'slate';
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-[#0D2B58]">
            DİM Qəbul və İxtisaslar
          </h2>
          <p className="text-xs text-slate-500">
            Tədris illəri üzrə qəbul qaydaları, plan yerləri və rəsmi ixtisas siyahısı
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Yeni Qəbul Planı
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={4} cols={5} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Qəbul planı tapılmadı"
          description="2026/2027 və növbəti tədris illəri üçün DİM qəbul qaydaları və plan yerlərini əlavə edin."
          actionLabel="İlk qəbul planını əlavə et"
          onAction={openCreateModal}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Tədris ili</th>
                  <th className="py-3 px-4 font-semibold">Qaydalar PDF</th>
                  <th className="py-3 px-4 font-semibold">İxtisas sayları</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {items.map((item) => {
                  const list = Array.isArray(item.specialty_list) ? item.specialty_list : [];
                  const totalQuota = list.reduce((sum, s) => sum + (Number(s.quota) || 0), 0);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-display font-bold text-[#0D2B58] text-sm">
                          {item.year}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate max-w-xs">
                          {item.quota_info}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {item.admission_rules_pdf ? (
                          <a
                            href={item.admission_rules_pdf}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold border border-rose-200/70"
                          >
                            <FileText className="w-3.5 h-3.5" /> Qaydalar PDF{' '}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-slate-400">Yüklənməyib</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-bold text-[#0D2B58]">{list.length} ixtisas</span>
                        <span className="text-slate-400"> • {totalQuota} plan yeri</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge label={item.status} tone={statusTone(item.status)} />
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
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Qəbul Planına Düzəliş Et' : 'Yeni Qəbul Planı Əlavə Et'}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Tədris ili <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                placeholder="2026/2027"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value as AdmissionStatus }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="Aktiv">Aktiv</option>
                <option value="Qaralama">Qaralama</option>
                <option value="Arxiv">Arxiv</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Kvota və ümumi məlumat <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={2}
              value={form.quota_info}
              onChange={(e) => setForm((f) => ({ ...f, quota_info: e.target.value }))}
              placeholder="Məs: 9 və 11 illik bazadan dövlət sifarişli və ödənişli əsaslarla qəbul"
              required
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <FileUploadField
            label="Qəbul qaydaları sənədi (PDF)"
            kind="pdf"
            folder="admissions"
            value={form.admission_rules_pdf}
            onChange={(url) => setForm((f) => ({ ...f, admission_rules_pdf: url }))}
          />

          {/* Dynamic Specialty List Editor */}
          <div className="space-y-2.5 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#0D2B58]">
                İxtisasların siyahısı və plan yerləri
              </label>
              <button
                type="button"
                onClick={addSpecialtyRow}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100"
              >
                <Plus className="w-3.5 h-3.5" /> İxtisas əlavə et
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {form.specialty_list.map((spec, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 items-center"
                >
                  <input
                    type="text"
                    value={spec.code}
                    onChange={(e) => updateSpecialtyRow(idx, { code: e.target.value })}
                    placeholder="Kod (040554)"
                    className="col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={spec.name}
                    onChange={(e) => updateSpecialtyRow(idx, { name: e.target.value })}
                    placeholder="İxtisasın adı"
                    className="col-span-5 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="number"
                    min={0}
                    value={spec.quota}
                    onChange={(e) =>
                      updateSpecialtyRow(idx, { quota: Number(e.target.value) || 0 })
                    }
                    placeholder="Yer"
                    className="col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <div className="col-span-2 flex items-center justify-end gap-1">
                    <input
                      type="text"
                      value={spec.tuition ?? ''}
                      onChange={(e) => updateSpecialtyRow(idx, { tuition: e.target.value })}
                      placeholder="1200 ₼"
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => removeSpecialtyRow(idx)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0"
                      title="Sətri sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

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
        itemLabel={deleteTarget ? `${deleteTarget.year} tədris ili` : undefined}
        loading={saving}
      />
    </div>
  );
}
