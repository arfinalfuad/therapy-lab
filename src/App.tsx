import React, { useState, useEffect } from "react";
import { Doctor, CMSPage, Booking, PixelConfig, AdminUser, PatientUser } from "./types";
import { AdTrackerComponent, trackEvent, getWhatsAppAttributionUrl } from "./components/AdTracker";
import { MchatScreener } from "./components/MchatScreener";
import { VisualScheduleBuilder } from "./components/VisualScheduleBuilder";
import { AgoraVideoRoom } from "./components/AgoraVideoRoom";
import { PrescriptionModal } from "./components/PrescriptionModal";
import { AdminDashboard } from "./components/AdminDashboard";
import { PaymentModal } from "./components/PaymentModal";
import { BranchesSection } from "./components/BranchesSection";
import { AdminFooterAuth } from "./components/AdminFooterAuth";
import { PatientPortal } from "./components/PatientPortal";

export default function App() {
  const [activeTab, setActiveTab] = useState<"home" | "mchat" | "routine" | "branches" | "patient" | "admin" | "dynamicPage">("home");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [cmsPages, setCmsPages] = useState<CMSPage[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pixelConfig, setPixelConfig] = useState<PixelConfig>({
    metaPixelId: "881234901238",
    gtmId: "GTM-TLAB992",
    tikTokPixelId: "C99210984920",
    whatsappNumber: "+8801700123456"
  });

  // Patient Session State
  const [currentPatient, setCurrentPatient] = useState<PatientUser | null>(() => {
    try {
      const saved = localStorage.getItem("therapy_lab_patient");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Admin Session State
  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem("therapy_lab_admin");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handlePatientLogin = (patient: PatientUser) => {
    setCurrentPatient(patient);
    try {
      localStorage.setItem("therapy_lab_patient", JSON.stringify(patient));
    } catch (e) {
      console.error(e);
    }
  };

  const handlePatientLogout = () => {
    setCurrentPatient(null);
    try {
      localStorage.removeItem("therapy_lab_patient");
    } catch (e) {
      console.error(e);
    }
  };

  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("all");
  const [activeDynamicPage, setActiveDynamicPage] = useState<CMSPage | null>(null);

  // Booking & Video Call Modals
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [patientNameInput, setPatientNameInput] = useState("");
  const [patientPhoneInput, setPatientPhoneInput] = useState("");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("");

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [activeCallRoom, setActiveCallRoom] = useState<{ doctor: Doctor; channel: string } | null>(null);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);

  const loadBackendData = async () => {
    try {
      const [docRes, pageRes, bookingRes, pixelRes] = await Promise.all([
        fetch("/api/doctors"),
        fetch("/api/pages"),
        fetch("/api/bookings"),
        fetch("/api/pixel/config")
      ]);

      const [docData, pageData, bookingData, pixelData] = await Promise.all([
        docRes.json(),
        pageRes.json(),
        bookingRes.json(),
        pixelRes.json()
      ]);

      if (docData.success) setDoctors(docData.data);
      if (pageData.success) setCmsPages(pageData.data);
      if (bookingData.success) setBookings(bookingData.data);
      if (pixelData.success) setPixelConfig(pixelData.data);
    } catch (err) {
      console.error("Failed to load backend data:", err);
    }
  };

  useEffect(() => {
    loadBackendData();
  }, []);

  const handleOpenBooking = (doctor: Doctor) => {
    setBookingDoctor(doctor);
    setSelectedTimeSlot(doctor.availableSlots[0] || "সন্ধ্যা ৬:০০");
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = (bookingRecord: any) => {
    setShowPaymentModal(false);
    if (bookingDoctor) {
      setActiveCallRoom({
        doctor: bookingDoctor,
        channel: bookingDoctor.agoraRoomKey || "room_live"
      });
    }
  };

  const handleAdminLogin = (admin: AdminUser) => {
    setCurrentAdmin(admin);
    try {
      localStorage.setItem("therapy_lab_admin", JSON.stringify(admin));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdminLogout = () => {
    setCurrentAdmin(null);
    try {
      localStorage.removeItem("therapy_lab_admin");
    } catch (e) {
      console.error(e);
    }
    if (activeTab === "admin") {
      setActiveTab("home");
    }
  };

  const filteredDoctors = doctors.filter((doc) => {
    if (selectedSpecialty === "all") return true;
    return doc.specialty === selectedSpecialty;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased selection:bg-teal-100 selection:text-teal-900">
      
      {/* GLASS NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-18 flex items-center justify-between">
          
          {/* Logo Area */}
          <div
            onClick={() => setActiveTab("home")}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center text-white font-extrabold text-lg shadow-md group-hover:bg-teal-700 transition">
              TL
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                Therapy Lab
                <span className="text-[10px] bg-teal-100 text-teal-800 font-extrabold px-2 py-0.5 rounded-full uppercase">
                  Autism & Clinic
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-medium">থেরাপি ল্যাব ডিজিটেয়ার</div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-semibold text-slate-700">
            <button
              onClick={() => setActiveTab("home")}
              className={`hover:text-teal-600 transition ${activeTab === "home" ? "text-teal-600 font-bold" : ""}`}
            >
              হোম
            </button>
            <button
              onClick={() => setActiveTab("mchat")}
              className={`hover:text-teal-600 transition ${activeTab === "mchat" ? "text-teal-600 font-bold" : ""}`}
            >
              🧠 অটিজম M-CHAT টেস্ট
            </button>
            <button
              onClick={() => setActiveTab("routine")}
              className={`hover:text-teal-600 transition ${activeTab === "routine" ? "text-teal-600 font-bold" : ""}`}
            >
              🧩 ভিজ্যুয়াল রুটিন
            </button>
            <button
              onClick={() => setActiveTab("branches")}
              className={`hover:text-teal-600 transition ${activeTab === "branches" ? "text-teal-600 font-bold" : ""}`}
            >
              📍 ব্রাঞ্চ ও ম্যাপ
            </button>
            <button
              onClick={() => setActiveTab("patient")}
              className={`hover:text-teal-600 transition ${activeTab === "patient" ? "text-teal-600 font-bold" : ""}`}
            >
              📋 পেশেন্ট পোর্টাল
            </button>
            {cmsPages.map((page) => (
              <button
                key={page.slug}
                onClick={() => {
                  setActiveDynamicPage(page);
                  setActiveTab("dynamicPage");
                }}
                className="hover:text-teal-600 transition text-xs bg-slate-100 px-2.5 py-1 rounded-lg text-slate-700 font-bold"
              >
                📄 {page.title}
              </button>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center space-x-3">
            <a
              href={getWhatsAppAttributionUrl(pixelConfig.whatsappNumber, "হোমপেজ নেভিগেশন")}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100 transition"
            >
              <span>💬 হোয়াটসঅ্যাপ হেল্পলাইন</span>
            </a>

            <button
              onClick={() => {
                if (activeTab === "admin") {
                  setActiveTab("home");
                } else if (currentAdmin) {
                  setActiveTab("admin");
                } else {
                  setActiveTab("admin");
                  setTimeout(() => {
                    const el = document.getElementById("admin-footer-auth");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }, 100);
                }
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-md flex items-center gap-1.5"
            >
              {activeTab === "admin" ? (
                "রোগী পোর্টালে ফিরুন"
              ) : currentAdmin ? (
                <span>⚙️ অ্যাডমিন ড্যাশবোর্ড</span>
              ) : (
                "⚙️ সিএমএস অ্যাডমিন"
              )}
            </button>
          </div>
        </div>
      </header>

      {/* PIXEL TRACKING DISPLAY BAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 w-full">
        <AdTrackerComponent pixelConfig={pixelConfig} />
      </div>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 space-y-10">
        
        {/* TAB 1: HOME PAGE */}
        {activeTab === "home" && (
          <>
            {/* HERO CARD */}
            <section className="bg-gradient-to-r from-teal-700 via-teal-800 to-emerald-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
              <div className="max-w-2xl relative z-10">
                <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold mb-4 border border-white/30">
                  লাইভ ডিজিটাল ও সেন্সরি কেয়ার
                </span>
                <h1 className="text-3xl sm:text-5xl font-black leading-tight tracking-tight mb-4">
                  মানসিক, অটিজম ও শারীরিক স্বাস্থ্যে আপনার বিশ্বস্ত ডিজিটাল থেরাপি পার্টনার
                </h1>
                <p className="text-sm sm:text-base text-teal-100 font-medium mb-8 leading-relaxed">
                  বিশেষজ্ঞ সাইকিয়াট্রিস্ট, অটিজম বিহেভিওরাল থেরাপিস্ট ও ফিজিওথেরাপিস্টদের সাথে সরাসরি Agora Sub-Second ভিডিও সেশনের মাধ্যমে সুস্থ হয়ে উঠুন।
                </p>

                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={() => setActiveTab("mchat")}
                    className="px-6 py-3.5 rounded-2xl bg-white text-teal-900 font-extrabold text-xs sm:text-sm shadow-xl hover:bg-teal-50 transition"
                  >
                    🧠 ফ্রি অটিজম স্ক্রিনিং টেস্ট দিন
                  </button>
                  <button
                    onClick={() => setActiveTab("routine")}
                    className="px-6 py-3.5 rounded-2xl bg-teal-900/80 text-white font-extrabold text-xs sm:text-sm border border-teal-500/50 hover:bg-teal-900 transition"
                  >
                    🧩 শিশুদের পিকচার রুটিন তৈরি করুন
                  </button>
                </div>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-white/20 max-w-xl text-center">
                <div>
                  <span className="block text-2xl font-black">১০,০০০+</span>
                  <span className="text-[11px] text-teal-200">সুস্থ রোগী ও পরিবার</span>
                </div>
                <div>
                  <span className="block text-2xl font-black">৫০+</span>
                  <span className="text-[11px] text-teal-200">বিশেষজ্ঞ থেরাপিস্ট</span>
                </div>
                <div>
                  <span className="block text-2xl font-black">৪.৯ ★</span>
                  <span className="text-[11px] text-teal-200">রোগীদের রেটিং</span>
                </div>
              </div>
            </section>

            {/* SERVICES GRID */}
            <section className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-900">আমাদের থেরাপিউটিক সেবাসমূহ</h3>
                <span className="text-xs text-teal-700 font-bold">বিশেষায়িত সেবা পছন্দ করুন</span>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div
                  onClick={() => setSelectedSpecialty("psychotherapy")}
                  className={`p-6 rounded-3xl border transition cursor-pointer flex flex-col justify-between ${
                    selectedSpecialty === "psychotherapy"
                      ? "bg-teal-50 border-teal-600 shadow-md"
                      : "bg-white border-slate-200 hover:border-teal-300"
                  }`}
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center text-2xl font-bold mb-3">
                      🧠
                    </div>
                    <h4 className="font-bold text-base text-slate-900 mb-1">সাইকোথেরাপি ও অটিজম কেয়ার</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      অটিজম স্পেকট্রাম, আচরণগত সমস্যা, উদ্বেগ ও বিষন্নতা দূর করতে ABA ও CBT থেরাপি।
                    </p>
                  </div>
                  <span className="text-xs font-bold text-teal-700 mt-4 block">ডাক্তার তালিকা দেখুন →</span>
                </div>

                <div
                  onClick={() => setSelectedSpecialty("speech")}
                  className={`p-6 rounded-3xl border transition cursor-pointer flex flex-col justify-between ${
                    selectedSpecialty === "speech"
                      ? "bg-teal-50 border-teal-600 shadow-md"
                      : "bg-white border-slate-200 hover:border-teal-300"
                  }`}
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl font-bold mb-3">
                      🗣️
                    </div>
                    <h4 className="font-bold text-base text-slate-900 mb-1">স্পিচ ও ল্যাঙ্গুয়েজ থেরাপি</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      শিশুর দেরিতে কথা বলা, স্পষ্ট উচ্চারণ না হওয়া ও তোতলামির বৈজ্ঞানিক সমাধান।
                    </p>
                  </div>
                  <span className="text-xs font-bold text-teal-700 mt-4 block">ডাক্তার তালিকা দেখুন →</span>
                </div>

                <div
                  onClick={() => setSelectedSpecialty("physiotherapy")}
                  className={`p-6 rounded-3xl border transition cursor-pointer flex flex-col justify-between ${
                    selectedSpecialty === "physiotherapy"
                      ? "bg-teal-50 border-teal-600 shadow-md"
                      : "bg-white border-slate-200 hover:border-teal-300"
                  }`}
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center text-2xl font-bold mb-3">
                      🦴
                    </div>
                    <h4 className="font-bold text-base text-slate-900 mb-1">ফিজিওথেরাপি ও রিহ্যাব</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      শরীরের ব্যথাবেদনা, নিউরোলজিক্যাল স্ট্রোক রিহ্যাবিলিটেশন ও স্পোর্টস ইনজুরি নিরাময়।
                    </p>
                  </div>
                  <span className="text-xs font-bold text-teal-700 mt-4 block">ডাক্তার তালিকা দেখুন →</span>
                </div>
              </div>
            </section>

            {/* DOCTORS DIRECTORY */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">বিশেষজ্ঞ থেরাপিস্টবৃন্দ</h3>
                  <p className="text-xs text-slate-500">অনলাইন ভিডিও সেশন ও ধানমন্ডি / চট্টগ্রাম ফিজিক্যাল ভিজিট</p>
                </div>

                <div className="flex gap-2 text-xs font-bold">
                  <button
                    onClick={() => setSelectedSpecialty("all")}
                    className={`px-3 py-1.5 rounded-xl border transition ${
                      selectedSpecialty === "all" ? "bg-teal-600 text-white border-teal-600" : "bg-white text-slate-700 border-slate-300"
                    }`}
                  >
                    সকল ডাক্তার
                  </button>
                  <button
                    onClick={() => setSelectedSpecialty("psychotherapy")}
                    className={`px-3 py-1.5 rounded-xl border transition ${
                      selectedSpecialty === "psychotherapy" ? "bg-teal-600 text-white border-teal-600" : "bg-white text-slate-700 border-slate-300"
                    }`}
                  >
                    অটিজম ও মানসিক
                  </button>
                  <button
                    onClick={() => setSelectedSpecialty("speech")}
                    className={`px-3 py-1.5 rounded-xl border transition ${
                      selectedSpecialty === "speech" ? "bg-teal-600 text-white border-teal-600" : "bg-white text-slate-700 border-slate-300"
                    }`}
                  >
                    স্পিচ থেরাপি
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDoctors.map((doc) => (
                  <div key={doc.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xl flex flex-col justify-between hover:border-teal-400 transition">
                    <div>
                      <div className="flex items-center space-x-4 mb-4">
                        <img src={doc.avatar} alt={doc.name} className="w-16 h-16 rounded-2xl object-cover shadow-sm border border-slate-200" />
                        <div>
                          <h4 className="font-bold text-slate-900 text-base">{doc.name}</h4>
                          <p className="text-xs text-teal-700 font-semibold">{doc.title}</p>
                          <span className="inline-block mt-1 text-[10px] bg-teal-50 text-teal-800 font-bold px-2 py-0.5 rounded-md border border-teal-200">
                            ★ {doc.rating} ({doc.reviewsCount} রিভিউ)
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
                        {doc.bio}
                      </p>

                      <div className="space-y-2 mb-4 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <div className="flex justify-between text-slate-600">
                          <span>ডিগ্রী ও ট্রেইনিং:</span>
                          <span className="font-semibold text-slate-800 truncate max-w-[160px]">{doc.degree}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>সেশন ফি:</span>
                          <span className="font-bold text-teal-700 text-sm">৳{doc.fee} BDT</span>
                        </div>
                        {doc.isSensoryFriendly && (
                          <div className="text-[10px] text-emerald-700 font-bold bg-emerald-100/80 px-2 py-1 rounded-lg text-center">
                            🌿 সেন্সরি ফ্রেন্ডলি থেরাপি চেম্বার সুসজ্জিত
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenBooking(doc)}
                      className="w-full py-3 rounded-2xl bg-teal-600 text-white font-bold text-xs hover:bg-teal-700 shadow-md transition flex items-center justify-center space-x-2"
                    >
                      <span>📹 অ্যাপয়েন্টমেন্ট ও ভিডিও কল বুক করুন</span>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* TAB 2: M-CHAT AUTISM SCREENER */}
        {activeTab === "mchat" && (
          <MchatScreener
            doctors={doctors}
            onSelectDoctorToBook={(doc) => handleOpenBooking(doc)}
          />
        )}

        {/* TAB 3: VISUAL SCHEDULE BUILDER */}
        {activeTab === "routine" && <VisualScheduleBuilder />}

        {/* TAB 4: BRANCHES & MAP */}
        {activeTab === "branches" && (
          <BranchesSection whatsappNumber={pixelConfig.whatsappNumber} />
        )}

        {/* TAB 5: PATIENT PORTAL */}
        {activeTab === "patient" && (
          <PatientPortal
            currentPatient={currentPatient}
            onPatientLogin={handlePatientLogin}
            onPatientLogout={handlePatientLogout}
            onNavigateToBooking={() => {
              setActiveTab("home");
              window.scrollTo({ top: 400, behavior: "smooth" });
            }}
            onJoinTeleclinic={(agoraRoomKey) => {
              const matchedDoctor = doctors.find(d => d.agoraRoomKey === agoraRoomKey) || doctors[0];
              if (matchedDoctor) {
                setActiveCallRoom({
                  doctor: matchedDoctor,
                  channel: agoraRoomKey || matchedDoctor.agoraRoomKey
                });
              }
            }}
          />
        )}

        {/* TAB 5: DYNAMIC CMS PAGE VIEW */}
        {activeTab === "dynamicPage" && activeDynamicPage && (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl max-w-4xl mx-auto space-y-6">
            <span className="text-xs font-mono text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full uppercase">
              Dynamic CMS Page: /{activeDynamicPage.slug}
            </span>
            <h1 className="text-3xl font-black text-slate-900">{activeDynamicPage.heroHeading || activeDynamicPage.title}</h1>
            <p className="text-sm text-slate-600">{activeDynamicPage.heroSubtext}</p>
            <hr className="border-slate-200" />
            <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {activeDynamicPage.contentJson}
            </div>
          </div>
        )}

        {/* TAB 6: ADMIN DASHBOARD */}
        {activeTab === "admin" && (
          currentAdmin ? (
            <AdminDashboard
              doctors={doctors}
              pages={cmsPages}
              bookings={bookings}
              pixelConfig={pixelConfig}
              onRefreshData={loadBackendData}
            />
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-white space-y-4 max-w-2xl mx-auto shadow-2xl my-8">
              <div className="w-16 h-16 bg-teal-950 border border-teal-500/30 text-teal-300 text-2xl font-black rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                🔒
              </div>
              <h2 className="text-xl font-bold text-white">অ্যাডমিন অ্যাক্সেস সংরক্ষিত (Protected Area)</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Therapy Lab ব্যাকএন্ড সিএমএস, ডাক্তার প্রোফাইল এডিটিং এবং ট্র্যাকিং পিক্সেল নিয়ন্ত্রণ করতে অনুগ্রহ করে নিচে ফুটারের অ্যাডমিন ফর্ম থেকে লগইন অথবা সাইন আপ করুন।
              </p>
              <button
                onClick={() => {
                  const el = document.getElementById("admin-footer-auth");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 font-bold text-xs shadow-lg transition"
              >
                👇 নিচে ফুটারের লগইন/সাইন-আপ ফর্মে যান
              </button>
            </div>
          )
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-10 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <p className="font-bold text-white text-sm">Therapy Lab Bangladesh</p>
              <p className="text-[11px] mt-0.5">অটিজম ও ডিজিটাল হেলথকেয়ার প্ল্যাটফর্ম © {new Date().getFullYear()}</p>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setActiveTab("mchat")} className="hover:text-white">M-CHAT টেস্ট</button>
              <button onClick={() => setActiveTab("routine")} className="hover:text-white">ভিজ্যুয়াল রুটিন</button>
              <button onClick={() => setActiveTab("branches")} className="hover:text-white">ধানমন্ডি ও চট্টগ্রাম শাখা</button>
            </div>
          </div>

          {/* FULLY FUNCTIONAL ADMIN LOGIN & SIGN UP FORM IN FOOTER */}
          <AdminFooterAuth
            currentAdmin={currentAdmin}
            onLoginSuccess={handleAdminLogin}
            onLogout={handleAdminLogout}
            onNavigateToAdmin={() => {
              setActiveTab("admin");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </footer>

      {/* MODALS */}

      {/* 1. SSLCommerz Payment Modal */}
      {showPaymentModal && bookingDoctor && (
        <PaymentModal
          doctor={bookingDoctor}
          patientName={patientNameInput}
          phone={patientPhoneInput}
          selectedSlot={selectedTimeSlot}
          onSuccess={handlePaymentSuccess}
          onClose={() => setShowPaymentModal(false)}
        />
      )}

      {/* 2. Agora RTC Video Call Room */}
      {activeCallRoom && (
        <AgoraVideoRoom
          doctor={activeCallRoom.doctor}
          channelName={activeCallRoom.channel}
          onClose={() => setActiveCallRoom(null)}
          onOpenPrescription={() => setShowPrescriptionModal(true)}
        />
      )}

      {/* 3. Digital Prescription Modal Overlay */}
      {showPrescriptionModal && activeCallRoom && (
        <PrescriptionModal
          doctor={activeCallRoom.doctor}
          patientName={patientNameInput}
          onClose={() => setShowPrescriptionModal(false)}
        />
      )}

    </div>
  );
}
