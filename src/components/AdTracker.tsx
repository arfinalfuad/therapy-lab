import React, { useEffect, useState } from "react";
import { PixelConfig } from "../types";

interface AdTrackerProps {
  pixelConfig: PixelConfig;
  lastEvent?: { name: string; data?: any } | null;
}

export const trackEvent = (eventName: string, data?: any) => {
  console.log(`[PIXEL TRACKER EVENT] Fired: ${eventName}`, data || {});
  
  // Simulated Meta Pixel
  if ((window as any).fbq) {
    (window as any).fbq('trackCustom', eventName, data);
  }
  // Simulated GTM / Google Ads
  if ((window as any).dataLayer) {
    (window as any).dataLayer.push({ event: eventName, ...data });
  }
  // Simulated TikTok Pixel
  if ((window as any).ttq) {
    (window as any).ttq.track(eventName, data);
  }

  // Dispatch custom window event for UI notification
  const customEvent = new CustomEvent('pixelEventFired', { detail: { eventName, data } });
  window.dispatchEvent(customEvent);
};

export const getWhatsAppAttributionUrl = (whatsappNumber: string, pageContext: string, userMessage?: string) => {
  const currentUrl = window.location.href;
  const text = `আসসালামু আলাইকুম! Therapy Lab ওয়েবসাইট থেকে তথ্য জানতে চাই।\n\n📌 পেজ: ${pageContext}\n🔗 লিংক: ${currentUrl}\n${userMessage ? `💬 বার্তা: ${userMessage}` : ''}`;
  const encodedText = encodeURIComponent(text);
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
};

export const AdTrackerComponent: React.FC<AdTrackerProps> = ({ pixelConfig }) => {
  const [logs, setLogs] = useState<Array<{ name: string; time: string; data: any }>>([]);

  useEffect(() => {
    const handlePixelEvent = (e: any) => {
      const { eventName, data } = e.detail;
      setLogs((prev) => [
        {
          name: eventName,
          time: new Date().toLocaleTimeString(),
          data: data || {}
        },
        ...prev.slice(0, 4)
      ]);
    };

    window.addEventListener('pixelEventFired', handlePixelEvent);
    return () => window.removeEventListener('pixelEventFired', handlePixelEvent);
  }, []);

  return (
    <div className="bg-slate-900 text-slate-200 text-xs p-3 rounded-2xl border border-slate-800 shadow-inner my-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <div className="flex items-center space-x-2 space-x-reverse">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-bold text-teal-400">অ্যাট্রিবিউশন ও ট্র্যাকিং পিক্সেল ইঞ্জিন</span>
        </div>
        <div className="flex items-center space-x-2 text-[10px] text-slate-400">
          <span>FB: {pixelConfig.metaPixelId}</span>
          <span>•</span>
          <span>GTM: {pixelConfig.gtmId}</span>
          <span>•</span>
          <span>TikTok: {pixelConfig.tikTokPixelId}</span>
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="text-slate-500 italic py-1">কোন পিক্সেল ইভেন্ট ফায়ার হয়নি। অ্যাপয়েন্টমেন্ট বা এসেসমেন্ট সম্পূর্ণ করুন...</div>
      ) : (
        <div className="space-y-1">
          {logs.map((log, idx) => (
            <div key={idx} className="flex items-center justify-between bg-slate-800/80 px-2 py-1 rounded text-[11px]">
              <span className="text-emerald-300 font-mono">⚡ {log.name}</span>
              <span className="text-slate-400">{log.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
