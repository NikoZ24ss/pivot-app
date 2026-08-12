import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import type { AppNotification } from '@/types/notification';

type NotificationRow = {
  id: string;
  watch_party_id: string | null;
  kind: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
};

const notificationsKey = (userId: string | undefined) => ['notifications', userId];

async function fetchNotifications(userId: string): Promise<AppNotification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, watch_party_id, kind, title, body, read, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .returns<NotificationRow[]>();

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    watchPartyId: row.watch_party_id,
    kind: row.kind,
    title: row.title,
    body: row.body,
    read: row.read,
    createdAt: row.created_at,
  }));
}

// Multiple components (Alerts screen, tab bar badge, Home's bell button) call
// this with the same query key, so React Query dedupes them into a single
// shared request/cache entry instead of one fetch per consumer.
export function useNotifications() {
  const { user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: notificationsKey(userId),
    queryFn: () => fetchNotifications(userId as string),
    enabled: !!userId,
  });
}

export function useUnreadNotificationCount() {
  const { data } = useNotifications();
  return data?.filter((notification) => !notification.read).length ?? 0;
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationsKey(userId) });
    },
  });
}
