import React, { useState } from "react";
import { Doctor } from "../types";
import { trackEvent } from "./AdTracker";

interface MchatScreenerProps {
  doctors: Doctor[];
  onSelectDoctorToBook: (doctor: Doctor) => void;
}

const mchatQuestions = [
  { id: 1, questionBn: "আপনি যদি রুমের কোনো কিছুর দিকে নির্দেশ করেন (যেমন কোনো খেলনা বা পাখি), আপনার সন্তান কি সেদিকে তাকায়?", category: "joint_attention" },
  { id: 2, questionBn: "আপনি কি কখনো ভেবেছেন যে আপনার সন্তান হয়তো বধির বা কানে কম শোনে?", category: "sensory" },
  { id: 3, questionBn: "আপনার সন্তান কি কখনো অভিনয় বা কাল্পনিক খেলা খেলে? (যেমন: ফোনে কথা বলার ভান করা, পুতুলকে খাওয়ানো)?", category: "play" },
  { id: 4, questionBn: "আপনার সন্তান কি উপরে উঠতে পছন্দ করে (যেমন: সিঁড়ি, চেয়ার বা আসবাবপত্র)?", category: "motor" },
  { id: 5, questionBn: "আপনার সন্তান কি তার চোখের সামনে আঙুল দিয়ে অস্বাভাবিক অঙ্গভঙ্গি বা খেলা করে?", category: "sensory" },
  { id: 6, questionBn: "আপনার সন্তান কি কোনো কিছুর জন্য সাহায্য চাইতে আপনার দিকে নির্দেশ (Point) করে?", category: "communication" },
  { id: 7, questionBn: "আপনার সন্তান কি আকর্ষণীয় কোনো কিছু আপনাকে দেখানোর জন্য সেটির দিকে আঙুল দিয়ে নির্দেশ করে?", category: "joint_attention" },
  { id: 8, questionBn: "আপনার সন্তান কি অন্য শিশুদের প্রতি আগ্রহ দেখায় বা তাদের সাথে খেলাধুলো করতে চায়?", category: "social" },
  { id: 9, questionBn: "আপনার সন্তান কি আপনাকে কোনো কিছু এনে দেখায় (যেমন খেলনা বা বই) শুধু আপনাকে দেখানোর উদ্দেশ্যে?", category: "social" },
  { id: 10, questionBn: "আপনি যখন সন্তানকে ডাকেন (নাম ধরে ডাকেন), সে কি সাড়া দেয় বা আপনার দিকে তাকায়?", category: "communication" },
  { id: 11, questionBn: "আপনি যখন সন্তানকে দেখে হাসেন, সে কি আপনাকে দেখে পাল্টা হাসে?", category: "social" },
  { id: 12, questionBn: "আপনার সন্তান কি প্রতিদিনের সাধারণ শব্দ বা কোলাহলে (যেমন: ব্লেন্ডার বা ভ্যাকুয়াম ক্লিনার) অস্বাভাবিক বিরক্ত হয়?", category: "sensory" },
  { id: 13, questionBn: "আপনার সন্তান কি ধরে না ধরে নিজে একা হাঁটতে পারে?", category: "motor" },
  { id: 14, questionBn: "আপনি যখন তার সাথে কথা বলেন বা খেলা করেন, সে কি আপনার সাথে চোখে চোখ (Eye Contact) রেখে তাকায়?", category: "communication" },
  { id: 15, questionBn: "আপনার সন্তান কি আপনার মুখের অঙ্গভঙ্গি বা নড়াচড়া অনুকরণ করার চেষ্টা করে?", category: "social" },
  { id: 16, questionBn: "আপনি যদি কোনো দিকে তাকান, আপনার সন্তান কি দেখতে চায় আপনি কিসের দিকে তাকাচ্ছেন?", category: "joint_attention" },
  { id: 17, questionBn: "আপনার সন্তান কি আপনাকে দিয়ে কোনো কাজ করানোর জন্য আপনার হাত টেনে সেখানে নিয়ে যায়?", category: "communication" },
  { id: 18, questionBn: "আপনার সন্তান কি বোঝার চেষ্টা করে যে আপনি কখন খুশি বা বিরক্ত?", category: "social" },
  { id: 19, questionBn: "আপনার সন্তান কি কোনো শব্দ বা দৃশ্য দেখে আপনার প্রতিক্রিয়া জানতে আপনার মুখের দিকে তাকায়?", category: "social" },
  { id: 20, questionBn: "আপনার সন্তান কি শারীরিক মুভমেন্ট বা সাধারণ খেলা (যেমন: লুকোচুরি) পছন্দ করে?", category: "play" }
];

export const MchatScreener: React.FC<MchatScreenerProps> = ({ doctors, onSelectDoctorToBook }) => {
  const [patientName, setPatientName] = useState("");
  const [patientAgeMonths, setPatientAgeMonths] = useState("24");
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleOptionSelect = (qId: number, val: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / mchatQuestions.length) * 100);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (answeredCount < mchatQuestions.length) {
      alert("অনুগ্রহ করে সকল ২০টি প্রশ্নের উত্তর দিন।");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/mchat/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, patientName, patientAgeMonths })
      });
      const data = await res.json();
      if (data.success) {
        setResult(data);
        trackEvent("onMchatCompleted", {
          patientName,
          score: data.score,
          riskLevel: data.riskLevel
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setResult(null);
    setAnswers({});
    setPatientName("");
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl max-w-4xl mx-auto my-8">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center text-2xl font-bold">
          🧠
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">M-CHAT-R/F অটিজম স্ক্রিনিং টেস্ট (১৬ - ৩০ মাস)</h2>
          <p className="text-xs text-slate-500">আন্তর্জাতিকভাবে স্বীকৃত চাইল্ড ডেভেলপমেন্ট ও অটিজম প্রারম্ভিক লক্ষণ মূল্যায়নের টুল</p>
        </div>
      </div>

      {!result ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-teal-50/50 border border-teal-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">শিশুর নাম (বা ডাকনাম)</label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="যেমন: আরিয়ান"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">শিশুর বয়স (মাসে)</label>
              <select
                value={patientAgeMonths}
                onChange={(e) => setPatientAgeMonths(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
              >
                <option value="16">১৬ মাস</option>
                <option value="18">১৮ মাস</option>
                <option value="20">২০ মাস</option>
                <option value="24">২৪ মাস (২ বছর)</option>
                <option value="30">৩০ মাস (২.৫ বছর)</option>
                <option value="36">৩৬ মাস (৩ বছর)</option>
              </select>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-600">
              <span>উত্তর সম্পন্ন: {answeredCount} / {mchatQuestions.length}</span>
              <span className="text-teal-700 font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
              <div
                className="h-full bg-teal-600 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {mchatQuestions.map((q) => (
              <div
                key={q.id}
                className={`p-4 rounded-2xl border transition-all ${
                  answers[q.id]
                    ? "bg-teal-50/30 border-teal-300"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <p className="text-sm font-semibold text-slate-800 mb-3">
                  <span className="text-teal-700 font-bold mr-1.5">প্রশ্ন {q.id}:</span> {q.questionBn}
                </p>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => handleOptionSelect(q.id, 'pass')}
                    className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold border transition ${
                      answers[q.id] === 'pass'
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-md"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    হ্যাঁ (Yes)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOptionSelect(q.id, 'fail')}
                    className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold border transition ${
                      answers[q.id] === 'fail'
                        ? "bg-rose-600 text-white border-rose-600 shadow-md"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    না (No)
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || answeredCount < mchatQuestions.length}
            className="w-full py-4 rounded-2xl bg-teal-600 text-white font-bold text-base hover:bg-teal-700 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center"
          >
            {isSubmitting ? (
              <span>ফলাফল বিশ্লেষণ হচ্ছে...</span>
            ) : (
              <span>ফলাফল ও পরামর্শ দেখুন <i className="fa-solid fa-arrow-right ml-2"></i></span>
            )}
          </button>
        </form>
      ) : (
        /* M-CHAT Result View */
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900 text-white text-center relative overflow-hidden border-2 border-teal-500 shadow-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-400">অটিজম স্ক্রিনিং অ্যাসেসমেন্ট রিপোর্ট</span>
            <h3 className="text-3xl font-extrabold mt-2 text-white">{result.riskLevel}</h3>
            <p className="text-sm text-slate-300 max-w-lg mx-auto mt-2 leading-relaxed">
              {result.recommendations}
            </p>
            <div className="mt-4 inline-flex items-center space-x-2 bg-slate-800 px-4 py-2 rounded-xl text-xs font-mono text-amber-300 border border-slate-700">
              <span>স্কোর: {result.score} / {result.totalQuestions} (আচরণগত লক্ষণ সংকেত)</span>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-3">পরামর্শকৃত চাইল্ড স্পেশালিস্ট ও থেরাপিস্টগণ</h4>
            <div className="grid sm:grid-cols-2 gap-4">
              {doctors.map((doc) => (
                <div key={doc.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img src={doc.avatar} alt={doc.name} className="w-12 h-12 rounded-xl object-cover" />
                    <div>
                      <h5 className="font-bold text-slate-900 text-sm">{doc.name}</h5>
                      <p className="text-xs text-teal-700 font-semibold">{doc.title}</p>
                      <span className="text-[11px] text-slate-500">ফি: ৳{doc.fee} / সেশন</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onSelectDoctorToBook(doc)}
                    className="px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 shadow-sm"
                  >
                    বুক করুন
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              onClick={resetForm}
              className="px-6 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100"
            >
              পুনরায় টেস্ট দিন
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
