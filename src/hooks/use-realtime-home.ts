import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { supabase } from '@/lib/supabase';

export function useRealtimeHome() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('home-realtime-watch-parties')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'watch_parties' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['watch-parties'] });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
