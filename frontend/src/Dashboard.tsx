import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Video, BookOpen, PlusCircle,
    Clock, Trash2, Link as LinkIcon,
    ChevronRight
} from "lucide-react";

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const Dashboard = () => {
    const navigate = useNavigate();
    const [meetings, setMeetings] = useState<any[]>([]);
    const [courses, setCourses] = useState<any[]>([]);

    useEffect(() => {
        const role = localStorage.getItem("role");
        if (role !== "instructor") { navigate("/student-dashboard"); return; }
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };
            const [mRes, cRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/meetings/instructor`, { headers }),
                axios.get(`${API_BASE_URL}/courses`, { headers })
            ]);
            setMeetings(mRes.data);
            setCourses(cRes.data);
        } catch (err) { console.error(err); }
    };

    const handleDeleteMeeting = async (id: number) => {
        if (!window.confirm("Delete this meeting?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${API_BASE_URL}/meetings/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            fetchData();
        } catch (err) { console.error(err); }
    };

    return (
        <div className="font-sans text-slate-900 pb-16">

            <main className="max-w-6xl mx-auto pt-4 px-6">

                {/* Welcome & Global Actions */}
                <div className="flex flex-col md:flex-row md:items-end justify-between items-start gap-6 mb-12">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight text-black mb-2">Instructor Dashboard</h1>
                        <p className="text-slate-500 font-bold text-sm">Manage your curriculum and live interactions.</p>
                    </div>
                    <div className="flex gap-4">
                        <button onClick={() => navigate("/dashboard/meetings")} className="bg-white border border-slate-200 px-6 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm active:scale-95 text-xs uppercase tracking-widest text-slate-600">
                            <Video size={16} /> Schedule Session
                        </button>
                        <button onClick={() => navigate("/dashboard/create-course")} className="bg-black text-white px-6 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest">
                            <PlusCircle size={16} /> New Course
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Courses Section */}
                    <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-[2.5rem] p-8 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-black flex items-center gap-3"><BookOpen size={20} className="text-slate-400" /> Active Courses</h2>
                            <span className="text-[10px] font-black bg-slate-100 px-3 py-1 rounded-full uppercase text-slate-500">{courses.length} Total</span>
                        </div>

                        <div className="space-y-3">
                            {courses.length > 0 ? courses.map(c => (
                                <div key={c.id} onClick={() => navigate(`/dashboard/courses/${c.id}`)} className="flex items-center justify-between p-5 bg-slate-50/50 border border-slate-100 rounded-2xl hover:bg-white hover:border-slate-300 transition-all cursor-pointer group shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-900 group-hover:scale-110 transition-transform"><BookOpen size={18} /></div>
                                        <h4 className="font-bold text-sm text-slate-900 truncate max-w-[180px]">{c.title}</h4>
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
                                </div>
                            )) : (
                                <div className="py-10 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                                    <p className="text-sm font-bold text-slate-400">No courses yet.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Meetings Section */}
                    <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-[2.5rem] p-8 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-black flex items-center gap-3"><Video size={20} className="text-slate-400" /> Live Sessions</h2>
                            <span className="text-[10px] font-black bg-emerald-50 px-3 py-1 rounded-full uppercase text-emerald-600">Sync Active</span>
                        </div>

                        <div className="space-y-4">
                            {meetings.length > 0 ? meetings.map(m => (
                                <div key={m.id} className="p-6 bg-slate-900 rounded-[2rem] text-white shadow-xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity z-10 relative">
                                        <button type="button" onClick={() => handleDeleteMeeting(m.id)} className="text-slate-500 hover:text-rose-400 p-2"><Trash2 size={16} /></button>
                                    </div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <Clock size={16} className="text-emerald-400" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{new Date(m.start_time).toLocaleString()}</span>
                                    </div>
                                    <h4 className="text-lg font-black tracking-tight mb-2">{m.title}</h4>
                                    <a href={m.meeting_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-black text-emerald-400 hover:text-emerald-300 transition-colors bg-white/5 px-4 py-2 rounded-xl mt-2">
                                        <LinkIcon size={14} /> Join Meeting Room
                                    </a>
                                </div>
                            )) : (
                                <div className="py-10 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                                    <p className="text-sm font-bold text-slate-400">No live sessions scheduled.</p>
                                </div>
                            )}
                        </div>
                    </div>

                </div>

            </main>
        </div>
    );
};

export default Dashboard;