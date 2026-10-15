import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Check, Calendar, Clock, MapPin, User } from 'lucide-react';

interface TimetableSlot {
  id: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  roomNo: string;
  subject?: { name: string; code: string };
  faculty?: { name: string };
}

export default function TimetableMonthView({ slots, userName }: { slots: TimetableSlot[], userName: string }) {
  const [selectedSlot, setSelectedSlot] = useState<TimetableSlot | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Calculate days in the current month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Calculate start offset (0=Mon, 1=Tue, ..., 6=Sun)
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  
  const totalCells = Math.ceil((daysInMonth + startOffset) / 7) * 7;

  const calendarCells = Array.from({ length: totalCells }).map((_, i) => {
    const date = i - startOffset + 1;
    if (date < 1 || date > daysInMonth) return null;
    return date;
  });

  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const getDayName = (index: number) => {
    const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
    return days[index % 7];
  };

  const uniqueSubjects = Array.from(new Set(slots.map(s => s.subject?.name).filter(Boolean)));
  const [activeFilters, setActiveFilters] = useState<string[]>(uniqueSubjects as string[]);

  const toggleFilter = (subj: string) => {
    setActiveFilters(prev => prev.includes(subj) ? prev.filter(s => s !== subj) : [...prev, subj]);
  };

  const slotBadgeStyles = [
    'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100/70',
    'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100/70',
    'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100/70',
    'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100/70',
  ];

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] font-sans">
      
      {/* Calendar Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-5 border-b border-slate-100 gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">{monthNames[month]} {year}</h2>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
              {slots.length} Slots
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Assigned practical laboratory timetables & laboratory allocations</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-100/80 p-0.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600">
            <button className="px-3 py-1 bg-white text-slate-900 rounded-lg shadow-2xs font-semibold cursor-pointer">Month</button>
            <button className="px-3 py-1 hover:text-slate-900 cursor-pointer">Week</button>
            <button className="px-3 py-1 hover:text-slate-900 cursor-pointer">Day</button>
          </div>

          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-1.5 py-1">
            <button onClick={prevMonth} className="p-1 hover:bg-slate-200/70 rounded-lg text-slate-600 transition-colors cursor-pointer">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={goToToday} className="px-2 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer">
              Today
            </button>
            <button onClick={nextMonth} className="p-1 hover:bg-slate-200/70 rounded-lg text-slate-600 transition-colors cursor-pointer">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 mt-6">
        {/* Main Calendar Grid */}
        <div className="flex-1 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col shadow-2xs">
          {/* Days Header */}
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/80">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
              <div key={day} className="py-2.5 text-center text-xs font-semibold text-slate-500 border-r border-slate-200 last:border-0">
                {day}
              </div>
            ))}
          </div>
          
          {/* Calendar Cells */}
          <div className="grid grid-cols-7 flex-1 auto-rows-fr">
            {calendarCells.map((date, index) => {
              const dayName = getDayName(index);
              const daySlots = slots.filter(s => s.dayOfWeek.toUpperCase() === dayName && (activeFilters.length === 0 || activeFilters.includes(s.subject?.name || '')));
              const isToday = date === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();

              return (
                <div key={index} className={`min-h-[110px] border-b border-r border-slate-100 p-2 flex flex-col transition-colors ${isToday ? 'bg-indigo-50/20' : 'hover:bg-slate-50/40'}`}>
                  {date && (
                    <div className="flex justify-between items-start mb-1.5">
                      <span className={`text-xs font-medium ${isToday ? 'bg-slate-900 text-white w-5 h-5 rounded-md flex items-center justify-center font-bold text-[11px]' : 'text-slate-600'}`}>
                        {date}
                      </span>
                    </div>
                  )}
                  
                  {date && (
                    <div className="flex-1 space-y-1.5 overflow-y-auto">
                      {daySlots.map((slot, sIdx) => {
                        const styleClass = slotBadgeStyles[sIdx % slotBadgeStyles.length];
                        const isSelected = selectedSlot?.id === slot.id;
                        return (
                          <div 
                            key={slot.id} 
                            onClick={() => setSelectedSlot(slot)}
                            className={`${styleClass} p-1.5 rounded-lg text-[10px] leading-tight cursor-pointer border transition-all truncate ${isSelected ? 'ring-2 ring-indigo-500/30' : ''}`}
                          >
                            <div className="font-bold flex items-center justify-between">
                              <span>{slot.startTime}</span>
                              <span className="font-mono text-[9px] opacity-80">{slot.roomNo}</span>
                            </div>
                            <div className="font-medium truncate mt-0.5">{slot.subject?.code || slot.subject?.name || 'Practical'}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Details Sidebar */}
        <div className="w-full lg:w-80 flex flex-col gap-4">
          
          {/* Selected Slot Panel */}
          <div className="bg-slate-50/70 border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col min-h-[140px]">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <Clock className="w-3.5 h-3.5 text-indigo-600" /> Slot Details
            </h3>
            {!selectedSlot ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-400 flex-1 flex flex-col items-center justify-center">
                <Calendar className="w-6 h-6 text-slate-300 mb-2" />
                Select any scheduled lab slot from the calendar to inspect allocation details.
              </div>
            ) : (
              <div className="bg-white border border-indigo-200/80 rounded-xl p-4 text-xs space-y-2.5 shadow-2xs">
                <div>
                  <div className="font-bold text-slate-900 text-sm">{selectedSlot.subject?.name}</div>
                  <div className="text-[11px] font-mono text-indigo-600 font-semibold">{selectedSlot.subject?.code}</div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-[11px]">
                  <div className="flex justify-between text-slate-500">
                    <span>Day:</span> <span className="font-semibold text-slate-800">{selectedSlot.dayOfWeek}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Time Window:</span> <span className="font-semibold text-slate-800">{selectedSlot.startTime} – {selectedSlot.endTime}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Lab Room:</span> <span className="font-semibold text-slate-800">{selectedSlot.roomNo}</span>
                  </div>
                  {selectedSlot.faculty?.name && (
                    <div className="flex justify-between text-slate-500">
                      <span>Faculty:</span> <span className="font-semibold text-slate-800">{selectedSlot.faculty.name}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Course List Filters */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex-1">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Courses</h3>
              <button 
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                onClick={() => setActiveFilters(uniqueSubjects as string[])}
              >
                Reset Filter
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {uniqueSubjects.length === 0 ? (
                <div className="text-xs text-slate-400 py-3">No courses allocated yet.</div>
              ) : (
                uniqueSubjects.map((subj, idx) => {
                  const isActive = activeFilters.includes(subj as string);
                  return (
                    <div 
                      key={idx} 
                      onClick={() => toggleFilter(subj as string)}
                      className={`flex items-center gap-3 p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                        isActive 
                          ? 'bg-slate-50 border-slate-300 text-slate-900' 
                          : 'border-slate-100 text-slate-400 hover:border-slate-200'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        isActive ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'
                      }`}>
                        {isActive && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="truncate font-medium flex-1">{subj}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
