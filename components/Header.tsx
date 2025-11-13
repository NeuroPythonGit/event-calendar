import React from 'react';
import dayjs from 'dayjs';
import { ViewMode, Theme } from '../types';
import { ChevronLeftIcon, ChevronRightIcon, SunIcon, MoonIcon, PlusIcon, MenuIcon } from './Icons';

interface HeaderProps {
  currentDate: dayjs.Dayjs;
  setCurrentDate: (date: dayjs.Dayjs) => void;
  viewMode: ViewMode;
  setViewMode: (view: ViewMode) => void;
  onAddEventClick: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentDate,
  setCurrentDate,
  viewMode,
  setViewMode,
  onAddEventClick,
  theme,
  onToggleTheme,
  onToggleSidebar,
}) => {

  const handlePrev = () => {
    setCurrentDate(currentDate.subtract(1, viewMode));
  };

  const handleNext = () => {
    setCurrentDate(currentDate.add(1, viewMode));
  };

  const handleToday = () => {
    setCurrentDate(dayjs());
  };

  const viewOptions: ViewMode[] = ['day', 'week', 'month'];

  return (
    <header className="flex items-center justify-between p-2 md:p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm flex-shrink-0">
      <div className="flex items-center space-x-2 md:space-x-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 md:hidden"
          aria-label="Toggle sidebar"
        >
          <MenuIcon className="h-6 w-6" />
        </button>
        <h1 className="text-lg md:text-xl font-bold text-gray-800 dark:text-white">
          Event Calendar
        </h1>
        <div className="flex items-center space-x-1 rounded-md border border-gray-300 dark:border-gray-600 p-1">
          <button onClick={handlePrev} aria-label="Previous period" className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"><ChevronLeftIcon className="h-5 w-5" /></button>
          <button onClick={handleToday} className="px-2 py-1 text-sm font-semibold rounded hover:bg-gray-100 dark:hover:bg-gray-700">Today</button>
          <button onClick={handleNext} aria-label="Next period" className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"><ChevronRightIcon className="h-5 w-5" /></button>
        </div>
        <span className="text-md md:text-lg font-semibold text-gray-600 dark:text-gray-300">
          {currentDate.format(viewMode === 'month' ? 'MMMM YYYY' : 'MMMM D, YYYY')}
        </span>
      </div>

      <div className="flex items-center space-x-2">
        <div className="hidden md:flex items-center rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium">
          {viewOptions.map((view) => (
            <button
              key={view}
              onClick={() => setViewMode(view)}
              className={`capitalize px-3 py-1.5 transition-colors duration-200 ${
                viewMode === view
                  ? 'bg-primary-500 text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }
              ${view === 'day' ? 'rounded-l-md' : ''}
              ${view === 'month' ? 'rounded-r-md' : ''}`}
            >
              {view}
            </button>
          ))}
        </div>

        <button
          onClick={onToggleTheme}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <MoonIcon className="h-5 w-5" /> : <SunIcon className="h-5 w-5" />}
        </button>
        
        <button
          onClick={onAddEventClick}
          className="flex items-center space-x-2 bg-primary-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-primary-700 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          <span className="hidden md:inline">Add Event</span>
        </button>
      </div>
    </header>
  );
};
