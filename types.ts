import dayjs from 'dayjs';

export interface Event {
  id: string;
  title: string;
  date: string; // ISO string for consistency
  time: string;
  description: string;
  category: string;
  location: string;
  reminder?: number; // In minutes before the event
}

export type ViewMode = 'day' | 'week' | 'month';

export type Theme = 'light' | 'dark';

export interface Category {
  value: string;
  label: string;
  color: string;
  darkColor: string;
}
