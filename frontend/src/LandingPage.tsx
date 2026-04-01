import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Layers, ArrowRight, Shield } from "lucide-react";

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="h-screen w-screen bg-[#f8fafc] flex flex-col items-center justify-center font-sans text-slate-900 overflow-hidden relative selection:bg-black selection:text-white">
            
            {/* Minimalist Background Accents */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-slate-200/50 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-slate-200/50 blur-[120px] pointer-events-none" />

            {/* Navigation Header (Floating) */}
            <header className="absolute top-0 left-0 w-full p-10 flex items-center justify-between z-50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-black flex items-center justify-center rounded-xl shadow-lg">
                        <Layers className="text-white" size={20} strokeWidth={2.5} />
                    </div>
                    <span className="text-2xl font-black tracking-tighter text-black">Skill Forge<span className="text-slate-400 font-medium ml-1 text-sm uppercase tracking-widest">Lite</span></span>
                </div>
                
                <button onClick={() => navigate("/admin-login")} className="flex items-center gap-2 text-slate-500 hover:text-black transition-colors font-bold text-sm tracking-tight">
                    <Shield size={16} /> Faculty Access
                </button>
            </header>

            {/* Main Content (Hero) */}
            <motion.main 
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }} 
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative z-10 flex flex-col items-center text-center max-w-3xl px-8"
            >
                <motion.div 
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full shadow-sm mb-8"
                >
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Efficiency Protocol Standardized</span>
                </motion.div>

                <h1 className="text-6xl md:text-8xl font-black text-black tracking-tight leading-[0.9] mb-8">
                    Focused learning. <br />
                    <span className="text-black">Zero bloat.</span>
                </h1>
                
                <p className="text-lg md:text-xl text-slate-500 font-medium mb-12 max-w-lg leading-relaxed">
                    A high-performance environment for modern architecture and design. Start your journey today.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto">
                    <button 
                        onClick={() => navigate("/login")}
                        className="w-full sm:w-64 bg-black text-white px-8 py-5 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-black/10 active:scale-95 group overflow-hidden relative"
                    >
                        <span className="relative z-10 flex items-center gap-3 uppercase tracking-widest text-xs">Begin Path <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></span>
                    </button>
                    
                    <button 
                        onClick={() => navigate("/login")}
                        className="w-full sm:w-64 bg-white border border-slate-200 text-slate-600 px-8 py-5 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-slate-50 transition-all shadow-sm active:scale-95 uppercase tracking-widest text-xs"
                    >
                        Register Now
                    </button>
                </div>
            </motion.main>

            {/* Footer Hook */}
            <footer className="absolute bottom-10 left-0 w-full text-center px-8">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Skill Forge &copy; 2026 &mdash; Lite Edition v1.0</p>
            </footer>

        </div>
    );
};

export default LandingPage;