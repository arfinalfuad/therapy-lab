import React, { useState } from "react";
import { ScheduleItem } from "../types";

const presetActivities = [
  { activity: "দাঁত ব্রাশ ও হাত মুখ ধোয়া", icon: "🪥", color: "bg-cyan-100 text-cyan-800 border-cyan-300" },
  { activity: "স্পিচ থেরাপি শব্দ চর্চা", icon: "🗣️", color: "bg-teal-100 text-teal-800 border-teal-300" },
  { activity: "সেন্সরি টাইম (হালকা সংগীত/দোলনা)", icon: "🎧", color: "bg-indigo-100 text-indigo-800 border-indigo-300" },
  { activity: "পাজল ও শেপ মেলানো খেলা", icon: "🧩", color: "bg-amber-100 text-amber-800 border-amber-300" },
  { activity: "সকালের খাবার গ্রহণ", icon: "🍎", color: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  { activity: "হাঁটাহাঁটি ও শারীরিক ব্যায়াম", icon: "🏃‍♂️", color: "bg-blue-100 text-blue-800 border-blue-300" },
  { activity: "ছবি দেখে গল্প বলা", icon: "📚", color: "bg-purple-100 text-purple-800 border-purple-300" },
  { activity: "গোসল ও পরিষ্কার হওয়া", icon: "🛁", color: "bg-sky-100 text-sky-800 border-sky-300" },
  { activity: "দুপুরের বিশ্রাম / শান্ত সময়", icon: "🛋️", color: "bg-slate-100 text-slate-800 border-slate-300" },
  { activity: "রাতের ঘুমানো", icon: "🌙", color: "bg-violet-100 text-violet-800 border-violet-300" }
];

export const VisualScheduleBuilder: React.FC = () => {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([
    { id: "1", time: "০৮:০০ AM", activity: "দাঁত ব্রাশ ও হাত মুখ ধোয়া", icon: "🪥", color: "bg-cyan-100 text-cyan-800 border-cyan-300", completed: true },
    { id: "2", time: "০৯:০০ AM", activity: "স্পিচ থেরাপি শব্দ চর্চা", icon: "🗣️", color: "bg-teal-100 text-teal-800 border-teal-300", completed: false },
    { id: "3", time: "১১:০০ AM", activity: "সেন্সরি টাইম (হালকা সংগীত/দোলনা)", icon: "🎧", color: "bg-indigo-100 text-indigo-800 border-indigo-300", completed: false },
    { id: "4", time: "০৪:০০ PM", activity: "পাজল ও শেপ মেলানো খেলা", icon: "🧩", color: "bg-amber-100 text-amber-800 border-amber-300", completed: false }
  ]);

  const [customTime, setCustomTime] = useState("০৬:০০ PM");

  const addActivity = (preset: typeof presetActivities[0]) => {
    const newItem: ScheduleItem = {
      id: Date.now().toString(),
      time: customTime,
      activity: preset.activity,
      icon: preset.icon,
      color: preset.color,
      completed: false
    };
    setSchedule((prev) => [...prev, newItem]);
  };

  const removeItem = (id: string) => {
    setSchedule((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleCompleted = (id: string) => {
    setSchedule((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl my-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div>
          <span className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full uppercase tracking-wider">
            Autism Visual Routine
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">
            ভিজ্যুয়াল ডেইলি রুটিন জেনারেটর (পিকচার কার্ড প্ল্যানার)
          </h2>
          <p className="text-xs text-slate-500">
            অটিজম আক্রান্ত শিশুদের জন্য দৈনন্দিন কাজের সচিত্র কার্ডভিত্তিক রুটিন তৈরি ও প্রিন্ট করুন
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-md"
        >
          <span>🖨️ প্রিন্ট করুন / PDF সেভ করুন</span>
        </button>
      </div>

      {/* Preset Pickers */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-bold text-slate-700">১. সময় নির্বাচন ও কার্ড নির্বাচন করুন:</label>
          <input
            type="text"
            value={customTime}
            onChange={(e) => setCustomTime(e.target.value)}
            className="text-xs px-3 py-1.5 border border-slate-300 rounded-lg w-32 focus:ring-2 focus:ring-teal-500"
            placeholder="সময় লিখুন"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {presetActivities.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => addActivity(preset)}
              className={`p-3 rounded-2xl border text-left flex flex-col justify-between hover:scale-[1.02] transition shadow-sm ${preset.color}`}
            >
              <span className="text-2xl mb-1">{preset.icon}</span>
              <span className="text-xs font-bold leading-tight line-clamp-2">{preset.activity}</span>
              <span className="text-[10px] mt-2 font-semibold text-slate-600">+ যোগ করুন</span>
            </button>
          ))}
        </div>
      </div>

      {/* Visual Schedule Board */}
      <div>
        <h3 className="text-sm font-bold text-slate-800 mb-3">২. আপনার শিশুর আজকের ভিজ্যুয়াল কার্ড তালিকা:</h3>
        {schedule.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <p className="text-sm text-slate-500">উপরের কার্ডে ক্লিক করে রুটিন সাজান</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 print:grid-cols-2">
            {schedule.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border-2 relative transition flex flex-col justify-between ${item.color} ${
                  item.completed ? "opacity-60 grayscale-[40%]" : ""
                }`}
              >
                <button
                  onClick={() => removeItem(item.id)}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/80 text-rose-600 flex items-center justify-center text-xs font-bold hover:bg-rose-100 print:hidden"
                >
                  ✕
                </button>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white/90 text-slate-800 border border-slate-200 mb-2">
                    ⏱️ {item.time}
                  </span>
                  <div className="text-4xl my-2 text-center">{item.icon}</div>
                  <p className="text-sm font-extrabold text-slate-900 text-center leading-snug">
                    {item.activity}
                  </p>
                </div>
                <button
                  onClick={() => toggleCompleted(item.id)}
                  className={`mt-4 w-full py-1.5 rounded-xl text-xs font-bold border transition print:hidden ${
                    item.completed
                      ? "bg-slate-800 text-white border-slate-800"
                      : "bg-white text-slate-800 border-slate-300 hover:bg-white/80"
                  }`}
                >
                  {item.completed ? "✓ সম্পন্ন হয়েছে" : "সম্পন্ন হয়নি"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
