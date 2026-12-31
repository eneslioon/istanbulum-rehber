export type Lang = 'tr' | 'en';
export type CategoryId =
  | 'Müze & Saray' | 'Cami & Tarihi Yapı' | 'Doğa & Park'
  | 'Kütüphane' | 'Cadde & Sokak' | 'Meşhur Lezzet';
/** [latitude, longitude] */
export type LatLng = [number, number];

export interface Place {
  id: string;
  name: string;
  district: string;
  category: CategoryId;
  coords: LatLng;
  isFree: boolean;
  muzekartValid: boolean;
  priceNote: string;
  transport: string;
  hours: string;
  bestTime: string;
  googleRating: number;
  googleReviewSummary: string;
  nearbyFood: string;
  summary: string;
  guide: string;
  tags: string[];
  imageSource?: string;
}
export interface District {
  id: string;
  name: string;
  side: 'Avrupa' | 'Anadolu';
  tagline: string;
  center: LatLng;
  zoom: number;
  /** Outer boundary rings */
  rings: LatLng[][];
}
export type EventCategory = 'Sergi' | 'Konser & Sahne' | 'Festival' | 'Gece & Tur';
export interface CityEvent {
  id: string;
  title: string;
  category: EventCategory;
  district: string;
  /** Free text from the source data, not a parseable date */
  dateRange: string;
  isFree: boolean;
  priceNote: string;
  transport: string;
  description: string;
  placeId?: string;
}
export interface CityRoute {
  id: string;
  title: string;
  duration: string;
  /** Only some routes have these two */
  difficulty?: string;
  distanceKm?: string;
  badge: string;
  transportSummary: string;
  description: string;
  placeIds: string[];
}
export interface JournalNote { rating: number; text: string; updatedAt: string }
export interface UserPhoto {
  id: string;
  placeId: string;
  /** File name inside the app's document directory; resolve with photoUri() */
  file: string;
  caption: string;
  createdAt: string;
}
