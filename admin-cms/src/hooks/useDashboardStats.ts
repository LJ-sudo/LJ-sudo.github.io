import { useCallback, useEffect, useState } from 'react';
import { getFriendlyErrorMessage, isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  ActivityFeedItem,
  ContactMessage,
  DashboardMetrics,
  GalleryItem,
  InternshipItem,
  LibraryItem,
  MemorandumItem,
  NewsItem,
} from '../types/database';

const EMPTY_METRICS: DashboardMetrics = {
  newsCount: 0,
  newsRecentCount: 0,
  libraryCount: 0,
  libraryActiveCount: 0,
  memorandumsCount: 0,
  internshipsCount: 0,
  admissionsCount: 0,
  galleryCount: 0,
  unreadMessagesCount: 0,
  totalMessagesCount: 0,
};

export function useDashboardStats() {
  const [metrics, setMetrics] = useState<DashboardMetrics>(EMPTY_METRICS);
  const [activities, setActivities] = useState<ActivityFeedItem[]>([]);
  const [recentMessages, setRecentMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async (opts?: { silent?: boolean }) => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('Supabase bağlantısı konfiqurasiya edilməyib.');
      return;
    }

    if (!opts?.silent) {
      setLoading(true);
    }
    setError(null);

    try {
      const weekAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

      const [
        newsTotal,
        newsRecent,
        libTotal,
        libActive,
        memTotal,
        intTotal,
        admTotal,
        galTotal,
        msgTotal,
        msgUnread,
        latestNewsRes,
        latestLibRes,
        latestMemRes,
        latestIntRes,
        latestGalRes,
        latestMsgRes,
      ] = await Promise.all([
        supabase.from('news').select('id', { count: 'exact', head: true }),
        supabase.from('news').select('id', { count: 'exact', head: true }).gte('created_at', weekAgoIso),
        supabase.from('library').select('id', { count: 'exact', head: true }),
        supabase.from('library').select('id', { count: 'exact', head: true }).eq('is_published', true),
        supabase.from('memorandums').select('id', { count: 'exact', head: true }),
        supabase.from('internships').select('id', { count: 'exact', head: true }),
        supabase.from('admissions').select('id', { count: 'exact', head: true }),
        supabase.from('gallery_items').select('id', { count: 'exact', head: true }),
        supabase.from('contact_messages').select('id', { count: 'exact', head: true }),
        supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
        supabase.from('news').select('*').order('created_at', { ascending: false }).limit(4),
        supabase.from('library').select('*').order('created_at', { ascending: false }).limit(3),
        supabase.from('memorandums').select('*').order('created_at', { ascending: false }).limit(3),
        supabase.from('internships').select('*').order('created_at', { ascending: false }).limit(2),
        supabase.from('gallery_items').select('*').order('created_at', { ascending: false }).limit(3),
        supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(5),
      ]);

      setMetrics({
        newsCount: newsTotal.count ?? 0,
        newsRecentCount: newsRecent.count ?? 0,
        libraryCount: libTotal.count ?? 0,
        libraryActiveCount: libActive.count ?? 0,
        memorandumsCount: memTotal.count ?? 0,
        internshipsCount: intTotal.count ?? 0,
        admissionsCount: admTotal.count ?? 0,
        galleryCount: galTotal.error ? 0 : (galTotal.count ?? 0),
        totalMessagesCount: msgTotal.count ?? 0,
        unreadMessagesCount: msgUnread.count ?? 0,
      });

      const feed: ActivityFeedItem[] = [];

      for (const n of (latestNewsRes.data as NewsItem[] | null) ?? []) {
        feed.push({
          id: `news-${n.id}`,
          module: 'Xəbərlər',
          title: n.title,
          statusLabel: n.is_published ? 'Yayında' : 'Qaralama',
          isPublished: n.is_published,
          createdAt: n.created_at,
          route: '/news',
        });
      }

      for (const b of (latestLibRes.data as LibraryItem[] | null) ?? []) {
        feed.push({
          id: `lib-${b.id}`,
          module: 'Kitabxana',
          title: b.title,
          statusLabel: b.is_published ? 'Yayında' : 'Qaralama',
          isPublished: b.is_published,
          createdAt: b.created_at,
          route: '/library',
        });
      }

      for (const m of (latestMemRes.data as MemorandumItem[] | null) ?? []) {
        feed.push({
          id: `mem-${m.id}`,
          module: 'Memorandumlar',
          title: m.partner_name,
          statusLabel: m.is_published ? 'Yayında' : 'Qaralama',
          isPublished: m.is_published,
          createdAt: m.created_at,
          route: '/memorandums',
        });
      }

      for (const i of (latestIntRes.data as InternshipItem[] | null) ?? []) {
        feed.push({
          id: `int-${i.id}`,
          module: 'Təcrübə',
          title: `${i.enterprise_name} — ${i.specialty}`,
          statusLabel: i.is_published ? 'Yayında' : 'Qaralama',
          isPublished: i.is_published,
          createdAt: i.created_at,
          route: '/internships',
        });
      }

      if (!latestGalRes.error) {
        for (const g of (latestGalRes.data as GalleryItem[] | null) ?? []) {
          feed.push({
            id: `gal-${g.id}`,
            module: 'Qalereya',
            title: g.title,
            statusLabel: g.is_published ? 'Yayında' : 'Qaralama',
            isPublished: g.is_published,
            createdAt: g.created_at,
            route: '/gallery',
          });
        }
      }

      feed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setActivities(feed.slice(0, 8));
      setRecentMessages((latestMsgRes.data as ContactMessage[] | null) ?? []);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Statistika yüklənmədi.'));
    } finally {
      if (!opts?.silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel('bdrnk-rt-dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news' }, () => {
        void fetchDashboard({ silent: true });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'library' }, () => {
        void fetchDashboard({ silent: true });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'memorandums' }, () => {
        void fetchDashboard({ silent: true });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'internships' }, () => {
        void fetchDashboard({ silent: true });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'admissions' }, () => {
        void fetchDashboard({ silent: true });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gallery_items' }, () => {
        void fetchDashboard({ silent: true });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contact_messages' }, () => {
        void fetchDashboard({ silent: true });
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [fetchDashboard]);

  return {
    metrics,
    activities,
    recentMessages,
    loading,
    error,
    refresh: fetchDashboard,
  };
}
