import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { Calendar } from './components/Calendar';
import { Header } from './components/Header';
import { EventModal } from './components/EventModal';
import { FilterSidebar } from './components/FilterSidebar';
import { InfoModal } from './components/InfoModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Event, ViewMode, Theme } from './types';

dayjs.extend(utc);

const App: React.FC = () => {
  const [theme, setTheme] = useLocalStorage<Theme>('calendar-theme', 'light');
  const [currentDate, setCurrentDate] = useState(dayjs());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [events, setEvents] = useLocalStorage<Event[]>('calendar-events', []);
  const [remindersFired, setRemindersFired] = useLocalStorage<Record<string, boolean>>('calendar-reminders-fired', {});
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [modalDate, setModalDate] = useState<dayjs.Dayjs | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState(Notification.permission);
  const importFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'light' ? 'dark' : 'light');
    root.classList.add(theme);
  }, [theme]);
  
  // Effect for scheduling reminders
  useEffect(() => {
    const checkReminders = () => {
      if (notificationPermission !== 'granted') return;

      const now = dayjs();
      events.forEach(event => {
        if (event.reminder) {
          const eventTime = dayjs(`${event.date}T${event.time}`);
          const reminderTime = eventTime.subtract(event.reminder, 'minute');
          const reminderId = `${event.id}-${event.reminder}`;
          
          if (now.isAfter(reminderTime) && now.isBefore(eventTime) && !remindersFired[reminderId]) {
            new Notification('Upcoming Event Reminder', {
              body: `${event.title} at ${eventTime.format('h:mm A')}`,
              icon: '/logo.svg', // You can add a logo here
            });
            setRemindersFired(prev => ({ ...prev, [reminderId]: true }));
          }
        }
      });
    };

    const intervalId = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(intervalId);
  }, [events, notificationPermission, remindersFired, setRemindersFired]);


  const filteredEvents = useMemo(() => {
    if (selectedCategories.length === 0) {
      return events;
    }
    return events.filter(event => selectedCategories.includes(event.category));
  }, [events, selectedCategories]);

  const handleToggleTheme = useCallback(() => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  }, [setTheme]);

  const handleAddEventClick = useCallback(() => {
    setSelectedEvent(null);
    setModalDate(dayjs());
    setIsModalOpen(true);
  }, []);
  
  const handleDayClick = useCallback((date: dayjs.Dayjs) => {
    setSelectedEvent(null);
    setModalDate(date);
    setIsModalOpen(true);
  }, []);

  const handleEventClick = useCallback((event: Event) => {
    setSelectedEvent(event);
    setModalDate(null);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedEvent(null);
    setModalDate(null);
  }, []);

  const handleSaveEvent = useCallback((event: Omit<Event, 'id'>) => {
    if (selectedEvent) {
      setEvents(prevEvents =>
        prevEvents.map(e => (e.id === selectedEvent.id ? { ...event, id: e.id } : e))
      );
    } else {
      setEvents(prevEvents => [...prevEvents, { ...event, id: Date.now().toString() }]);
    }
    // If event is updated, clear old reminders for it
    if(event.reminder && selectedEvent?.id) {
       const newRemindersFired = {...remindersFired};
       Object.keys(newRemindersFired).forEach(key => {
         if (key.startsWith(selectedEvent.id)) {
           delete newRemindersFired[key];
         }
       });
       setRemindersFired(newRemindersFired);
    }
    handleCloseModal();
  }, [selectedEvent, setEvents, handleCloseModal, remindersFired, setRemindersFired]);

  const handleDeleteEvent = useCallback((eventId: string) => {
    setEvents(prevEvents => prevEvents.filter(e => e.id !== eventId));
    handleCloseModal();
  }, [setEvents, handleCloseModal]);

  const handleRequestNotifications = useCallback(async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    } else {
      alert('This browser does not support desktop notification');
    }
  }, []);

  const generateIcsContent = (eventsToExport: Event[]): string => {
    let icsString = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EventCalendar//EN',
    ];

    eventsToExport.forEach(event => {
      const startDateTime = dayjs(`${event.date}T${event.time}`).utc().format('YYYYMMDDTHHmmss[Z]');
      // Assuming 1 hour duration for events
      const endDateTime = dayjs(`${event.date}T${event.time}`).add(1, 'hour').utc().format('YYYYMMDDTHHmmss[Z]');
      
      icsString.push('BEGIN:VEVENT');
      icsString.push(`UID:${event.id}@eventcalendar.app`);
      icsString.push(`DTSTAMP:${dayjs().utc().format('YYYYMMDDTHHmmss[Z]')}`);
      icsString.push(`DTSTART:${startDateTime}`);
      icsString.push(`DTEND:${endDateTime}`);
      icsString.push(`SUMMARY:${event.title}`);
      if (event.description) icsString.push(`DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`);
      if (event.location) icsString.push(`LOCATION:${event.location}`);
      icsString.push('END:VEVENT');
    });

    icsString.push('END:VCALENDAR');
    return icsString.join('\r\n');
  };
  
  const handleExport = useCallback(() => {
    const icsContent = generateIcsContent(events);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'events.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [events]);

  const handleImportClick = () => {
    importFileRef.current?.click();
  };
  
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      try {
        const importedEvents: Omit<Event, 'id'>[] = [];
        const eventBlocks = content.split('BEGIN:VEVENT');
        eventBlocks.shift(); // Remove header

        for (const block of eventBlocks) {
          const summaryMatch = block.match(/SUMMARY:(.*)/);
          const dtstartMatch = block.match(/DTSTART(?:;TZID=.*)?:(.*)/);
          const locationMatch = block.match(/LOCATION:(.*)/);
          const descriptionMatch = block.match(/DESCRIPTION:(.*)/);

          if (summaryMatch && dtstartMatch) {
            const startDate = dayjs.utc(dtstartMatch[1].trim(), 'YYYYMMDDTHHmmss[Z]').local();
            importedEvents.push({
              title: summaryMatch[1].trim(),
              date: startDate.format('YYYY-MM-DD'),
              time: startDate.format('HH:mm'),
              category: 'other', // Default category
              description: descriptionMatch ? descriptionMatch[1].trim().replace(/\\n/g, '\n') : '',
              location: locationMatch ? locationMatch[1].trim() : '',
            });
          }
        }
        setEvents(prev => [...prev, ...importedEvents.map(ev => ({...ev, id: `${Date.now()}-${Math.random()}`}))]);
        alert(`${importedEvents.length} events imported successfully!`);
      } catch (error) {
        console.error("Error parsing ICS file:", error);
        alert("Failed to import .ics file. It might be malformed.");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset file input
  };


  return (
    <div className="flex h-screen w-screen flex-col font-sans text-gray-900 dark:text-gray-100 overflow-hidden">
      <Header
        currentDate={currentDate}
        setCurrentDate={setCurrentDate}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onAddEventClick={handleAddEventClick}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />
      <div className="flex flex-1 overflow-hidden">
        <FilterSidebar 
          selectedCategories={selectedCategories} 
          setSelectedCategories={setSelectedCategories}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          notificationPermission={notificationPermission}
          onRequestNotifications={handleRequestNotifications}
          onExport={handleExport}
          onImport={handleImportClick}
          onSync={() => setIsInfoModalOpen(true)}
        />
        <main className="flex-1 overflow-auto p-2 md:p-4">
          <Calendar
            currentDate={currentDate}
            viewMode={viewMode}
            events={filteredEvents}
            onDayClick={handleDayClick}
            onEventClick={handleEventClick}
          />
        </main>
      </div>
      {isModalOpen && (
        <EventModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
          event={selectedEvent}
          date={modalDate}
        />
      )}
      {isInfoModalOpen && (
        <InfoModal
          isOpen={isInfoModalOpen}
          onClose={() => setIsInfoModalOpen(false)}
          title="Calendar Synchronization"
        >
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Real-time synchronization with external services like Google Calendar or Outlook requires a secure backend server to handle authentication (OAuth 2.0) and manage API tokens safely.
          </p>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            This feature is mocked in this frontend-only application. A full implementation would involve:
          </p>
          <ul className="mt-2 list-disc list-inside text-sm text-gray-500 dark:text-gray-400">
            <li>A backend server (e.g., Node.js, Python).</li>
            <li>User authentication and secure session management.</li>
            <li>Implementing the OAuth 2.0 flow for each calendar service.</li>
            <li>Storing user tokens securely in a database.</li>
            <li>Using the respective calendar APIs to fetch and push events.</li>
          </ul>
        </InfoModal>
      )}
      <input type="file" ref={importFileRef} onChange={handleImport} accept=".ics,text/calendar" className="hidden" />
    </div>
  );
};

export default App;
