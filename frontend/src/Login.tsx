import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Lock, Mail, ArrowRight, CheckCircle, GraduationCap, 
  AlertCircle, X, Layers, Eye, EyeOff 
} from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const triggerToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3000);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
        const loginParams = new URLSearchParams();
        loginParams.append("username", formData.email);
        loginParams.append("password", formData.password);
        
        const res = await axios.post("http://127.0.0.1:8000/api/v1/login", loginParams);
        
        // Allow both Student and Instructor through the primary login if that's what the user prefers
        // but historically we separated them. Let's stick to what's expected for 'Learning Portal'
        if (res.data.role !== "student") {
            triggerToast("Instructor detected. Redirecting to Faculty Portal...", "success");
            localStorage.setItem("token", res.data.access_token);
            localStorage.setItem("role", res.data.role);
            setTimeout(() => navigate("/dashboard"), 1500);
            return;
        }

        localStorage.setItem("token", res.data.access_token);
        localStorage.setItem("role", res.data.role);
        triggerToast("Welcome back!", "success");
        setTimeout(() => navigate("/student-dashboard"), 1000);
    } catch (err: any) {
        triggerToast("Invalid credentials. Please try again.", "error");
    } finally { setLoading(false); }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#f8fafc] font-sans p-6 overflow-hidden relative selection:bg-black selection:text-white">
      
      {/* Background Subtle Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-slate-200/50 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-slate-200/50 blur-[150px] pointer-events-none" />

      {/* Main Login Card */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="relative bg-white border border-slate-200/60 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] w-full max-w-[450px] p-12 z-10"
      >
        <div className="flex flex-col items-center text-center">
            
            <div className="mb-10 flex items-center justify-center p-4 bg-black text-white rounded-2xl shadow-lg">
              <Layers size={32} strokeWidth={2.5} />
            </div>
            
            <h1 className="text-3xl font-black text-black tracking-tight mb-2">Welcome back</h1>
            <p className="text-slate-500 text-sm mb-10 font-medium uppercase tracking-widest">Sign in to your learning path</p>

            <form onSubmit={handleAuth} className="w-full space-y-4">
                <div className="flex items-center bg-slate-50 rounded-2xl px-5 py-4 border border-transparent focus-within:border-slate-200 focus-within:bg-white transition-all">
                    <Mail className="text-slate-400 mr-4 shrink-0" size={20} strokeWidth={1.5} />
                    <input type="email" name="email" placeholder="Email Address" required className="bg-transparent outline-none flex-1 text-sm font-bold text-slate-900 placeholder-slate-400" onChange={handleInputChange} />
                </div>

                <div className="flex items-center bg-slate-50 rounded-2xl px-5 py-4 border border-transparent focus-within:border-slate-200 focus-within:bg-white transition-all">
                    <Lock className="text-slate-400 mr-4 shrink-0" size={20} strokeWidth={1.5} />
                    <input 
                        type={showPassword ? "text" : "password"} 
                        name="password" placeholder="Password" required
                        className="bg-transparent outline-none flex-1 text-sm font-bold text-slate-900 placeholder-slate-400"
                        onChange={handleInputChange}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-black focus:outline-none transition-colors ml-2 shrink-0">
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                </div>

                <button type="submit" disabled={loading} className="w-full py-5 mt-6 rounded-[1.25rem] font-black text-xs uppercase tracking-[0.2em] text-white bg-black hover:bg-slate-800 shadow-xl shadow-black/10 transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-70">
                    {loading ? "Authenticating..." : "Sign In"} <ArrowRight size={18} />
                </button>
            </form>

            <div className="mt-12 pt-8 border-t border-slate-100 w-full">
                <p className="text-xs text-slate-400 font-bold tracking-tight">Don't have an account? <span className="text-black cursor-pointer hover:underline font-black">Register Now</span></p>
                
                <button onClick={() => navigate("/admin-login")} className="mt-6 flex items-center justify-center gap-2 w-full text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-black transition-colors">
                    <GraduationCap size={16} /> Faculty Entrance
                </button>
            </div>
        </div>
      </motion.div>

      {/* Premium Toast Notification */}
      <AnimatePresence>
        {toast.show && (
          <motion.div 
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 50 }}
            className="fixed top-6 right-6 z-50 bg-white px-6 py-4 rounded-2xl shadow-2xl border border-slate-100 flex items-center gap-4"
          >
            {toast.type === "success" ? <CheckCircle className="text-emerald-500" size={24} /> : <AlertCircle className="text-rose-500" size={24} />}
            <div>
              <h4 className="font-extrabold text-slate-900 text-sm">{toast.type === "success" ? "Success" : "Auth Error"}</h4>
              <p className="text-slate-500 text-xs mt-0.5 font-bold">{toast.message}</p>
            </div>
            <button onClick={() => setToast({ ...toast, show: false })} className="ml-4 text-slate-400 hover:text-black transition-colors"><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Login;