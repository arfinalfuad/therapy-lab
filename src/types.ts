export interface Doctor {
  id: string;
  name: string;
  title: string;
  degree: string;
  specialty: string;
  category: string;
  fee: number;
  experience: string;
  rating: number;
  reviewsCount: number;
  avatar: string;
  agoraRoomKey: string;
  isSensoryFriendly: boolean;
  availableSlots: string[];
  bio: string;
}

export interface CMSPage {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  heroHeading: string;
  heroSubtext: string;
  contentJson: string;
  isPublished: boolean;
}

export interface Booking {
  id: string;
  doctorName: string;
  patientName: string;
  phone: string;
  date: string;
  timeSlot: string;
  paymentMethod: string;
  amount: number;
  status: string;
  createdAt: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  activity: string;
  icon: string;
  color: string;
  completed: boolean;
}

export interface MchatQuestion {
  id: number;
  questionBn: string;
  questionEn: string;
  category: string;
}

export interface PixelConfig {
  metaPixelId: string;
  gtmId: string;
  tikTokPixelId: string;
  whatsappNumber: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface PatientUser {
  phone: string;
  name: string;
  email?: string;
  age?: string;
}

export interface TherapyPrescribed {
  name: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface MedicationPrescribed {
  name: string;
  dosage: string;
  duration: string;
  advice: string;
}

export interface DigitalPrescription {
  id: string;
  bookingId: string;
  patientName: string;
  patientPhone: string;
  patientAge: string;
  doctorName: string;
  doctorDegree: string;
  doctorSpecialty: string;
  date: string;
  diagnosis: string;
  therapies: TherapyPrescribed[];
  medications?: MedicationPrescribed[];
  generalAdvice: string;
  nextFollowUp: string;
  agoraRoomKey?: string;
}

