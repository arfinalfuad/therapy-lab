import React, { useState, useEffect } from "react";
import { Doctor, CMSPage, Booking, PixelConfig } from "../types";
import { trackEvent } from "./AdTracker";

interface AdminDashboardProps {
  doctors: Doctor[];
  pages: CMSPage[];
  bookings: Booking[];
  pixelConfig: PixelConfig;
  onRefreshData: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  doctors,
  pages,
  bookings,
  pixelConfig: initialPixelConfig,
  onRefreshData
}) => {
  const [activeTab, setActiveTab] = useState<"doctors" | "cms" | "pixels" | "bookings">("doctors");
  const [dbMode, setDbMode] = useState<"production" | "test">("test");

  // Doctor Form State
  const [docForm, setDocForm] = useState<Partial<Doctor>>({
    name: "",
    title: "",
    degree: "",
    specialty: "psychotherapy",
    category: "অটিজম ও মানসিক স্বাস্থ্য",
    fee: 1200,
    agoraRoomKey: "room_new",
    isSensoryFriendly: true,
    bio: ""
  });
  const [editingDocId, setEditingDocId] = useState<string | null>(null);

  // CMS Page Form State
  const [pageForm, setPageForm] = useState<Partial<CMSPage>>({
    slug: "",
    title: "",
    metaTitle: "",
    metaDescription: "",
    heroHeading: "",
    heroSubtext: "",
    contentJson: JSON.stringify({ sections: [{ title: "শিরোনাম", text: "বর্ণনা লিখুন..." }] })
  });
  const [editingPageSlug, setEditingPageSlug] = useState<string | null>(null);

  // Pixel Config State
  const [pixelForm, setPixelForm] = useState<PixelConfig>(initialPixelConfig);

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingDocId ? `/api/doctors/${editingDocId}` : "/api/doctors";
      const method = editingDocId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(docForm)
      });
      const data = await res.json();
      if (data.success) {
        alert("স্পেশালিস্ট তথ্য সফলভাবে সংরক্ষিত হয়েছে!");
        setEditingDocId(null);
        setDocForm({ name: "", title: "", degree: "", fee: 1200, bio: "" });
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDoctor = async (id: string) => {
    if (!confirm("আপনি কি নিশ্চিতভাবে এই স্পেশালিস্ট মুছে ফেলতে চান?")) return;
    try {
      const res = await fetch(`/api/doctors/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingPageSlug ? `/api/pages/${editingPageSlug}` : "/api/pages";
      const method = editingPageSlug ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pageForm)
      });
      const data = await res.json();
      if (data.success) {
        alert(editingPageSlug ? "সিএমএস পেজ সফলভাবে আপডেট হয়েছে!" : "নতুন ডাইনামিক সিএমএস পেজ সফলভাবে তৈরি হয়েছে!");
        setEditingPageSlug(null);
        setPageForm({
          slug: "",
          title: "",
          metaTitle: "",
          metaDescription: "",
          heroHeading: "",
          heroSubtext: "",
          contentJson: JSON.stringify({ sections: [{ title: "শিরোনাম", text: "বর্ণনা লিখুন..." }] })
        });
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePage = async (slug: string) => {
    if (!confirm(`আপনি কি নিশ্চিতভাবে /${slug} পেজটি মুছে ফেলতে চান?`)) return;
    try {
      const res = await fetch(`/api/pages/${slug}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        alert("পেজটি মুছে ফেলা হয়েছে!");
        if (editingPageSlug === slug) {
          setEditingPageSlug(null);
          setPageForm({ slug: "", title: "", metaTitle: "", heroHeading: "" });
        }
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSavePixels = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/pixel/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pixelForm)
      });
      const data = await res.json();
      if (data.success) {
        alert("পিক্সেল ও মার্কেটিং ট্র্যাকিং সেটিংস হালনাগাদ হয়েছে!");
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl my-8 max-w-6xl mx-auto">
      
      {/* Top Header & DB Switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-6 border-b border-slate-800">
        <div>
          <span className="text-[11px] font-mono text-teal-400 bg-teal-950/80 border border-teal-800/80 px-3 py-1 rounded-full uppercase tracking-widest">
            Dynamic CMS & Clinic Admin Panel
          </span>
          <h2 className="text-2xl font-bold mt-1 text-white">থেরাপি ল্যাব নো-কোড অ্যাডমিন সেন্টার</h2>
        </div>

        {/* Live Data Switcher */}
        <div className="bg-slate-950 p-1 rounded-2xl border border-slate-800 flex items-center text-xs font-semibold">
          <button
            onClick={() => setDbMode("test")}
            className={`px-3 py-1.5 rounded-xl transition ${
              dbMode === "test" ? "bg-teal-600 text-white shadow-md" : "text-slate-400 hover:text-white"
            }`}
          >
            🧪 টেস্ট ডাটা মোড
          </button>
          <button
            onClick={() => setDbMode("production")}
            className={`px-3 py-1.5 rounded-xl transition ${
              dbMode === "production" ? "bg-emerald-600 text-white shadow-md" : "text-slate-400 hover:text-white"
            }`}
          >
            ⚡ Supabase Live DB
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab("doctors")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === "doctors"
              ? "bg-teal-600 text-white"
              : "bg-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          👨‍⚕️ স্পেশালিস্ট ম্যানেজমেন্ট ({doctors.length})
        </button>
        <button
          onClick={() => setActiveTab("cms")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === "cms"
              ? "bg-teal-600 text-white"
              : "bg-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          📑 নো-কোড সিএমএস পেজ বিল্ডার ({pages.length})
        </button>
        <button
          onClick={() => setActiveTab("pixels")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === "pixels"
              ? "bg-teal-600 text-white"
              : "bg-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          🎯 অ্যাডস ট্র্যাকিং পিক্সেল
        </button>
        <button
          onClick={() => setActiveTab("bookings")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === "bookings"
              ? "bg-teal-600 text-white"
              : "bg-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          📅 অ্যাপয়েন্টমেন্ট বুকিংস ({bookings.length})
        </button>
      </div>

      {/* TAB 1: DOCTOR MANAGEMENT */}
      {activeTab === "doctors" && (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Doctor Form */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
            <h3 className="font-bold text-sm text-teal-400 mb-4">
              {editingDocId ? "স্পেশালিস্ট তথ্য এডিট করুন" : "নতুন স্পেশালিস্ট যোগ করুন"}
            </h3>
            <form onSubmit={handleSaveDoctor} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">ডাক্তারের নাম</label>
                <input
                  type="text"
                  required
                  value={docForm.name}
                  onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                  placeholder="যেমন: ডঃ ফারহানা কবির"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">উপাধি / পদবি</label>
                <input
                  type="text"
                  required
                  value={docForm.title}
                  onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                  placeholder="যেমন: স্পিচ ও ল্যাঙ্গুয়েজ থেরাপিস্ট"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">ক্যাটাগরি</label>
                  <select
                    value={docForm.specialty}
                    onChange={(e) => setDocForm({ ...docForm, specialty: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="psychotherapy">সাইকোথেরাপি ও অটিজম</option>
                    <option value="physiotherapy">ফিজিওথেরাপি</option>
                    <option value="speech">স্পিচ থেরাপি</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">সেশন ফি (৳)</label>
                  <input
                    type="number"
                    value={docForm.fee}
                    onChange={(e) => setDocForm({ ...docForm, fee: Number(e.target.value) })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Agora RTC রুম কি (Unique Room Key)</label>
                <input
                  type="text"
                  value={docForm.agoraRoomKey}
                  onChange={(e) => setDocForm({ ...docForm, agoraRoomKey: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">বায়ো ও অভিজ্ঞতা</label>
                <textarea
                  rows={2}
                  value={docForm.bio}
                  onChange={(e) => setDocForm({ ...docForm, bio: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-500 shadow-md transition mt-2"
              >
                সংরক্ষণ করুন
              </button>
            </form>
          </div>

          {/* Doctors List */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-bold text-sm text-slate-300">বর্তমান স্পেশালিস্ট তালিকা</h3>
            <div className="space-y-3">
              {doctors.map((doc) => (
                <div key={doc.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img src={doc.avatar} alt={doc.name} className="w-10 h-10 rounded-xl object-cover" />
                    <div>
                      <h4 className="font-bold text-white text-sm">{doc.name}</h4>
                      <p className="text-xs text-teal-400">{doc.title}</p>
                      <span className="text-[10px] text-slate-500 font-mono">Room Key: {doc.agoraRoomKey}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setEditingDocId(doc.id);
                        setDocForm(doc);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700"
                    >
                      এডিট
                    </button>
                    <button
                      onClick={() => handleDeleteDoctor(doc.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-950/80 text-rose-300 border border-rose-800/80 text-xs hover:bg-rose-900"
                    >
                      মুছুন
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NO-CODE CMS PAGE BUILDER */}
      {activeTab === "cms" && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-sm text-teal-400">
                {editingPageSlug ? `এডিট পেজ: /${editingPageSlug}` : "নতুন সিএমএস পেজ তৈরি করুন"}
              </h3>
              {editingPageSlug && (
                <button
                  onClick={() => {
                    setEditingPageSlug(null);
                    setPageForm({
                      slug: "",
                      title: "",
                      metaTitle: "",
                      metaDescription: "",
                      heroHeading: "",
                      heroSubtext: "",
                      contentJson: JSON.stringify({ sections: [{ title: "শিরোনাম", text: "বর্ণনা লিখুন..." }] })
                    });
                  }}
                  className="text-[11px] text-slate-400 hover:text-white underline"
                >
                  নতুন ফর্ম রিসেট
                </button>
              )}
            </div>
            <form onSubmit={handleSavePage} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">URL স্ল্যাগ (e.g. autism-aba-therapy)</label>
                <input
                  type="text"
                  required
                  disabled={!!editingPageSlug}
                  value={pageForm.slug}
                  onChange={(e) => setPageForm({ ...pageForm, slug: e.target.value })}
                  placeholder="autism-aba-therapy"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">পেজ শিরোনাম (Bengali Title)</label>
                <input
                  type="text"
                  required
                  value={pageForm.title}
                  onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })}
                  placeholder="অটিজম এএবিএ থেরাপি সেবাসমূহ"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">মেটা এসইও টাইটেল (Meta SEO Title)</label>
                <input
                  type="text"
                  value={pageForm.metaTitle}
                  onChange={(e) => setPageForm({ ...pageForm, metaTitle: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">মেটা ডেসক্রিপশন (Meta Description)</label>
                <input
                  type="text"
                  value={pageForm.metaDescription}
                  onChange={(e) => setPageForm({ ...pageForm, metaDescription: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">হিরো ব্যানার হেডলাইন</label>
                <input
                  type="text"
                  value={pageForm.heroHeading}
                  onChange={(e) => setPageForm({ ...pageForm, heroHeading: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">হিরো ব্যানার সাবটেক্সট</label>
                <input
                  type="text"
                  value={pageForm.heroSubtext}
                  onChange={(e) => setPageForm({ ...pageForm, heroSubtext: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-500 shadow-md transition"
              >
                {editingPageSlug ? "হালনাগাদ সেভ করুন" : "পাবলিশ করুন"}
              </button>
            </form>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-sm text-slate-300">প্রকাশিত ডাইনামিক পেজসমূহ</h3>
            {pages.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">কোন ডাইনামিক পেজ তৈরি করা হয়নি।</div>
            ) : (
              pages.map((p, idx) => (
                <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-mono text-teal-400 font-bold">/{p.slug}</span>
                      <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    </div>
                    <h4 className="font-bold text-white text-sm">{p.title}</h4>
                    <p className="text-xs text-slate-400 mt-1">{p.metaTitle || p.heroHeading}</p>
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-900">
                    <button
                      onClick={() => {
                        setEditingPageSlug(p.slug);
                        setPageForm(p);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 transition"
                    >
                      ✏️ এডিট
                    </button>
                    <button
                      onClick={() => handleDeletePage(p.slug)}
                      className="px-3 py-1.5 rounded-lg bg-rose-950/80 text-rose-300 border border-rose-800/80 text-xs hover:bg-rose-900 transition"
                    >
                      🗑️ মুছুন
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MARKETING PIXEL CONFIG */}
      {activeTab === "pixels" && (
        <form onSubmit={handleSavePixels} className="max-w-2xl bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4 text-xs">
          <h3 className="font-bold text-sm text-teal-400">মাল্টি-পিক্সেল অ্যাডভারটাইজিং ট্র্যাকিং সেটিংস</h3>
          
          <div>
            <label className="block text-slate-400 mb-1">Meta / Facebook Pixel ID & Conversions API</label>
            <input
              type="text"
              value={pixelForm.metaPixelId}
              onChange={(e) => setPixelForm({ ...pixelForm, metaPixelId: e.target.value })}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Google Tag Manager (GTM) Container ID</label>
            <input
              type="text"
              value={pixelForm.gtmId}
              onChange={(e) => setPixelForm({ ...pixelForm, gtmId: e.target.value })}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">TikTok Pixel ID</label>
            <input
              type="text"
              value={pixelForm.tikTokPixelId}
              onChange={(e) => setPixelForm({ ...pixelForm, tikTokPixelId: e.target.value })}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Click-to-WhatsApp Attribution Number</label>
            <input
              type="text"
              value={pixelForm.whatsappNumber}
              onChange={(e) => setPixelForm({ ...pixelForm, whatsappNumber: e.target.value })}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-500 shadow-md transition"
          >
            পিক্সেল কনফিগারেশন সেভ করুন
          </button>
        </form>
      )}

      {/* TAB 4: BOOKINGS LIST */}
      {activeTab === "bookings" && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm text-slate-300 mb-2">সর্বশেষ রোগী অ্যাপয়েন্টমেন্ট তালিকা</h3>
          {bookings.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">কোন অ্যাপয়েন্টমেন্ট তথ্য পাওয়া যায়নি।</div>
          ) : (
            <div className="space-y-2">
              {bookings.map((b) => (
                <div key={b.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-mono text-teal-400 font-bold">{b.id}</span>
                    <h4 className="font-bold text-white text-sm mt-0.5">{b.patientName} ({b.phone})</h4>
                    <p className="text-slate-400">{b.doctorName} • {b.timeSlot}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 font-bold text-[10px] border border-emerald-800">
                      {b.status} (৳{b.amount})
                    </span>
                    <p className="text-[10px] text-slate-500 mt-1">{b.paymentMethod}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
