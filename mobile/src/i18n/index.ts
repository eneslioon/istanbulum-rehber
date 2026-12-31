import { useCallback } from 'react';
import { useApp } from '@/core/store';
import type { Lang } from '@/core/types';
import { common } from './common';
import { explore } from './explore';
import { journal } from './journal';
import { map } from './map';
import { plan } from './plan';

const tr = { ...common.tr, ...explore.tr, ...map.tr, ...plan.tr, ...journal.tr };
// Typed as `typeof tr`, so a missing English string is a compile error.
const en: typeof tr = { ...common.en, ...explore.en, ...map.en, ...plan.en, ...journal.en };
export const STRINGS: Record<Lang, typeof tr> = { tr, en };
export type StringKey = keyof typeof tr;

export const translate = (lang: Lang, key: StringKey, vars?: Record<string, string | number>) =>
  (STRINGS[lang][key] as string).replace(/\{(\w+)\}/g, (m, k) => String(vars?.[k] ?? m));

export function useT() {
  const lang = useApp((s) => s.lang);
  const t = useCallback((key: StringKey, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang]);
  return { t, lang };
}
