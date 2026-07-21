import React from "react";
import { Doctor } from "../types";

interface PrescriptionModalProps {
  doctor: Doctor;
  patientName: string;
  onClose: () => void;
}

export const PrescriptionModal: React.FC<PrescriptionModalProps> = ({ doctor, patientName, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-lg print:hidden"
        >
          ✕
        </button>

        {/* Prescription Header */}
        <div className="flex justify-between items-start border-b-2 border-teal-600 pb-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Therapy Lab</h2>
            <p className="text-xs text-teal-700 font-bold">অটিজম, স্পিচ ও শারীরিক রিহ্যাবিলিটেশন সেন্টার</p>
            <p className="text-[10px] text-slate-500">ঢাকা শাখা: বাড়ি ৩, রোড ১২, ধানমন্ডি, ঢাকা | ০৯৬৩৮-১০০১০০</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-mono bg-teal-50 border border-teal-200 px-3 py-1 rounded-full text-teal-800 font-bold">
              ডিজিটাল প্রেসক্রিপশন
            </span>
            <p className="text-[11px] text-slate-500 mt-1">তারিখ: {new Date().toLocaleDateString('bn-BD')}</p>
          </div>
        </div>

        {/* Doctor & Patient Info */}
        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-6 text-xs">
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">কনসালটেন্ট</p>
            <p className="font-bold text-slate-900 text-sm">{doctor.name}</p>
            <p className="text-slate-600 text-[11px]">{doctor.degree}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">রোগীর নাম</p>
            <p className="font-bold text-slate-900 text-sm">{patientName || "মোহাম্মদ সামিন"}</p>
            <p className="text-slate-600 text-[11px]">আইডি: TL-99218 • অনলাইন সেশন</p>
          </div>
        </div>

        {/* Clinical Observations & Prescribed Therapy Plan */}
        <div className="space-y-4 mb-6 text-xs">
          <div className="p-4 rounded-xl bg-teal-50/50 border border-teal-100">
            <h4 className="font-bold text-teal-900 text-sm mb-1">প্রাথমিক থেরাপিউটিক ডায়াগনোসিস</h4>
            <p className="text-slate-700 leading-relaxed">
              স্পিচ স্পেকট্রাম চ্যালেঞ্জ ও সেন্সরি প্রসেসিং ওভারলোড। প্রতিদিন রুটিনভিত্তিক ছবি দেখে শব্দ চর্চা ও ভিজ্যুয়াল শিডিউল অনুসরণ করা প্রয়োজন।
            </p>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-2">নির্দিষ্ট থেরাপি প্ল্যান ও গাইডলাইন (Rx)</h4>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-800 font-medium">
              <li>দৈনিক সকাল ও সন্ধ্যায় ১৫ মিনিট অডিও-ভিজ্যুয়াল স্পিচ কার্ড রিপিটেশন।</li>
              <li>সেন্সরি কামিং টেকনিক: তুলতুলে বালিশে দোল ও শান্ত মিউজিক সাপোর্ট (২০ মিনিট)।</li>
              <li>প্যারেন্টিং গাইডলাইন: স্ক্রিন টাইম সম্পূর্ণ পরিহার করতে হবে।</li>
              <li>পরবর্তী ফলো-আপ সেশন: আগামী ১৪ দিন পর।</li>
            </ol>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            বন্ধ করুন
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 shadow-md"
          >
            🖨️ প্রেসক্রিপশন প্রিন্ট / ডাউনলোড করুন
          </button>
        </div>
      </div>
    </div>
  );
};
