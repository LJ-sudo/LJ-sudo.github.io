import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getFriendlyErrorMessage, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CmsTableName } from '../types/database';

interface UseCrudTableOptions {
  orderBy?: string;
  ascending?: boolean;
}

export function useCrudTable<T extends { id: string }>(
  tableName: CmsTableName,
  options: UseCrudTableOptions = {}
) {
  const { orderBy = 'created_at', ascending = false } = options;
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(
    async (fetchOpts?: { silent?: boolean }) => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        setError('Supabase bağlantı açarları (.env) tənzimlənməyib.');
        return;
      }

      if (!fetchOpts?.silent) {
        setLoading(true);
      }
      setError(null);

      try {
        const { data, error: queryError } = await supabase
          .from(tableName)
          .select('*')
          .order(orderBy, { ascending });

        if (queryError) throw queryError;
        setItems((data as T[]) ?? []);
      } catch (err) {
        const msg = getFriendlyErrorMessage(err, 'Məlumatlar yüklənərkən xəta baş verdi.');
        setError(msg);
        if (!fetchOpts?.silent) {
          toast.error(msg);
        }
      } finally {
        if (!fetchOpts?.silent) {
          setLoading(false);
        }
      }
    },
    [ascending, orderBy, tableName]
  );

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel(`bdrnk-rt-${tableName}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: tableName },
        () => {
          void fetchAll({ silent: true });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [fetchAll, tableName]);

  const createItem = useCallback(
    async (payload: Omit<T, 'id' | 'created_at' | 'updated_at'>): Promise<T | null> => {
      setSaving(true);
      try {
        const { data, error: insertError } = await supabase
          .from(tableName)
          .insert(payload as Record<string, unknown>)
          .select('*')
          .single();

        if (insertError) throw insertError;
        const created = data as T;
        setItems((prev) => [created, ...prev.filter((row) => row.id !== created.id)]);
        toast.success('Məlumat uğurla əlavə edildi.');
        return created;
      } catch (err) {
        const msg = getFriendlyErrorMessage(err, 'Əlavə edilərkən xəta baş verdi.');
        toast.error(msg);
        return null;
      } finally {
        setSaving(false);
      }
    },
    [tableName]
  );

  const updateItem = useCallback(
    async (id: string, payload: Partial<Omit<T, 'id' | 'created_at'>>): Promise<T | null> => {
      setSaving(true);
      try {
        const { data, error: updateError } = await supabase
          .from(tableName)
          .update(payload as Record<string, unknown>)
          .eq('id', id)
          .select('*')
          .single();

        if (updateError) throw updateError;
        const updated = data as T;
        setItems((prev) => prev.map((row) => (row.id === id ? updated : row)));
        toast.success('Dəyişikliklər yadda saxlanıldı.');
        return updated;
      } catch (err) {
        const msg = getFriendlyErrorMessage(err, 'Yenilənmə zamanı xəta baş verdi.');
        toast.error(msg);
        return null;
      } finally {
        setSaving(false);
      }
    },
    [tableName]
  );

  const togglePublished = useCallback(
    async (id: string, nextValue: boolean): Promise<boolean> => {
      const res = await updateItem(id, { is_published: nextValue } as unknown as Partial<
        Omit<T, 'id' | 'created_at'>
      >);
      return Boolean(res);
    },
    [updateItem]
  );

  const deleteItem = useCallback(
    async (id: string): Promise<boolean> => {
      setSaving(true);
      try {
        const { error: deleteError } = await supabase.from(tableName).delete().eq('id', id);
        if (deleteError) throw deleteError;
        setItems((prev) => prev.filter((row) => row.id !== id));
        toast.success('Məlumat silindi.');
        return true;
      } catch (err) {
        const msg = getFriendlyErrorMessage(err, 'Silinmə zamanı xəta baş verdi.');
        toast.error(msg);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [tableName]
  );

  return {
    items,
    loading,
    saving,
    error,
    fetchAll,
    createItem,
    updateItem,
    togglePublished,
    deleteItem,
  };
}
