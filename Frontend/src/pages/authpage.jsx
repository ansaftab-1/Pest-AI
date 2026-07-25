import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, User, AlertCircle, CheckCircle2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, signup } = useAuth();

  const [isLogin, setIsLogin] = useState(location.pathname !== "/signup");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const result = await login(email, password);
        setSuccess(`Welcome back, ${result.user.displayName || "User"}! Redirecting...`);
        setTimeout(() => {
          if (result.user.role === "Admin") {
            navigate("/admin");
          } else {
            navigate("/dashboard");
          }
        }, 1200);
      } else {
        const result = await signup(email, password, fullName);
        setSuccess("Account created successfully as Viewer! Redirecting to dashboard...");
        setTimeout(() => {
          navigate("/dashboard");
        }, 1200);
      }
    } catch (err) {
      setError(err.message || "An authentication error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleFillAdmin = () => {
    setIsLogin(true);
    setEmail("admin-peastai@gmail.com");
    setPassword("Lahore@123");
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#070213] text-white flex flex-col md:flex-row font-sans overflow-x-hidden selection:bg-purple-500/30 relative">

      {/* Full-page background image */}
      <div
        className="fixed inset-0 bg-cover bg-center opacity-40 pointer-events-none"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=1200')`,
        }}
      />
      <div className="fixed inset-0 bg-gradient-to-r from-[#070213]/60 via-[#070213]/80 to-[#070213] pointer-events-none" />

      {/* LEFT SIDE: Brand & Hero Text Section */}
      <div className="relative w-full md:w-1/2 flex flex-col justify-between p-8 md:p-16 min-h-[40vh] md:min-h-screen overflow-hidden z-10">

        {/* Logo / Brand Header */}
        <div className="relative z-10 flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text">PestAI Authentication</span>
        </div>

        {/* Hero Title & Subtext */}
        <div className="relative z-10 my-auto max-w-xl pt-12 md:pt-0">
          <h1 className="text-4xl md:text-[2.75rem] font-extrabold tracking-tight leading-[1.15] mb-4 text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-300">
            The orchard, decoded in <br className="hidden md:inline"/>real time.
          </h1>
          <p className="text-gray-400 text-base md:text-md max-w-md font-light leading-relaxed mb-6">
            Smart traps, computer vision and AI insights all in one command center for your peach orchards.
          </p>

          {/* Quick Demo Helper */}
          <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-800/40 max-w-md">
            <div className="flex items-center gap-2 text-xs font-semibold text-purple-300 mb-2">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>Roles & Admin Authentication:</span>
            </div>
            <p className="text-xs text-gray-300 mb-3">
              Standard signups get assigned <span className="text-emerald-400 font-mono font-semibold">Viewer</span> privileges.
              Log in with Admin credentials to access the <span className="text-purple-400 font-mono font-semibold">Admin Command Center</span>.
            </p>
            <button
              onClick={handleFillAdmin}
              type="button"
              className="text-xs bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 border border-purple-500/40 px-3 py-1.5 rounded-lg font-medium transition"
            >
              🔑 Click to autofill Admin credentials
            </button>
          </div>
        </div>

        {/* Stats Section at bottom */}
        <div className="relative z-10 flex flex-wrap gap-4 md:gap-6 mt-8 md:mt-0">
          <div className="bg-[#130b24]/60 backdrop-blur-md border border-purple-950/40 rounded-2xl px-5 py-3 min-w-[100px]">
            <div className="text-xl md:text-2xl font-bold tracking-tight">2,418</div>
            <div className="text-[11px] uppercase tracking-wider text-purple-400/80 mt-0.5">Traps Online</div>
          </div>
          <div className="bg-[#130b24]/60 backdrop-blur-md border border-purple-950/40 rounded-2xl px-5 py-3 min-w-[100px]">
            <div className="text-xl md:text-2xl font-bold tracking-tight">14.2k</div>
            <div className="text-[11px] uppercase tracking-wider text-purple-400/80 mt-0.5">Detections/day</div>
          </div>
          <div className="bg-[#130b24]/60 backdrop-blur-md border border-purple-950/40 rounded-2xl px-5 py-3 min-w-[100px]">
            <div className="text-xl md:text-2xl font-bold tracking-tight">98%</div>
            <div className="text-[11px] uppercase tracking-wider text-purple-400/80 mt-0.5">Accuracy</div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Interactive Auth Card Section */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-4 sm:p-8 md:p-16 relative z-10">
        <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
        
        {/* Main Card */}
        <div className="w-full max-w-[460px] bg-[#0d061a]/90 border border-purple-950/60 p-6 sm:p-10 rounded-[28px] shadow-2xl shadow-black/80 backdrop-blur-xl relative z-10">
          
          <div className="mb-2">
            <span className="text-[11px] uppercase tracking-[0.2em] text-purple-400 font-semibold">FIREBASE AUTHENTICATION</span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1 text-white">
              {isLogin ? "Access your account" : "Create your account"}
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm mt-1.5 font-light">
              {isLogin ? "Sign in to access your orchard dashboard." : "Start managing your smart peach orchards today."}
            </p>
          </div>

          {/* Feedback Messages */}
          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{success}</span>
            </div>
          )}

          {/* Styled Sliding Tabs Selector */}
          <div className="bg-[#150a26] p-1 rounded-full flex relative my-6 border border-purple-950/50">
            <button
              onClick={() => { setIsLogin(true); setError(""); setSuccess(""); }}
              className={`flex-1 py-2.5 text-xs sm:text-sm font-medium rounded-full transition-all duration-300 relative z-10 ${
                isLogin ? "text-white shadow-md shadow-purple-500/10" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {isLogin && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full -z-10 transition-all duration-300" />
              )}
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(""); setSuccess(""); }}
              className={`flex-1 py-2.5 text-xs sm:text-sm font-medium rounded-full transition-all duration-300 relative z-10 ${
                !isLogin ? "text-white shadow-md shadow-purple-500/10" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {!isLogin && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full -z-10 transition-all duration-300" />
              )}
              Create Account (Viewer)
            </button>
          </div>

          {/* Form Fields */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-400 tracking-wide">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-500" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full bg-[#120724]/40 border border-purple-950/60 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-purple-500/80 focus:ring-2 focus:ring-purple-500/10 transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 tracking-wide">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@orchard.com or admin-peastai@gmail.com"
                  className="w-full bg-[#120724]/40 border border-purple-950/60 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-purple-500/80 focus:ring-2 focus:ring-purple-500/10 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 tracking-wide">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#120724]/40 border border-purple-950/60 rounded-xl pl-11 pr-11 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-purple-500/80 focus:ring-2 focus:ring-purple-500/10 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                </button>
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 bg-size-200 hover:bg-right bg-left text-white py-3 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 hover:shadow-purple-600/30 transition-all duration-300 group active:scale-[0.99] disabled:opacity-50"
            >
              <span>{loading ? "Processing..." : isLogin ? "Access Dashboard" : "Register Account"}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </form>

        </div>
      </div>

    </div>
  );
}

export default AuthPage;