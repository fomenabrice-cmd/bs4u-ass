import { supabase } from '../lib/supabase';
import type {
  Announcement,
  EnrichedBusiness,
  EnrichedProduct,
  EnrichedService,
  EnrichedTalent,
  FaqItem,
  Favorite,
  InstitutionalContent,
  PricingTier,
  PublicProfileSummary,
  Review,
  SuccessStory,
} from '../shared/types';

export interface SelfUser {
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
  isVerifiedProfessional: boolean;
  roles: string[];
  isBs4uMember: boolean;
  badges: string[];
  membership: null;
}

export interface BootstrapPayload {
  products: EnrichedProduct[];
  services: EnrichedService[];
  talents: EnrichedTalent[];
  businesses: EnrichedBusiness[];
  publicProfiles: PublicProfileSummary[];
  announcements: Announcement[];
  successStories: SuccessStory[];
  pricingTiers: PricingTier[];
  faqItems: FaqItem[];
  institutionalContent: InstitutionalContent;
  reviews: Review[];
  favorites: Favorite[];
}

// ── auth token (kept in memory only) ────────────────────────
let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}
export function getAuthToken(): string | null {
  return inMemoryToken;
}

// ── helpers ──────────────────────────────────────────────────

function orgToPublicProfile(row: {
  id: string; org_name: string; org_city: string; org_logo: string | null;
}): PublicProfileSummary {
  return {
    id: row.id,
    fullName: row.org_name,
    location: row.org_city ?? '',
    avatarUrl: row.org_logo ?? undefined,
    bio: undefined,
    roles: ['business'],
    isBs4uMember: false,
    isVerifiedProfessional: false,
    badges: [],
    createdAt: new Date().toISOString(),
  };
}

function mapProduct(row: {
  id: string; name: string; description: string;
  unit_price: number; currency: string; image_url: string | null;
  created_at: string; updated_at: string;
  org_id: string; org_name: string; org_city: string; org_logo: string | null;
  category_name: string;
}): EnrichedProduct {
  return {
    id: row.id,
    sellerId: row.org_id,
    name: row.name,
    description: row.description,
    category: row.category_name,
    priceFcfa: row.unit_price,
    images: row.image_url ? [row.image_url] : [],
    condition: 'Neuf',
    isAvailable: true,
    location: row.org_city ?? '',
    status: 'active',
    isFeatured: false,
    isSponsored: false,
    viewsCount: 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    seller: orgToPublicProfile(row),
    businessName: row.org_name,
  };
}

function mapBusiness(row: {
  id: string; name: string; slug: string; type: string;
  city: string; phone: string; email: string; website: string | null;
  logo_url: string | null; created_at: string; products_count: number;
}): EnrichedBusiness {
  return {
    id: row.id,
    ownerId: row.id,
    slug: row.slug,
    name: row.name,
    logoUrl: row.logo_url ?? undefined,
    description: '',
    sector: row.type,
    address: '',
    location: row.city ?? '',
    phone: row.phone ?? '',
    email: row.email ?? '',
    website: row.website ?? undefined,
    socialLinks: {},
    gallery: [],
    teamMembers: [],
    isVerifiedBusiness: false,
    isPremiumShowcase: false,
    status: 'active',
    viewsCount: 0,
    createdAt: row.created_at,
    owner: {
      id: row.id,
      fullName: row.name,
      location: row.city ?? '',
      avatarUrl: row.logo_url ?? undefined,
      roles: ['business'],
      isBs4uMember: false,
      isVerifiedProfessional: false,
      badges: [],
      createdAt: row.created_at,
    },
    productsCount: row.products_count ?? 0,
    servicesCount: 0,
  };
}

function mapOffering(row: {
  id: string; offer_type: string; organization_id: string;
  title: string; description: string | null; category: string;
  price: number; currency: string; cover_url: string | null;
  duration_hours: number | null;
  created_at: string; org_name: string; org_city: string | null; org_logo: string | null;
}): EnrichedService {
  return {
    id: row.id,
    providerId: row.organization_id,
    name: row.title,
    description: row.description ?? '',
    category: row.category,
    images: row.cover_url ? [row.cover_url] : [],
    pricingMode: 'fixed',
    priceFcfa: row.price,
    interventionZone: '',
    modality: 'Les deux',
    availability: 'Disponible',
    deliveryDelay: '',
    status: 'active',
    isFeatured: false,
    isSponsored: false,
    viewsCount: 0,
    createdAt: row.created_at,
    updatedAt: row.created_at,
    provider: {
      id: row.organization_id,
      fullName: row.org_name,
      location: row.org_city ?? '',
      avatarUrl: row.org_logo ?? undefined,
      roles: ['business'],
      isBs4uMember: false,
      isVerifiedProfessional: false,
      badges: [],
      createdAt: row.created_at,
    },
    businessName: row.org_name,
    offerType: row.offer_type as 'training' | 'service',
    durationHours: row.duration_hours ?? undefined,
  };
}

// ── static fallbacks (used before discover tables are created) ──

const STATIC_PRICING: PricingTier[] = [
  { id: 'free',   name: 'Découverte',   audience: 'Visiteurs & curieux',              priceFcfa: 0,    periodLabel: 'Gratuit',    maxFreeListings: 0, features: ['Consulter tous les produits', 'Voir les profils publics', 'Contacter via formulaire'], isActive: true },
  { id: 'start',  name: 'Starter',      audience: 'Indépendants & auto-entrepreneurs', priceFcfa: 2500, periodLabel: 'par mois',   maxFreeListings: 3, features: ['3 annonces gratuites/mois', 'Badge Vendeur vérifié', 'Statistiques de vues', 'Support WhatsApp'], isActive: true },
  { id: 'pro',    name: 'Pro',          audience: 'PME & entreprises établies',         priceFcfa: 7500, periodLabel: 'par mois',   maxFreeListings: 10, features: ['10 annonces gratuites/mois', 'Vitrine entreprise complète', 'Mise en avant prioritaire', 'Rapports mensuels'], isActive: true },
  { id: 'member', name: 'BS4U Membre',  audience: 'Membres actifs de l\'association',   priceFcfa: 0,    periodLabel: 'inclus adhésion', maxFreeListings: 5, features: ['5 annonces incluses', 'Badge Membre BS4U', 'Accès événements réseau', 'Mentorat & formations'], isActive: true },
];

const STATIC_FAQ: FaqItem[] = [
  { id: '1', question: 'Qu\'est-ce que BS4U DISCOVER ?', answer: 'BS4U DISCOVER est la vitrine numérique de l\'association Business Starter For You. Elle permet à ses membres et partenaires de publier et découvrir des produits, services et profils de talents.', category: 'Général' },
  { id: '2', question: 'Comment publier une annonce ?',  answer: 'Créez votre compte, choisissez votre offre, puis cliquez sur « Publier une annonce ». Votre contenu est modéré sous 24h.', category: 'Publication' },
  { id: '3', question: 'Comment contacter un vendeur ?', answer: 'Chaque annonce affiche un bouton de contact. Selon la préférence du vendeur, vous pouvez le joindre par formulaire, WhatsApp ou téléphone.', category: 'Contact' },
  { id: '4', question: 'Les paiements sont-ils sécurisés ?', answer: 'BS4U DISCOVER facilite la mise en relation mais ne traite pas directement les paiements. Les transactions se font entre acheteur et vendeur.', category: 'Paiements' },
  { id: '5', question: 'Comment rejoindre l\'association BS4U ?', answer: 'Renseignez-vous via la section « Réseau BS4U » ou contactez-nous directement. L\'adhésion donne accès à des avantages exclusifs.', category: 'Association' },
];

const STATIC_INSTITUTIONAL: InstitutionalContent = {
  termsTitle: 'Conditions générales d\'utilisation — BS4U DISCOVER',
  termsBody: 'En utilisant BS4U DISCOVER, vous acceptez nos conditions d\'utilisation. La plateforme est réservée à des transactions légales entre membres et partenaires de l\'association Business Starter For You.',
  privacyTitle: 'Politique de confidentialité — BS4U DISCOVER',
  privacyBody: 'Vos données personnelles sont collectées pour le fonctionnement de la plateforme et ne sont pas vendues à des tiers. Vous pouvez exercer vos droits en contactant notre équipe.',
  associationIntro: 'Business Starter For You (BS4U) est une association camerounaise dédiée à l\'entrepreneuriat et au développement économique.',
  associationMission: 'Accompagner les porteurs de projets, connecter les entrepreneurs et valoriser les talents locaux à travers des outils numériques, des formations et un réseau actif.',
};

const STATIC_ANNOUNCEMENTS: Announcement[] = [
  { id: '1', title: 'Bienvenue sur BS4U DISCOVER', subtitle: 'La marketplace numérique de l\'association Business Starter For You', ctaLabel: 'Explorer', targetView: 'home', isActive: true, createdAt: new Date().toISOString() },
];

const STATIC_SUCCESS: SuccessStory[] = [
  { id: '1', memberUserId: '', memberName: 'Marie-Claire Atanga', businessName: 'Kora Énergie', sector: 'Énergie solaire', quote: 'BS4U DISCOVER a multiplié par 3 mes demandes de devis en un mois.', impactMetric: '+300 % de contacts entrants', location: 'Douala', publishedAt: new Date().toISOString() },
  { id: '2', memberUserId: '', memberName: 'Jean-Baptiste Fouda', businessName: 'JBF Tech Solutions', sector: 'Informatique & bureautique', quote: 'Ma vitrine BS4U m\'a permis de décrocher deux contrats corporate.', impactMetric: '2 contrats B2B signés', location: 'Yaoundé', publishedAt: new Date().toISOString() },
];

// ── API ──────────────────────────────────────────────────────

export const api = {
  async getBootstrap(): Promise<BootstrapPayload> {
    // Produits depuis la vue publique
    const { data: rawProducts, error: prodErr } = await supabase
      .from('v_discover_products')
      .select('*')
      .order('created_at', { ascending: false });

    if (prodErr) console.warn('[discover] products:', prodErr.message);

    // Entreprises depuis la vue publique
    const { data: rawBiz, error: bizErr } = await supabase
      .from('v_discover_businesses')
      .select('*')
      .order('name');

    if (bizErr) console.warn('[discover] businesses:', bizErr.message);

    // Profils publics
    const { data: rawProfiles, error: profErr } = await supabase
      .from('v_discover_public_profiles')
      .select('*');

    if (profErr) console.warn('[discover] profiles:', profErr.message);

    // Catalogue formations + services publiés (v_discover_offerings)
    const { data: rawOfferings, error: offErr } = await supabase
      .from('v_discover_offerings')
      .select('*')
      .order('created_at', { ascending: false });

    if (offErr) console.warn('[discover] offerings:', offErr.message);

    // Tables discover (créées par migration 059) — fallback si absentes
    const { data: rawAnn }     = await supabase.from('discover_announcements').select('*').eq('is_active', true);
    const { data: rawStories } = await supabase.from('discover_success_stories').select('*').order('published_at', { ascending: false });
    const { data: rawTiers }   = await supabase.from('discover_pricing_tiers').select('*').eq('is_active', true).order('sort_order');
    const { data: rawFaq }     = await supabase.from('discover_faq_items').select('*').order('sort_order');
    const { data: rawInst }    = await supabase.from('discover_institutional_content').select('*');

    // Favoris (si authentifié)
    const { data: { user } } = await supabase.auth.getUser();
    let favorites: Favorite[] = [];
    if (user) {
      const { data: rawFav } = await supabase
        .from('discover_favorites')
        .select('*')
        .eq('user_id', user.id);
      favorites = (rawFav ?? []).map((f) => ({
        id: f.id,
        userId: f.user_id,
        targetType: f.target_type,
        targetId: f.target_id,
        createdAt: f.created_at,
      }));
    }

    // Mapper institutionalContent depuis les lignes key/value
    const instMap = Object.fromEntries((rawInst ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));
    const institutionalContent: InstitutionalContent = rawInst?.length
      ? {
          termsTitle:         instMap['terms_title']          ?? STATIC_INSTITUTIONAL.termsTitle,
          termsBody:          instMap['terms_body']           ?? STATIC_INSTITUTIONAL.termsBody,
          privacyTitle:       instMap['privacy_title']        ?? STATIC_INSTITUTIONAL.privacyTitle,
          privacyBody:        instMap['privacy_body']         ?? STATIC_INSTITUTIONAL.privacyBody,
          associationIntro:   instMap['association_intro']    ?? STATIC_INSTITUTIONAL.associationIntro,
          associationMission: instMap['association_mission']  ?? STATIC_INSTITUTIONAL.associationMission,
        }
      : STATIC_INSTITUTIONAL;

    const products: EnrichedProduct[] = (rawProducts ?? []).map(mapProduct);
    const businesses: EnrichedBusiness[] = (rawBiz ?? []).map(mapBusiness);

    const publicProfiles: PublicProfileSummary[] = (rawProfiles ?? []).map((p: {
      id: string; full_name: string; avatar_url: string; city: string; bio: string; created_at: string;
    }) => ({
      id: p.id,
      fullName: p.full_name,
      location: p.city ?? '',
      avatarUrl: p.avatar_url || undefined,
      bio: p.bio || undefined,
      roles: ['client' as const],
      isBs4uMember: false,
      isVerifiedProfessional: false,
      badges: [],
      createdAt: p.created_at,
    }));

    const announcements: Announcement[] = rawAnn?.length
      ? rawAnn.map((a: { id: string; title: string; subtitle: string; cta_label: string; target_view: string; is_active: boolean; created_at: string }) => ({
          id: a.id, title: a.title, subtitle: a.subtitle,
          ctaLabel: a.cta_label, targetView: a.target_view,
          isActive: a.is_active, createdAt: a.created_at,
        }))
      : STATIC_ANNOUNCEMENTS;

    const successStories: SuccessStory[] = rawStories?.length
      ? rawStories.map((s: { id: string; member_user_id: string; member_name: string; business_name: string; sector: string; quote: string; impact_metric: string; location: string; image_url: string; published_at: string }) => ({
          id: s.id, memberUserId: s.member_user_id ?? '',
          memberName: s.member_name, businessName: s.business_name,
          sector: s.sector, quote: s.quote,
          impactMetric: s.impact_metric, location: s.location,
          imageUrl: s.image_url ?? undefined, publishedAt: s.published_at,
        }))
      : STATIC_SUCCESS;

    const pricingTiers: PricingTier[] = rawTiers?.length
      ? rawTiers.map((t: { id: string; name: string; audience: string; price_fcfa: number; period_label: string; max_free_listings: number; features: string[]; is_active: boolean }) => ({
          id: t.id, name: t.name, audience: t.audience,
          priceFcfa: t.price_fcfa, periodLabel: t.period_label,
          maxFreeListings: t.max_free_listings, features: t.features,
          isActive: t.is_active,
        }))
      : STATIC_PRICING;

    const faqItems: FaqItem[] = rawFaq?.length
      ? rawFaq.map((f: { id: string; question: string; answer: string; category: string }) => ({
          id: f.id, question: f.question, answer: f.answer, category: f.category,
        }))
      : STATIC_FAQ;

    return {
      products,
      services: (rawOfferings ?? []).map(mapOffering),
      talents: [],      // à implémenter avec les profils talents
      businesses,
      publicProfiles,
      announcements,
      successStories,
      pricingTiers,
      faqItems,
      institutionalContent,
      reviews: [],
      favorites,
    };
  },

  async toggleFavorite(
    targetType: 'product' | 'service' | 'talent' | 'business',
    targetId: string,
  ): Promise<{ favorites: Favorite[] }> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Non authentifié');

    // vérifier si déjà en favoris
    const { data: existing } = await supabase
      .from('discover_favorites')
      .select('id')
      .eq('user_id', user.id)
      .eq('target_type', targetType)
      .eq('target_id', targetId)
      .maybeSingle();

    if (existing) {
      await supabase.from('discover_favorites').delete().eq('id', existing.id);
    } else {
      await supabase.from('discover_favorites').insert({
        user_id: user.id, target_type: targetType, target_id: targetId,
      });
    }

    const { data: rawFav } = await supabase
      .from('discover_favorites')
      .select('*')
      .eq('user_id', user.id);

    const favorites: Favorite[] = (rawFav ?? []).map((f: { id: string; user_id: string; target_type: 'product' | 'service' | 'talent' | 'business'; target_id: string; created_at: string }) => ({
      id: f.id, userId: f.user_id,
      targetType: f.target_type, targetId: f.target_id,
      createdAt: f.created_at,
    }));

    return { favorites };
  },

  async getAdminStatus(): Promise<{ isClaimed: boolean; hasEnvPasscode: boolean }> {
    return { isClaimed: false, hasEnvPasscode: false };
  },

  async login(email: string, password: string): Promise<{ token: string; user: SelfUser; isAdmin: boolean }> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    const result = buildSelfUser(data.user);
    return { token: data.session?.access_token ?? '', ...result };
  },

  async register(params: {
    fullName: string; email: string; password: string; phone: string; location: string;
    roles?: string[]; wantsBs4uVerification?: boolean; membershipNumber?: string; acceptedTerms?: boolean;
  }): Promise<{ token: string; user: SelfUser; isAdmin: boolean }> {
    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: { data: { full_name: params.fullName, phone: params.phone, location: params.location } },
    });
    if (error) throw new Error(error.message);
    const result = buildSelfUser(data.user);
    return { token: data.session?.access_token ?? '', ...result };
  },

  async loginAdmin(_passcode: string): Promise<{ token: string }> {
    throw new Error('Administration via le tableau de bord BS4U Manager.');
  },

  async claimAdmin(_passcode: string): Promise<{ token: string }> {
    throw new Error('Administration via le tableau de bord BS4U Manager.');
  },

  async logout(): Promise<void> {
    await supabase.auth.signOut();
  },

  async getSelf(): Promise<SelfUser | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    return buildSelfUser(user).user;
  },

  // shortcut: view tracking not wired; add analytics table when needed
  async trackView(_type: string, _id: string): Promise<void> {},

  async enroll(params: {
    offerId: string;
    offerType: 'training' | 'service';
    idempotencyKey: string;
  }): Promise<{ reference: string }> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Connexion requise pour s\'inscrire.');

    // Validation backend : offre publiée + récupération du vrai prix et org
    const table = params.offerType === 'training' ? 'trainings' : 'service_offerings';
    const { data: offer, error: offerErr } = await supabase
      .from(table)
      .select('id, price, status, organization_id')
      .eq('id', params.offerId)
      .eq('status', 'published')
      .is('deleted_at', null)
      .maybeSingle();

    if (offerErr || !offer) throw new Error('Offre non disponible ou clôturée.');

    const { data, error } = await supabase
      .from('offer_enrollments')
      .insert({
        offer_id: params.offerId,
        offer_type: params.offerType,
        organization_id: (offer as any).organization_id,
        user_id: user.id,
        subscriber_name: (user.user_metadata?.['full_name'] as string) ?? '',
        subscriber_email: user.email ?? '',
        price_at_enrollment: (offer as any).price,
        currency: 'XAF',
        idempotency_key: params.idempotencyKey,
      })
      .select('reference')
      .single();

    if (error) {
      if (error.code === '23505') throw new Error('Inscription déjà enregistrée pour cette offre.');
      throw new Error(error.message);
    }

    return { reference: (data as any).reference as string };
  },

  async sendInquiry(_p: unknown): Promise<void> {
    throw new Error('Messagerie à venir dans une prochaine mise à jour.');
  },
  async requestQuote(_p: unknown): Promise<void> {
    throw new Error('Demande de devis à venir dans une prochaine mise à jour.');
  },
  async createReview(_p: unknown): Promise<void> {
    throw new Error('Avis à venir dans une prochaine mise à jour.');
  },
  async submitReport(_p: unknown): Promise<void> {
    throw new Error('Signalement à venir dans une prochaine mise à jour.');
  },
};

function buildSelfUser(user: { id: string; email?: string; user_metadata?: Record<string, unknown>; created_at?: string } | null): { user: SelfUser; isAdmin: boolean } {
  if (!user) throw new Error('Utilisateur introuvable');
  const meta = user.user_metadata ?? {};
  return {
    user: {
      id: user.id,
      fullName: (meta['full_name'] as string) ?? user.email ?? '',
      email: user.email ?? '',
      phone: (meta['phone'] as string) ?? '',
      location: (meta['location'] as string) ?? '',
      accountStatus: 'active',
      emailVerified: !!user.email,
      phoneVerified: false,
      acceptedTermsAt: user.created_at ?? new Date().toISOString(),
      createdAt: user.created_at ?? new Date().toISOString(),
      isVerifiedProfessional: false,
      roles: [],
      isBs4uMember: false,
      badges: [],
      membership: null,
    },
    isAdmin: false,
  };
}
