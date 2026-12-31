import { useMemo } from 'react';
import { getBadges } from '@/core/progress';
import { useApp, useVisitedSet } from '@/core/store';

export function useBadges() {
  const visited = useVisitedSet();
  const photoCount = useApp((s) => s.photos.length);
  return useMemo(() => getBadges(visited, photoCount), [visited, photoCount]);
}
