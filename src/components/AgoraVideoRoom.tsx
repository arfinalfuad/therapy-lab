import React, { useState, useEffect } from "react";
import { Doctor } from "../types";
import { trackEvent } from "./AdTracker";

interface AgoraVideoRoomProps {
  doctor: Doctor;
  channelName: string;
  onClose: () => void;
  onOpenPrescription: () => void;
}

export const AgoraVideoRoom: React.FC<AgoraVideoRoomProps> = ({
  doctor,
  channelName,
  onClose,
  onOpenPrescription
}) => {
  const [token, setToken] = useState<string | null>(null);
  const [isLoadingToken, setIsLoadingToken] = useState(true);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: doctor.name, text: "আসসালামু আলাইকুম! আমার কথা কি স্পষ্ট শোনা যাচ্ছে?", time: "10:00 AM" }
  ]);
  const [inputMsg, setInputMsg] = useState("");

  useEffect(() => {
    // Fetch Agora RTC token from backend
    const fetchAgoraToken = async () => {
      try {
        const res = await fetch("/api/agora/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channelName,
            uid: Math.floor(Math.random() * 10000),
            role: "publisher"
          })
        });
        const data = await res.json();
        if (data.success) {
          setToken(data.token);
          trackEvent("agoraCallJoined", { channelName, doctor: doctor.name });
        }
      } catch (err) {
        console.error("Agora token error:", err);
      } finally {
        setIsLoadingToken(false);
      }
    };

    fetchAgoraToken();

    // Call duration timer
    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [channelName, doctor.name]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      {
        sender: "রোগী (You)",
        text: inputMsg,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setInputMsg("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        
        {/* Header Bar */}
        <div className="bg-slate-900 border-b border-slate-800 p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="w-3 h-3 rounded-full bg-rose-500 animate-pulse"></span>
            <div>
              <h3 className="text-white font-bold text-sm sm:text-base flex items-center gap-2">
                লাইব কনসালটেশন চ্যানল: <span className="text-teal-400 font-mono">{channelName}</span>
              </h3>
              <p className="text-xs text-slate-400">{doctor.name} • {doctor.title}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="bg-slate-800 px-3 py-1.5 rounded-xl text-xs text-emerald-400 font-mono border border-slate-700">
              ⏱️ {formatTimer(callDuration)}
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white text-lg px-2"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Main Grid: Video Stream + Chat Panel */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 overflow-hidden">
          
          {/* Main Video Stream Container */}
          <div className="lg:col-span-2 relative bg-slate-950 flex items-center justify-center p-4 overflow-hidden">
            
            {/* Main Remote Video View (Doctor) */}
            <div className="w-full h-full rounded-2xl bg-slate-900 border border-slate-800 relative overflow-hidden flex flex-col items-center justify-center text-slate-400">
              {isLoadingToken ? (
                <div className="text-center">
                  <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                  <p className="text-xs text-slate-400">Agora RTC এনক্রিপ্টেড টোকেন কানেক্ট হচ্ছে...</p>
                </div>
              ) : (
                <div className="w-full h-full relative">
                  {/* Doctor Video Feed Simulation / Screen Sharing Overlay */}
                  <img
                    src={doctor.avatar}
                    alt={doctor.name}
                    className="w-full h-full object-cover filter brightness-95"
                  />

                  {/* Doctor Label Tag */}
                  <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-white text-xs font-semibold flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>{doctor.name} (লাইভ স্ট্রিম)</span>
                  </div>

                  {/* Live Screen Share Overlay Indicator */}
                  {isScreenSharing && (
                    <div className="absolute top-4 left-4 bg-amber-500/90 text-slate-950 text-xs font-bold px-3 py-1 rounded-lg">
                      🖥️ স্ক্রিন শেয়ারিং সক্রিয়
                    </div>
                  )}

                  {/* Patient Mini PIP Video */}
                  <div className="absolute top-4 right-4 w-32 h-44 bg-slate-900 border-2 border-teal-500 rounded-2xl overflow-hidden shadow-xl flex flex-col items-center justify-center text-xs text-slate-300">
                    {isCameraOff ? (
                      <div className="text-center p-2">
                        <span className="text-xl">📷</span>
                        <p className="text-[10px] text-slate-400 mt-1">ক্যামেরা অফ</p>
                      </div>
                    ) : (
                      <div className="w-full h-full bg-slate-800 flex items-center justify-center font-bold text-teal-400">
                        আপনার ভিডিও
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Video Control Bar */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md border border-slate-700 px-6 py-3 rounded-full flex items-center space-x-4 shadow-2xl">
              <button
                onClick={() => setIsMicMuted(!isMicMuted)}
                className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold transition ${
                  isMicMuted ? "bg-rose-600 text-white" : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                }`}
                title="মাইক্রোফোন মিউট / আনমিউট"
              >
                {isMicMuted ? "🔇" : "🎙️"}
              </button>

              <button
                onClick={() => setIsCameraOff(!isCameraOff)}
                className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold transition ${
                  isCameraOff ? "bg-rose-600 text-white" : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                }`}
                title="ক্যামেরা অন / অফ"
              >
                {isCameraOff ? "🚫" : "📹"}
              </button>

              <button
                onClick={() => setIsScreenSharing(!isScreenSharing)}
                className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold transition ${
                  isScreenSharing ? "bg-teal-600 text-white" : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                }`}
                title="স্ক্রিন শেয়ার"
              >
                💻
              </button>

              <button
                onClick={onOpenPrescription}
                className="px-4 py-2 rounded-full bg-teal-600 text-white text-xs font-bold hover:bg-teal-500 shadow-md"
              >
                📄 প্রেসক্রিপশন
              </button>

              <button
                onClick={onClose}
                className="w-11 h-11 rounded-full bg-rose-600 text-white flex items-center justify-center text-sm font-bold hover:bg-rose-700 transition"
                title="কল শেষ করুন"
              >
                📞
              </button>
            </div>
          </div>

          {/* Side Chat & Clinical Notes */}
          <div className="bg-slate-900 border-l border-slate-800 flex flex-col h-full overflow-hidden">
            <div className="p-3 border-b border-slate-800 font-bold text-xs text-slate-300">
              💬 লাইভ চ্যাট ও থেরাপিউটিক নোট
            </div>

            <div className="flex-1 p-3 overflow-y-auto space-y-3 custom-scrollbar text-xs">
              {chatMessages.map((msg, i) => (
                <div key={i} className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                  <div className="flex justify-between text-[10px] text-teal-400 font-semibold mb-1">
                    <span>{msg.sender}</span>
                    <span className="text-slate-500">{msg.time}</span>
                  </div>
                  <p className="text-slate-200">{msg.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                placeholder="এখানে বার্তা লিখুন..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
              <button
                type="submit"
                className="bg-teal-600 text-white px-3 py-2 rounded-xl text-xs font-bold hover:bg-teal-500"
              >
                পাঠান
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};
