import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Plyr from "plyr-react";
import "plyr/dist/plyr.css";
import { motion, AnimatePresence } from "framer-motion";

import {
  PlayCircle, FileText, ChevronLeft, Menu, CheckCircle, 
  ChevronDown, ChevronRight, Lock, Unlock, Award, 
  HelpCircle, AlertCircle
} from "lucide-react";

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const CoursePlayer = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<any>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedModules, setExpandedModules] = useState<number[]>([]);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [isMarking, setIsMarking] = useState(false);

  const [toast, setToast] = useState({ show: false, msg: "", type: "success" });
  const triggerToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type }), 4000);
  };

  const plyrOptions = useMemo(() => ({
    controls: ['play-large', 'play', 'progress', 'current-time', 'mute', 'volume', 'fullscreen'],
    youtube: {
      noCookie: true,
      rel: 0,
      showinfo: 0,
      iv_load_policy: 3,
      modestbranding: 1,
    },
  }), []);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_BASE_URL}/courses/${courseId}/player`, { headers: { Authorization: `Bearer ${token}` } });
        setCourse(res.data);
        setCompletedLessons(res.data.completed_lessons || []);
        if (res.data.modules?.[0]) {
          setExpandedModules([res.data.modules[0].id]);
          if (res.data.modules[0].lessons?.length > 0) setActiveLesson(res.data.modules[0].lessons[0]);
        }
      } catch (err) { console.error(err); }
    };
    fetchCourse();
  }, [courseId]);

  const toggleModule = (moduleId: number) => setExpandedModules(prev => prev.includes(moduleId) ? prev.filter(id => id !== moduleId) : [...prev, moduleId]);

  const handleMarkComplete = async () => {
    if (!activeLesson || completedLessons.includes(activeLesson.id)) return;
    setIsMarking(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_BASE_URL}/progress/toggle`, { lesson_id: activeLesson.id }, { headers: { Authorization: `Bearer ${token}` } });
      setCompletedLessons(prev => [...prev, activeLesson.id]);
    } catch (err) { console.error(err); } finally { setIsMarking(false); }
  };

  const isModuleComplete = (module: any) => module.lessons && module.lessons.length > 0 && module.lessons.every((l: any) => completedLessons.includes(l.id));
  const isCourseComplete = useMemo(() => {
    if (!course || !course.modules) return false;
    let total = 0, completed = 0;
    course.modules.forEach((m: any) => m.lessons.forEach((l: any) => { total++; if (completedLessons.includes(l.id)) completed++; }));
    return total > 0 && completed === total;
  }, [course, completedLessons]);

  const handleDownloadCertificate = async () => {
    if (!isCourseComplete) return;
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_BASE_URL}/generate-pdf/${courseId}`, { headers: { Authorization: `Bearer ${token}` }, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url; link.setAttribute('download', `${course.title.replace(/\s+/g, "_")}_Certificate.pdf`);
      document.body.appendChild(link); link.click();
    } catch (err) {
      triggerToast("Course not yet finalized by Instructor. Content may still receive updates—check back later!", "error");
    }
  };

  const getEmbedUrl = (url: string) => url ? (url.includes("docs.google.com/forms") ? url.replace(/\/viewform.*/, "/viewform?embedded=true").replace(/\/view.*/, "/viewform?embedded=true") : url.replace("/view", "/preview")) : "";
  const getYoutubeId = (url: string) => { const match = url?.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/); return (match && match[2].length === 11) ? match[2] : null; };

  const renderContent = () => {
    if (!activeLesson) return <div className="flex items-center justify-center h-full text-slate-400 font-bold tracking-widest uppercase text-xl">Select a lesson to begin</div>;
    const isDone = completedLessons.includes(activeLesson.id);

    return (
      <div className="flex flex-col h-full bg-transparent">
        <div className="flex-1 relative overflow-hidden flex flex-col items-center justify-center w-full p-8 md:p-12">

          {activeLesson.type === "note" && (
            <div className="w-full h-full max-w-6xl rounded-[2rem] overflow-hidden shadow-xl border border-slate-200/60 bg-white mx-auto p-2">
              <iframe src={getEmbedUrl(activeLesson.url)} title={activeLesson.title} className="w-full h-full rounded-[1.5rem] border-0 bg-white" />
            </div>
          )}

          {activeLesson.type === "quiz" && (
            <div className="w-full h-full max-w-6xl rounded-[2rem] overflow-hidden shadow-xl border border-slate-200/60 bg-white mx-auto p-2">
              <iframe src={getEmbedUrl(activeLesson.url)} title={activeLesson.title} className="w-full h-full rounded-[1.5rem] border-0 bg-white" />
            </div>
          )}

          {activeLesson.type === "video" && (
            <div className="w-full flex flex-col items-center justify-center h-full">
              <div className="w-full max-w-5xl aspect-video rounded-3xl overflow-hidden shadow-2xl border border-slate-200/50 bg-black relative">
                {getYoutubeId(activeLesson.url) ? (
                  <Plyr
                    source={{
                      type: "video",
                      sources: [{ src: getYoutubeId(activeLesson.url) || "", provider: "youtube" }]
                    }}
                    options={plyrOptions}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-400 font-bold tracking-widest uppercase">Invalid Video Source</div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-28 bg-white border-t border-slate-200/60 flex items-center justify-between px-8 md:px-14 shrink-0 z-20 shadow-sm">
          <div>
            <h3 className="text-slate-900 font-black text-2xl tracking-tight mb-1">{activeLesson.title}</h3>
            <p className="text-slate-400 text-[11px] font-black uppercase tracking-widest">{activeLesson.type}</p>
          </div>

          <button
            onClick={handleMarkComplete} disabled={isDone || isMarking}
            className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black transition-all text-sm ${isDone ? 'bg-green-50 border border-green-200 text-green-600 cursor-default' : 'bg-[#10b981] hover:bg-[#059669] text-white shadow-lg active:scale-95'}`}
          >
            {isDone ? <><CheckCircle size={20} /> Lesson Completed</> : <><CheckCircle size={20} /> Mark as Complete</>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden font-sans bg-[#f8fafc] text-slate-900 selection:bg-emerald-500 selection:text-white relative">

      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-white rounded-full blur-[150px] pointer-events-none opacity-80" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-slate-200/50 rounded-full blur-[180px] pointer-events-none" />

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 380, opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="flex flex-col h-full bg-white border-r border-slate-200/60 z-30 shrink-0 relative shadow-2xl">

            <div className="pt-8 pb-4 px-8 shrink-0">
              <button onClick={() => navigate("/student-dashboard")} className="flex items-center justify-center gap-3 text-slate-500 hover:text-slate-900 transition-colors font-bold text-sm bg-white border border-slate-200 px-5 py-3 rounded-2xl w-fit shadow-sm hover:bg-slate-50">
                <ChevronLeft size={18} /> Exit Player
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {course?.modules.map((module: any, idx: number) => {
                const isExpanded = expandedModules.includes(module.id);
                const moduleComplete = isModuleComplete(module);

                return (
                  <div key={module.id} className="bg-white border border-slate-200/60 rounded-3xl overflow-hidden shadow-sm">
                    <button onClick={() => toggleModule(module.id)} className="w-full p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                      <div className="text-left flex-1 pr-4">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phase {idx + 1}</span>
                          {moduleComplete && <CheckCircle size={14} className="text-emerald-500" />}
                        </div>
                        <div className={`text-base font-black tracking-tight ${moduleComplete ? 'text-slate-400' : 'text-slate-900'}`}>{module.title}</div>
                      </div>
                      {isExpanded ? <ChevronDown size={20} className="text-slate-400" /> : <ChevronRight size={20} className="text-slate-400" />}
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden bg-slate-50/50 border-t border-slate-100">
                          <div className="p-3 space-y-1.5">
                            {module.lessons.map((lesson: any) => {
                              const isActive = activeLesson?.id === lesson.id;
                              const isLessonDone = completedLessons.includes(lesson.id);

                              return (
                                <button key={lesson.id} onClick={() => setActiveLesson(lesson)} className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${isActive ? 'bg-white shadow-sm border border-slate-200 text-slate-900' : 'hover:bg-slate-100 border border-transparent text-slate-500'}`}>
                                  <div className={`${isActive ? 'text-slate-900' : isLessonDone ? 'text-emerald-500' : 'text-slate-400'}`}>
                                    {isLessonDone ? <CheckCircle size={18} /> : lesson.type === "video" ? <PlayCircle size={18} /> : lesson.type === "note" ? <FileText size={18} /> : <HelpCircle size={18} />}
                                  </div>
                                  <div className={`text-sm text-left truncate flex-1 font-bold ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>{lesson.title}</div>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div className="p-8 shrink-0 bg-white border-t border-slate-200/60">
              <div className={`relative overflow-hidden rounded-3xl p-6 border ${isCourseComplete ? 'border-green-200 bg-green-50 shadow-sm' : 'border-slate-100 bg-slate-50'} transition-all`}>
                <div className="relative z-10">
                  <h4 className={`font-black mb-2 flex items-center gap-3 text-base ${isCourseComplete ? "text-green-700" : "text-slate-700"}`}>
                    <Award size={20} /> Course Certificate
                  </h4>
                  <p className="text-[10px] text-slate-400 font-bold mb-6 uppercase tracking-widest">
                    {isCourseComplete ? "UNLOCKED & READY" : "COMPLETE ALL MODULES"}
                  </p>
                  <button onClick={handleDownloadCertificate} disabled={!isCourseComplete}
                    className={`w-full py-4 rounded-2xl text-sm font-black flex items-center justify-center gap-3 transition-all ${isCourseComplete ? 'bg-[#10b981] text-white hover:bg-[#059669] shadow-md' : 'bg-white border border-slate-200 text-slate-400 cursor-not-allowed'}`}
                  >
                    {isCourseComplete ? <><Unlock size={18} /> Claim Certificate</> : <><Lock size={18} /> Locked</>}
                  </button>
                </div>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col relative z-20">
        <div className="absolute top-8 left-8 z-30">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-3 bg-white/80 backdrop-blur-2xl rounded-2xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-white transition-colors shadow-sm">
            <Menu size={20} />
          </button>
        </div>
        <div className="flex-1 h-full pt-0">{renderContent()}</div>
      </div>

      <AnimatePresence>
        {toast.show && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] pointer-events-none p-4 w-max">
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="bg-slate-900 border border-slate-700 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 text-white pointer-events-auto"
            >
              <div className="flex items-center justify-center shrink-0">
                {toast.type === "success" ? <CheckCircle className="text-emerald-400" size={22} /> : <AlertCircle className="text-rose-400" size={22} />}
              </div>
              <div className="pr-2">
                <h4 className="font-bold text-sm text-white mb-0.5 tracking-tight">System Notification</h4>
                <p className="text-slate-300 font-medium text-xs leading-snug max-w-sm">{toast.msg}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CoursePlayer;