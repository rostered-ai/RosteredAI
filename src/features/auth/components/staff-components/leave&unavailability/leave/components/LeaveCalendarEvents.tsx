import React, { useEffect, useState } from 'react';

import { Calendarevents } from '@/types/unavailability-request-types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Spinner } from '@/components/ui/spinner';
import { LeaveRequest } from '@/types/leave-request-types';
import { getData } from '@/services/apiservices';
import { formatLeaveDates } from '@/features/auth/components/time-attendance/unavailability-request/utils/unavailability-request-columns';
import { useGetCalendarEvents } from '@/features/auth/components/time-attendance/unavailability-request/api/calendar-event';

// Define interfaces for better type safety
interface EventData {
  calenderEventListId: number;
  calenderEventListTypeId: number;
  eventDate: string;
}

interface EventTypeConfig {
  name: string;
  color: string;
  textColor: string;
  sideListColor: string;
}

interface DayInfo {
  day: number;
  isCurrentMonth: boolean;
  date: Date;
}

const LeaveCalendarEvent: React.FC<{
  data: LeaveRequest;
}> = ({ data }) => {
  const [eData, setEData] = useState<Calendarevents[]>([]);
  const [eventsData, setEventsData] = useState<EventData[]>([]);
  const queryParams = {
    TblStaffId: data?.tblStaffId,
  };

  const {
    data: eventdata,
    isLoading,
    error,
    refetch,
  } = useGetCalendarEvents({
    queryParams,
    queryConfig: {
      onError: () => {},
    } as any,
  });
  useEffect(() => {
    (async () => {
      try {
        const responseEvents: any = await getData(
          'staff',
          `/api/Contract/get-calender-event-list?staffId=${data?.tblStaffId}`,
        );
        setEventsData(responseEvents || []);
      } catch (err) {
        console.error(err);
      }
    })();
  }, [data]);
  useEffect(() => {
    if (eventdata?.data) {
      setEData(eventdata?.data?.events || []);
    }
    if (error) {
      setEData([]);
    }
  }, [eventdata, error]);

  const [currentDate, setCurrentDate] = useState(new Date());

  const eventTypeMapping: Record<number, EventTypeConfig> = {
    1: {
      name: 'Leave Requested',
      color: 'bg-primaryBlue',
      textColor: 'text-white',
      sideListColor: 'bg-primaryBlue',
    },
    2: {
      name: 'Event',
      color: 'bg-[#FEA15033]',
      textColor: 'text-orange',
      sideListColor: 'bg-orange',
    },
    3: {
      name: 'Holiday',
      color: 'bg-[#DBE9FF]',
      textColor: 'text-[#1F509A]',
      sideListColor: 'bg-green',
    },
    4: {
      name: 'Schedule',
      color: 'bg-lightBlue',
      textColor: 'text-white',
      sideListColor: ' bg-[#1F509A]',
    },
  };

  const months: string[] = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  const daysOfWeek: string[] = [
    'SUN',
    'MON',
    'TUE',
    'WED',
    'THU',
    'FRI',
    'SAT',
  ];

  const getDaysInMonth = (date: Date): DayInfo[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: DayInfo[] = [];

    const prevMonth = new Date(year, month - 1, 0);
    const daysInPrevMonth = prevMonth.getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: daysInPrevMonth - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, daysInPrevMonth - i),
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      if (day === 6 || day === 7) {
        console.log(
          `Constructing date for day ${day}: ${dateObj.toDateString()}, getDate(): ${dateObj.getDate()}`,
        );
      }
      days.push({
        day,
        isCurrentMonth: true,
        date: dateObj,
      });
    }

    // Next month's days
    const totalCells = Math.ceil(days.length / 7) * 7;
    const remainingCells = totalCells - days.length;
    for (let day = 1; day <= remainingCells; day++) {
      days.push({
        day,
        isCurrentMonth: false,
        date: new Date(year, month + 1, day),
      });
    }

    return days;
  };

  // Fixed function - takes Date object and isCurrentMonth boolean
  const getEventsForDate = (
    date: Date,
    isCurrentMonth: boolean,
  ): EventData[] => {
    // Only return events if the date belongs to the current month being viewed
    if (!isCurrentMonth) return [];

    // Format date as YYYY-MM-DD in local timezone to avoid timezone issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    return eventsData?.filter((event) => {
      const eventDateStr = event.eventDate.split('T')[0];
      return eventDateStr === dateStr;
    });
  };

  const getEventTypeForDate = (
    date: Date,
    isCurrentMonth: boolean,
  ): EventTypeConfig | null => {
    const events = getEventsForDate(date, isCurrentMonth);
    if (events.length === 0) return null;

    const priorityOrder = [1, 3, 2, 4]; // Leave Requested, Holiday, Event, Schedule

    for (const typeId of priorityOrder) {
      const eventOfType = events.find(
        (event) => event.calenderEventListTypeId === typeId,
      );
      if (eventOfType) {
        return eventTypeMapping[typeId];
      }
    }

    return eventTypeMapping[events[0].calenderEventListTypeId];
  };

  const navigateMonth = (direction: number): void => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const days = getDaysInMonth(currentDate);

  return (
    <div className="unavailability-details-tab">
      <div className="flex items-center justify-between">
        <h5 className="unavailability-details-tab-title">Calendar & Events</h5>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigateMonth(-1)}
            className="h-[18px] w-[18px] text-black"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>
          <span className="text-xs md:text-base font-medium text-center">
            {months[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button
            onClick={() => navigateMonth(1)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <ChevronRight className="h-[18px] w-[18px] text-black" />
          </button>
        </div>
      </div>

      <div className="flex md:flex-row flex-col border-x border-t border-[#f3f3f3] bg-white -mb-4 mt-2 rounded-t-xl">
        {/* Calendar */}
        <div className="flex-1 p-4">
          {/* Days of week header */}
          <div className="grid grid-cols-7 gap-x-0.5  mb-2">
            {daysOfWeek.map((day) => (
              <div key={day} className="text-center text-xs font-medium py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-x-0.5 gap-y-2 justify-items-center">
            {days.map((dayInfo, index) => {
              const eventType = getEventTypeForDate(
                dayInfo.date,
                dayInfo.isCurrentMonth,
              );
              const hasEvent = eventType !== null;

              return (
                <div
                  key={`${dayInfo.date.toISOString()}-${index}`}
                  className={`
                   h-[32px] w-[32px] md:h-[42px] md:w-[42px] flex items-center justify-center text-sm md:text-lg font-medium rounded-full cursor-pointer
                    ${
                      dayInfo.isCurrentMonth
                        ? hasEvent
                          ? `${eventType.color} ${eventType.textColor}`
                          : ' hover:bg-gray-100'
                        : 'text-gray-400'
                    }
                  `}
                >
                  {dayInfo.day}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="w-48 p-4 border-l border-[#f3f3f3]">
          <div className="space-y-3">
            {Object.entries(eventTypeMapping).map(([typeId, eventType]) => (
              <div key={typeId} className="flex items-center gap-3">
                <div
                  className={`w-3 h-2 rounded-full ${eventType.sideListColor}`}
                ></div>
                <span className="text-sm">{eventType.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        eData?.map((event, index) => (
          <div
            key={index}
            className="event event-warning !rounded-b-xl !rounded-t-none"
          >
            <p className="event-index-indicator">
              <span className="event-indicator"></span>
              <span className="event-index">Events (1)</span>
            </p>
            <p className="event-status">{event.description}</p>
            <div className="event-container">
              <div className="event-date">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                >
                  <path d="M12.6667 1.33333H12V0.666667C12 0.489856 11.9298 0.320286 11.8047 0.195262C11.6797 0.0702379 11.5101 0 11.3333 0C11.1565 0 10.987 0.0702379 10.8619 0.195262C10.7369 0.320286 10.6667 0.489856 10.6667 0.666667V1.33333H5.33333V0.666667C5.33333 0.489856 5.2631 0.320286 5.13807 0.195262C5.01305 0.0702379 4.84348 0 4.66667 0C4.48986 0 4.32029 0.0702379 4.19526 0.195262C4.07024 0.320286 4 0.489856 4 0.666667V1.33333H3.33333C2.4496 1.33439 1.60237 1.68592 0.97748 2.31081C0.352588 2.93571 0.00105857 3.78294 0 4.66667L0 12.6667C0.00105857 13.5504 0.352588 14.3976 0.97748 15.0225C1.60237 15.6474 2.4496 15.9989 3.33333 16H12.6667C13.5504 15.9989 14.3976 15.6474 15.0225 15.0225C15.6474 14.3976 15.9989 13.5504 16 12.6667V4.66667C15.9989 3.78294 15.6474 2.93571 15.0225 2.31081C14.3976 1.68592 13.5504 1.33439 12.6667 1.33333ZM1.33333 4.66667C1.33333 4.13623 1.54405 3.62753 1.91912 3.25245C2.29419 2.87738 2.8029 2.66667 3.33333 2.66667H12.6667C13.1971 2.66667 13.7058 2.87738 14.0809 3.25245C14.456 3.62753 14.6667 4.13623 14.6667 4.66667V5.33333H1.33333V4.66667ZM12.6667 14.6667H3.33333C2.8029 14.6667 2.29419 14.456 1.91912 14.0809C1.54405 13.7058 1.33333 13.1971 1.33333 12.6667V6.66667H14.6667V12.6667C14.6667 13.1971 14.456 13.7058 14.0809 14.0809C13.7058 14.456 13.1971 14.6667 12.6667 14.6667Z" />
                  <path d="M8 11C8.55228 11 9 10.5523 9 10C9 9.44772 8.55228 9 8 9C7.44772 9 7 9.44772 7 10C7 10.5523 7.44772 11 8 11Z" />
                  <path d="M4.66602 11C5.2183 11 5.66602 10.5523 5.66602 10C5.66602 9.44772 5.2183 9 4.66602 9C4.11373 9 3.66602 9.44772 3.66602 10C3.66602 10.5523 4.11373 11 4.66602 11Z" />
                  <path d="M11.334 11C11.8863 11 12.334 10.5523 12.334 10C12.334 9.44772 11.8863 9 11.334 9C10.7817 9 10.334 9.44772 10.334 10C10.334 10.5523 10.7817 11 11.334 11Z" />
                </svg>
                <span>{formatLeaveDates(event.startDate, event.endDate)}</span>
              </div>

              <p className="event-title">{event.title}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default LeaveCalendarEvent;
