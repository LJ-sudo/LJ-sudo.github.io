import { useEffect, useMemo, useState } from 'react';
import {
  CheckCheck,
  CheckCircle2,
  Eye,
  Mail,
  MailOpen,
  MessageSquareReply,
  Phone,
  Search,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDeleteModal } from '../components/ui/ConfirmDeleteModal';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TableSkeleton } from '../components/ui/TableSkeleton';
import { useCrudTable } from '../hooks/useCrudTable';
import { formatDateTimeAz, truncateText } from '../lib/format';
import { getFriendlyErrorMessage, supabase } from '../lib/supabase';
import type { ContactMessage, ContactStatus } from '../types/database';

type FilterTab = 'Hamısı' | 'Gözləyir' | 'Qəbul edildi' | 'Cavablandırıldı' | 'Oxunmamış';

const STATUS_META: Record<
  ContactStatus,
  { label: string; tone: 'amber' | 'blue' | 'emerald' | 'rose' }
> = {
  pending: { label: 'Gözləyir', tone: 'amber' },
  accepted: { label: 'Qəbul edildi', tone: 'blue' },
  replied: { label: 'Cavablandırıldı', tone: 'emerald' },
  rejected: { label: 'Rədd edildi', tone: 'rose' },
};

function getTrackingCode(msg: ContactMessage): string | null {
  if (msg.tracking_code) return msg.tracking_code.trim().toUpperCase();
  const match = msg.message.match(/^\[(BDRNK-\d{4}-\d{4,6})/i);
  return match ? match[1].toUpperCase() : null;
}

function getDepartment(msg: ContactMessage): string | null {
  if (msg.department) return msg.department.trim();
  const match = msg.message.match(/^\[BDRNK-\d{4}-\d{4,6}\s*·\s*[^·\]]+·\s*([^\]]+)\]/i);
  return match ? match[1].trim() : null;
}

function getStatus(msg: ContactMessage): ContactStatus {
  if (msg.status && msg.status in STATUS_META) return msg.status;
  return 'pending';
}

function isMissingColumnError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = 'code' in err ? String((err as { code?: unknown }).code) : '';
  const message = 'message' in err ? String((err as { message?: unknown }).message) : '';
  return code === '42703' || code === 'PGRST204' || /column .* does not exist/i.test(message);
}

export function MessagesPage() {
  const { items, loading, saving, fetchAll, updateItem, deleteItem } = useCrudTable<ContactMessage>(
    'contact_messages',
    { orderBy: 'created_at', ascending: false }
  );

  const [filter, setFilter] = useState<FilterTab>('Hamısı');
  const [search, setSearch] = useState('');
  const [selectedMsg, setSelectedMsg] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    setReplyText(selectedMsg?.admin_reply ?? '');
  }, [selectedMsg?.id, selectedMsg?.admin_reply]);

  const unreadCount = useMemo(() => items.filter((m) => !m.is_read).length, [items]);
  const pendingCount = useMemo(() => items.filter((m) => getStatus(m) === 'pending').length, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((msg) => {
      const st = getStatus(msg);
      if (filter === 'Gözləyir' && st !== 'pending') return false;
      if (filter === 'Qəbul edildi' && st !== 'accepted') return false;
      if (filter === 'Cavablandırıldı' && st !== 'replied') return false;
      if (filter === 'Oxunmamış' && msg.is_read) return false;
      if (q) {
        const code = getTrackingCode(msg) ?? '';
        const dept = getDepartment(msg) ?? '';
        const hay = `${msg.sender_name} ${msg.email} ${msg.phone ?? ''} ${code} ${dept} ${msg.message}`.toLowerCase();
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

  async function applyStatusUpdate(
    msg: ContactMessage,
    nextStatus: ContactStatus,
    opts?: { reply?: string }
  ) {
    const trimmedReply = opts?.reply !== undefined ? opts.reply.trim() : undefined;
    if (nextStatus === 'replied' && (!trimmedReply || trimmedReply.length === 0)) {
      toast.error('Zəhmət olmasa istifadəçiyə göndəriləcək cavab mətnini yazın.');
      return;
    }

    setActionBusy(true);
    try {
      const extractedCode = getTrackingCode(msg);
      const extractedDept = getDepartment(msg);
      const payload: Record<string, unknown> = {
        status: nextStatus,
        is_read: true,
      };
      if (extractedCode && !msg.tracking_code) payload.tracking_code = extractedCode;
      if (extractedDept && !msg.department) payload.department = extractedDept;
      if (trimmedReply !== undefined) {
        payload.admin_reply = trimmedReply;
        payload.replied_at = new Date().toISOString();
      }

      const { data, error } = await supabase
        .from('contact_messages')
        .update(payload)
        .eq('id', msg.id)
        .select('*')
        .single();

      if (error) throw error;

      const updated = data as ContactMessage;
      if (selectedMsg?.id === msg.id) {
        setSelectedMsg(updated);
      }
      await fetchAll({ silent: true });

      if (nextStatus === 'accepted') {
        toast.success('Müraciət qəbul edildi! İstifadəçi saytda statusunu dərhal görəcək.');
      } else if (nextStatus === 'replied') {
        toast.success('Cavab göndərildi! İstifadəçi izləmə kodu ilə cavabınızı dərhal görəcək.');
      } else if (nextStatus === 'rejected') {
        toast.success('Müraciət rədd edildi kimi işarələndi.');
      } else {
        toast.success('Müraciət statusu yeniləndi.');
      }
    } catch (err) {
      if (isMissingColumnError(err)) {
        toast.error(
          'Zəhmət olmasa 003_contact_status_and_replies.sql skriptini Supabase SQL Editor-da icra edin.'
        );
      } else {
        toast.error(getFriendlyErrorMessage(err, 'Status yenilənərkən xəta baş verdi.'));
      }
    } finally {
      setActionBusy(false);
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

  const selectedCode = selectedMsg ? getTrackingCode(selectedMsg) : null;
  const selectedDept = selectedMsg ? getDepartment(selectedMsg) : null;
  const selectedStatus = selectedMsg ? getStatus(selectedMsg) : 'pending';
  const mailtoSubject = encodeURIComponent(
    `BDRNK Müraciət Cavabı — ${selectedCode || 'Müraciət'}`
  );
  const mailtoBody = encodeURIComponent(replyText.trim());

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-[#0D2B58]">Gələn Müraciətlər</h2>
          <p className="text-xs text-slate-500">
            Əlaqə formasından daxil olan müraciətlər • {unreadCount} oxunmamış • {pendingCount} gözləyən
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 gap-0.5">
          {(['Hamısı', 'Gözləyir', 'Qəbul edildi', 'Cavablandırıldı', 'Oxunmamış'] as FilterTab[]).map(
            (tab) => (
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
                {tab === 'Gözləyir' && pendingCount > 0 ? ` (${pendingCount})` : ''}
                {tab === 'Oxunmamış' && unreadCount > 0 ? ` (${unreadCount})` : ''}
              </button>
            )
          )}
        </div>

        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Göndərən, kod, şöbə və ya mətn üzrə axtar..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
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
                  <th className="py-3 px-4 font-semibold">Göndərən / İzləmə kodu</th>
                  <th className="py-3 px-4 font-semibold">Əlaqə</th>
                  <th className="py-3 px-4 font-semibold">Müraciət mətni</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Tarix</th>
                  <th className="py-3 px-4 font-semibold text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((msg) => {
                  const code = getTrackingCode(msg);
                  const dept = getDepartment(msg);
                  const status = getStatus(msg);
                  const statusMeta = STATUS_META[status];

                  return (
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
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {code && (
                            <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-semibold border border-slate-200">
                              {code}
                            </span>
                          )}
                          {dept && (
                            <span className="text-[11px] text-slate-500 truncate max-w-[160px]">
                              {dept}
                            </span>
                          )}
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
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
                          <span className="text-[10px] text-slate-400">
                            {msg.is_read ? 'Oxunub' : 'Oxunmamış'}
                            {msg.admin_reply ? ' • Cavab var' : ''}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                        {formatDateTimeAz(msg.created_at)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          {status === 'pending' && (
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => void applyStatusUpdate(msg, 'accepted')}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 border border-blue-200 disabled:opacity-50"
                              title="Müraciəti qəbul et"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Qəbul et
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void openMessage(msg)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-[#2563EB] hover:bg-blue-50"
                            title="Bax və cavabla"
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
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail & Reply Modal */}
      <Modal
        open={Boolean(selectedMsg)}
        onClose={() => setSelectedMsg(null)}
        title="Müraciət Mətni və Cavablandırma"
        subtitle={selectedMsg ? formatDateTimeAz(selectedMsg.created_at) : undefined}
        maxWidthClass="max-w-2xl"
      >
        {selectedMsg && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                {selectedCode && (
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono text-xs font-bold text-[#0D2B58]">
                    {selectedCode}
                  </span>
                )}
                {selectedDept && (
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-xs font-semibold text-[#0D2B58]">
                    {selectedDept}
                  </span>
                )}
              </div>
              <StatusBadge
                label={STATUS_META[selectedStatus].label}
                tone={STATUS_META[selectedStatus].tone}
              />
            </div>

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

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void applyStatusUpdate(selectedMsg, 'accepted')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                Müraciəti Qəbul Et
              </button>

              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void applyStatusUpdate(selectedMsg, 'rejected')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" />
                Rədd Et
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="admin-reply-input"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D2B58]"
                >
                  <MessageSquareReply className="w-4 h-4 text-[#2563EB]" />
                  İstifadəçiyə Rəsmi Cavab
                </label>
                {selectedMsg.replied_at && (
                  <span className="text-[11px] text-emerald-700 font-medium">
                    Cavab verilib: {formatDateTimeAz(selectedMsg.replied_at)}
                  </span>
                )}
              </div>

              <textarea
                id="admin-reply-input"
                rows={4}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Müraciət sahibinə göstəriləcək rəsmi cavabı yazın..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={actionBusy || !replyText.trim()}
                  onClick={() => void applyStatusUpdate(selectedMsg, 'replied', { reply: replyText })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  Cavabı Göndər və Bildir
                </button>

                <a
                  href={`mailto:${selectedMsg.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0D2B58] bg-white border border-slate-200 hover:bg-slate-100"
                >
                  <Mail className="w-3.5 h-3.5" />
                  E-poçtla da göndər
                </a>
              </div>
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
