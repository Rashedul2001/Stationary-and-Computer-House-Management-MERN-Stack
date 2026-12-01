import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/apiClient';

const SETTINGS_CACHE_KEY = 'likph_site_settings_cache';

export function readCachedSiteSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_CACHE_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export function writeCachedSiteSettings(data) {
  if (!data) return;
  try {
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function useSiteSettings() {
  return useQuery({
    queryKey: ['public-settings'],
    queryFn: async () => {
      const data = await apiClient.get('/api/public/settings');
      writeCachedSiteSettings(data);
      return data;
    },
    initialData: () => readCachedSiteSettings(),
    initialDataUpdatedAt: 0,
    staleTime: 60 * 1000,
  });
}
