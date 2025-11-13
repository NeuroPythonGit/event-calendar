import React from 'react';
import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import weekOfYear from 'dayjs/plugin/weekOfYear';
import { Event, ViewMode } from '../types';
import { CATEGORIES } from '../constants';

dayjs.extend(weekday);
dayjs.extend(weekOfYear);

interface CalendarProps {
  currentDate: dayjs.Dayjs;
  viewMode: ViewMode;
  events: Event[];
  onDayClick: (date: dayjs.Dayjs) => void;
  onEventClick: (event: Event) => void;
}

const getCategoryClasses = (categoryValue: string) => {
  const category = CATEGORIES.find(c => c.value === categoryValue);
  if (!category) return 'bg-gray-200 border-gray-400 dark:bg-gray-600 dark:border-gray-500';
  return `${category.color} ${category.darkColor} text-gray-800 dark:text-gray-100`;
};

const MonthView: React.FC<Omit<CalendarProps, 'viewMode'>> = ({ currentDate, events, onDayClick, onEventClick }) => {
  const firstDayOfMonth = currentDate.startOf('month');
  const lastDayOfMonth = currentDate.endOf('month');
  const startDay = firstDayOfMonth.startOf('week');
  const endDay = lastDayOfMonth.endOf('week');
  const today = dayjs();
  
  const days = [];
  let day = startDay;

  while (day.isBefore(endDay, 'day') || day.isSame(endDay, 'day')) {
    days.push(day);
    day = day.add(1, 'day');
  }

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="grid grid-cols-7 grid-rows-auto gap-px bg-gray-200 dark:bg-gray-700 border border-gray-200 dark:border-gray-700">
      {dayNames.map(dayName => (
        <div key={dayName} className="text-center text-xs font-semibold py-2 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300">
          {dayName}
        </div>
      ))}
      {days.map(d => {
        const isCurrentMonth = d.month() === currentDate.month();
        const isToday = d.isSame(today, 'day');
        const dayEvents = events.filter(e => dayjs(e.date).isSame(d, 'day'));

        return (
          <div
            key={d.toString()}
            className={`relative min-h-[120px] bg-white dark:bg-gray-800 p-1.5 overflow-hidden cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200`}
            onClick={() => onDayClick(d)}
          >
            <span
              className={`text-xs font-semibold ${isToday ? 'bg-primary-500 text-white rounded-full flex items-center justify-center h-6 w-6' : isCurrentMonth ? 'text-gray-800 dark:text-gray-200' : 'text-gray-400 dark:text-gray-500'}`}
            >
              {d.date()}
            </span>
            <div className="mt-1 space-y-1 overflow-y-auto max-h-[85px]">
              {dayEvents.slice(0, 3).map(event => (
                 <div
                  key={event.id}
                  onClick={(e) => { e.stopPropagation(); onEventClick(event); }}
                  className={`p-1 rounded text-xs truncate cursor-pointer border-l-4 ${getCategoryClasses(event.category)}`}
                >
                  {event.title}
                </div>
              ))}
              {dayEvents.length > 3 && (
                 <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    + {dayEvents.length - 3} more
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const WeekView: React.FC<Omit<CalendarProps, 'viewMode'>> = ({ currentDate, events, onDayClick, onEventClick }) => {
  const startOfWeek = currentDate.startOf('week');
  const days = Array.from({ length: 7 }).map((_, i) => startOfWeek.add(i, 'day'));
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = dayjs();

  return (
    <div className="grid grid-cols-7 gap-px bg-gray-200 dark:bg-gray-700 border border-gray-200 dark:border-gray-700">
      {dayNames.map((dayName, index) => (
        <div key={dayName} className="text-center p-2 bg-white dark:bg-gray-800">
          <p className="text-xs text-gray-500">{dayName.toUpperCase()}</p>
          <p className={`text-lg font-semibold ${days[index].isSame(today, 'day') ? 'text-primary-500' : ''}`}>{days[index].format('D')}</p>
        </div>
      ))}
      {days.map(day => (
        <div key={day.toString()} className="bg-white dark:bg-gray-800 min-h-[60vh] p-2 cursor-pointer" onClick={() => onDayClick(day)}>
            {events.filter(e => dayjs(e.date).isSame(day, 'day')).sort((a,b) => a.time.localeCompare(b.time)).map(event => (
                 <div
                  key={event.id}
                  onClick={(e) => { e.stopPropagation(); onEventClick(event); }}
                  className={`p-2 rounded text-sm cursor-pointer border-l-4 mb-2 ${getCategoryClasses(event.category)}`}
                >
                  <p className="font-semibold">{event.title}</p>
                  <p className="text-xs">{dayjs(event.date + 'T' + event.time).format('h:mm A')}</p>
                </div>
            ))}
        </div>
      ))}
    </div>
  );
};

const DayView: React.FC<Omit<CalendarProps, 'viewMode'>> = ({ currentDate, events, onDayClick, onEventClick }) => {
  const dayEvents = events.filter(e => dayjs(e.date).isSame(currentDate, 'day')).sort((a,b) => a.time.localeCompare(b.time));

  return (
    <div className="bg-white dark:bg-gray-800 p-4 min-h-full cursor-pointer" onClick={() => onDayClick(currentDate)}>
      <h2 className="text-2xl font-bold mb-4">{currentDate.format('dddd, MMMM D')}</h2>
      <div className="space-y-4">
        {dayEvents.length > 0 ? dayEvents.map(event => (
          <div
            key={event.id}
            onClick={(e) => { e.stopPropagation(); onEventClick(event); }}
            className={`p-4 rounded-lg cursor-pointer border-l-8 ${getCategoryClasses(event.category)}`}
          >
            <p className="font-bold text-lg">{event.title}</p>
            <p className="text-sm">{dayjs(event.date + 'T' + event.time).format('h:mm A')}</p>
            {event.location && <p className="text-sm mt-1 text-gray-600 dark:text-gray-400">Location: {event.location}</p>}
            {event.description && <p className="text-sm mt-2">{event.description}</p>}
          </div>
        )) : (
          <p className="text-gray-500 dark:text-gray-400">No events scheduled for today.</p>
        )}
      </div>
    </div>
  );
};

export const Calendar: React.FC<CalendarProps> = (props) => {
  switch (props.viewMode) {
    case 'month':
      return <MonthView {...props} />;
    case 'week':
      return <WeekView {...props} />;
    case 'day':
      return <DayView {...props} />;
    default:
      return null;
  }
};
