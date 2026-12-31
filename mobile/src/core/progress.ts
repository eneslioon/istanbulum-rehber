import { DISTRICTS, getPlaces } from './data';
import type { CategoryId } from './types';

export interface Progress { count: number; total: number; pct: number }
const progress = (count: number, total: number): Progress => ({
  count,
  total,
  // Never 0% after a first visit, never 100% before the last one
  pct: !count ? 0 : count >= total ? 100 : Math.min(99, Math.max(1, Math.round((count / total) * 100))),
});

export function districtProgress(id: string, visited: ReadonlySet<string>): Progress {
  const list = getPlaces('tr').filter((p) => p.district === id);
  return progress(list.filter((p) => visited.has(p.id)).length, list.length);
}
export const listProgress = (ids: string[], visited: ReadonlySet<string>) =>
  progress(ids.filter((i) => visited.has(i)).length, ids.length);

export interface Badge {
  id: string;
  icon: string;
  title: { tr: string; en: string };
  desc: { tr: string; en: string };
  count: number;
  goal: number;
  unlocked: boolean;
}

export function getBadges(visited: ReadonlySet<string>, photoCount: number): Badge[] {
  const v = getPlaces('tr').filter((p) => visited.has(p.id));
  const inD = (...d: string[]) => v.filter((p) => d.includes(p.district)).length;
  const inC = (c: CategoryId) => v.filter((p) => p.category === c).length;
  const districts = new Set(v.map((p) => p.district)).size;
  const b = (id: string, icon: string, tr: string, en: string, dtr: string, den: string, count: number, goal: number): Badge => ({
    id, icon, title: { tr, en }, desc: { tr: dtr, en: den }, count: Math.min(count, goal), goal, unlocked: count >= goal,
  });
  return [
    b('first', '🧭', 'İlk Adım', 'First Steps', '3 mekan gez', 'Visit 3 places', v.length, 3),
    b('five', '🌿', 'Şehir Kaşifi', 'City Explorer', '15 mekan gez', 'Visit 15 places', v.length, 15),
    b('fifteen', '🗺️', 'İstanbul Gezgini', 'Istanbul Traveler', '35 mekan gez', 'Visit 35 places', v.length, 35),
    b('thirty', '🏅', 'Semtlerin Efendisi', 'Master of Quarters', '75 mekan gez', 'Visit 75 places', v.length, 75),
    b('fifty', '👑', 'İstanbul Duayeni', 'Istanbul Legend', '150 mekan gez', 'Visit 150 places', v.length, 150),
    b('districts15', '📍', 'İlçe Koleksiyoneri', 'District Collector', '15 farklı ilçede mekan gez', 'Visit places in 15 districts', districts, 15),
    b('districts39', '🌟', '39 İlçe Fatihi', '39-District Conqueror', '39 ilçenin hepsinde mekan gez', 'Visit a place in all 39 districts', districts, DISTRICTS.length),
    b('fatih', '🏛️', 'Tarihi Yarımada Ustası', 'Historic Peninsula Pro', "Fatih'te 8 mekan gez", 'Visit 8 places in Fatih', inD('Fatih'), 8),
    b('bosphorus', '🌉', 'Boğaz Hattı Kaşifi', 'Bosphorus Explorer', 'Beşiktaş, Sarıyer ve Beykoz’da 10 mekan gez', 'Visit 10 places in Beşiktaş, Sarıyer and Beykoz', inD('Beşiktaş', 'Sarıyer', 'Beykoz'), 10),
    b('anadolu', '⛴️', 'Anadolu Yakası Gezgini', 'Asian Side Nomad', 'Kadıköy ve Üsküdar’da 8 mekan gez', 'Visit 8 places in Kadıköy and Üsküdar', inD('Kadıköy', 'Üsküdar'), 8),
    b('islands', '🚲', 'Ada Yolcusu', 'Island Hopper', 'Adalar’da 5 mekan gez', "Visit 5 places on the Princes' Islands", inD('Adalar'), 5),
    b('museum', '🖼️', 'Müze & Saray Tutkunu', 'Museum & Palace Lover', '12 müze ve saray gez', 'Visit 12 museums and palaces', inC('Müze & Saray'), 12),
    b('mosque', '🕌', 'Tarih & Mimari Meraklısı', 'Architecture Enthusiast', '12 cami ve tarihi yapı gez', 'Visit 12 mosques and historic sites', inC('Cami & Tarihi Yapı'), 12),
    b('nature', '🌲', 'Doğa & Koru Dostu', 'Nature & Park Friend', '12 doğa ve park alanı gez', 'Visit 12 parks and nature spots', inC('Doğa & Park'), 12),
    b('library', '📚', 'Kitap & Kütüphane Dostu', 'Book & Library Friend', '6 kütüphane gez', 'Visit 6 libraries', inC('Kütüphane'), 6),
    b('gurme', '🍽️', 'İstanbul Gurmesi', 'Istanbul Foodie', '8 meşhur lezzet durağına uğra', 'Try 8 local flavors', inC('Meşhur Lezzet'), 8),
    b('photo', '📸', 'Anı Avcısı', 'Memory Hunter', '3 fotoğraf ekle', 'Add 3 photos', photoCount, 3),
  ];
}
