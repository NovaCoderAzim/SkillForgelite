import React, { useState, useEffect } from "react";
import axios from "axios";
import { Calendar, dateFnsLocalizer, View } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Video, PlusCircle, MoreHorizontal, Calendar as CalendarIcon, 
  Trash2, Copy, CheckCircle, ExternalLink, X, Clock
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

interface Course {
  id: number;
  title: string;
}

interface ScheduledMeeting {
  id: number;
  course_id: number;
  course_title: string;
  title: string;
  agenda: string;
  start_time: string;
  duration_minutes: number;
  meeting_link: string;
}

const InstructorMeetings = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<ScheduledMeeting | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState("");
  const [formAgenda, setFormAgenda] = useState("");
  const [formCourse, setFormCourse] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("10:00");
  const [formDuration, setFormDuration] = useState("60");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedLink, setGeneratedLink] = useState("");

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
      
      const [coursesRes, meetingsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/courses`, config),
        axios.get(`${API_BASE_URL}/meetings/instructor`, config)
      ]);
      
      setCourses(coursesRes.data);
      
      // Map meetings to calendar events
      const mappedEvents = meetingsRes.data.map((m: ScheduledMeeting) => {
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

  const handleSelectSlot = ({ start }: { start: Date }) => {
    setFormDate(format(start, "yyyy-MM-dd"));
    setFormTitle("");
    setFormAgenda("");
    setFormCourse("");
    setFormTime("10:00");
    setFormDuration("60");
    setGeneratedLink("");
    setIsModalOpen(true);
    setSelectedEvent(null);
  };

  const handleSelectEvent = (event: any) => {
    setSelectedEvent(event.resource);
  };

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const localDateTimeStr = `${formDate}T${formTime}:00`; 
      const startDateTime = new Date(localDateTimeStr);
      
      const payload = {
        course_id: parseInt(formCourse),
        title: formTitle,
        agenda: formAgenda || formTitle,
        start_time: startDateTime.toISOString(),
        duration_minutes: parseInt(formDuration)
      };
      
      const res = await axios.post(`${API_BASE_URL}/meetings`, payload, config);
      
      if (res.data.meeting.meeting_link) {
          setGeneratedLink(res.data.meeting.meeting_link);
      }
      
      fetchData(); // Refresh calendar
    } catch (err) {
      console.error(err);
      alert("Failed to schedule class. Ensure backend is running and you have mapped courses.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteMeeting = async (id: number) => {
    if (!window.confirm("Are you sure you want to cancel this scheduled class?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/meetings/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setSelectedEvent(null);
      fetchData();
    } catch (err) {
      alert("Failed to delete meeting.");
    }
  };

  const copyToClipboard = () => {
    if (!generatedLink) return;
    navigator.clipboard.writeText(generatedLink);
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
      
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-black tracking-tight mb-2">Meeting Scheduler</h1>
          <p className="text-black font-bold text-sm uppercase tracking-widest">Connect with your students in real-time.</p>
        </div>
        <div className="flex items-center gap-3">
            <button onClick={() => { setFormDate(format(new Date(), "yyyy-MM-dd")); setIsModalOpen(true); setSelectedEvent(null); setGeneratedLink(""); }} className="bg-black text-white px-6 py-3 rounded-2xl font-black transition-all flex items-center gap-2 hover:bg-slate-800 shadow-xl shadow-black/10 text-xs uppercase tracking-widest">
               <Video size={18} /> Schedule Session
            </button>
        </div>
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
              selectable
              onSelectSlot={handleSelectSlot}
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
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Class Details</span>
                    <button onClick={() => setSelectedEvent(null)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500"><X size={16}/></button>
                  </div>
                  
                  <h2 className="text-2xl font-black text-slate-900 leading-tight mb-4">{selectedEvent.title}</h2>
                  
                  <div className="space-y-6 mb-10">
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
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Agenda</p>
                            <p className="text-sm font-bold text-slate-700">{selectedEvent.agenda}</p>
                        </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-3">
                    {selectedEvent.meeting_link && (
                      <a href={selectedEvent.meeting_link} target="_blank" rel="noreferrer" className="w-full bg-black text-white py-4 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 shadow-xl shadow-black/10 transition-all active:scale-95">
                        <ExternalLink size={16}/> Instant Join
                      </a>
                    )}
                    <button type="button" onClick={(e) => { e.stopPropagation(); handleDeleteMeeting(selectedEvent.id); }} className="w-full bg-red-50 text-red-600 border border-red-100 py-4 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-100 transition-all">
                      <Trash2 size={16}/> Cancel Class
                    </button>
                  </div>
               </motion.div>
             </AnimatePresence>
          ) : (
             <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] h-[400px] flex flex-col items-center justify-center text-center p-10">
               <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6">
                    <CalendarIcon size={32} className="text-slate-300" />
               </div>
               <p className="text-sm font-bold text-slate-500 leading-relaxed">Select a session to view synchronization details or schedule a new one from the calendar.</p>
             </div>
          )}
        </div>
      </div>

      {/* --- SCHEDULING MODAL --- */}
      <AnimatePresence>
          {isModalOpen && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                  <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden">
                      <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3"><Video size={24} className="text-black"/> Schedule Class</h2>
                          <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 transition-colors"><X size={18}/></button>
                      </div>
                      <div className="p-10">
                          {!generatedLink ? (
                              <form onSubmit={handleCreateMeeting} className="space-y-6">
                                  <div>
                                      <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Target Curriculum</label>
                                      <select required value={formCourse} onChange={(e) => setFormCourse(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-black">
                                          <option value="" disabled>Select course for synchronization...</option>
                                          {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                                      </select>
                                  </div>

                                  <div>
                                      <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Session Title</label>
                                      <input type="text" required placeholder="e.g. Advanced System Review" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-black" />
                                  </div>

                                  <div>
                                      <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Agenda (Optional)</label>
                                      <textarea placeholder="Topics to cover..." value={formAgenda} onChange={(e) => setFormAgenda(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-black min-h-[80px] resize-none" />
                                  </div>

                                  <div className="grid grid-cols-2 gap-6">
                                      <div>
                                          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Launch Date</label>
                                          <input type="date" required value={formDate} onChange={(e) => setFormDate(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-black" />
                                      </div>
                                      <div>
                                          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Launch Time</label>
                                          <input type="time" required value={formTime} onChange={(e) => setFormTime(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-black" />
                                      </div>
                                  </div>

                                  <div>
                                      <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Duration</label>
                                      <select required value={formDuration} onChange={(e) => setFormDuration(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-black">
                                          <option value="30">30 Minutes</option>
                                          <option value="45">45 Minutes</option>
                                          <option value="60">1 Hour</option>
                                          <option value="90">1.5 Hours</option>
                                          <option value="120">2 Hours</option>
                                      </select>
                                  </div>

                                  <button type="submit" disabled={isGenerating} className="w-full py-5 mt-6 bg-black text-white rounded-2xl text-sm font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-2xl shadow-black/20 hover:scale-[1.02] active:scale-98 disabled:opacity-70">
                                      {isGenerating ? <MoreHorizontal className="animate-pulse"/> : <><PlusCircle size={20}/> Broadcast Session</>}
                                  </button>
                              </form>
                          ) : (
                              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-10">
                                  <div className="w-24 h-24 bg-black rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl rotate-3">
                                      <CheckCircle size={40} className="text-white" />
                                  </div>
                                  <h3 className="text-3xl font-black text-slate-900 mb-4">Broadcast Active</h3>
                                  <p className="text-sm font-bold text-slate-500 mb-10 leading-relaxed px-10">Class synchronized successfully. Students will see this in their personal meeting calendars.</p>
                                  
                                  {generatedLink && (
                                    <div className="flex items-center gap-3 p-2 bg-slate-50 border border-slate-200 rounded-2xl mb-10">
                                        <input type="text" readOnly value={generatedLink} className="flex-1 bg-transparent text-xs font-mono font-bold text-slate-500 outline-none px-4" />
                                        <button onClick={copyToClipboard} className="px-6 py-3 bg-black text-white rounded-xl transition-all font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800"><Copy size={14}/> Copy Link</button>
                                    </div>
                                  )}

                                  <button onClick={() => { setIsModalOpen(false); setGeneratedLink(""); }} className="w-full py-5 bg-slate-100 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-slate-200 active:scale-95">
                                      Close Synchronizer
                                  </button>
                              </motion.div>
                          )}
                      </div>
                  </motion.div>
              </div>
          )}
      </AnimatePresence>
    </div>
  );
};

export default InstructorMeetings;
