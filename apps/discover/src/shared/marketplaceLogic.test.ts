import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCategoryCarouselItems,
  calculateDiscountPercent,
  computeUserBadges,
  filterAndSortProducts,
  filterServices,
  filterTalents,
  formatFCFA,
  isSafeUrl,
  validateProductPayload,
} from './marketplaceLogic';
import { PRODUCT_CATEGORIES, SERVICE_CATEGORIES, TALENT_PROFESSIONS } from './constants';
import type { EnrichedProduct, EnrichedService, EnrichedTalent, PublicProfileSummary } from './types';

const memberSummary: PublicProfileSummary = {
  id: 'u1',
  fullName: 'Amina Kouam',
  location: 'Douala',
  roles: ['seller', 'bs4u_member'],
  isBs4uMember: true,
  isVerifiedProfessional: false,
  badges: ['Membre BS4U'],
  createdAt: '2026-01-10T10:00:00Z',
};

const nonMemberSummary: PublicProfileSummary = {
  id: 'u2',
  fullName: 'Jean Mbarga',
  location: 'Yaoundé',
  roles: ['seller'],
  isBs4uMember: false,
  isVerifiedProfessional: true,
  badges: ['Professionnel vérifié'],
  createdAt: '2026-01-12T10:00:00Z',
};

test('formatFCFA formats integers with space separators and handles null/undefined', () => {
  assert.equal(formatFCFA(145000), '145 000 FCFA');
  assert.equal(formatFCFA(500), '500 FCFA');
  assert.equal(formatFCFA(undefined), 'Sur devis');
});

test('calculateDiscountPercent computes accurate promo percentage', () => {
  assert.equal(calculateDiscountPercent(100000, 80000), 20);
  assert.equal(calculateDiscountPercent(100000, 100000), 0);
  assert.equal(calculateDiscountPercent(100000, undefined), 0);
});

test('computeUserBadges enforces strict separation between Membre BS4U and Professionnel vérifié', () => {
  const memberOnly = computeUserBadges({
    roles: ['bs4u_member', 'seller'],
    membership: {
      id: 'm1',
      userId: 'u1',
      membershipNumber: 'BS4U-2026-001',
      status: 'verified',
      joinedYear: 2025,
      chapter: 'Douala',
      isFeatured: true,
    },
    isVerifiedProfessional: false,
  });
  assert.deepEqual(memberOnly, ['Membre BS4U']);
  assert.equal(memberOnly.includes('Professionnel vérifié'), false);

  const nonMemberPro = computeUserBadges({
    roles: ['provider'],
    membership: null,
    isVerifiedProfessional: true,
  });
  assert.deepEqual(nonMemberPro, ['Professionnel vérifié']);
  assert.equal(nonMemberPro.includes('Membre BS4U'), false);
});

test('filterAndSortProducts filters by BS4U membership, category, and price sort', () => {
  const products: EnrichedProduct[] = [
    {
      id: 'p1',
      sellerId: 'u1',
      name: 'Kit Solaire 300W',
      description: 'Station portable autonome avec panneau solaire.',
      category: 'Matériel professionnel',
      priceFcfa: 250000,
      promoPriceFcfa: 215000,
      images: [],
      condition: 'Neuf',
      isAvailable: true,
      location: 'Douala',
      status: 'active',
      isFeatured: true,
      isSponsored: false,
      viewsCount: 12,
      createdAt: '2026-10-01T10:00:00Z',
      updatedAt: '2026-10-01T10:00:00Z',
      seller: memberSummary,
    },
    {
      id: 'p2',
      sellerId: 'u2',
      name: 'Ordinateur Portable Pro',
      description: 'Laptop aluminium reconditionné garanti 6 mois.',
      category: 'Informatique et électronique',
      priceFcfa: 180000,
      images: [],
      condition: 'Reconditionné',
      isAvailable: true,
      location: 'Yaoundé',
      status: 'active',
      isFeatured: false,
      isSponsored: false,
      viewsCount: 40,
      createdAt: '2026-10-05T10:00:00Z',
      updatedAt: '2026-10-05T10:00:00Z',
      seller: nonMemberSummary,
    },
  ];

  const bs4uOnly = filterAndSortProducts(products, { bs4uOnly: true });
  assert.equal(bs4uOnly.length, 1);
  assert.equal(bs4uOnly[0].id, 'p1');

  const sortedByPriceAsc = filterAndSortProducts(products, { sortBy: 'price_asc' });
  assert.equal(sortedByPriceAsc[0].id, 'p2');
});

test('filterServices and filterTalents handle modality and skill search', () => {
  const services: EnrichedService[] = [
    {
      id: 's1',
      providerId: 'u1',
      name: 'Conception Plans Architecturaux',
      description: 'Plans 2D/3D et suivi de chantier.',
      category: 'Architecture et ingénierie',
      images: [],
      pricingMode: 'quote',
      interventionZone: 'Douala & Littoral',
      modality: 'Les deux',
      availability: 'Disponible',
      deliveryDelay: '10 jours',
      status: 'active',
      isFeatured: true,
      isSponsored: false,
      viewsCount: 15,
      createdAt: '2026-10-02T10:00:00Z',
      updatedAt: '2026-10-02T10:00:00Z',
      provider: memberSummary,
    },
  ];
  assert.equal(filterServices(services, { modality: 'Les deux', query: 'Plans' }).length, 1);
  assert.equal(filterServices(services, { modality: 'En ligne' }).length, 0);

  const talents: EnrichedTalent[] = [
    {
      id: 't1',
      userId: 'u1',
      displayName: 'Clarisse Ndi',
      profession: 'Développeur',
      presentation: 'Full-stack React et Node.js',
      skills: ['TypeScript', 'React', 'PostgreSQL'],
      yearsExperience: 5,
      education: 'ENSP Yaoundé',
      achievements: ['Plateforme E-santé'],
      portfolio: [],
      location: 'Yaoundé',
      availability: 'Disponible',
      collaborationTypes: ['Freelance', 'Mission ponctuelle'],
      contactProtected: true,
      isRecommended: true,
      status: 'active',
      viewsCount: 22,
      createdAt: '2026-10-03T10:00:00Z',
      profile: memberSummary,
    },
  ];
  assert.equal(filterTalents(talents, { query: 'typescript', collaborationType: 'Freelance' }).length, 1);
  assert.equal(filterTalents(talents, { collaborationType: 'Stage' }).length, 0);
});

test('validateProductPayload and isSafeUrl reject invalid inputs and unsafe URLs', () => {
  const errs = validateProductPayload({
    name: 'AB',
    description: 'Trop court',
    category: '',
    priceFcfa: 10000,
    promoPriceFcfa: 12000,
    location: '',
  });
  assert.equal(errs.length, 5);

  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>'), false);
  assert.equal(isSafeUrl('/src/assets/images/product_solar_kit_1795808535692.jpg'), true);
  assert.equal(isSafeUrl('https://bs4u.cm'), true);
});

test('buildCategoryCarouselItems interleaves all pillars with accurate active counts', () => {
  const items = buildCategoryCarouselItems({
    products: [
      {
        id: 'p1',
        sellerId: 'u1',
        name: 'Routeur',
        description: 'Routeur professionnel 5G.',
        category: 'Informatique et électronique',
        priceFcfa: 65000,
        images: [],
        condition: 'Neuf',
        isAvailable: true,
        location: 'Douala',
        status: 'active',
        isFeatured: false,
        isSponsored: false,
        viewsCount: 0,
        createdAt: '2026-10-01T10:00:00Z',
        updatedAt: '2026-10-01T10:00:00Z',
        seller: memberSummary,
      },
    ],
    services: [
      {
        id: 's1',
        providerId: 'u1',
        name: 'Audit comptable',
        description: 'Audit mensuel PME.',
        category: 'Comptabilité et gestion',
        images: [],
        pricingMode: 'quote',
        interventionZone: 'Douala',
        modality: 'Sur place',
        availability: 'Disponible',
        deliveryDelay: '5 jours',
        status: 'active',
        isFeatured: false,
        isSponsored: false,
        viewsCount: 0,
        createdAt: '2026-10-01T10:00:00Z',
        updatedAt: '2026-10-01T10:00:00Z',
        provider: memberSummary,
      },
    ],
    talents: [
      {
        id: 't1',
        userId: 'u1',
        displayName: 'Clarisse',
        profession: 'Architecte',
        presentation: 'Architecture durable',
        skills: ['ArchiCAD'],
        yearsExperience: 6,
        education: 'ENSP',
        achievements: [],
        portfolio: [],
        location: 'Yaoundé',
        availability: 'Disponible',
        collaborationTypes: ['Freelance'],
        contactProtected: true,
        isRecommended: false,
        status: 'active',
        viewsCount: 0,
        createdAt: '2026-10-01T10:00:00Z',
        profile: memberSummary,
      },
    ],
  });

  assert.equal(
    items.length,
    PRODUCT_CATEGORIES.length + SERVICE_CATEGORIES.length + TALENT_PROFESSIONS.length
  );
  assert.equal(items[0].pillar, 'products');
  assert.equal(items[0].name, 'Informatique et électronique');
  assert.equal(items[0].count, 1);

  assert.equal(items[1].pillar, 'services');
  assert.equal(items[1].name, 'Comptabilité et gestion');
  assert.equal(items[1].count, 1);

  assert.equal(items[2].pillar, 'talents');
  assert.equal(items[2].name, 'Architecte');
  assert.equal(items[2].count, 1);
});
