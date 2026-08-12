import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import type { BlockedUser } from '@/types/profile';

const blockedUsersKey = (userId: string | undefined) => ['blocked-users', userId];

type BlockedUserRow = {
  blocked_id: string;
  profiles: { display_name: string } | null;
};

async function fetchBlockedUsers(userId: string): Promise<BlockedUser[]> {
  const { data, error } = await supabase
    .from('blocks')
    .select('blocked_id, profiles!blocks_blocked_id_fkey(display_name)')
    .eq('blocker_id', userId)
    .returns<BlockedUserRow[]>();

  if (error) throw error;

  return (data ?? []).map((row) => ({
    userId: row.blocked_id,
    displayName: row.profiles?.display_name ?? 'Someone',
  }));
}

export function useBlockedUsers() {
  const { user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: blockedUsersKey(userId),
    queryFn: () => fetchBlockedUsers(userId as string),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useBlockUser() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: async (blockedId: string) => {
      if (!userId) throw new Error('Not signed in.');
      const { error } = await supabase.from('blocks').insert({ blocker_id: userId, blocked_id: blockedId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: blockedUsersKey(userId) });
    },
  });
}

export function useUnblockUser() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;

  return useMutation({
    mutationFn: async (blockedId: string) => {
      if (!userId) throw new Error('Not signed in.');
      const { error } = await supabase
        .from('blocks')
        .delete()
        .eq('blocker_id', userId)
        .eq('blocked_id', blockedId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: blockedUsersKey(userId) });
    },
  });
}
