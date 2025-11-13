import React from 'react';
import { CATEGORIES } from '../constants';
import { Category } from '../types';
import { XIcon, DownloadIcon, UploadIcon, BellIcon, SyncIcon } from './Icons';

interface FilterSidebarProps {
  selectedCategories: string[];
  setSelectedCategories: (categories: string[]) => void;
  isOpen: boolean;
  onClose: () => void;
  notificationPermission: 'default' | 'granted' | 'denied';
  onRequestNotifications: () => void;
  onExport: () => void;
  onImport: () => void;
  onSync: () => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({ 
  selectedCategories, 
  setSelectedCategories,
  isOpen,
  onClose,
  notificationPermission,
  onRequestNotifications,
  onExport,
  onImport,
  onSync
}) => {
  const handleCategoryChange = (categoryValue: string) => {
    setSelectedCategories(
      selectedCategories.includes(categoryValue)
        ? selectedCategories.filter(c => c !== categoryValue)
        : [...selectedCategories, categoryValue]
    );
  };

  const getCategoryColorClass = (category: Category) => {
    return `${category.color} ${category.darkColor}`;
  }

  return (
    <>
      <aside className={`absolute md:static z-20 md:z-auto w-64 p-4 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex-shrink-0 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <div className="flex justify-between items-center md:hidden mb-4">
          <h2 className="text-lg font-semibold">Filters & Actions</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="space-y-6">
          
          <div>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Categories</h3>
            <div className="space-y-2">
              {CATEGORIES.map(category => (
                <label key={category.value} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.value)}
                    onChange={() => handleCategoryChange(category.value)}
                    className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700"
                  />
                  <span className={`flex-1 text-sm ${getCategoryColorClass(category)} px-2 py-0.5 rounded-md`}>{category.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Actions</h3>
            <div className="space-y-2">
              <button onClick={onRequestNotifications} disabled={notificationPermission === 'granted'} className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
                <BellIcon className="w-5 h-5"/>
                <span>{notificationPermission === 'granted' ? 'Notifications Enabled' : 'Enable Notifications'}</span>
              </button>
              <button onClick={onImport} className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                <UploadIcon className="w-5 h-5"/>
                <span>Import (.ics)</span>
              </button>
              <button onClick={onExport} className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                <DownloadIcon className="w-5 h-5"/>
                <span>Export (.ics)</span>
              </button>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Sync Calendars</h3>
            <div className="space-y-2">
              <button onClick={onSync} className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                <SyncIcon className="w-5 h-5"/>
                <span>Google Calendar</span>
              </button>
               <button onClick={onSync} className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                <SyncIcon className="w-5 h-5"/>
                <span>Outlook Calendar</span>
              </button>
            </div>
          </div>

        </div>
      </aside>
      {isOpen && <div onClick={onClose} className="fixed inset-0 bg-black bg-opacity-50 z-10 md:hidden"></div>}
    </>
  );
};
