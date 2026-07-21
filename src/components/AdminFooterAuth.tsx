import React, { useState } from "react";
import { AdminUser } from "../types";

interface AdminFooterAuthProps {
  currentAdmin: AdminUser | null;
  onLoginSuccess: (admin: AdminUser) => void;
  onLogout: () => void;
  onNavigateToAdmin: () => void;
}

export const AdminFooterAuth: React.FC<AdminFooterAuthProps> = ({
  currentAdmin,
  onLoginSuccess,
  onLogout,
  onNavigateToAdmin
}) => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  
  // Login Form State
  const [loginEmail, setLoginEmail] = useState("admin@therapylab.com");
  const [loginPassword, setLoginPassword] = useState("admin");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Sign Up Form State
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupRole, setSignupRole] = useState("অ্যাডমিন কর্মকর্তা");
  const [signupError, setSignupError] = useState("");
  const [signupSuccess, setSignupSuccess] = useState("");
  const [signupLoading, setSignupLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();

      if (data.success && data.admin) {
        onLoginSuccess(data.admin);
        onNavigateToAdmin();
      } else {
        setLoginError(data.error || "লগইন ব্যর্থ হয়েছে!");
      }
    } catch (err) {
      console.error(err);
      setLoginError("সার্ভার কানেকশনে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError("");
    setSignupSuccess("");
    setSignupLoading(true);

    try {
      const res = await fetch("/api/admin/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: signupName,
          email: signupEmail,
          password: signupPassword,
          role: signupRole
        })
      });
      const data = await res.json();

      if (data.success && data.admin) {
        setSignupSuccess("অ্যাডমিন অ্যাকাউন্ট তৈরি সফল হয়েছে! সরাসরি ব্যাকএন্ডে রিডাইরেক্ট করা হচ্ছে...");
        setTimeout(() => {
          onLoginSuccess(data.admin);
          onNavigateToAdmin();
        }, 1200);
      } else {
        setSignupError(data.error || "রেজিস্ট্রেশন ব্যর্থ হয়েছে!");
      }
    } catch (err) {
      console.error(err);
      setSignupError("সার্ভার কানেকশনে সমস্যা হয়েছে।");
    } finally {
      setSignupLoading(false);
    }
  };

  return (
    <div id="admin-footer-auth" className="mt-10 pt-8 border-t border-slate-800/80 bg-slate-950/60 rounded-3xl p-6 sm:p-8 text-left text-xs">
      
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse"></span>
            <h3 className="font-bold text-sm text-white tracking-wide">
              Therapy Lab অ্যাডমিন পোর্টাল ও অ্যাক্সেস কন্ট্রোল
            </h3>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            সিস্টেম ব্যাকএন্ড, রোগী বুকিং, সিএমএস পেজ ও মার্কেটিং পিক্সেল নিয়ন্ত্রণের জন্য প্রবেশ করুন।
          </p>
        </div>

        {/* LOGGED IN STATUS BADGE OR MODE TOGGLES */}
        {currentAdmin ? (
          <div className="flex items-center gap-3 bg-slate-900 border border-teal-500/30 px-4 py-2 rounded-2xl">
            <div className="w-8 h-8 rounded-full bg-teal-600 text-white font-black flex items-center justify-center text-xs">
              {currentAdmin.name.charAt(0)}
            </div>
            <div>
              <div className="font-bold text-teal-300 text-xs">{currentAdmin.name}</div>
              <div className="text-[10px] text-slate-400">{currentAdmin.email} ({currentAdmin.role})</div>
            </div>
          </div>
        ) : (
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 self-start md:self-auto">
            <button
              onClick={() => setMode("login")}
              className={`px-4 py-1.5 rounded-lg font-bold transition ${
                mode === "login"
                  ? "bg-teal-600 text-white shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              🔐 অ্যাডমিন লগইন (Log In)
            </button>
            <button
              onClick={() => setMode("signup")}
              className={`px-4 py-1.5 rounded-lg font-bold transition ${
                mode === "signup"
                  ? "bg-teal-600 text-white shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              ➕ নতুন সাইন আপ (Sign Up)
            </button>
          </div>
        )}
      </div>

      {/* BODY CONTENT */}
      {currentAdmin ? (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-emerald-400 font-bold text-sm flex items-center gap-2">
              <span>✅ আপনি সফলভাবে অ্যাডমিন হিসেবে অথেন্টিকেটেড আছেন!</span>
            </div>
            <p className="text-slate-400 text-xs">
              এখনই ব্যাকএন্ড সিএমএস, ডাক্তার তালিকা, বুকিং ও ট্র্যাকিং পিক্সেল কন্ট্রোল করতে পারবেন।
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onNavigateToAdmin}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold text-xs shadow-lg transition flex items-center justify-center gap-2"
            >
              <span>⚙️ ব্যাকএন্ড ড্যাশবোর্ডে প্রবেশ করুন</span>
            </button>
            <button
              onClick={onLogout}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 font-bold text-xs border border-rose-900/50 transition"
            >
              🚪 লগআউট
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          {mode === "login" ? (
            /* LOGIN FORM */
            <form onSubmit={handleLoginSubmit} className="space-y-4 max-w-xl">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-xs">লগইন ক্রেডেনশিয়ালস প্রদান করুন:</span>
                <span className="text-[10px] text-teal-400 font-mono">
                  ডেমো সাইন-ইন: admin@therapylab.com / admin
                </span>
              </div>

              {loginError && (
                <div className="p-3 bg-rose-950/80 border border-rose-800 rounded-xl text-rose-200 text-xs">
                  ⚠️ {loginError}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">অ্যাডমিন ইমেইল এড্রেস</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@therapylab.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">পাসওয়ার্ড</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-teal-500 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="text-[11px] text-slate-500">
                  সুরক্ষিত SSL এনক্রিপ্টেড সেশন ম্যানেজমেন্ট।
                </div>
                <button
                  type="submit"
                  disabled={loginLoading}
                  className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
                >
                  {loginLoading ? "যাচাই করা হচ্ছে..." : "লগইন করুন ও ব্যাকএন্ডে প্রবেশ করুন ➔"}
                </button>
              </div>
            </form>
          ) : (
            /* SIGNUP FORM */
            <form onSubmit={handleSignupSubmit} className="space-y-4 max-w-2xl">
              <span className="font-bold text-white text-xs block">
                নতুন অ্যাডমিন কর্মকর্তা নিবন্ধন ফর্ম:
              </span>

              {signupError && (
                <div className="p-3 bg-rose-950/80 border border-rose-800 rounded-xl text-rose-200 text-xs">
                  ⚠️ {signupError}
                </div>
              )}

              {signupSuccess && (
                <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl text-emerald-200 text-xs">
                  ✅ {signupSuccess}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">পূর্ণ নাম (Full Name)</label>
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="যেমন: ডঃ তানজিম হোসেন"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">অফিসিয়াল ইমেইল এড্রেস</label>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="tanjim@therapylab.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">পাসওয়ার্ড তৈরি করুন</label>
                  <input
                    type="password"
                    required
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="নূন্যতম ৬ ডিজিট"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">অ্যাডমিন রোল / পদবী</label>
                  <select
                    value={signupRole}
                    onChange={(e) => setSignupRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-teal-500"
                  >
                    <option value="অ্যাডমিন কর্মকর্তা">অ্যাডমিন কর্মকর্তা</option>
                    <option value="সুপারভাইজার">ক্লিনিক্যাল সুপারভাইজার</option>
                    <option value="মার্কেটিং ডিরেক্টর">মার্কেটিং ও পিক্সেল ম্যানেজার</option>
                    <option value="সুপার অ্যাডমিন">সুপার অ্যাডমিন</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-500">
                  নিবন্ধন করার পর স্বয়ংক্রিয়ভাবে অ্যাকাউন্ট অ্যাক্টিভ হবে।
                </span>
                <button
                  type="submit"
                  disabled={signupLoading}
                  className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
                >
                  {signupLoading ? "তৈরি করা হচ্ছে..." : "নতুন অ্যাকাউন্ট রেজিস্টার করুন ➔"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

    </div>
  );
};
