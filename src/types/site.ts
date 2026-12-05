export type EnquiryStatus = 'New' | 'In Progress' | 'Completed';
export type UserRole = 'admin' | 'user';

export interface WebsiteSettingsData {
  id: number;
  companyName: string;
  tagline: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  linkedinUrl: string;
  githubUrl: string;
  twitterUrl: string;
  footerCopyright: string;
  footerSummary: string;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface WhyUsReason {
  title: string;
  description: string;
}

export interface HeroHighlight {
  label: string;
  value: string;
}

export interface WebsiteContentSection {
  id: number;
  sectionKey: string;
  title: string;
  subtitle: string;
  body: string;
  ctaLabel: string;
  ctaLink: string;
  imageUrl: string;
  extraData: Record<string, unknown>;
  updatedAt: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  icon: string;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  sortOrder: number;
  isVisible: boolean;
}

export interface TechnologyItem {
  id: number;
  name: string;
  category: string;
  description: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface PublicSitePayload {
  settings: WebsiteSettingsData;
  content: Record<string, WebsiteContentSection>;
  services: ServiceItem[];
  technologies: TechnologyItem[];
}

export interface AuthUser {
  id: number;
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  authProvider: string;
  isActive: boolean;
}

export interface ContactEnquiryItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserItem {
  id: number;
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  authProvider: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  hasPendingReset?: boolean;
}

export interface MediaAssetItem {
  id: number;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  category: string;
  url: string;
  createdAt: string;
}

export interface AdminOverviewRecentUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  authProvider: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminOverviewData {
  totalEnquiries: number;
  newEnquiries: number;
  inProgressEnquiries: number;
  completedEnquiries: number;
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  standardUsers: number;
  adminUsers: number;
  googleUsers: number;
  emailUsers: number;
  totalServices: number;
  totalTechnologies: number;
  pendingPasswordResets: number;
  recentEnquiries: ContactEnquiryItem[];
  recentUsers: AdminOverviewRecentUser[];
}
