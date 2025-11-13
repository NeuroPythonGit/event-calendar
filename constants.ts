
import { Category } from './types';

export const CATEGORIES: Category[] = [
  { value: 'work', label: 'Work', color: 'bg-blue-200 border-blue-400', darkColor: 'dark:bg-blue-800 dark:border-blue-600' },
  { value: 'meeting', label: 'Meeting', color: 'bg-purple-200 border-purple-400', darkColor: 'dark:bg-purple-800 dark:border-purple-600' },
  { value: 'personal', label: 'Personal', color: 'bg-green-200 border-green-400', darkColor: 'dark:bg-green-800 dark:border-green-600' },
  { value: 'holiday', label: 'Holiday', color: 'bg-red-200 border-red-400', darkColor: 'dark:bg-red-800 dark:border-red-600' },
  { value: 'other', label: 'Other', color: 'bg-gray-200 border-gray-400', darkColor: 'dark:bg-gray-600 dark:border-gray-500' },
];
