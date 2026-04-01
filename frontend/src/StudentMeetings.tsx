import React, { useState, useEffect } from "react";
import axios from "axios";
import { Calendar, dateFnsLocalizer, View } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Video, Calendar as CalendarIcon, 
  ExternalLink, X, Clock, User
} from "lucide-react"; 

const locales = {
  "en-US": enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

interface ScheduledMeeting {
  id: number;
  course_id: number;
  course_title: string;
  title: string;
  agenda: string;
  start_time: string;
  duration_minutes: number;
  meeting_link: string;
  instructor: string;
}

const StudentMeetings = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<ScheduledMeeting | null>(null);

  const [view, setView] = useState<View>("month");
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const res = await axios.get(`${API_BASE_URL}/meetings/student`, config);
      
      // Map meetings to calendar events
      const mappedEvents = res.data.map((m: ScheduledMeeting) => {
        const start = new Date(m.start_time);
        const end = new Date(start.getTime() + m.duration_minutes * 60000);
        return {
          id: m.id,
          title: `${m.course_title}: ${m.title}`,
          start,
          end,
          resource: m
        };
      });
      setEvents(mappedEvents);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEvent = (event: any) => {
    setSelectedEvent(event.resource);
  };

  const eventStyleGetter = (event: any, start: Date, end: Date, isSelected: boolean) => {
    return {
      style: {
        backgroundColor: isSelected ? "#000000" : "#1e293b",
        borderRadius: "8px",
        opacity: 0.9,
        color: "white",
        border: "0px",
        display: "block",
        fontSize: "12px",
        fontWeight: "bold",
        padding: "4px"
      }
    };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 font-sans text-slate-900 min-h-screen">
      
      <div className="mb-8">
        <h1 className="text-4xl font-black text-black tracking-tight mb-2">My Live Schedule</h1>
        <p className="text-black font-bold text-sm uppercase tracking-widest">Connect with your instructors for live synchronized learning.</p>
      </div>

      <div className="flex flex-col xl:flex-row gap-8">
        
        {/* Main Calendar View */}
        <div className="flex-1 bg-white p-6 rounded-[2.5rem] border border-slate-200/60 shadow-sm h-[700px]">
           <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: "100%", fontFamily: "inherit" }}
              views={["month", "week", "day"]}
              view={view}
              date={date}
              onNavigate={(d) => setDate(d)}
              onView={(v) => setView(v)}
              onSelectEvent={handleSelectEvent}
              eventPropGetter={eventStyleGetter}
            />
        </div>

        {/* Side Panel for Event Details */}
        <div className="w-full xl:w-[400px]">
          {selectedEvent ? (
             <AnimatePresence>
               <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white p-8 rounded-[2.5rem] border border-slate-200/60 shadow-xl sticky top-24">
                  <div className="flex items-center justify-between mb-8">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Class synchronization</span>
                    <button onClick={() => setSelectedEvent(null)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500"><X size={16}/></button>
                  </div>
                  
                  <h2 className="text-2xl font-black text-slate-900 leading-tight mb-4">{selectedEvent.title}</h2>
                  
                  <div className="space-y-6 mb-10">
                    <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
                        <User size={18} className="text-slate-400" />
                        Instructor: {selectedEvent.instructor}
                    </div>
                    <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
                        <CalendarIcon size={18} className="text-slate-400" />
                        {format(new Date(selectedEvent.start_time), "MMM d, yyyy")}
                    </div>
                    <div className="flex items-center gap-3 text-sm font-bold text-slate-600">
                        <Clock size={18} className="text-slate-400" />
                        {format(new Date(selectedEvent.start_time), "h:mm a")} ({selectedEvent.duration_minutes} min)
                    </div>
                    {selectedEvent.agenda && (
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Topic Agenda</p>
                            <p className="text-sm font-bold text-slate-700">{selectedEvent.agenda}</p>
                        </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-3">
                    {selectedEvent.meeting_link && (
                      <a href={selectedEvent.meeting_link} target="_blank" rel="noreferrer" className="w-full bg-black text-white py-4 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 shadow-xl shadow-black/10 transition-all active:scale-95">
                        <ExternalLink size={16}/> Connect to Stream
                      </a>
                    )}
                  </div>
               </motion.div>
             </AnimatePresence>
          ) : (
             <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] h-[400px] flex flex-col items-center justify-center text-center p-10">
               <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6">
                    <Video size={32} className="text-slate-300" />
               </div>
               <p className="text-sm font-bold text-slate-500 leading-relaxed">Select a session on the calendar to view synchronization details and join the live broadcast.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentMeetings;
