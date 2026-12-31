import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { JournalNote, Lang, UserPhoto } from './types';

export type ThemePref = 'system' | 'light' | 'dark';

export interface AppState {
  hydrated: boolean;
  onboarded: boolean;
  lang: Lang;
  theme: ThemePref;
  name: string;
  /** placeId -> ISO date of the visit */
  visited: Record<string, string>;
  favorites: string[];
  savedEvents: string[];
  notes: Record<string, JournalNote>;
  photos: UserPhoto[];
  setLang: (l: Lang) => void;
  setTheme: (t: ThemePref) => void;
  setName: (n: string) => void;
  finishOnboarding: () => void;
  toggleVisited: (id: string) => boolean;
  toggleFavorite: (id: string) => boolean;
  toggleSavedEvent: (id: string) => boolean;
  /** Empty text and zero rating removes the note */
  setNote: (placeId: string, rating: number, text: string) => void;
  addPhotoRecord: (p: UserPhoto) => void;
  removePhotoRecord: (id: string) => void;
  /** Clears journal data, keeps language and theme */
  resetJournal: () => void;
}

const EMPTY = {
  visited: {} as Record<string, string>,
  favorites: [] as string[],
  savedEvents: [] as string[],
  notes: {} as Record<string, JournalNote>,
  photos: [] as UserPhoto[],
};
const flip = (l: string[], id: string) => (l.includes(id) ? l.filter((x) => x !== id) : [id, ...l]);

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      onboarded: false,
      lang: getLocales()[0]?.languageCode === 'tr' ? 'tr' : 'en',
      theme: 'system',
      name: '',
      ...EMPTY,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setName: (name) => set({ name: name.trim() }),
      finishOnboarding: () => set({ onboarded: true }),
      toggleVisited: (id) => {
        const visited = { ...get().visited };
        const now = !visited[id];
        if (now) visited[id] = new Date().toISOString();
        else delete visited[id];
        set({ visited });
        return now;
      },
      toggleFavorite: (id) => {
        set({ favorites: flip(get().favorites, id) });
        return get().favorites.includes(id);
      },
      toggleSavedEvent: (id) => {
        set({ savedEvents: flip(get().savedEvents, id) });
        return get().savedEvents.includes(id);
      },
      setNote: (placeId, rating, text) => {
        const notes = { ...get().notes };
        if (!rating && !text.trim()) delete notes[placeId];
        else notes[placeId] = { rating, text: text.trim(), updatedAt: new Date().toISOString() };
        set({ notes });
      },
      addPhotoRecord: (p) => set({ photos: [p, ...get().photos] }),
      removePhotoRecord: (id) => set({ photos: get().photos.filter((p) => p.id !== id) }),
      resetJournal: () => set({ ...EMPTY }),
    }),
    {
      name: 'istanbulum',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ onboarded, lang, theme, name, visited, favorites, savedEvents, notes, photos }) => ({
        onboarded, lang, theme, name, visited, favorites, savedEvents, notes, photos,
      }),
      // Also runs after a failed read, so the app never hangs on the splash screen.
      onRehydrateStorage: () => () => useApp.setState({ hydrated: true }),
    },
  ),
);

export function useVisitedSet(): ReadonlySet<string> {
  const v = useApp((s) => s.visited);
  return useMemo(() => new Set(Object.keys(v)), [v]);
}
export function useFavoriteSet(): ReadonlySet<string> {
  const f = useApp((s) => s.favorites);
  return useMemo(() => new Set(f), [f]);
}
