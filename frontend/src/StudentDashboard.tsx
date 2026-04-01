import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BookOpen, Compass, LogOut, 
  PlayCircle, Clock, 
  LayoutDashboard,
  Layers, Video, Link as LinkIcon
} from "lucide-react";
import StudentMeetings from "./StudentMeetings";

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

interface Course { id: number; title: string; description: string; price: number; image_url: string; instructor_id: number; }

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("home"); 
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const userData = { name: "Student", email: "student@skillforge.com", initials: "ST" };

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role === "instructor") { navigate("/dashboard"); return; }
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [allRes, myRes, mRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/courses`, config),
        axios.get(`${API_BASE_URL}/my-courses`, config),
        axios.get(`${API_BASE_URL}/meetings/student`, config)
      ]);
      
      const myCourseIds = new Set(myRes.data.map((c: Course) => c.id));
      setAvailableCourses(allRes.data.filter((c: Course) => !myCourseIds.has(c.id)));
      setEnrolledCourses(myRes.data);
      setMeetings(mRes.data);
    } catch (err: any) { 
        if(err.response?.status === 401) { localStorage.clear(); navigate("/"); }
    }
  };

  const handleLogout = () => { localStorage.clear(); navigate("/"); };

  const NavItem = ({ label, active, onClick, icon }: any) => (
    <button 
      onClick={onClick} 
      className={`flex items-center gap-2 px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-widest transition-all ${active ? "bg-black text-white shadow-md" : "text-slate-500 hover:text-black hover:bg-slate-100"}`}
    >
      {icon} {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900 selection:bg-black selection:text-white pb-32">
      
      {/* 1. TOP NAVIGATION BAR */}
      <header className="fixed top-0 left-0 w-full h-20 bg-white/70 backdrop-blur-xl border-b border-slate-200/60 z-50 flex items-center justify-between px-10 shadow-sm">
        
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("home")}>
          <div className="w-8 h-8 bg-black flex items-center justify-center rounded-lg shadow-lg rotate-3">
            <Layers className="text-white" size={18} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-black tracking-tighter">Skill Forge<span className="text-slate-400 font-medium ml-1 text-xs uppercase">Lite</span></span>
        </div>

        <nav className="hidden lg:flex items-center gap-2 bg-slate-100/50 p-1 rounded-full border border-slate-200/40">
          <NavItem icon={<LayoutDashboard size={14}/>} label="Home" active={activeTab === "home"} onClick={() => setActiveTab("home")} />
          <NavItem icon={<BookOpen size={14}/>} label="My Path" active={activeTab === "learning"} onClick={() => setActiveTab("learning")} />
          <NavItem icon={<Video size={14}/>} label="Meetings" active={activeTab === "sync"} onClick={() => setActiveTab("sync")} />
          <NavItem icon={<Compass size={14}/>} label="Explore" active={activeTab === "explore"} onClick={() => setActiveTab("explore")} />
        </nav>

        <div className="flex items-center gap-6">
          <div className="relative">
            <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="flex items-center gap-3 pl-2 pr-4 py-1.5 bg-white border border-slate-200 rounded-full hover:shadow-md transition-all">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">{userData.initials}</div>
              <span className="text-xs font-black hidden md:block uppercase tracking-widest">{userData.name}</span>
            </button>
            <AnimatePresence>
              {showProfileMenu && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute right-0 top-14 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50">
                  <div className="mb-4 border-b border-slate-100 pb-4 px-2">
                    <p className="font-black text-slate-900">{userData.name}</p>
                    <p className="text-xs text-slate-500 font-bold truncate">{userData.email}</p>
                  </div>
                  <button onClick={handleLogout} className="flex items-center gap-3 w-full p-3 rounded-xl text-rose-500 hover:bg-rose-50 font-black text-xs uppercase tracking-widest transition-colors"><LogOut size={18} /> Sign Out</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* 2. MAIN CONTENT AREA */}
      <main className="max-w-7xl mx-auto pt-32 px-10 relative z-10">
        
        {activeTab === "home" && (
          <div className="flex flex-col gap-12">
            
            <div>
              <h1 className="text-5xl font-black tracking-tight text-black flex items-center gap-4">Welcome back, {userData.name} <span className="w-12 h-1 bg-black rounded-full" /></h1>
              <p className="text-slate-500 font-bold text-sm mt-2 uppercase tracking-widest leading-relaxed">System operational. Curriculum synchronized.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              
              {/* My Path Section */}
              <div className="bg-white border border-slate-200/60 rounded-[3rem] p-10 shadow-sm">
                <div className="flex justify-between items-center mb-10">
                  <h3 className="font-black text-2xl tracking-tighter flex items-center gap-3"><BookOpen size={24} className="text-slate-400" /> Current Path</h3>
                  <button onClick={() => setActiveTab("learning")} className="text-[10px] font-black bg-slate-100 border border-slate-200 px-4 py-2 rounded-full uppercase tracking-widest hover:bg-slate-200 transition-all shadow-sm">View Path</button>
                </div>
                
                <div className="space-y-4">
                  {enrolledCourses.length > 0 ? enrolledCourses.slice(0, 2).map((c, i) => (
                    <div key={i} className="bg-slate-50 border border-slate-100 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-white hover:border-slate-300 transition-all shadow-sm">
                      <div className="flex items-center gap-5">
                          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white shadow-lg"><BookOpen size={20} /></div>
                          <div>
                            <h4 className="font-black text-base text-slate-900 leading-tight mb-1">{c.title}</h4>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lite Edition Module</span>
                          </div>
                      </div>
                      <button onClick={() => navigate(`/course/${c.id}/player`)} className="bg-black text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all">Resume</button>
                    </div>
                  )) : (
                    <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-3xl">
                      <p className="text-sm font-bold text-slate-400">No active path. Enroll to begin.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Sync Sessions Section */}
              <div className="bg-slate-900 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />
                  
                  <div className="flex justify-between items-center mb-10 relative z-10">
                    <h3 className="font-black text-2xl tracking-tighter text-white flex items-center gap-3"><Video size={24} className="text-emerald-400" /> Sync Sessions</h3>
                    <button onClick={() => setActiveTab("sync")} className="text-[10px] font-black bg-white/10 border border-white/20 text-white px-4 py-2 rounded-full uppercase tracking-widest hover:bg-white/20 transition-all">All Streams</button>
                  </div>

                  <div className="space-y-4 relative z-10">
                    {meetings.length > 0 ? meetings.slice(0, 2).map((m, i) => (
                      <div key={i} className="bg-white/5 border border-white/10 rounded-3xl p-6 hover:bg-white/10 transition-all">
                        <div className="flex items-center gap-3 mb-4">
                          <Clock size={16} className="text-emerald-400" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{new Date(m.start_time).toLocaleString()}</span>
                        </div>
                        <h4 className="text-lg font-black tracking-tight text-white mb-4">{m.title}</h4>
                        <a href={m.meeting_link} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full bg-emerald-500 text-black font-black text-[10px] uppercase tracking-widest py-3 rounded-xl hover:bg-emerald-400 transition-all shadow-lg active:scale-95">
                          <LinkIcon size={14} /> Connect to Stream
                        </a>
                      </div>
                    )) : (
                      <div className="py-20 text-center border-2 border-dashed border-white/10 rounded-3xl">
                        <p className="text-sm font-bold text-slate-500 italic">No synchronized sessions available.</p>
                      </div>
                    )}
                  </div>
              </div>

            </div>
          </div>
        )}

        {/* Other Tabs (Learning, Sync, Explore) simplified similarly... */}
        {activeTab === "learning" && (
            <div className="pb-20">
                <h2 className="text-3xl font-black mb-10 tracking-tight">System Path</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {enrolledCourses.map(c => (
                        <div key={c.id} className="bg-white border border-slate-200/60 rounded-[2.5rem] p-8 shadow-sm flex flex-col h-full hover:shadow-md transition-shadow">
                            <div className="h-40 bg-slate-50 rounded-2xl mb-8 flex items-center justify-center border border-slate-100 text-slate-200">
                                <BookOpen size={48} />
                            </div>
                            <h3 className="text-xl font-black mb-2 tracking-tight">{c.title}</h3>
                            <p className="text-sm text-slate-500 font-bold mb-8 flex-1 leading-relaxed">{c.description || "Core architecture curriculum."}</p>
                            <button onClick={() => navigate(`/course/${c.id}/player`)} className="w-full bg-black text-white font-black text-xs uppercase tracking-widest py-4 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl shadow-black/10">
                                <PlayCircle size={18} /> Resume Journey
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {activeTab === "sync" && (
            <div className="pb-20">
                <StudentMeetings />
            </div>
        )}

        {activeTab === "explore" && (
            <div className="pb-20">
                <h2 className="text-3xl font-black mb-10 tracking-tight text-black">New Architecture</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {availableCourses.map(c => (
                        <div key={c.id} className="bg-white border border-slate-200/60 rounded-[2.5rem] p-8 shadow-sm flex flex-col h-full">
                            <div className="h-40 bg-slate-50 rounded-2xl mb-8 flex items-center justify-center border border-slate-100 text-slate-200"><Compass size={48} /></div>
                            <h3 className="text-xl font-black mb-2 tracking-tight">{c.title}</h3>
                            <p className="text-sm text-slate-500 font-bold mb-8 flex-1 leading-relaxed line-clamp-2">{c.description}</p>
                            <button onClick={() => navigate(`/course/${c.id}/player`)} className="w-full border-2 border-black text-black font-black text-xs uppercase tracking-widest py-4 rounded-xl hover:bg-black hover:text-white transition-all active:scale-95">Enroll Now</button>
                        </div>
                    ))}
                </div>
            </div>
        )}

      </main>

    </div>
  );
};

export default StudentDashboard;