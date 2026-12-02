import {
  PRODUCT_CATEGORIES,
  SERVICE_CATEGORIES,
  TALENT_PROFESSIONS,
} from './constants';
import type {
  BadgeType,
  Bs4uMembership,
  EnrichedBusiness,
  EnrichedProduct,
  EnrichedService,
  EnrichedTalent,
  ProductCondition,
  ServiceModality,
  UserRoleType,
} from './types';

export type CategoryCarouselPillar = 'products' | 'services' | 'talents';

export interface CategoryCarouselItem {
  id: string;
  name: string;
  pillar: CategoryCarouselPillar;
  pillarLabel: 'Produits' | 'Services' | 'Talents';
  count: number;
}

export function buildCategoryCarouselItems(params: {
  products: EnrichedProduct[];
  services: EnrichedService[];
  talents: EnrichedTalent[];
}): CategoryCarouselItem[] {
  const productItems: CategoryCarouselItem[] = PRODUCT_CATEGORIES.map((name) => ({
    id: `products:${name}`,
    name,
    pillar: 'products',
    pillarLabel: 'Produits',
    count: params.products.filter((p) => p.status === 'active' && p.category === name).length,
  }));

  const serviceItems: CategoryCarouselItem[] = SERVICE_CATEGORIES.map((name) => ({
    id: `services:${name}`,
    name,
    pillar: 'services',
    pillarLabel: 'Services',
    count: params.services.filter((s) => s.status === 'active' && s.category === name).length,
  }));

  const talentItems: CategoryCarouselItem[] = TALENT_PROFESSIONS.map((name) => {
    const q = name.toLowerCase();
    return {
      id: `talents:${name}`,
      name,
      pillar: 'talents',
      pillarLabel: 'Talents',
      count: params.talents.filter(
        (t) =>
          t.status === 'active' &&
          (t.profession.toLowerCase().includes(q) ||
            t.skills.some((sk) => sk.toLowerCase().includes(q)))
      ).length,
    };
  });

  // Sort each pillar with active items first, then interleave round-robin so all 3 axes appear early
  const sortByCount = (list: CategoryCarouselItem[]) =>
    [...list].sort((a, b) => b.count - a.count);

  const pSorted = sortByCount(productItems);
  const sSorted = sortByCount(serviceItems);
  const tSorted = sortByCount(talentItems);

  const interleaved: CategoryCarouselItem[] = [];
  const maxLen = Math.max(pSorted.length, sSorted.length, tSorted.length);
  for (let i = 0; i < maxLen; i++) {
    if (pSorted[i]) interleaved.push(pSorted[i]);
    if (sSorted[i]) interleaved.push(sSorted[i]);
    if (tSorted[i]) interleaved.push(tSorted[i]);
  }
  return interleaved;
}

export function formatFCFA(amount?: number | null): string {
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return 'Sur devis';
  }
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} FCFA`;
}

export function calculateDiscountPercent(originalPrice: number, promoPrice?: number): number {
  if (!promoPrice || promoPrice <= 0 || promoPrice >= originalPrice || originalPrice <= 0) {
    return 0;
  }
  return Math.round(((originalPrice - promoPrice) / originalPrice) * 100);
}

/**
 * Enforces BS4U governance invariant:
 * - A verified BS4U membership grants "Membre BS4U", NEVER automatically "Professionnel vérifié".
 * - Non-members NEVER receive "Membre BS4U".
 */
export function computeUserBadges(params: {
  roles: UserRoleType[];
  membership?: Bs4uMembership | null;
  isVerifiedProfessional: boolean;
  isRecommendedTalent?: boolean;
  hasVerifiedBusiness?: boolean;
}): BadgeType[] {
  const badges: BadgeType[] = [];

  if (params.membership && params.membership.status === 'verified') {
    badges.push('Membre BS4U');
  }

  if (params.isVerifiedProfessional) {
    badges.push('Professionnel vérifié');
  }

  if (params.hasVerifiedBusiness) {
    badges.push('Entreprise vérifiée');
  }

  if (params.isRecommendedTalent) {
    badges.push('Talent recommandé');
  }

  return badges;
}

export interface ProductFilterCriteria {
  query?: string;
  category?: string;
  condition?: ProductCondition | '';
  location?: string;
  bs4uOnly?: boolean;
  sortBy?: 'recent' | 'price_asc' | 'price_desc';
}

export function filterAndSortProducts(
  products: EnrichedProduct[],
  criteria: ProductFilterCriteria
): EnrichedProduct[] {
  const q = (criteria.query || '').trim().toLowerCase();
  const filtered = products.filter((item) => {
    if (item.status !== 'active') return false;
    if (criteria.category && item.category !== criteria.category) return false;
    if (criteria.condition && item.condition !== criteria.condition) return false;
    if (criteria.location && item.location !== criteria.location) return false;
    if (criteria.bs4uOnly && !item.seller.isBs4uMember) return false;
    if (q) {
      const haystack = `${item.name} ${item.description} ${item.category} ${item.location} ${item.seller.fullName}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (criteria.sortBy === 'price_asc') {
      const pa = a.promoPriceFcfa && a.promoPriceFcfa > 0 ? a.promoPriceFcfa : a.priceFcfa;
      const pb = b.promoPriceFcfa && b.promoPriceFcfa > 0 ? b.promoPriceFcfa : b.priceFcfa;
      return pa - pb;
    }
    if (criteria.sortBy === 'price_desc') {
      const pa = a.promoPriceFcfa && a.promoPriceFcfa > 0 ? a.promoPriceFcfa : a.priceFcfa;
      const pb = b.promoPriceFcfa && b.promoPriceFcfa > 0 ? b.promoPriceFcfa : b.priceFcfa;
      return pb - pa;
    }
    // Default recent, prioritizing sponsored/featured slightly only when no explicit price sort
    if (a.isSponsored !== b.isSponsored) return a.isSponsored ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export interface ServiceFilterCriteria {
  query?: string;
  category?: string;
  modality?: ServiceModality | '';
  location?: string;
  bs4uOnly?: boolean;
  pricingMode?: 'fixed' | 'quote' | '';
}

export function filterServices(
  services: EnrichedService[],
  criteria: ServiceFilterCriteria
): EnrichedService[] {
  const q = (criteria.query || '').trim().toLowerCase();
  return services
    .filter((item) => {
      if (item.status !== 'active') return false;
      if (criteria.category && item.category !== criteria.category) return false;
      if (criteria.modality && item.modality !== criteria.modality) return false;
      if (criteria.location && !item.interventionZone.toLowerCase().includes(criteria.location.toLowerCase())) {
        return false;
      }
      if (criteria.pricingMode && item.pricingMode !== criteria.pricingMode) return false;
      if (criteria.bs4uOnly && !item.provider.isBs4uMember) return false;
      if (q) {
        const haystack = `${item.name} ${item.description} ${item.category} ${item.interventionZone} ${item.provider.fullName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.isSponsored !== b.isSponsored) return a.isSponsored ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
}

export interface TalentFilterCriteria {
  query?: string;
  location?: string;
  availability?: string;
  collaborationType?: string;
  bs4uOnly?: boolean;
}

export function filterTalents(
  talents: EnrichedTalent[],
  criteria: TalentFilterCriteria
): EnrichedTalent[] {
  const q = (criteria.query || '').trim().toLowerCase();
  return talents
    .filter((item) => {
      if (item.status !== 'active') return false;
      if (criteria.location && item.location !== criteria.location) return false;
      if (criteria.availability && item.availability !== criteria.availability) return false;
      if (
        criteria.collaborationType &&
        !item.collaborationTypes.includes(criteria.collaborationType as any)
      ) {
        return false;
      }
      if (criteria.bs4uOnly && !item.profile.isBs4uMember) return false;
      if (q) {
        const haystack = `${item.displayName} ${item.profession} ${item.presentation} ${item.skills.join(' ')} ${item.location}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.isRecommended !== b.isRecommended) return a.isRecommended ? -1 : 1;
      return b.yearsExperience - a.yearsExperience;
    });
}

export interface BusinessFilterCriteria {
  query?: string;
  sector?: string;
  location?: string;
  bs4uOnly?: boolean;
}

export function filterBusinesses(
  businesses: EnrichedBusiness[],
  criteria: BusinessFilterCriteria
): EnrichedBusiness[] {
  const q = (criteria.query || '').trim().toLowerCase();
  return businesses
    .filter((item) => {
      if (item.status !== 'active') return false;
      if (criteria.sector && item.sector !== criteria.sector) return false;
      if (criteria.location && item.location !== criteria.location) return false;
      if (criteria.bs4uOnly && !item.owner.isBs4uMember) return false;
      if (q) {
        const haystack = `${item.name} ${item.description} ${item.sector} ${item.location}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.isPremiumShowcase !== b.isPremiumShowcase) return a.isPremiumShowcase ? -1 : 1;
      return b.viewsCount - a.viewsCount;
    });
}

export function validateProductPayload(input: {
  name?: string;
  description?: string;
  category?: string;
  priceFcfa?: number;
  promoPriceFcfa?: number;
  location?: string;
}): string[] {
  const errors: string[] = [];
  if (!input.name || input.name.trim().length < 3) {
    errors.push('Le nom du produit doit contenir au moins 3 caractères.');
  }
  if (!input.description || input.description.trim().length < 15) {
    errors.push('La description doit contenir au moins 15 caractères.');
  }
  if (!input.category || !input.category.trim()) {
    errors.push('Veuillez sélectionner une catégorie.');
  }
  if (typeof input.priceFcfa !== 'number' || Number.isNaN(input.priceFcfa) || input.priceFcfa <= 0) {
    errors.push('Le prix en FCFA doit être supérieur à 0.');
  }
  if (
    input.promoPriceFcfa !== undefined &&
    input.promoPriceFcfa !== null &&
    input.promoPriceFcfa > 0 &&
    typeof input.priceFcfa === 'number' &&
    input.promoPriceFcfa >= input.priceFcfa
  ) {
    errors.push('Le prix promotionnel doit être inférieur au prix normal.');
  }
  if (!input.location || !input.location.trim()) {
    errors.push('Veuillez indiquer la localisation.');
  }
  return errors;
}

export function isSafeUrl(url?: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatWhatsappUrl(phone?: string, message?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.length < 8) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}
