
export type Language = 'en' | 'hi';
export type UserRole = 'customer' | 'business';

export enum PlaceCategory {
  All = 'All',
  Bank = 'Bank',
  Hospital = 'Hospital',
  Office = 'Government Office',
  Ration = 'Ration Shop',
  Utility = 'Utility Center',
  Other = 'Other'
}

export enum CrowdStatus {
  Low = 'LOW',
  Normal = 'NORMAL',
  High = 'HIGH'
}

export interface User {
  id: string;
  role: UserRole;
  phone: string;
  language: Language;
  favorites: string[]; // array of place ids
}

export interface Place {
  id: string;
  ownerId: string;
  name: string;
  category: PlaceCategory;
  address: string;
  latitude: number;
  longitude: number;
  openingTime: string; // "HH:MM"
  closingTime: string; // "HH:MM"
  avgServiceTimeMinutes: number;
}

export interface Queue {
  placeId: string;
  currentCount: number;
  status: 'OPEN' | 'CLOSED' | 'PAUSED';
  tokensActive: boolean;
  lastUpdated: string; // ISO string
}

export interface PlaceWithQueue extends Place {
  queue: Queue;
  distance: number; // in km
}

export interface Alert {
  id: string;
  userId: string;
  placeId: string;
  type: 'queue_below' | 'place_open';
  value: number;
  isActive: boolean;
}

export interface QueueHistory {
  timestamp: string; // ISO string
  count: number;
}

export interface PlaceAnalytics {
  placeId: string;
  history: QueueHistory[];
}
