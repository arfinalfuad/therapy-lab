import React, { useState } from "react";
import { Doctor } from "../types";
import { trackEvent } from "./AdTracker";

interface PaymentModalProps {
  doctor: Doctor;
  patientName: string;
  phone: string;
  selectedSlot: string;
  onSuccess: (bookingData: any) => void;
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  doctor,
  patientName,
  phone,
  selectedSlot,
  onSuccess,
  onClose
}) => {
  const [selectedGateway, setSelectedGateway] = useState<"bkash" | "nagad" | "rocket" | "card">("bkash");
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayNow = async () => {
    setIsProcessing(true);
    try {
      const bookingPayload = {
        doctorName: doctor.name,
        patientName: patientName || "রোগী",
        phone: phone || "01700000000",
        date: new Date().toISOString().split('T')[0],
        timeSlot: selectedSlot || "সন্ধ্যা ৬:০০",
        paymentMethod: selectedGateway.toUpperCase(),
        amount: doctor.fee
      };

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload)
      });
      const data = await res.json();

      if (data.success) {
        trackEvent("onPaymentSuccess", {
          amount: doctor.fee,
          method: selectedGateway,
          bookingId: data.data.id
        });
        trackEvent("onAppointmentBooked", {
          doctor: doctor.name,
          slot: selectedSlot
        });

        alert("SSLCommerz পেমেন্ট সফল হয়েছে! লাইভ ভিডিও কনসালটেশনে রিডাইরেক্ট করা হচ্ছে...");
        onSuccess(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-lg"
        >
          ✕
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-lg">
            💳
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">SSLCommerz সিকিউর পেমেন্ট গেটওয়ে</h3>
            <p className="text-xs text-slate-500">Therapy Lab ডিজিটাল ফি পরিশোধ</p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-4 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-slate-500">স্পেশালিস্ট:</span>
            <span className="font-bold text-slate-800">{doctor.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">রোগীর নাম:</span>
            <span className="font-semibold text-slate-800">{patientName || "নট প্রোভাইডেড"}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold text-sm text-teal-800">
            <span>মোট সেশন ফি:</span>
            <span>৳{doctor.fee} BDT</span>
          </div>
        </div>

        {/* Payment Options */}
        <div className="space-y-2 mb-6">
          <label className="block text-xs font-bold text-slate-700">পেমেন্ট মেথড নির্বাচন করুন:</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedGateway("bkash")}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between transition ${
                selectedGateway === "bkash" ? "bg-pink-50 border-pink-500 text-pink-700" : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              <span>bKash (বিকাশ)</span>
              <span>💗</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedGateway("nagad")}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between transition ${
                selectedGateway === "nagad" ? "bg-orange-50 border-orange-500 text-orange-700" : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              <span>Nagad (নগদ)</span>
              <span>🟠</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedGateway("rocket")}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between transition ${
                selectedGateway === "rocket" ? "bg-purple-50 border-purple-500 text-purple-700" : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              <span>Rocket (রকেট)</span>
              <span>🚀</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedGateway("card")}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between transition ${
                selectedGateway === "card" ? "bg-slate-100 border-slate-800 text-slate-900" : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              <span>VISA / Master</span>
              <span>💳</span>
            </button>
          </div>
        </div>

        <button
          onClick={handlePayNow}
          disabled={isProcessing}
          className="w-full py-3.5 rounded-2xl bg-teal-600 text-white font-bold text-sm hover:bg-teal-700 shadow-xl transition flex items-center justify-center space-x-2"
        >
          {isProcessing ? (
            <span>পেমেন্ট প্রসেস হচ্ছে...</span>
          ) : (
            <span>৳{doctor.fee} পরিশোধ করুন ও সেশনে যুক্ত হোন</span>
          )}
        </button>
      </div>
    </div>
  );
};
