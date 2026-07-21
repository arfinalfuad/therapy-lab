import express from "express";
import path from "path";
import pkg from "agora-access-token";
import { createServer as createViteServer } from "vite";

const { RtcTokenBuilder, RtcRole } = pkg;

const app = express();
const PORT = 3000;

app.use(express.json());

// Memory Store for Doctors, CMS Pages, Bookings, and Marketing Configs
let doctors = [
  {
    id: "doc_ariana",
    name: "ডঃ আরিয়ানা রহমান",
    title: "সাইকিয়াট্রি ও সাইকোথেরাপি স্পেশালিস্ট",
    degree: "এমবিবিএস (ডিইউ), এফসিপিএস (সাইকিয়াট্রি), এমডি (মানসিক রোগ)",
    specialty: "psychotherapy",
    category: "অটিজম ও মানসিক স্বাস্থ্য",
    fee: 1200,
    experience: "১০+ বছর",
    rating: 4.9,
    reviewsCount: 142,
    avatar: "/src/assets/images/doctor_female_profile_1784660985189.jpg",
    agoraRoomKey: "room_ariana_live",
    isSensoryFriendly: true,
    availableSlots: ["বিকেল ৪:০০", "সন্ধ্যা ৫:৩০", "রাত ৮:০০"],
    bio: "অটিজম আক্রান্ত শিশু ও প্রাপ্তবয়স্কদের কগনিটিভ বিহেভিওরাল থেরাপি (CBT) এবং আচরণগত চিকিৎসায় ১০ বছরের বেশি অভিজ্ঞতা।"
  },
  {
    id: "doc_tanvir",
    name: "ডঃ তানভীর আহমেদ",
    title: "কনসালটেন্ট ফিজিওথেরাপি ও স্পোর্টস কেয়ার",
    degree: "বিপিটি (ডিইউ), এমপিটি (অর্থোপেডিকস, ইউকে), পিজিডি (স্পোর্টস)",
    specialty: "physiotherapy",
    category: "শারীরিক থেরাপি",
    fee: 1500,
    experience: "১২+ বছর",
    rating: 4.95,
    reviewsCount: 184,
    avatar: "/src/assets/images/doctor_male_profile_1784660999703.jpg",
    agoraRoomKey: "room_tanvir_live",
    isSensoryFriendly: true,
    availableSlots: ["সন্ধ্যা ৬:৩০", "রাত ৭:45"],
    bio: "মাসল স্প্যাজম, নিউরো ডিজঅর্ডার ও পেইন ম্যানেজমেন্টে আন্তর্জাতিক ডিগ্রিধারী জ্যেষ্ঠ থেরাপিস্ট।"
  },
  {
    id: "doc_sabiha",
    name: "ডঃ সাবিহা আক্তার",
    title: "স্পিচ ও ল্যাঙ্গুয়েজ থেরাপিস্ট (অটিজম কেয়ার)",
    degree: "বিএসসি (স্পিচ অ্যান্ড ল্যাঙ্গুয়েজ থেরাপি, সিআরপি), এমএস (ডিইউ)",
    specialty: "speech",
    category: "স্পিচ ও আচরণ রিহ্যাব",
    fee: 1000,
    experience: "৮+ বছর",
    rating: 4.85,
    reviewsCount: 96,
    avatar: "https://images.unsplash.com/photo-1594824813566-8885536551b8?w=800&auto=format&fit=crop&q=80",
    agoraRoomKey: "room_sabiha_speech",
    isSensoryFriendly: true,
    availableSlots: ["সকাল ১০:০০", "দুপুর ১২:৩০", "বিকেল ৩:০০"],
    bio: "শিশুদের দেরিতে কথা বলা, তোতলামি ও অটিজম আক্রান্ত শিশুদের কমিউনিকেশন ডেভেলপমেন্টে বিশেষ দক্ষ।"
  }
];

let cmsPages = [
  {
    slug: "autism-aba-therapy",
    title: "অটিজম এএবিএ (ABA) থেরাপি নির্দেশিকা",
    metaTitle: "Autism ABA Therapy Clinic Bangladesh | Therapy Lab",
    metaDescription: "বাংলাদেশের সেরা অটিজম ও আচরণগত থেরাপি সুবিধা। স্পেশালিস্ট সাইকোথেরাপিস্টদের পরামর্শ নিন।",
    heroHeading: "অটিজম শিশুদের জন্য বৈজ্ঞানিক এএবিএ (ABA) থেরাপি",
    heroSubtext: "সহানুভূতিশীল পরিবেশ ও উন্নত থেরাপিউটিক মেথডে আপনার সন্তানের সার্বিক বিকাশ সুনিশ্চিত করুন।",
    contentJson: JSON.stringify({
      sections: [
        { title: "এএবিএ থেরাপি কী?", text: "Applied Behavior Analysis (ABA) হলো অটিজম শিশুদের ভাষা, যোগাযোগ ও সামাজিক দক্ষতা বৃদ্ধির বৈজ্ঞানিক পদ্ধতি।" },
        { title: "আমাদের বিশেষ সুবিধা", text: "১. সেন্সরি ফ্রেন্ডলি থেরাপি রুম\n২. অভিজ্ঞ স্পিচ ও অকুপেশনাল থেরাপিস্ট\n৩. প্যারেন্টিং ট্রেনিং সেশন" }
      ]
    }),
    isPublished: true
  },
  {
    slug: "speech-delay-test",
    title: "শিশুর দেরিতে কথা বলার স্পিচ এসেসমেন্ট",
    metaTitle: "Child Speech Delay Assessment Bangladesh",
    metaDescription: "শিশুর কথা বলা দেরিতে হলে স্পিচ থেরাপিস্টের ফ্রি এসেসমেন্ট টেস্ট নিন।",
    heroHeading: "শিশুর স্পষ্ট কথা বলার নিশ্চিত সমাধান",
    heroSubtext: "দেরিতে কথা বলা বা উচ্চারণ স্পষ্ট না হওয়ার বিজ্ঞানসম্মত কারণ বিশ্লেষণ ও থেরাপি।",
    contentJson: JSON.stringify({
      sections: [
        { title: "কখন ডাক্তারের কাছে আসবেন?", text: "২ বছরের মধ্যে শব্দ উচ্চারণ না করা বা চোখের ইশারায় সাড়া না দেওয়া।" }
      ]
    }),
    isPublished: true
  }
];

let bookings: any[] = [
  {
    id: "BK-884920",
    doctorName: "ডঃ আরিয়ানা রহমান",
    patientName: "রোদোসী চৌধুরী (সন্তান: আয়ান)",
    phone: "01711223344",
    date: "২০২৬-০৭-১৫",
    timeSlot: "বিকাল ৪:০০",
    paymentMethod: "bKash",
    amount: 1200,
    status: "Completed",
    createdAt: "2026-07-14T10:00:00Z"
  },
  {
    id: "BK-991204",
    doctorName: "ডঃ সাবিহা আক্তার",
    patientName: "রোদোসী চৌধুরী (সন্তান: আয়ান)",
    phone: "01711223344",
    date: "২০২৬-০৭-২৫",
    timeSlot: "সন্ধ্যা ৬:৩০",
    paymentMethod: "Nagad",
    amount: 1000,
    status: "Confirmed",
    createdAt: "2026-07-20T14:30:00Z",
    agoraRoomKey: "room_sabiha_speech"
  },
  {
    id: "BK-772109",
    doctorName: "ডঃ তানভীর আহমেদ",
    patientName: "রোদোসী চৌধুরী (সন্তান: আয়ান)",
    phone: "01711223344",
    date: "২০২৬-০৬-১০",
    timeSlot: "রাত ৭:৪৫",
    paymentMethod: "bKash",
    amount: 1500,
    status: "Completed",
    createdAt: "2026-06-08T11:20:00Z"
  }
];

let prescriptions: any[] = [
  {
    id: "RX-884920",
    bookingId: "BK-884920",
    patientName: "আয়ান চৌধুরী (অভিভাবক: রোদোসী চৌধুরী)",
    patientPhone: "01711223344",
    patientAge: "৪ বছর ৬ মাস",
    doctorName: "ডঃ আরিয়ানা রহমান",
    doctorDegree: "এমবিবিএস (ডিইউ), এফসিপিএস (সাইকিয়াট্রি), এমডি (মানসিক রোগ)",
    doctorSpecialty: "অটিজম ও সাইকোথেরাপি স্পেশালিস্ট",
    date: "২০২৬-০৭-১৫",
    diagnosis: "অটিজম স্পেকট্রাম ডিজঅর্ডার (Mild ASD) ও সেন্সরি প্রসেসিং চ্যালেঞ্জ",
    therapies: [
      {
        name: "Applied Behavior Analysis (ABA) Therapy",
        frequency: "সপ্তাহে ৩ দিন (সোম, বুধ, শুক্র)",
        duration: "৪৫ মিনিট প্রতি সেশন",
        instructions: "পজিটিভ রিইনফোর্সমেন্ট টেকনিক ও আই-কন্টাক্ট আইসোলেশন ড্রিল অনুশীলন।"
      },
      {
        name: "Sensory Integration Therapy",
        frequency: "সপ্তাহে ২ দিন",
        duration: "৩০ মিনিট",
        instructions: "ভারী প্রোপরিওসেপ্টিভ ইনপুট ও সুইং এক্সারসাইজ হোম প্ল্যান।"
      }
    ],
    medications: [
      {
        name: "Multivitamin & Omega-3 Syrup",
        dosage: "৫ মি.লি. দিনে ১ বার",
        duration: "১ মাস",
        advice: "রাতের খাবারের পর সেব্য।"
      }
    ],
    generalAdvice: "১. ডিজিটাল স্ক্রিন (মোবাইল/টিভি) সম্পূর্ণ বন্ধ রাখুন।\n২. প্রতিদিন ১৫ মিনিট ভিজ্যুয়াল রুটিন কার্ড প্র্যাকটিস করান।\n৩. শব্দ সংবেদনশীলতা কমাতে শান্ত পরিবেশ বজায় রাখুন।",
    nextFollowUp: "২০২৬-০৮-১৫",
    agoraRoomKey: "room_ariana_live"
  },
  {
    id: "RX-772109",
    bookingId: "BK-772109",
    patientName: "আয়ান চৌধুরী",
    patientPhone: "01711223344",
    patientAge: "৪ বছর ৫ মাস",
    doctorName: "ডঃ তানভীর আহমেদ",
    doctorDegree: "বিপিটি (ডিইউ), এমপিটি (অর্থোপেডিকস, ইউকে)",
    doctorSpecialty: "কনসালটেন্ট ফিজিওথেরাপি ও স্পোর্টস কেয়ার",
    date: "২০২৬-০৬-১০",
    diagnosis: "মোটর টোন লোনেস ও ফাইন মোটর স্কিল ডিলে",
    therapies: [
      {
        name: "Pediatric Motor Skill Physiotherapy",
        frequency: "সপ্তাহে ২ দিন",
        duration: "৪০ মিনিট",
        instructions: "ব্যালেন্স বোর্ড ট্রেনিং ও ফিঙ্গার গ্রিপ স্ট্রেন্থেনিং।"
      }
    ],
    generalAdvice: "বাসায় নরম ক্লে (Playdough) দিয়ে হাতের পেশির ব্যায়াম করাবেন।",
    nextFollowUp: "২০২৬-০৭-১০"
  }
];

let pixelConfig = {
  metaPixelId: process.env.META_PIXEL_ID || "881234901238",
  gtmId: process.env.GTM_ID || "GTM-TLAB992",
  tikTokPixelId: process.env.TIKTOK_PIXEL_ID || "C99210984920",
  whatsappNumber: process.env.WHATSAPP_NUMBER || "+8801700123456"
};

let admins = [
  {
    id: "adm_1",
    email: "admin@therapylab.com",
    password: "admin",
    name: "প্রধান অ্যাডমিন কর্মকর্তা",
    role: "Super Admin"
  }
];

// --- AGORA RTC TOKEN GENERATOR ENDPOINT ---
app.post("/api/agora/token", (req, res) => {
  try {
    const { channelName, uid, role } = req.body;
    const appId = process.env.AGORA_APP_ID || "demo_agora_app_id_therapylab";
    const appCertificate = process.env.AGORA_APP_CERTIFICATE || "demo_app_certificate_therapylab";

    if (!channelName) {
      return res.status(400).json({ error: "Channel name is required" });
    }

    const rtcRole = role === "publisher" ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER;
    const expirationTimeInSeconds = 3600;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    let token = "";
    if (process.env.AGORA_APP_ID && process.env.AGORA_APP_CERTIFICATE) {
      token = RtcTokenBuilder.buildTokenWithUid(
        appId,
        appCertificate,
        channelName,
        uid || 0,
        rtcRole,
        privilegeExpiredTs
      );
    } else {
      // Simulated secure token for testing sandbox
      token = `demo_token_${channelName}_${Date.now()}`;
    }

    res.json({
      success: true,
      token,
      appId,
      channelName,
      uid: uid || 0,
      expiresIn: expirationTimeInSeconds
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- DOCTORS CRUD ENDPOINTS ---
app.get("/api/doctors", (req, res) => {
  res.json({ success: true, data: doctors });
});

app.post("/api/doctors", (req, res) => {
  const newDoctor = {
    id: `doc_${Date.now()}`,
    ...req.body
  };
  doctors.push(newDoctor);
  res.json({ success: true, data: newDoctor });
});

app.put("/api/doctors/:id", (req, res) => {
  const { id } = req.params;
  const index = doctors.findIndex(d => d.id === id);
  if (index !== -1) {
    doctors[index] = { ...doctors[index], ...req.body };
    res.json({ success: true, data: doctors[index] });
  } else {
    res.status(404).json({ success: false, error: "Doctor not found" });
  }
});

app.delete("/api/doctors/:id", (req, res) => {
  const { id } = req.params;
  doctors = doctors.filter(d => d.id !== id);
  res.json({ success: true, message: "Doctor deleted" });
});

// --- CMS PAGES CRUD ENDPOINTS ---
app.get("/api/pages", (req, res) => {
  res.json({ success: true, data: cmsPages });
});

app.get("/api/pages/:slug", (req, res) => {
  const page = cmsPages.find(p => p.slug === req.params.slug);
  if (page) {
    res.json({ success: true, data: page });
  } else {
    res.status(404).json({ success: false, error: "Page not found" });
  }
});

app.post("/api/pages", (req, res) => {
  const existingIndex = cmsPages.findIndex(p => p.slug === req.body.slug);
  if (existingIndex !== -1) {
    cmsPages[existingIndex] = { ...cmsPages[existingIndex], ...req.body, isPublished: true };
    res.json({ success: true, data: cmsPages[existingIndex] });
  } else {
    const newPage = {
      ...req.body,
      isPublished: true
    };
    cmsPages.push(newPage);
    res.json({ success: true, data: newPage });
  }
});

app.put("/api/pages/:slug", (req, res) => {
  const { slug } = req.params;
  const index = cmsPages.findIndex(p => p.slug === slug);
  if (index !== -1) {
    cmsPages[index] = { ...cmsPages[index], ...req.body };
    res.json({ success: true, data: cmsPages[index] });
  } else {
    res.status(404).json({ success: false, error: "Page not found" });
  }
});

app.delete("/api/pages/:slug", (req, res) => {
  const { slug } = req.params;
  cmsPages = cmsPages.filter(p => p.slug !== slug);
  res.json({ success: true, message: "Page deleted successfully" });
});

// --- M-CHAT AUTISM SCREENER ANALYSIS ENDPOINT ---
app.post("/api/mchat/submit", (req, res) => {
  const { answers, patientName, patientAgeMonths } = req.body;
  
  // Calculate M-CHAT score (Count of 'fail' responses)
  // For standard M-CHAT-R, fail answers indicate autism risk
  let failCount = 0;
  if (answers) {
    Object.values(answers).forEach((val: any) => {
      if (val === 'fail' || val === false || val === 'no') {
        failCount++;
      }
    });
  }

  let riskLevel = "Low Risk";
  let riskColor = "emerald";
  let recommendations = "";

  if (failCount >= 8) {
    riskLevel = "High Risk (উচ্চ ঝুঁকিপূর্ণ)";
    riskColor = "rose";
    recommendations = "অবিলম্বে একজন জ্যেষ্ঠ স্পেশালিস্ট চাইল্ড সাইকিয়াট্রিস্ট বা ডেভেলপমেন্টাল পেডিয়াট্রিশিয়ানের নিবিড় মূল্যায়ন আবশ্যক।";
  } else if (failCount >= 3) {
    riskLevel = "Medium Risk (মাঝারি ঝুঁকিপূর্ণ)";
    riskColor = "amber";
    recommendations = "স্পিচ থেরাপি ও সোশ্যাল ডেভেলপমেন্ট কাউন্সেলিং শুরু করার পরামর্শ দেওয়া হচ্ছে।";
  } else {
    riskLevel = "Low Risk (কম ঝুঁকিপূর্ণ)";
    riskColor = "teal";
    recommendations = "শিশুটির সাধারণ বিকাশ স্বাভাবিক রয়েছে। নিয়মিত বিকাশ পর্যবেক্ষণ বজায় রাখুন।";
  }

  // Find recommended specialists
  const recommendedDoctors = doctors.filter(d => d.specialty === 'psychotherapy' || d.specialty === 'speech');

  res.json({
    success: true,
    score: failCount,
    totalQuestions: 20,
    riskLevel,
    riskColor,
    recommendations,
    recommendedDoctors
  });
});

// --- BOOKINGS ENDPOINT ---
app.get("/api/bookings", (req, res) => {
  res.json({ success: true, data: bookings });
});

app.post("/api/bookings", (req, res) => {
  const booking = {
    id: `BK-${Math.floor(100000 + Math.random() * 900000)}`,
    createdAt: new Date().toISOString(),
    status: "Confirmed",
    ...req.body
  };
  bookings.push(booking);
  res.json({ success: true, data: booking });
});

// --- MARKETING PIXEL CONFIG ENDPOINT ---
app.get("/api/pixel/config", (req, res) => {
  res.json({ success: true, data: pixelConfig });
});

app.post("/api/pixel/config", (req, res) => {
  pixelConfig = { ...pixelConfig, ...req.body };
  res.json({ success: true, data: pixelConfig });
});

// --- ADMIN AUTH ENDPOINTS ---
app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: "ইমেইল এবং পাসওয়ার্ড প্রদান করুন" });
  }

  const found = admins.find(a => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password.trim());
  if (found) {
    const { password: _, ...adminData } = found;
    return res.json({ success: true, admin: adminData, message: "লগইন সফল হয়েছে!" });
  } else {
    return res.status(401).json({ success: false, error: "অবৈধ ইমেইল অথবা পাসওয়ার্ড!" });
  }
});

app.post("/api/admin/signup", (req, res) => {
  const { email, password, name, role } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ success: false, error: "সকল তথ্য সঠিকভাবে পূরণ করুন" });
  }

  const existing = admins.find(a => a.email.toLowerCase() === email.trim().toLowerCase());
  if (existing) {
    return res.status(400).json({ success: false, error: "এই ইমেইল দিয়ে ইতোমধ্যে একটি অ্যাডমিন অ্যাকাউন্ট রয়েছে!" });
  }

  const newAdmin = {
    id: `adm_${Date.now()}`,
    email: email.trim(),
    password: password.trim(),
    name: name.trim(),
    role: role || "Admin Officer"
  };

  admins.push(newAdmin);
  const { password: _, ...adminData } = newAdmin;
  return res.json({ success: true, admin: adminData, message: "নতুন অ্যাডমিন অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!" });
});

// --- PATIENT PORTAL ENDPOINTS ---
app.post("/api/patient/auth", (req, res) => {
  const { phone, name } = req.body;
  if (!phone || phone.trim().length < 6) {
    return res.status(400).json({ success: false, error: "সঠিক মোবাইল নম্বর প্রদান করুন।" });
  }

  const cleanPhone = phone.trim();
  // Find if patient already has bookings or prescription
  const patientBookings = bookings.filter(b => b.phone && b.phone.includes(cleanPhone));
  let matchedName = name || (patientBookings.length > 0 ? patientBookings[0].patientName : "পেশেন্ট / অভিভাবক");

  res.json({
    success: true,
    patient: {
      phone: cleanPhone,
      name: matchedName
    },
    message: "পেশেন্ট পোর্টালে সফলভাবে প্রবেশ করা হয়েছে!"
  });
});

app.get("/api/patient/bookings", (req, res) => {
  const phone = req.query.phone as string;
  if (!phone) {
    return res.json({ success: true, data: bookings });
  }
  const cleanPhone = phone.trim();
  const matched = bookings.filter(b => b.phone && b.phone.includes(cleanPhone));
  res.json({ success: true, data: matched });
});

app.get("/api/patient/prescriptions", (req, res) => {
  const phone = req.query.phone as string;
  if (!phone) {
    return res.json({ success: true, data: prescriptions });
  }
  const cleanPhone = phone.trim();
  const matched = prescriptions.filter(p => p.patientPhone && p.patientPhone.includes(cleanPhone));
  res.json({ success: true, data: matched });
});

// Vite Middleware & Static Server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Therapy Lab Fullstack Server running at http://localhost:${PORT}`);
  });
}

startServer();
