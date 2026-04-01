import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import {
  ArrowLeft, Video, HelpCircle, FileText,
  Trash2, Edit3, Layout, ChevronDown, Plus, 
  X, AlertCircle, CheckCircle, Clock, Lock, BarChart, GripVertical, Save, Users, Award, TrendingUp, Image as ImageIcon, Zap
} from "lucide-react";

const getLessonIcon = (type: string) => {
  switch (type) {
    case 'video': return <Video size={18} className="text-blue-500" />;
    case 'note': return <FileText size={18} className="text-amber-500" />;
    case 'quiz': return <HelpCircle size={18} className="text-emerald-500" />;
    default: return <FileText size={18} className="text-slate-500" />;
  }
};

const CourseBuilder = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  // Course State
  const [courseTitle, setCourseTitle] = useState("Loading...");
  const [courseDescription, setCourseDescription] = useState("");
  const [courseImageUrl, setCourseImageUrl] = useState("");
  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPublished, setIsPublished] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isFinalized, setIsFinalized] = useState(false);
  const [showFinalizeModal, setShowFinalizeModal] = useState(false);
  const [finalizeConfirmation, setFinalizeConfirmation] = useState("");

  // UI State
  const [expandedModules, setExpandedModules] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState("Curriculum");
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  // Settings & Pricing State
  const [priceType, setPriceType] = useState("Free");
  const [priceAmount, setPriceAmount] = useState("0");
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Add Module State
  const [showAddModule, setShowAddModule] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState("");

  // Content Selection Modal
  const [showContentPicker, setShowContentPicker] = useState<number | null>(null);

  // Add/Edit Item Modal State
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [itemTitle, setItemTitle] = useState("");
  const [itemUrl, setItemUrl] = useState("");
  const [duration, setDuration] = useState("");
  const [isMandatory, setIsMandatory] = useState(false);

  const triggerToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type }), 2500);
  };

  useEffect(() => {
    fetchCourseData();
    fetchPublishedState();
  }, [courseId]);

  const fetchPublishedState = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://127.0.0.1:8000/api/v1/courses", { headers: { Authorization: `Bearer ${token}` } });
      const currentCourse = res.data.find((c: any) => c.id === Number(courseId));
      if (currentCourse) {
        setIsPublished(currentCourse.is_published);
      }
    } catch (e) { console.error(e); }
  };

  const fetchCourseData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://127.0.0.1:8000/api/v1/courses/${courseId}/player`, { headers: { Authorization: `Bearer ${token}` } });
      setCourseTitle(res.data.title);
      setCourseDescription(res.data.description || "A comprehensive course designed to help students master the fundamentals.");
      setPriceAmount(res.data.price ? res.data.price.toString() : "0");
      setPriceType(res.data.price > 0 ? "Paid" : "Free");
      setCourseImageUrl(res.data.image_url || "");

      setModules(res.data.modules);
      setIsFinalized(res.data.is_finalized || false);
      if (res.data.modules.length > 0) {
        setExpandedModules(res.data.modules.map((m: any) => m.id));
      }
    } catch (err) {
      console.error("Failed to load curriculum", err);
      triggerToast("Failed to load course details", "error");
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result: any) => {
    if (!result.destination) return;
    if (isFinalized) return;
    const { source, destination, type } = result;
    if (destination.index === source.index && destination.droppableId === source.droppableId) return;

    if (type === "module") {
      const newModules = Array.from(modules);
      const [reorderedItem] = newModules.splice(source.index, 1);
      newModules.splice(destination.index, 0, reorderedItem);
      setModules(newModules);

      setIsSavingOrder(true);
      try {
        const token = localStorage.getItem("token");
        await axios.patch(`http://127.0.0.1:8000/api/v1/courses/${courseId}/modules/reorder`, {
          module_ids: newModules.map(m => m.id)
        }, { headers: { Authorization: `Bearer ${token}` } });
      } catch (err) { fetchCourseData(); } finally { setIsSavingOrder(false); }

    } else if (type === "lesson") {
      const newModules = Array.from(modules);
      const sourceModuleIndex = newModules.findIndex(m => `module-${m.id}` === source.droppableId);
      const destModuleIndex = newModules.findIndex(m => `module-${m.id}` === destination.droppableId);

      if (sourceModuleIndex === -1 || destModuleIndex === -1) return;

      const sourceLessons = Array.from(newModules[sourceModuleIndex].lessons || []);
      const destLessons = source.droppableId === destination.droppableId ? sourceLessons : Array.from(newModules[destModuleIndex].lessons || []);

      const [reorderedLesson] = sourceLessons.splice(source.index, 1);
      destLessons.splice(destination.index, 0, reorderedLesson);

      newModules[sourceModuleIndex].lessons = sourceLessons;
      if (source.droppableId !== destination.droppableId) newModules[destModuleIndex].lessons = destLessons;
      setModules(newModules);

      const affectedLessons: any[] = [];
      newModules[sourceModuleIndex].lessons.forEach((l: any, idx: number) => affectedLessons.push({ lesson_id: l.id, module_id: newModules[sourceModuleIndex].id, order: idx }));
      if (source.droppableId !== destination.droppableId) {
        newModules[destModuleIndex].lessons.forEach((l: any, idx: number) => affectedLessons.push({ lesson_id: l.id, module_id: newModules[destModuleIndex].id, order: idx }));
      }

      setIsSavingOrder(true);
      try {
        const token = localStorage.getItem("token");
        await axios.patch(`http://127.0.0.1:8000/api/v1/courses/${courseId}/lessons/reorder`, { items: affectedLessons }, { headers: { Authorization: `Bearer ${token}` } });
      } catch (err) { fetchCourseData(); } finally { setIsSavingOrder(false); }
    }
  };

  const handleAddModule = async () => {
    if (!newModuleTitle.trim()) return;
    try {
      const token = localStorage.getItem("token");
      await axios.post(`http://127.0.0.1:8000/api/v1/courses/${courseId}/modules`, { title: newModuleTitle, order: modules.length + 1 }, { headers: { Authorization: `Bearer ${token}` } });
      setNewModuleTitle(""); setShowAddModule(false); fetchCourseData(); triggerToast("Module added!", "success");
    } catch (err) { triggerToast("Error adding module", "error"); }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`http://127.0.0.1:8000/api/v1/courses/${courseId}/publish`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setIsPublished(true); triggerToast("Published!", "success");
    } catch (err) { triggerToast("Error publishing", "error"); } finally { setIsPublishing(false); }
  };

  const handleFinalize = async () => {
    if (finalizeConfirmation !== "FINALIZE") return triggerToast("Type FINALIZE to confirm", "error");
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`http://127.0.0.1:8000/api/v1/courses/${courseId}/finalize`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setIsFinalized(true); setShowFinalizeModal(false); triggerToast("Finalized!", "success");
    } catch (err) { triggerToast("Error finalizing", "error"); }
  };

  const handleDeleteItem = async (itemId: number) => {
    if (isFinalized || !confirm("Delete this item?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://127.0.0.1:8000/api/v1/content/${itemId}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchCourseData(); triggerToast("Deleted", "success");
    } catch (err) { triggerToast("Error deleting", "error"); }
  };

  const handleEditStart = (item: any) => {
    if (isFinalized) return;
    setEditingItem(item); setActiveModal("EditItem"); setItemTitle(item.title || ""); setItemUrl(item.url || "");
  };

  const handleEditSave = async () => {
    if (!editingItem) return;
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`http://127.0.0.1:8000/api/v1/content/${editingItem.id}`, { title: itemTitle, url: itemUrl }, { headers: { Authorization: `Bearer ${token}` } });
      setEditingItem(null); setActiveModal(null); fetchCourseData(); triggerToast("Updated!", "success");
    } catch (err) { triggerToast("Error updating", "error"); }
  };

  const saveContentItem = async () => {
    if (!selectedModuleId || !itemTitle.trim()) return triggerToast("Module/Title missing", "error");
    const token = localStorage.getItem("token");
    const typeKey = activeModal?.toLowerCase().replace(" ", "_") || "video";

    try {
      await axios.post(`http://127.0.0.1:8000/api/v1/content`, {
        title: itemTitle, type: typeKey, data_url: itemUrl, duration: duration ? parseInt(duration) : null,
        is_mandatory: isMandatory, module_id: selectedModuleId
      }, { headers: { Authorization: `Bearer ${token}` } });
      triggerToast("Added!", "success"); setActiveModal(null); resetForm(); fetchCourseData();
    } catch (err) { triggerToast("Error saving", "error"); }
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`http://127.0.0.1:8000/api/v1/courses/${courseId}/settings`, {
        title: courseTitle, description: courseDescription, price: priceType === "Paid" ? parseInt(priceAmount) || 0 : 0, image_url: courseImageUrl
      }, { headers: { Authorization: `Bearer ${token}` } });
      triggerToast("Saved!", "success");
    } catch (err) { triggerToast("Error saving", "error"); } finally { setIsSavingSettings(false); }
  };

  const resetForm = () => {
    setItemTitle(""); setItemUrl(""); setDuration(""); setIsMandatory(false); setEditingItem(null);
  };

  const toggleModule = (id: number) => setExpandedModules(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]);

  const tabs = [
    { name: "Curriculum", icon: <Layout size={18} /> },
    { name: "Analytics", icon: <BarChart size={18} /> },
    { name: "Pricing", icon: <Zap size={18} /> },
    { name: "Settings", icon: <Edit3 size={18} /> },
  ];

  const contentTypes = [
    { type: "Video", icon: <Video size={24} className="text-blue-600" />, desc: "YouTube Link" },
    { type: "Note", icon: <FileText size={24} className="text-amber-600" />, desc: "Link to PDF/Docs" },
    { type: "Quiz", icon: <HelpCircle size={24} className="text-emerald-600" />, desc: "Google Form" },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans text-slate-900">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200 w-full shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/dashboard/courses")} className="p-2.5 rounded-full hover:bg-slate-100 text-slate-600 transition-colors"><ArrowLeft size={24} /></button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight">{courseTitle}</h1>
                {isFinalized && <span className="bg-slate-800 text-white text-xs px-2 py-0.5 rounded flex items-center gap-1 font-bold tracking-wider"><Lock size={12} /> FINALIZED</span>}
              </div>
              <p className="text-sm text-slate-500 font-medium">{isPublished ? "Live - Published" : "Draft"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handlePublish} disabled={isPublishing} className="px-6 py-2.5 rounded-xl text-white font-bold transition-all bg-emerald-600 hover:bg-emerald-700 shadow-md">
                {isPublishing ? "..." : isPublished ? "Republish" : "Publish"}
            </button>
            {!isFinalized && <button onClick={() => setShowFinalizeModal(true)} className="px-6 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-600 font-bold hover:bg-red-100 transition-all text-sm"><Lock size={18} className="inline mr-1" /> Finalize</button>}
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-[1400px] w-full mx-auto px-6 py-10 flex flex-col md:flex-row gap-10 items-start">
        <aside className="w-full md:w-64 shrink-0 md:sticky top-32 flex flex-col gap-2">
          {tabs.map(tab => (
            <button key={tab.name} onClick={() => setActiveTab(tab.name)} className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl w-full text-left font-bold transition-all ${activeTab === tab.name ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:bg-slate-100"}`}>
              {tab.icon} {tab.name}
            </button>
          ))}
        </aside>

        <main className="flex-1 w-full max-w-[800px]">
          {loading ? <div className="py-20 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div></div> :
           activeTab === "Curriculum" ? (
            <div className="space-y-8 pb-32">
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-3xl font-black mb-1">Curriculum</h2>
                  <p className="text-slate-500">Manage modules and lessons for this course.</p>
                </div>
                {isSavingOrder && <span className="text-blue-500 font-bold text-xs animate-pulse">Saving order...</span>}
              </div>

              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="modules-list" type="module">
                  {(provided) => (
                    <div {...provided.droppableProps} ref={provided.innerRef} className="flex flex-col gap-6">
                      {modules.map((module, index) => (
                        <Draggable key={`module-${module.id}`} draggableId={`module-${module.id}`} index={index} isDragDisabled={isFinalized}>
                          {(provided, snapshot) => (
                            <div ref={provided.innerRef} {...provided.draggableProps} className={`bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden ${snapshot.isDragging ? 'shadow-2xl border-blue-400 z-50' : ''}`} style={provided.draggableProps.style}>
                              <div className="p-2 pl-4 flex items-center justify-between bg-slate-50/50">
                                <div className="flex items-center gap-3 flex-1">
                                  <div {...provided.dragHandleProps} className="p-2 text-slate-300 hover:text-slate-500"><GripVertical size={18}/></div>
                                  <h3 onClick={() => toggleModule(module.id)} className="font-extrabold text-slate-800 cursor-pointer flex-1 py-4">{module.title}</h3>
                                </div>
                                <button onClick={() => toggleModule(module.id)} className="p-4 text-slate-400 flex items-center gap-3">
                                  <span className="text-xs bg-white border border-slate-200 px-2 py-1 rounded-lg">{module.lessons?.length || 0} items</span>
                                  <ChevronDown size={20} className={expandedModules.includes(module.id) ? "rotate-180 transition-transform" : "transition-transform"}/>
                                </button>
                              </div>

                              <AnimatePresence>
                                {expandedModules.includes(module.id) && (
                                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-slate-100">
                                    <div className="p-6">
                                      <Droppable droppableId={`module-${module.id}`} type="lesson">
                                        {(providedLesson) => (
                                          <div {...providedLesson.droppableProps} ref={providedLesson.innerRef} className="space-y-3">
                                            {module.lessons?.map((lesson: any, lessonIdx: number) => (
                                              <Draggable key={`lesson-${lesson.id}`} draggableId={`lesson-${lesson.id}`} index={lessonIdx} isDragDisabled={isFinalized}>
                                                {(providedL, snapshotL) => (
                                                  <div ref={providedL.innerRef} {...providedL.draggableProps} className={`p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between group ${snapshotL.isDragging ? "shadow-xl border-blue-400 scale-[1.02] z-[60]" : "hover:border-slate-300 shadow-sm"}`} style={providedL.draggableProps.style}>
                                                     <div className="flex items-center gap-3 overflow-hidden flex-1">
                                                        <div {...providedL.dragHandleProps} className="text-slate-200 group-hover:text-slate-400"><GripVertical size={16}/></div>
                                                        <div className="p-2 bg-slate-50 rounded-lg">{getLessonIcon(lesson.type)}</div>
                                                        <div className="truncate font-bold text-slate-800 text-sm">{lesson.title}</div>
                                                     </div>
                                                     {!isFinalized && (
                                                       <div className="flex gap-2">
                                                         <button onClick={() => handleEditStart(lesson)} className="p-2 text-slate-400 hover:text-blue-500 rounded-lg hover:bg-blue-50 transition-colors"><Edit3 size={16}/></button>
                                                         <button onClick={() => handleDeleteItem(lesson.id)} className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"><Trash2 size={16}/></button>
                                                       </div>
                                                     )}
                                                  </div>
                                                )}
                                              </Draggable>
                                            ))}
                                            {providedLesson.placeholder}
                                          </div>
                                        )}
                                      </Droppable>

                                      {!isFinalized && (
                                        showContentPicker === module.id ? (
                                          <div className="mt-6 p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 border-dashed grid grid-cols-3 gap-3 animate-in fade-in zoom-in duration-300">
                                            {contentTypes.map(ct => (
                                              <button key={ct.type} onClick={() => { setSelectedModuleId(module.id); setActiveModal(ct.type); setShowContentPicker(null); }} className="p-4 bg-white border border-slate-200 rounded-xl flex flex-col items-center text-center gap-2 hover:border-blue-500 hover:shadow-md transition-all">
                                                {ct.icon}
                                                <span className="text-xs font-black text-slate-900">{ct.type}</span>
                                              </button>
                                            ))}
                                            <button onClick={() => setShowContentPicker(null)} className="p-4 border border-slate-200 rounded-xl flex items-center justify-center text-slate-400 hover:bg-slate-100 transition-all"><X size={20}/></button>
                                          </div>
                                        ) : (
                                          <button onClick={() => setShowContentPicker(module.id)} className="mt-6 w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold hover:bg-slate-50 hover:text-slate-600 transition-all text-sm uppercase">
                                            + Add Content
                                          </button>
                                        )
                                      )}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>

              {!isFinalized && (
                showAddModule ? (
                  <div className="p-6 bg-white border border-slate-200 rounded-3xl shadow-xl space-y-4">
                    <input autoFocus placeholder="Module Title" value={newModuleTitle} onChange={e => setNewModuleTitle(e.target.value)} className="w-full text-lg p-4 border-2 border-slate-100 rounded-xl focus:border-slate-900 outline-none font-bold" />
                    <div className="flex gap-4">
                      <button onClick={handleAddModule} className="flex-1 py-4 bg-slate-900 text-white font-black rounded-xl">Create</button>
                      <button onClick={() => setShowAddModule(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-xl">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setShowAddModule(true)} className="w-full py-8 border-2 border-dashed border-slate-300 rounded-[2rem] text-slate-500 font-black text-xl hover:border-slate-500 hover:text-slate-900 transition-all">+ Build New Module</button>
                )
              )}
            </div>
           ) : activeTab === "Settings" ? (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-3xl font-black">Global Settings</h2>
                <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-6">
                  <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Thumbnail Link</label>
                    <div className="flex gap-4">
                      <input value={courseImageUrl} onChange={e => setCourseImageUrl(e.target.value)} placeholder="https://..." className="flex-1 p-4 border-2 border-slate-100 rounded-xl outline-none focus:border-slate-900 font-medium" />
                      {courseImageUrl && <img src={courseImageUrl} alt="Preview" className="w-16 h-16 rounded-xl object-cover border border-slate-200 shadow-sm" />}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Course Title</label>
                    <input value={courseTitle} onChange={e => setCourseTitle(e.target.value)} className="w-full p-4 border-2 border-slate-100 rounded-xl outline-none focus:border-slate-900 font-bold text-lg" />
                  </div>
                  <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Marketing Summary</label>
                    <textarea rows={4} value={courseDescription} onChange={e => setCourseDescription(e.target.value)} className="w-full p-4 border-2 border-slate-100 rounded-xl outline-none focus:border-slate-900 font-medium" />
                  </div>
                  <button onClick={handleSaveSettings} disabled={isSavingSettings} className="w-full py-5 bg-slate-900 text-white font-extrabold text-lg rounded-2xl flex items-center justify-center gap-3 shadow-xl">
                    {isSavingSettings ? "Saving..." : <><Save size={20}/> Save Settings</>}
                  </button>
                </div>
             </div>
           ) : (
             <div className="p-10 text-center text-slate-400 font-bold border-2 border-dashed border-slate-200 rounded-3xl">Analytics and Pricing simplified in Lite Edition.</div>
           )
          }
        </main>
      </div>

      <AnimatePresence>
        {showFinalizeModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-[200] p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white max-w-md w-full rounded-[2.5rem] p-10 shadow-2xl space-y-6">
              <h3 className="text-3xl font-black tracking-tight">Finalize Course?</h3>
              <p className="text-slate-500 font-medium leading-relaxed">This will lock the curriculum permanently. Students will be able to claim certificates upon completion.</p>
              <input value={finalizeConfirmation} onChange={e => setFinalizeConfirmation(e.target.value)} placeholder="Type FINALIZE" className="w-full p-5 border-2 border-red-500/20 rounded-2xl outline-none focus:border-red-500 font-black tracking-widest text-center text-red-600 bg-red-50/30" />
              <div className="flex gap-4">
                <button onClick={() => setShowFinalizeModal(false)} className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button onClick={handleFinalize} disabled={finalizeConfirmation !== "FINALIZE"} className="flex-1 py-4 bg-red-600 text-white font-extrabold rounded-xl disabled:opacity-30">Confirm Lock</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[150] p-4">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-[2rem] p-10 max-w-xl w-full shadow-2xl space-y-6 relative">
               <button onClick={() => { setActiveModal(null); resetForm(); }} className="absolute top-6 right-6 text-slate-400 hover:text-slate-900"><X/></button>
               <h3 className="text-2xl font-black">{editingItem ? "Edit" : "Add"} {activeModal}</h3>
               <div className="space-y-4">
                 <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Lesson Title</label>
                    <input autoFocus value={itemTitle} onChange={e => setItemTitle(e.target.value)} placeholder="Lesson name..." className="w-full p-4 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-500 font-bold" />
                 </div>
                 <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Content URL</label>
                    <input value={itemUrl} onChange={e => setItemUrl(e.target.value)} placeholder="https://..." className="w-full p-4 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-500 font-medium" />
                 </div>
                 <div className="flex gap-4 items-center">
                    <div className="flex-1">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Duration (mins)</label>
                      <input type="number" value={duration} onChange={e => setDuration(e.target.value)} className="w-full p-4 border-2 border-slate-100 rounded-xl outline-none focus:border-blue-500 font-bold" />
                    </div>
                    <label className="flex-1 mt-6 flex items-center gap-3 cursor-pointer p-4 border border-slate-100 rounded-xl hover:bg-slate-50">
                        <input type="checkbox" checked={isMandatory} onChange={e => setIsMandatory(e.target.checked)} className="w-5 h-5 accent-slate-900" />
                        <span className="text-sm font-bold text-slate-700">Mandatory</span>
                    </label>
                 </div>
               </div>
               <div className="flex gap-4 pt-4">
                 <button onClick={() => { setActiveModal(null); resetForm(); }} className="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-xl">Discard</button>
                 <button onClick={editingItem ? handleEditSave : saveContentItem} className="flex-1 py-4 bg-blue-600 text-white font-black rounded-xl shadow-lg shadow-blue-600/20">Save Lesson</button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast.show && (
          <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[300] bg-slate-900 text-white px-8 py-4 rounded-full shadow-2xl flex items-center gap-3 border border-slate-700">
            {toast.type === "success" ? <CheckCircle className="text-emerald-400" size={18}/> : <AlertCircle className="text-red-400" size={18}/>}
            <span className="text-xs font-black uppercase tracking-widest">{toast.message}</span>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CourseBuilder;