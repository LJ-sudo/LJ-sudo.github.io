import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FileSignature,
  Images,
  Mail,
  Newspaper,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useDashboardStats } from '../hooks/useDashboardStats';
import { formatDateTimeAz, truncateText } from '../lib/format';

export function DashboardPage() {
  const navigate = useNavigate();
  const { metrics, activities, recentMessages, loading, refresh } = useDashboardStats();

  const cards = [
    {
      title: 'Ümumi Xəbərlər',
      value: metrics.newsCount,
      badge: metrics.newsRecentCount > 0 ? `+${metrics.newsRecentCount} yeni` : '+ yeni',
      badgeTone: 'blue' as const,
      icon: Newspaper,
      to: '/news',
    },
    {
      title: 'Kitabxana (PDF)',
      value: metrics.libraryCount,
      badge: `Aktiv dərsliklər (${metrics.libraryActiveCount})`,
      badgeTone: 'emerald' as const,
      icon: BookOpen,
      to: '/library',
    },
    {
      title: 'Qalereya (Media)',
      value: metrics.galleryCount,
      badge: `Tədbirlər & Foto`,
      badgeTone: 'blue' as const,
      icon: Images,
      to: '/gallery',
    },
    {
      title: 'Memorandumlar',
      value: metrics.memorandumsCount,
      badge: 'Əməkdaşlıq',
      badgeTone: 'slate' as const,
      icon: FileSignature,
      to: '/memorandums',
    },
    {
      title: 'Müraciətlər',
      value: metrics.unreadMessagesCount,
      badge: metrics.unreadMessagesCount > 0 ? 'Oxunmamış' : 'Hamısı oxunub',
      badgeTone: metrics.unreadMessagesCount > 0 ? ('amber' as const) : ('emerald' as const),
      icon: Mail,
      to: '/messages',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Sticky Quick Action Bar */}
      <div className="sticky top-16 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-[#F8FAFC]/95 backdrop-blur border-b border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-[#0D2B58]">İdarəetmə Paneli</h2>
          <p className="text-xs text-slate-500">
            Ümumi göstəricilər, real-vaxt fəaliyyətlər və sürətli əməliyyatlar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/news', { state: { openCreate: true } })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Yeni Xəbər
          </button>
          <button
            type="button"
            onClick={() => navigate('/gallery', { state: { openCreate: true } })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Yeni Qalereya
          </button>
          <button
            type="button"
            onClick={() => navigate('/library', { state: { openCreate: true } })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#0D2B58] hover:bg-[#143970] transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Yeni PDF Dərslik
          </button>
          <button
            type="button"
            onClick={() => navigate('/memorandums', { state: { openCreate: true } })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0D2B58] bg-white hover:bg-slate-50 border border-slate-200 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Yeni Memorandum
          </button>
          <button
            type="button"
            onClick={() => void refresh()}
            className="p-2 rounded-xl text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 transition-colors"
            title="Məlumatları yenilə"
            aria-label="Məlumatları yenilə"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => navigate(card.to)}
              className="text-left bg-white p-5 rounded-2xl border border-slate-200 shadow-card hover:shadow-elevated hover:border-blue-200 transition-all group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0D2B58] group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <StatusBadge label={card.badge} tone={card.badgeTone} />
              </div>

              <div className="mt-4">
                {loading ? (
                  <div className="h-8 w-16 bg-slate-200 rounded animate-pulse" />
                ) : (
                  <div className="text-3xl font-display font-extrabold text-[#0D2B58]">
                    {card.value}
                  </div>
                )}
                <p className="text-xs font-semibold text-slate-500 mt-1 flex items-center justify-between">
                  <span>{card.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-[#2563EB] transition-opacity" />
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Activity + Quick Inbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-display font-bold text-[#0D2B58]">Son Fəaliyyətlər</h3>
              <p className="text-xs text-slate-500">Modullar üzrə real-vaxt əlavələr</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/news')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Hamısına bax →
            </button>
          </div>

          {loading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="h-10 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              Hələ heç bir fəaliyyət qeydə alınmayıb.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 px-4 font-semibold">Bölmə</th>
                    <th className="py-2.5 px-4 font-semibold">Başlıq</th>
                    <th className="py-2.5 px-4 font-semibold">Status</th>
                    <th className="py-2.5 px-4 font-semibold">Tarix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {activities.map((act) => (
                    <tr
                      key={act.id}
                      onClick={() => navigate(act.route)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-[#0D2B58] whitespace-nowrap">
                        {act.module}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {truncateText(act.title, 48)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge
                          label={act.statusLabel}
                          tone={act.isPublished ? 'emerald' : 'amber'}
                        />
                      </td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        {formatDateTimeAz(act.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-display font-bold text-[#0D2B58]">
                Sürətli Müraciət Qutusu
              </h3>
              <p className="text-xs text-slate-500">Əlaqə formasından gələn son mesajlar</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/messages')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Müraciətlər →
            </button>
          </div>

          {loading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentMessages.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              Gələn müraciət tapılmadı.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentMessages.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => navigate('/messages')}
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50/80 transition-colors flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      {!msg.is_read && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      )}
                      <span className="text-xs font-bold text-[#0D2B58] truncate">
                        {msg.sender_name}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {truncateText(msg.message, 85)}
                    </p>
                    <p className="text-[11px] text-slate-400">{msg.email}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                    {formatDateTimeAz(msg.created_at)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
