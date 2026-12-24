import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { StoreSettings } from '@/types/menu';

export function useStoreSettings() {
  return useQuery({
    queryKey: ['store-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .limit(1)
        .single();

      if (error) throw error;
      return data as StoreSettings;
    },
  });
}

export function useUpdateStoreSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: Partial<StoreSettings>) => {
      const { data, error } = await supabase
        .from('store_settings')
        .update(settings)
        .eq('id', settings.id!)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['store-settings'] });
    },
  });
}

export function isTimeWithinRange(
  currentTime: string,
  startTime: string,
  endTime: string
): boolean {
  if (startTime === endTime) return true;
  if (startTime < endTime) {
    return currentTime >= startTime && currentTime <= endTime;
  }
  // Faixa que atravessa a meia-noite (ex: 18:00–02:00)
  return currentTime >= startTime || currentTime <= endTime;
}

export function isStoreOpen(settings: StoreSettings | undefined): boolean {
  if (!settings) return false;
  if (!settings.is_open) return false;

  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5);
  
  return currentTime >= settings.open_time.slice(0, 5) && 
         currentTime <= settings.close_time.slice(0, 5);
}

export function getDeliveryHoursRange(
  settings: StoreSettings | undefined
): { start: string; end: string } | null {
  if (!settings?.delivery_start_time || !settings?.delivery_end_time) {
    return null;
  }
  return {
    start: settings.delivery_start_time.slice(0, 5),
    end: settings.delivery_end_time.slice(0, 5),
  };
}

export function isDeliveryAvailable(
  settings: StoreSettings | undefined,
  now: Date = new Date()
): boolean {
  if (!settings) return false;
  if (settings.delivery_enabled === false) return false;

  const range = getDeliveryHoursRange(settings);
  if (!range) return true;

  const currentTime = now.toTimeString().slice(0, 5);
  return isTimeWithinRange(currentTime, range.start, range.end);
}
