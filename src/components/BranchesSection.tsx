import React from "react";
import { getWhatsAppAttributionUrl } from "./AdTracker";

interface BranchesSectionProps {
  whatsappNumber: string;
}

export const BranchesSection: React.FC<BranchesSectionProps> = ({ whatsappNumber }) => {
  const branches = [
    {
      id: "dhaka",
      name: "ঢাকা সেন্সরি কেয়ার শাখা (ধানমন্ডি)",
      address: "বাড়ি ৩, রোড ১২, ধানমন্ডি, ঢাকা ১২০৯",
      phone: "+৮৮০১৭০০১২৩৪৫৬",
      sensoryFriendlySlots: "সকাল ১০:০০ - দুপুর ১২:০০ (লো-নয়েজ ও সেন্সরি কামিং লাইটিং)",
      googleMapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.9024424301323!2d90.3753232!3d23.7508082!2m3!1f0!1f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755b8b33cff1f03%3A0x808544a0e980a068!2sDhanmondi%2C%20Dhaka!5e0!3m2!1sen!2sbd!4v1680000000000!5m2!1sen!2sbd"
    },
    {
      id: "chattogram",
      name: "চট্টগ্রাম রিহ্যাব অ্যান্ড অটিজম শাখা",
      address: "জিইসি মোড়, সিডিএ এভিনিউ, চট্টগ্রাম",
      phone: "+৮৮০১৭০০৯৮৭৬৫৪",
      sensoryFriendlySlots: "বিকেল ৩:০০ - বিকেল ৫:০০ (কম ভিড় ও স্পেশাল কেয়ার)",
      googleMapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3689.8568853112023!2d91.8213!3d22.3569!2m3!1f0!1f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30acd8a640000001%3A0x28639250!2sGEC%20Circle%2C%20Chattogram!5e0!3m2!1sen!2sbd!4v1680000000000!5m2!1sen!2sbd"
    }
  ];

  return (
    <div className="my-12">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full uppercase tracking-wider">
          Sensory Friendly Clinics
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
          আমাদের ফিজিক্যাল ব্রাঞ্চ ও সেন্সরি-ফ্রেন্ডলি স্লট
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          অটিজম ও স্পর্শকাতর শিশুদের জন্য নির্মিত আন্তর্জাতিক মানের লো-নয়েজ ও শান্ত থেরাপি সেন্টার
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
        {branches.map((b) => (
          <div key={b.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2 text-teal-700 font-bold text-sm mb-2">
                <span>📍</span>
                <h3>{b.name}</h3>
              </div>
              <p className="text-xs text-slate-600 mb-3">{b.address}</p>
              
              <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-100 text-xs mb-4">
                <span className="font-bold text-teal-900 block mb-0.5">🌿 সেন্সরি-ফ্রেন্ডলি বিশেষ সময়সূচি:</span>
                <span className="text-slate-700">{b.sensoryFriendlySlots}</span>
              </div>

              <div className="w-full h-44 rounded-2xl overflow-hidden border border-slate-200 mb-4 bg-slate-100">
                <iframe
                  title={b.name}
                  src={b.googleMapEmbed}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                ></iframe>
              </div>
            </div>

            <div className="flex gap-2">
              <a
                href={getWhatsAppAttributionUrl(whatsappNumber, b.name, `ব্রাঞ্চ পরিদর্শনের সময়সূচি জানতে চাই`)}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs text-center hover:bg-emerald-700 transition flex items-center justify-center space-x-1"
              >
                <span>💬 হোয়াটসঅ্যাপে লোকেশন ও ইনফো নিন</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
