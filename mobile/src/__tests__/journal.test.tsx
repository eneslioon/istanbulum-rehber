import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import NoteScreen from '@/app/note/[id]';
import OnboardingScreen from '@/app/onboarding';
import SettingsScreen from '@/app/settings';
import JournalScreen from '@/app/(tabs)/journal';
import BadgesScreen from '@/app/badges';
import { getPlaces } from '@/core/data';
import { deleteAllPhotoFiles } from '@/core/photos';
import { getBadges } from '@/core/progress';
import { useApp } from '@/core/store';
import { exportJournal, journalRows, nextBadges } from '@/features/journal/logic';
import { StarInput } from '@/features/journal/Stars';
import { translate } from '@/i18n';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);
jest.mock('@expo/vector-icons/Ionicons', () => 'Ionicons');
jest.mock('@/core/photos', () => ({ photoUri: () => 'file:///p.jpg', deleteAllPhotoFiles: jest.fn(), deletePhoto: jest.fn() }));
const mockBack = jest.fn();
const mockPrevent = jest.fn();
jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  router: { push: jest.fn(), navigate: jest.fn(), back: () => mockBack(), canGoBack: () => true },
  useLocalSearchParams: () => ({ id: 'fatih-ayasofya' }),
  usePreventRemove: (on: boolean) => { mockPrevent(on); return () => {}; },
}));
const tr = (k: Parameters<typeof translate>[1], v?: Record<string, string | number>) => translate('tr', k, v);
beforeEach(() => useApp.getState().setLang('tr'));

const [a, b, d] = getPlaces('tr').map((p) => p.id);
const photo = (id: string) => ({ id, placeId: a, file: `${id}.jpg`, caption: 'kedi', createdAt: '2026-05-01T10:00:00.000Z' });
const data = {
  visited: { [a]: '2026-05-01T10:00:00.000Z', [b]: '2026-05-03T10:00:00.000Z', [d]: '2026-05-03T11:00:00.000Z', gone: '2026-06-01T10:00:00.000Z' },
  photos: ['1', '2', '3', '4'].map(photo),
  notes: { [a]: { rating: 4, text: 'iyi', updatedAt: '2026-05-01T10:00:00.000Z' }, [b]: { rating: 0, text: 'son', updatedAt: '2026-05-04T10:00:00.000Z' } },
  favorites: [b, a],
};

test('visits are grouped by day, newest first, without unknown places', () => {
  const rows = journalRows('visits', data, 'tr');
  expect(rows.map((r) => (r.kind === 'date' ? r.label : r.key))).toEqual(['3 Mayıs 2026', d, b, '1 Mayıs 2026', a]);
});
test('photos are chunked into grid rows and notes are newest first', () => {
  expect(journalRows('photos', data, 'tr').map((r) => r.kind === 'photos' && r.photos.length)).toEqual([3, 1]);
  expect(journalRows('notes', data, 'en').map((r) => r.key)).toEqual([b, a]);
  expect(journalRows('favorites', data, 'en').map((r) => r.key)).toEqual([b, a]);
});
test('next badges are locked and ordered by progress', () => {
  const next = nextBadges(getBadges(new Set(), 2));
  expect(next).toHaveLength(3);
  expect(next[0].id).toBe('photo');
  expect(nextBadges(getBadges(new Set(), 3)).every((x) => !x.unlocked)).toBe(true);
});
test('export is valid JSON with names and without file names', () => {
  const out = exportJournal({ ...data, name: 'Deniz', savedEvents: [] }, 'tr');
  const json = JSON.parse(out);
  expect(json.visited[0]).toMatchObject({ id: a, name: getPlaces('tr')[0].name });
  expect(json.photos).toHaveLength(4);
  expect(out).not.toContain('.jpg');
});
test('star input clears on a second tap and is adjustable', async () => {
  const onChange = jest.fn();
  await render(<StarInput value={3} onChange={onChange} />);
  await fireEvent.press(screen.getByTestId('star-3', { includeHiddenElements: true }));
  expect(onChange).toHaveBeenLastCalledWith(0);
  await fireEvent(screen.getByLabelText('Puanın'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
  expect(onChange).toHaveBeenLastCalledWith(4);
});
test('note screen guards unsaved edits, then saves', async () => {
  await render(<NoteScreen />);
  expect(mockPrevent).toHaveBeenLastCalledWith(false);
  await fireEvent.changeText(screen.getByLabelText(tr('journalNoteText')), 'Harika ');
  expect(mockPrevent).toHaveBeenLastCalledWith(true);
  await fireEvent.press(screen.getByText(tr('save')));
  expect(useApp.getState().notes['fatih-ayasofya']).toMatchObject({ rating: 0, text: 'Harika' });
  expect(mockPrevent).toHaveBeenLastCalledWith(false);
  expect(mockBack).toHaveBeenCalledTimes(1);
});
test('journal switches sections and shows empty states', async () => {
  await render(<JournalScreen />);
  expect(screen.getByText(tr('journalNoVisits'))).toBeTruthy();
  await fireEvent.press(screen.getByText(`${tr('journalNotes')} (1)`));
  expect(screen.getByText('Harika')).toBeTruthy();
  await render(<BadgesScreen />);
  expect(screen.getByText(tr('journalBadgesSummary', { count: 0, total: 17 }))).toBeTruthy();
});
test('reset asks first, then deletes photos and journal', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await render(<SettingsScreen />);
  await fireEvent.press(screen.getByText(tr('journalReset')));
  expect(useApp.getState().notes).not.toEqual({});
  alert.mock.calls[0][2]?.find((x) => x.style === 'destructive')?.onPress?.();
  expect(deleteAllPhotoFiles).toHaveBeenCalled();
  expect(useApp.getState().notes).toEqual({});
});
test('onboarding saves the optional name and finishes', async () => {
  await render(<OnboardingScreen />);
  await fireEvent.changeText(screen.getByLabelText(tr('journalNameOptional')), ' Deniz ');
  await fireEvent.press(screen.getByText(tr('journalSkip')));
  expect(useApp.getState()).toMatchObject({ name: 'Deniz', onboarded: true });
});
