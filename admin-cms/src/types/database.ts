export type LanguageCode = 'AZ' | 'RU' | 'EN';
export type NewsCategory = 'Xəbər' | 'Elan' | 'Tədbir';
export type AdmissionStatus = 'Aktiv' | 'Arxiv' | 'Qaralama';
export type ContactStatus = 'pending' | 'accepted' | 'replied' | 'rejected';
export type UserRole = 'superadmin' | 'editor';
export type GalleryCategory = 'events' | 'exam' | 'rooms' | 'study';
export type GalleryMediaType = 'image' | 'video';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  updated_at?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  category: NewsCategory;
  language: LanguageCode;
  date: string;
  is_published: boolean;
  created_at: string;
  updated_at?: string;
}

export interface LibraryItem {
  id: string;
  title: string;
  author: string;
  subject: string;
  file_url: string;
  cover_url: string | null;
  language: LanguageCode;
  is_published: boolean;
  created_at: string;
  updated_at?: string;
}

export interface MemorandumItem {
  id: string;
  partner_name: string;
  description: string;
  doc_url: string | null;
  sign_date: string;
  logo_url: string | null;
  language: LanguageCode;
  is_published: boolean;
  created_at: string;
  updated_at?: string;
}

export interface InternshipItem {
  id: string;
  enterprise_name: string;
  specialty: string;
  student_count: number;
  details: string;
  doc_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at?: string;
}

export interface AdmissionSpecialty {
  code: string;
  name: string;
  quota: number;
  tuition?: string;
}

export interface AdmissionItem {
  id: string;
  year: string;
  quota_info: string;
  admission_rules_pdf: string | null;
  specialty_list: AdmissionSpecialty[];
  status: AdmissionStatus;
  created_at: string;
  updated_at?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  media_type: GalleryMediaType;
  media_url: string;
  poster_url: string | null;
  badge: string | null;
  language: LanguageCode;
  event_date: string;
  is_published: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  sender_name: string;
  email: string;
  phone: string | null;
  message: string;
  is_read: boolean;
  tracking_code?: string | null;
  department?: string | null;
  status?: ContactStatus;
  admin_reply?: string | null;
  replied_at?: string | null;
  updated_at?: string;
  created_at: string;
}

export type CmsTableName =
  | 'profiles'
  | 'news'
  | 'library'
  | 'memorandums'
  | 'internships'
  | 'admissions'
  | 'gallery_items'
  | 'contact_messages';

export interface ConnectionHealthResult {
  configured: boolean;
  authOk: boolean;
  dbOk: boolean;
  dbLatencyMs: number | null;
  galleryTableOk: boolean;
  realtimeReady: boolean;
  imagesBucketOk: boolean;
  documentsBucketOk: boolean;
  checkedAt: string;
  errorMessage: string | null;
}

export interface DashboardMetrics {
  newsCount: number;
  newsRecentCount: number;
  libraryCount: number;
  libraryActiveCount: number;
  memorandumsCount: number;
  internshipsCount: number;
  admissionsCount: number;
  galleryCount: number;
  unreadMessagesCount: number;
  totalMessagesCount: number;
}

export interface ActivityFeedItem {
  id: string;
  module: 'Xəbərlər' | 'Kitabxana' | 'Memorandumlar' | 'Təcrübə' | 'Qalereya';
  title: string;
  statusLabel: string;
  isPublished: boolean;
  createdAt: string;
  route: string;
}
