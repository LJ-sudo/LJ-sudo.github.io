import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Briefcase,
  FileSignature,
  GraduationCap,
  Images,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Settings,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  badgeCount?: number;
}

export function AdminLayout() {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    async function loadUnreadCount() {
      try {
        const { count } = await supabase
          .from('contact_messages')
          .select('id', { count: 'exact', head: true })
          .eq('is_read', false);
        if (active && typeof count === 'number') {
          setUnreadCount(count);
        }
      } catch {
        // non-fatal
      }
    }

    void loadUnreadCount();

    const channel = supabase
      .channel('bdrnk-rt-layout-messages')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'contact_messages' },
        (payload) => {
          void loadUnreadCount();
          if (payload.eventType === 'INSERT') {
            toast.info('Yeni müraciət daxil oldu!');
          }
        }
      )
      .subscribe();

    const timer = window.setInterval(() => void loadUnreadCount(), 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
      void supabase.removeChannel(channel);
    };
  }, [location.pathname]);

  const navItems: NavItem[] = [
    { to: '/', label: 'İdarəetmə Paneli', icon: LayoutDashboard },
    { to: '/news', label: 'Xəbərlər və Elanlar', icon: Newspaper },
    { to: '/gallery', label: 'Qalereya (Tədbirlər)', icon: Images },
    { to: '/library', label: 'E-Kitabxana (PDF)', icon: BookOpen },
    { to: '/memorandums', label: 'Memorandumlar', icon: FileSignature },
    { to: '/internships', label: 'İstehsalat Təcrübəsi', icon: Briefcase },
    { to: '/admissions', label: 'DİM Qəbul və İxtisaslar', icon: GraduationCap },
    { to: '/messages', label: 'Gələn Müraciətlər', icon: Mail, badgeCount: unreadCount },
    { to: '/settings', label: 'Sistem Ayarları', icon: Settings },
  ];

  const metaName =
    typeof user?.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : '';
  const displayName = profile?.full_name?.trim() || metaName || 'Elvin müəllim';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  async function handleLogout() {
    await signOut();
    toast.success('Sistemdən təhlükəsiz çıxış edildi.');
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0D2B58] text-white flex flex-col border-r border-white/10 transition-transform duration-200 ease-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center shadow-sm">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-sm font-display font-bold tracking-tight text-white">
                BDRNK • CMS
              </div>
              <div className="text-[11px] text-blue-200/80 font-medium">
                Daxili İdarəetmə
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-blue-200 hover:bg-white/10 hover:text-white"
            aria-label="Menyunu bağla"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Əsas naviqasiya">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                  <span className="shrink-0 px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-500 text-white">
                    {item.badgeCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs text-blue-200/75 space-y-1 shrink-0">
          <div className="flex items-center justify-between">
            <span>İndeksləmə qoruması</span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold text-[10px]">
              noindex
            </span>
          </div>
          <p className="text-[11px] text-blue-200/60 truncate">
            {user?.email ?? 'Daxili superadmin'}
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Menyunu aç"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-display font-bold text-[#0D2B58] truncate">
                Xoş gəldiniz, {displayName}!
              </h1>
              <p className="text-xs text-slate-500 truncate">
                rabitankolleci.edu.az • Daxili İdarəetmə Mərkəzi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                isSupabaseConfigured
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              {isSupabaseConfigured ? 'Real-Vaxt Aktiv' : 'Demo / .env Gözlənilir'}
            </span>

            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div
                className="w-9 h-9 rounded-full bg-[#0D2B58] text-white text-xs font-bold flex items-center justify-center shadow-sm"
                title={displayName}
              >
                {initials || 'EM'}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 border border-slate-200 hover:border-rose-200 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Çıxış</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
