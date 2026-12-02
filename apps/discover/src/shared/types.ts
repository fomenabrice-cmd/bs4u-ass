export type UserRoleType =
  | 'visitor'
  | 'client'
  | 'seller'
  | 'provider'
  | 'talent'
  | 'business'
  | 'bs4u_member'
  | 'admin';

export type ListingStatus = 'pending' | 'active' | 'suspended' | 'rejected';

export type BadgeType =
  | 'Membre BS4U'
  | 'Professionnel vérifié'
  | 'Entreprise vérifiée'
  | 'Talent recommandé'
  | 'Annonce mise en avant';

export type ProductCondition = 'Neuf' | 'Occasion' | 'Reconditionné';

export type ServiceModality = 'En ligne' | 'Sur place' | 'Les deux';

export type CollaborationType =
  | 'Emploi'
  | 'Mission ponctuelle'
  | 'Freelance'
  | 'Stage'
  | 'Partenariat'
  | 'Sous-traitance'
  | 'Collaboration professionnelle';

export type AvailabilityStatus = 'Disponible' | 'Sous 48h' | 'Sur rendez-vous' | 'Indisponible';

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  whatsapp?: string;
  location: string;
  avatarUrl?: string;
  bio?: string;
  accountStatus: 'active' | 'suspended' | 'blocked';
  emailVerified: boolean;
  phoneVerified: boolean;
  acceptedTermsAt: string;
  createdAt: string;
}

export interface PublicProfileSummary {
  id: string;
  fullName: string;
  location: string;
  avatarUrl?: string;
  bio?: string;
  roles: UserRoleType[];
  isBs4uMember: boolean;
  isVerifiedProfessional: boolean;
  badges: BadgeType[];
  createdAt: string;
}

export interface UserRole {
  id: string;
  userId: string;
  role: UserRoleType;
  assignedBy?: string;
  createdAt: string;
}

export interface Bs4uMembership {
  id: string;
  userId: string;
  membershipNumber: string;
  status: 'pending' | 'verified' | 'revoked';
  joinedYear: number;
  chapter: string;
  isFeatured: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  notes?: string;
}

export interface MarketplaceCategory {
  id: string;
  type: 'product' | 'service' | 'talent';
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  alt: string;
  orderIndex: number;
}

export interface Product {
  id: string;
  sellerId: string;
  businessId?: string;
  name: string;
  description: string;
  category: string;
  priceFcfa: number;
  promoPriceFcfa?: number;
  images: string[];
  condition: ProductCondition;
  isAvailable: boolean;
  stockQuantity?: number;
  location: string;
  contactPhone?: string;
  contactWhatsapp?: string;
  status: ListingStatus;
  isFeatured: boolean;
  isSponsored: boolean;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceImage {
  id: string;
  serviceId: string;
  url: string;
  caption?: string;
}

export interface Service {
  id: string;
  providerId: string;
  businessId?: string;
  name: string;
  description: string;
  category: string;
  images: string[];
  pricingMode: 'fixed' | 'quote';
  priceFcfa?: number;
  interventionZone: string;
  modality: ServiceModality;
  availability: AvailabilityStatus;
  deliveryDelay: string;
  contactPhone?: string;
  contactWhatsapp?: string;
  status: ListingStatus;
  isFeatured: boolean;
  isSponsored: boolean;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TalentSkill {
  id: string;
  talentId: string;
  name: string;
  level: 'Intermédiaire' | 'Confirmé' | 'Expert';
}

export interface TalentPortfolio {
  id: string;
  talentId: string;
  title: string;
  description: string;
  imageUrl?: string;
  year: string;
}

export interface TalentProfile {
  id: string;
  userId: string;
  displayName: string;
  profession: string;
  presentation: string;
  skills: string[];
  yearsExperience: number;
  education: string;
  achievements: string[];
  portfolio: TalentPortfolio[];
  avatarUrl?: string;
  location: string;
  availability: AvailabilityStatus;
  collaborationTypes: CollaborationType[];
  hourlyOrProjectRateFcfa?: number;
  rateLabel?: string;
  contactProtected: boolean;
  isRecommended: boolean;
  status: ListingStatus;
  viewsCount: number;
  createdAt: string;
}

export interface BusinessMember {
  id: string;
  businessId: string;
  name: string;
  roleTitle: string;
  avatarUrl?: string;
}

export interface Business {
  id: string;
  ownerId: string;
  slug: string;
  name: string;
  logoUrl?: string;
  description: string;
  sector: string;
  address: string;
  location: string;
  phone: string;
  whatsapp?: string;
  email: string;
  website?: string;
  socialLinks: {
    linkedin?: string;
    facebook?: string;
    instagram?: string;
  };
  gallery: string[];
  teamMembers: BusinessMember[];
  isVerifiedBusiness: boolean;
  isPremiumShowcase: boolean;
  status: ListingStatus;
  viewsCount: number;
  createdAt: string;
}

export interface Favorite {
  id: string;
  userId: string;
  targetType: 'product' | 'service' | 'talent' | 'business';
  targetId: string;
  createdAt: string;
}

export interface Inquiry {
  id: string;
  senderId?: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  recipientUserId: string;
  targetType: 'product' | 'service' | 'talent' | 'business';
  targetId: string;
  targetTitle: string;
  channel: 'form' | 'whatsapp' | 'phone';
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAt: string;
}

export interface Quote {
  id: string;
  requesterId?: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone: string;
  providerId: string;
  serviceId: string;
  serviceTitle: string;
  projectDetails: string;
  budgetFcfa?: number;
  desiredTimeline: string;
  status: 'pending' | 'quoted' | 'accepted' | 'declined';
  providerResponse?: string;
  quotedAmountFcfa?: number;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  subject: string;
  targetType?: 'product' | 'service' | 'talent' | 'business';
  targetId?: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface Review {
  id: string;
  authorId: string;
  authorName: string;
  targetType: 'product' | 'service' | 'talent' | 'business';
  targetId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetView: string;
  isActive: boolean;
  createdAt: string;
}

export interface Promotion {
  id: string;
  targetType: 'product' | 'service' | 'talent' | 'business';
  targetId: string;
  ownerId: string;
  planName: string;
  priceFcfa: number;
  paymentMethod: 'MTN Mobile Money' | 'Orange Money' | 'Gratuit / Promo';
  status: 'active' | 'expired' | 'pending';
  startsAt: string;
  endsAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  tierId: string;
  tierName: string;
  priceFcfa: number;
  billingCycle: 'Mensuel' | 'Annuel';
  paymentProvider: 'Gratuit' | 'MTN Mobile Money' | 'Orange Money';
  status: 'active' | 'pending' | 'cancelled';
  startedAt: string;
}

export interface PricingTier {
  id: string;
  name: string;
  audience: string;
  priceFcfa: number;
  periodLabel: string;
  maxFreeListings: number;
  features: string[];
  isActive: boolean;
}

export interface Report {
  id: string;
  reporterId?: string;
  reporterEmail?: string;
  targetType: 'product' | 'service' | 'talent' | 'business' | 'user';
  targetId: string;
  targetLabel: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  resolutionNote?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'inquiry' | 'quote' | 'moderation' | 'bs4u' | 'message';
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorLabel: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface SuccessStory {
  id: string;
  memberUserId: string;
  memberName: string;
  businessName: string;
  sector: string;
  quote: string;
  impactMetric: string;
  location: string;
  imageUrl?: string;
  publishedAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface InstitutionalContent {
  termsTitle: string;
  termsBody: string;
  privacyTitle: string;
  privacyBody: string;
  associationIntro: string;
  associationMission: string;
}

export interface EnrichedProduct extends Product {
  seller: PublicProfileSummary;
  businessName?: string;
}

export interface EnrichedService extends Service {
  provider: PublicProfileSummary;
  businessName?: string;
  offerType?: 'training' | 'service';
  durationHours?: number;
}

export interface EnrichedTalent extends TalentProfile {
  profile: PublicProfileSummary;
}

export interface EnrichedBusiness extends Business {
  owner: PublicProfileSummary;
  productsCount: number;
  servicesCount: number;
}
