
import React, { useState } from 'react';
import { AttendanceRecord } from '../types';

interface AttendanceCalendarProps {
    records: AttendanceRecord[];
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ records }) => {
    const [date, setDate] = useState(new Date());

    const getStatusForDate = (day: number) => {
        const recordDate = new Date(date.getFullYear(), date.getMonth(), day);
        const record = records.find(r => r.date === recordDate.toISOString().split('T')[0]);
        return record ? record.status : 'no-record';
    };

    const statusStyles = {
        present: 'bg-green-500 text-white',
        absent: 'bg-red-500 text-white',
        late: 'bg-yellow-500 text-white',
        'no-record': 'bg-gray-200 dark:bg-gray-700'
    };
    
    const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const emptyDays = Array.from({ length: firstDayOfMonth });

    const changeMonth = (offset: number) => {
        setDate(prevDate => {
            const newDate = new Date(prevDate);
            newDate.setMonth(prevDate.getMonth() + offset);
            return newDate;
        });
    }

    return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <button onClick={() => changeMonth(-1)}>&lt;</button>
                <h3 className="font-semibold text-lg">{date.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                <button onClick={() => changeMonth(1)}>&gt;</button>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-sm">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} className="font-bold text-gray-500">{day}</div>)}
                {emptyDays.map((_, i) => <div key={`empty-${i}`}></div>)}
                {days.map(day => (
                    <div key={day} className={`w-9 h-9 flex items-center justify-center rounded-full ${statusStyles[getStatusForDate(day)]}`}>
                        {day}
                    </div>
                ))}
            </div>
             <div className="flex justify-center space-x-4 mt-4 text-xs">
                <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-green-500 mr-1"></span>Present</div>
                <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-red-500 mr-1"></span>Absent</div>
                <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-yellow-500 mr-1"></span>Late</div>
            </div>
        </div>
    );
};

export default AttendanceCalendar;
