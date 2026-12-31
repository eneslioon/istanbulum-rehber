import { Alert, Linking, Platform, Share } from 'react-native';
import { useMemo } from 'react';
import type { LatLng } from '@/core/types';
import { useT } from '@/i18n';
import { directionsUrl } from './logic';

/** Hand-offs to other apps, with a readable message when the device refuses. */
export function usePlanActions() {
  const { t } = useT();
  return useMemo(() => {
    const open = (url: string, failed: string) => {
      Linking.openURL(url).catch(() => Alert.alert(t('planOpenFailed'), failed));
    };
    return {
      directions: (coords: LatLng) => open(directionsUrl(coords, Platform.OS), t('planMapsFailed')),
      call: (number: string) => open(`tel:${number}`, t('planCallFailed', { number })),
      share: (lines: string[]) => { Share.share({ message: lines.join('\n') }).catch(() => {}); },
    };
  }, [t]);
}
