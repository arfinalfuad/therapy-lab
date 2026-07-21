import React, { useState, useEffect } from "react";
import { Booking, DigitalPrescription, PatientUser } from "../types";

interface PatientPortalProps {
  currentPatient: PatientUser | null;
  onPatientLogin: (patient: PatientUser) => void;
  onPatientLogout: () => void;
  onNavigateToBooking: () => void;
  onJoinTeleclinic: (agoraRoomKey: string) => void;
}

export const PatientPortal: React.FC<PatientPortalProps> = ({
  currentPatient,
  onPatientLogin,
  onPatientLogout,
  onNavigateToBooking,
  onJoinTeleclinic
}) => {
  const [activeTab, setActiveTab] = useState<"upcoming" | "history" | "prescriptions">("upcoming");
  
  // Login state
  const [phoneInput, setPhoneInput] = useState("01711223344");
  const [nameInput, setNameInput] = useState("রোদোসী চৌধুরী");
  const [otpInput, setOtpInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Patient Data
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [prescriptions, setPrescriptions] = useState<DigitalPrescription[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Selected prescription modal for printable view
  const [selectedPrescription, setSelectedPrescription] = useState<DigitalPrescription | null>(null);

  // Fetch patient data when logged in
  useEffect(() => {
    if (currentPatient?.phone) {
      fetchPatientData(currentPatient.phone);
    }
  }, [currentPatient]);

  const fetchPatientData = async (phone: string) => {
    setLoadingData(true);
    try {
      const [resB, resP] = await Promise.all([
        fetch(`/api/patient/bookings?phone=${encodeURIComponent(phone)}`),
        fetch(`/api/patient/prescriptions?phone=${encodeURIComponent(phone)}`)
      ]);
      const dataB = await resB.json();
      const dataP = await resP.json();

      if (dataB.success) setBookings(dataB.data || []);
      if (dataP.success) setPrescriptions(dataP.data || []);
    } catch (err) {
      console.error("Error fetching patient portal data:", err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput || phoneInput.length < 10) {
      setAuthError("অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন");
      return;
    }
    setAuthError("");
    setOtpSent(true);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setAuthError("");

    try {
      const res = await fetch("/api/patient/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput, name: nameInput })
      });
      const data = await res.json();

      if (data.success && data.patient) {
        onPatientLogin(data.patient);
      } else {
        setAuthError(data.error || "অথেন্টিকেশন ব্যর্থ হয়েছে!");
      }
    } catch (err) {
      console.error(err);
      setAuthError("সার্ভারের সাথে সংযোগ স্থাপন করা যাচ্ছে না।");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleQuickDemoLogin = (phone: string, name: string) => {
    setPhoneInput(phone);
    setNameInput(name);
    setOtpSent(true);
    setOtpInput("1234");
    onPatientLogin({ phone, name });
  };

  const upcomingBookings = bookings.filter(b => b.status === "Confirmed" || b.status === "Pending");
  const pastBookings = bookings.filter(b => b.status === "Completed" || b.status === "Cancelled");

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* HEADER TITLE BANNER */}
      <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-emerald-950 p-6 sm:p-8 rounded-3xl border border-teal-800/50 shadow-xl text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping"></span>
              সুরক্ষিত পেশেন্ট ও গার্ডিয়ান পোর্টাল (Patient Portal)
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              আমার থেরাপি ও মেডিকেল ড্যাশবোর্ড
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              আপনার অটিজম, স্পিচ ও ফিজিওথেরাপি সেশনের ইতিহাস দেখুন, ডিজিটাল প্রেসক্রিপশন ডাউনলোড করুন এবং আসন্ন সেশনে অংশগ্রহণ করুন।
            </p>
          </div>

          {currentPatient ? (
            <div className="bg-slate-900/90 border border-teal-500/40 p-4 rounded-2xl flex items-center gap-4 shrink-0 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white font-black text-lg flex items-center justify-center border border-teal-400/40">
                {currentPatient.name ? currentPatient.name.charAt(0) : "P"}
              </div>
              <div className="space-y-0.5">
                <div className="font-bold text-sm text-white">{currentPatient.name}</div>
                <div className="text-xs font-mono text-teal-300">📞 {currentPatient.phone}</div>
                <button
                  onClick={onPatientLogout}
                  className="text-[11px] text-rose-400 hover:text-rose-300 font-bold underline transition block pt-1"
                >
                  🚪 পোর্টাল থেকে সাইন আউট
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-teal-950/80 border border-teal-800 p-3 rounded-2xl text-xs text-teal-200">
              💡 আপনার মোবাইল নম্বর দিয়ে সহজে সাইন ইন করুন।
            </div>
          )}
        </div>
      </div>

      {/* AUTHENTICATION VIEW IF NOT LOGGED IN */}
      {!currentPatient ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 text-slate-200 max-w-2xl mx-auto shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-teal-950 border border-teal-500/30 text-teal-300 text-3xl font-black rounded-2xl flex items-center justify-center mx-auto shadow-inner">
              📱
            </div>
            <h2 className="text-xl font-bold text-white">পেশেন্ট পোর্টালে সাইন-ইন / যাচাইকরণ</h2>
            <p className="text-xs text-slate-400">
              বুকিং করার সময় প্রদানকৃত মোবাইল নম্বর দিয়ে নিরাপত্তা কোড (OTP) যাচাই করুন।
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-rose-950/80 border border-rose-800 rounded-xl text-rose-200 text-xs">
              ⚠️ {authError}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  অভিভাবক বা রোগীর নাম
                </label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="যেমন: রোদোসী চৌধুরী"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  মোবাইল নম্বর (১১ ডিজিট)
                </label>
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="01711223344"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-teal-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-lg transition"
              >
                নিরাপত্তা OTP পিন পাঠান ➔
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="bg-teal-950/50 border border-teal-800/80 p-3 rounded-xl text-xs text-teal-300 flex justify-between items-center">
                <span>মোবাইল নম্বর: <strong className="font-mono">{phoneInput}</strong></span>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="text-teal-400 hover:underline text-[11px]"
                >
                  পরিবর্তন
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  এসএমএস এ প্রাপ্ত ৪-ডিজিটের OTP পিন লিখুন
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="e.g. 1 2 3 4"
                  className="w-full bg-slate-950 border border-teal-500/50 rounded-xl px-4 py-3 text-center text-xl font-bold font-mono text-teal-300 tracking-widest focus:outline-none"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  (পরীক্ষামূলক ব্যবহারের জন্য যেকোনো ৪ ডিজিটের সংখ্যা লিখুন)
                </p>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold text-xs shadow-lg transition disabled:opacity-50"
              >
                {loginLoading ? "যাচাই করা হচ্ছে..." : "লগইন নিশ্চিত করুন ➔"}
              </button>
            </form>
          )}

          {/* DEMO QUICK LOGIN BUTTON */}
          <div className="pt-4 border-t border-slate-800 text-center">
            <span className="text-[11px] text-slate-400 block mb-2">
              দ্রুত টেস্ট করার জন্য ডেমো অ্যাকাউন্ট দিয়ে সরাসরি সাইন ইন করুন:
            </span>
            <button
              onClick={() => handleQuickDemoLogin("01711223344", "রোদোসী চৌধুরী")}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 text-xs font-bold border border-teal-500/30 transition shadow-md"
            >
              🚀 ডেমো পেশেন্ট সেশনে প্রবেশ করুন (01711223344)
            </button>
          </div>
        </div>
      ) : (
        /* LOGGED IN PATIENT DASHBOARD */
        <div className="space-y-6">
          {/* TAB NAVIGATION BAR */}
          <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
            <button
              onClick={() => setActiveTab("upcoming")}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === "upcoming"
                  ? "bg-teal-600 text-white shadow-lg"
                  : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-800"
              }`}
            >
              <span>📅 আগামী সেশনসমূহ</span>
              {upcomingBookings.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-teal-900 text-teal-200 border border-teal-700">
                  {upcomingBookings.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("history")}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === "history"
                  ? "bg-teal-600 text-white shadow-lg"
                  : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-800"
              }`}
            >
              <span>📜 সেশন ও বুকিং হিস্ট্রি</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300">
                {bookings.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("prescriptions")}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === "prescriptions"
                  ? "bg-teal-600 text-white shadow-lg"
                  : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-800"
              }`}
            >
              <span>📄 ডিজিটাল প্রেসক্রিপশন</span>
              {prescriptions.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-900 text-emerald-200 border border-emerald-700">
                  {prescriptions.length}
                </span>
              )}
            </button>
          </div>

          {loadingData ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <span className="inline-block animate-spin text-xl mb-2">⏳</span>
              <p>আপনার সেশন ও প্রেসক্রিপশন ডেটা লোড করা হচ্ছে...</p>
            </div>
          ) : (
            <>
              {/* TAB 1: UPCOMING SESSIONS */}
              {activeTab === "upcoming" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                      আসন্ন থেরাপি সেশন ও টেলিক্লিনিক শিডিউল
                    </h2>
                    <button
                      onClick={onNavigateToBooking}
                      className="px-4 py-1.5 rounded-lg bg-teal-950 text-teal-300 border border-teal-800 hover:bg-teal-900 text-xs font-bold transition"
                    >
                      + নতুন সেশন বুক করুন
                    </button>
                  </div>

                  {upcomingBookings.length === 0 ? (
                    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
                      <p className="text-xs text-slate-400">আপনার কোনো আসন্ন থেরাপি সেশন নির্ধারিত নেই।</p>
                      <button
                        onClick={onNavigateToBooking}
                        className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md transition"
                      >
                        অনলাইন সেশন বুক করুন ➔
                      </button>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                      {upcomingBookings.map((bk) => (
                        <div
                          key={bk.id}
                          className="bg-slate-900 border border-teal-500/30 rounded-2xl p-5 space-y-4 shadow-xl hover:border-teal-500/60 transition"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] font-mono text-teal-400 bg-teal-950 px-2 py-0.5 rounded-md border border-teal-800">
                                {bk.id}
                              </span>
                              <h3 className="font-bold text-white text-base mt-1">{bk.doctorName}</h3>
                              <p className="text-xs text-slate-400">রোগীর নাম: {bk.patientName}</p>
                            </div>
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                              কনফার্মড সেশন
                            </span>
                          </div>

                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-[10px] text-slate-500 block">তারিখ</span>
                              <span className="font-bold text-teal-300">{bk.date}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 block">সময়</span>
                              <span className="font-bold text-white">{bk.timeSlot}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[11px] text-slate-400">
                              পেমেন্ট: <strong className="text-emerald-400">{bk.paymentMethod} ({bk.amount} ৳)</strong>
                            </span>

                            <button
                              onClick={() => onJoinTeleclinic((bk as any).agoraRoomKey || "room_ariana_live")}
                              className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5"
                            >
                              <span>📹 ভিডিও সেশনে যোগ দিন</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: BOOKING HISTORY */}
              {activeTab === "history" && (
                <div className="space-y-4">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-400"></span>
                    সর্বমোট অ্যাপয়েন্টমেন্ট ও সেশন হিস্ট্রি ({bookings.length})
                  </h2>

                  {bookings.length === 0 ? (
                    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
                      কোনো পূর্ববর্তী বুকিং পাওয়া যায়নি।
                    </div>
                  ) : (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-300">
                          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                            <tr>
                              <th className="p-3.5">বুকিং আইডি</th>
                              <th className="p-3.5">কনসালটেন্ট / থেরাপিস্ট</th>
                              <th className="p-3.5">তারিখ ও সময়</th>
                              <th className="p-3.5">পেমেন্ট</th>
                              <th className="p-3.5">স্ট্যাটাস</th>
                              <th className="p-3.5 text-right">একশন</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {bookings.map((bk) => (
                              <tr key={bk.id} className="hover:bg-slate-800/50 transition">
                                <td className="p-3.5 font-mono text-teal-400 font-bold">{bk.id}</td>
                                <td className="p-3.5 font-bold text-white">{bk.doctorName}</td>
                                <td className="p-3.5">
                                  <div>{bk.date}</div>
                                  <div className="text-[10px] text-slate-500">{bk.timeSlot}</div>
                                </td>
                                <td className="p-3.5">
                                  {bk.paymentMethod} ({bk.amount} ৳)
                                </td>
                                <td className="p-3.5">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                      bk.status === "Completed"
                                        ? "bg-slate-800 text-slate-300 border border-slate-700"
                                        : bk.status === "Confirmed"
                                        ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                                        : "bg-amber-950 text-amber-300 border border-amber-800"
                                    }`}
                                  >
                                    {bk.status === "Completed" ? "সম্পন্ন" : bk.status}
                                  </span>
                                </td>
                                <td className="p-3.5 text-right">
                                  {prescriptions.some((p) => p.bookingId === bk.id) ? (
                                    <button
                                      onClick={() => {
                                        const p = prescriptions.find((rx) => rx.bookingId === bk.id);
                                        if (p) setSelectedPrescription(p);
                                      }}
                                      className="px-3 py-1 rounded-lg bg-teal-950 text-teal-300 border border-teal-800 hover:bg-teal-900 text-[11px] font-bold transition"
                                    >
                                      📄 প্রেসক্রিপশন
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-slate-500">প্রসেসিং</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: DIGITAL PRESCRIPTIONS */}
              {activeTab === "prescriptions" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                      অফিসিয়াল ডিজিটাল প্রেসক্রিপশন ও থেরাপি প্ল্যান ({prescriptions.length})
                    </h2>
                  </div>

                  {prescriptions.length === 0 ? (
                    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
                      এখনো কোনো প্রেসক্রিপশন ইস্যু করা হয়নি। সেশন শেষে বিশেষজ্ঞ ডাক্তার ডিজিটাল প্রেসক্রিপশন প্রদান করবেন।
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                      {prescriptions.map((rx) => (
                        <div
                          key={rx.id}
                          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-teal-500/50 transition shadow-lg flex flex-col justify-between"
                        >
                          <div className="space-y-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded-md font-bold">
                                  {rx.id}
                                </span>
                                <h3 className="font-bold text-white text-base mt-1.5">{rx.doctorName}</h3>
                                <p className="text-[11px] text-slate-400">{rx.doctorSpecialty}</p>
                              </div>
                              <span className="text-[11px] text-slate-400 font-mono">{rx.date}</span>
                            </div>

                            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1 text-xs">
                              <span className="text-[10px] text-slate-500 uppercase font-bold block">রোগ নির্ণয় / ডায়াগনোসিস</span>
                              <p className="text-teal-300 font-semibold">{rx.diagnosis}</p>
                            </div>

                            <div className="space-y-1 text-xs">
                              <span className="text-[10px] text-slate-400 font-bold block">প্রেসক্রাইবড থেরাপিসমূহ:</span>
                              <ul className="list-disc list-inside text-slate-300 text-[11px] space-y-0.5">
                                {rx.therapies.map((t, idx) => (
                                  <li key={idx}>
                                    <strong>{t.name}</strong> ({t.frequency})
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                            <span className="text-[10px] text-slate-500">
                              পরবর্তী রিভিউ: <strong className="text-slate-300">{rx.nextFollowUp}</strong>
                            </span>
                            <button
                              onClick={() => setSelectedPrescription(rx)}
                              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5"
                            >
                              <span>🖨️ প্রেসক্রিপশন খুলুন ও ডাউনলোড</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* PRINTABLE DIGITAL PRESCRIPTION MODAL */}
      {selectedPrescription && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative border border-slate-200 animate-fadeIn">
            
            {/* MODAL ACTION BAR */}
            <div className="flex justify-between items-center border-b border-slate-200 pb-4 print:hidden">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                <span className="font-bold text-xs text-slate-600 uppercase tracking-wider">
                  Therapy Lab বাংলাদেশ - অফিসিয়াল ডিজিটাল প্রেসক্রিপশন
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1"
                >
                  <span>🖨️ প্রিন্ট / PDF নামান</span>
                </button>
                <button
                  onClick={() => setSelectedPrescription(null)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
                >
                  ✕ বন্ধ করুন
                </button>
              </div>
            </div>

            {/* PRINTABLE PRESCRIPTION CANVAS */}
            <div className="space-y-6 font-sans text-xs">
              {/* HEADER */}
              <div className="flex justify-between items-start border-b-2 border-teal-600 pb-4">
                <div>
                  <h1 className="text-xl font-black text-teal-800">THERAPY LAB BANGLADESH</h1>
                  <p className="text-[11px] text-slate-600 font-medium">অটিজম, স্পিচ ও চাইল্ড ডেভেলপমেন্ট কেয়ার সেন্টার</p>
                  <p className="text-[10px] text-slate-500">ধানমন্ডি ব্রাঞ্চ: হাউস ৪২, রোড ৭/এ, ধানমন্ডি, ঢাকা</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-slate-800">Rx</div>
                  <div className="text-[11px] font-mono font-bold text-teal-700">আইডি: {selectedPrescription.id}</div>
                  <div className="text-[10px] text-slate-500">তারিখ: {selectedPrescription.date}</div>
                </div>
              </div>

              {/* DOCTOR & PATIENT BANNER */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <div className="font-bold text-sm text-slate-900">{selectedPrescription.doctorName}</div>
                  <div className="text-[11px] text-slate-600 font-medium">{selectedPrescription.doctorDegree}</div>
                  <div className="text-[11px] text-teal-700 font-bold">{selectedPrescription.doctorSpecialty}</div>
                </div>
                <div className="text-right border-l border-slate-300 pl-4">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">রোগীর বিবরণ</div>
                  <div className="font-bold text-slate-900 text-xs">{selectedPrescription.patientName}</div>
                  <div className="text-[11px] text-slate-600">বয়স: {selectedPrescription.patientAge}</div>
                  <div className="text-[11px] font-mono text-slate-500">ফোন: {selectedPrescription.patientPhone}</div>
                </div>
              </div>

              {/* DIAGNOSIS */}
              <div className="border-l-4 border-teal-600 pl-3 py-1">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">ক্লিনিক্যাল ডায়াগনোসিস</span>
                <p className="font-bold text-slate-800 text-sm">{selectedPrescription.diagnosis}</p>
              </div>

              {/* PRESCRIBED THERAPIES */}
              <div className="space-y-2">
                <h3 className="font-bold text-teal-800 border-b border-slate-200 pb-1 text-xs uppercase tracking-wide">
                  📋 থেরাপি নির্দেশিকা ও সেশন প্ল্যান
                </h3>
                <div className="space-y-2">
                  {selectedPrescription.therapies.map((th, idx) => (
                    <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                      <div className="flex justify-between items-center">
                        <strong className="text-teal-900 font-bold text-xs">{idx + 1}. {th.name}</strong>
                        <span className="text-[11px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded font-bold">
                          {th.frequency}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-700"><strong>সময়সীমা:</strong> {th.duration}</p>
                      <p className="text-[11px] text-slate-600 italic">নির্দেশনা: {th.instructions}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* MEDICATIONS IF ANY */}
              {selectedPrescription.medications && selectedPrescription.medications.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-teal-800 border-b border-slate-200 pb-1 text-xs uppercase tracking-wide">
                    💊 সাপ্লিমেন্ট ও ঔষধপত্র
                  </h3>
                  <div className="space-y-1.5">
                    {selectedPrescription.medications.map((m, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs border-b border-slate-100 pb-1">
                        <div>
                          <strong className="text-slate-900">{m.name}</strong>
                          <span className="text-slate-500 ml-2">({m.advice})</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono text-teal-700 font-bold">{m.dosage}</span>
                          <span className="text-slate-400 text-[10px] ml-1">[{m.duration}]</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* GENERAL ADVICE */}
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-amber-900 space-y-1">
                <span className="font-bold text-[11px] block">📌 বিশেষ পারিবারিক পরামর্শ (Home Guidance):</span>
                <p className="whitespace-pre-line text-[11px] leading-relaxed">{selectedPrescription.generalAdvice}</p>
              </div>

              {/* FOOTER SIGNATURE & QR */}
              <div className="pt-6 border-t border-slate-200 flex justify-between items-end">
                <div>
                  <div className="text-[10px] text-slate-500">পরবর্তী স্বাস্থ্য মূল্যায়ন (Follow Up):</div>
                  <div className="font-bold text-teal-800">{selectedPrescription.nextFollowUp}</div>
                  <p className="text-[9px] text-slate-400 mt-1">হেল্পলাইন: +৮৮০ ১৭০০ ১২৩৪৫৬ | www.therapylab.com</p>
                </div>

                <div className="text-center space-y-1">
                  <div className="w-24 border-b border-slate-400 mx-auto"></div>
                  <div className="font-bold text-xs text-slate-800">{selectedPrescription.doctorName}</div>
                  <div className="text-[9px] text-teal-700 font-bold">ডিজিটাল ভেরিফাইড সিগনেচার</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
