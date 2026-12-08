import { useMemo, useState } from 'react';
import { CheckCheck, Eye, Mail, MailOpen, Phone, Search, Trash2 } from 'lucide-react';
import { ConfirmDeleteModal } from '../components/ui/ConfirmDeleteModal';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TableSkeleton } from '../components/ui/TableSkeleton';
import { useCrudTable } from '../hooks/useCrudTable';
import { formatDateTimeAz, truncateText } from '../lib/format';
import type { ContactMessage } from '../types/database';

type ReadFilter = 'Hamısı' | 'Oxunmamış' | 'Oxunmuş';

export function MessagesPage() {
  const { items, loading, saving, updateItem, deleteItem } = useCrudTable<ContactMessage>(
    'contact_messages',
    { orderBy: 'created_at', ascending: false }
  );

  const [filter, setFilter] = useState<ReadFilter>('Hamısı');
  const [search, setSearch] = useState('');
  const [selectedMsg, setSelectedMsg] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const unreadCount = useMemo(() => items.filter((m) => !m.is_read).length, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((msg) => {
      if (filter === 'Oxunmamış' && msg.is_read) return false;
      if (filter === 'Oxunmuş' && !msg.is_read) return false;
      if (q) {
        const hay = `${msg.sender_name} ${msg.email} ${msg.phone ?? ''} ${msg.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [filter, items, search]);

  async function openMessage(msg: ContactMessage) {
    setSelectedMsg(msg);
    if (!msg.is_read) {
      const updated = await updateItem(msg.id, { is_read: true });
      if (updated) setSelectedMsg(updated);
    }
  }

  async function toggleReadStatus(msg: ContactMessage) {
    const updated = await updateItem(msg.id, { is_read: !msg.is_read });
    if (updated && selectedMsg?.id === msg.id) {
      setSelectedMsg(updated);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const ok = await deleteItem(deleteTarget.id);
    if (ok) {
      if (selectedMsg?.id === deleteTarget.id) setSelectedMsg(null);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-[#0D2B58]">Gələn Müraciətlər</h2>
          <p className="text-xs text-slate-500">
            Əlaqə formasından daxil olan müraciətlər • {unreadCount} oxunmamış mesaj
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          {(['Hamısı', 'Oxunmamış', 'Oxunmuş'] as ReadFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === tab
                  ? 'bg-white text-[#0D2B58] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
              {tab === 'Oxunmamış' && unreadCount > 0 ? ` (${unreadCount})` : ''}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Göndərən, e-poçt və ya mətn üzrə axtar..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="Müraciət tapılmadı"
          description="Seçilmiş filtr üzrə əlaqə müraciəti mövcud deyil."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Göndərən</th>
                  <th className="py-3 px-4 font-semibold">Əlaqə</th>
                  <th className="py-3 px-4 font-semibold">Müraciət mətni</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Tarix</th>
                  <th className="py-3 px-4 font-semibold text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((msg) => (
                  <tr
                    key={msg.id}
                    className={`transition-colors ${
                      msg.is_read ? 'hover:bg-slate-50/70' : 'bg-blue-50/35 hover:bg-blue-50/60'
                    }`}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {!msg.is_read && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        )}
                        <span className="font-semibold text-[#0D2B58]">{msg.sender_name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-700 font-medium">{msg.email}</div>
                      {msg.phone && <div className="text-[11px] text-slate-400">{msg.phone}</div>}
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <button
                        type="button"
                        onClick={() => void openMessage(msg)}
                        className="text-left text-slate-700 hover:text-[#2563EB] line-clamp-2"
                      >
                        {truncateText(msg.message, 85)}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge
                        label={msg.is_read ? 'Oxunub' : 'Oxunmamış'}
                        tone={msg.is_read ? 'slate' : 'emerald'}
                      />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                      {formatDateTimeAz(msg.created_at)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void openMessage(msg)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-[#2563EB] hover:bg-blue-50"
                          title="Ətraflı bax"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleReadStatus(msg)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-emerald-600 hover:bg-emerald-50"
                          title={msg.is_read ? 'Oxunmamış et' : 'Oxunmuş kimi işarələ'}
                        >
                          {msg.is_read ? (
                            <Mail className="w-4 h-4" />
                          ) : (
                            <MailOpen className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(msg)}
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

      {/* Detail Modal */}
      <Modal
        open={Boolean(selectedMsg)}
        onClose={() => setSelectedMsg(null)}
        title="Müraciət Mətni"
        subtitle={selectedMsg ? formatDateTimeAz(selectedMsg.created_at) : undefined}
      >
        {selectedMsg && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block">Göndərən</span>
                <strong className="text-sm text-[#0D2B58]">{selectedMsg.sender_name}</strong>
              </div>
              <div className="flex flex-col gap-1">
                <a
                  href={`mailto:${selectedMsg.email}`}
                  className="inline-flex items-center gap-1.5 text-[#2563EB] font-semibold hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" /> {selectedMsg.email}
                </a>
                {selectedMsg.phone && (
                  <a
                    href={`tel:${selectedMsg.phone}`}
                    className="inline-flex items-center gap-1.5 text-slate-700 font-semibold hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5" /> {selectedMsg.phone}
                  </a>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
              {selectedMsg.message}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => void toggleReadStatus(selectedMsg)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0D2B58] bg-slate-100 hover:bg-slate-200"
              >
                <CheckCheck className="w-4 h-4" />
                {selectedMsg.is_read ? 'Oxunmamış et' : 'Oxunmuş kimi işarələ'}
              </button>

              <button
                type="button"
                onClick={() => setDeleteTarget(selectedMsg)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200"
              >
                <Trash2 className="w-4 h-4" /> Müraciəti sil
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        itemLabel={deleteTarget?.sender_name}
        loading={saving}
      />
    </div>
  );
}
