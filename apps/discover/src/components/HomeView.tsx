import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
} from 'lucide-react';
import {
  filterAndSortProducts,
  filterBusinesses,
  filterServices,
  filterTalents,
} from '../shared/marketplaceLogic';
import type {
  Announcement,
  EnrichedBusiness,
  EnrichedProduct,
  EnrichedService,
  EnrichedTalent,
  Favorite,
  PublicProfileSummary,
  SuccessStory,
} from '../shared/types';
import type { AppView } from './Header';
import {
  BusinessCard,
  ProductCard,
  SafeImage,
  ServiceCard,
  TalentCard,
} from './MarketplaceCards';

export type QuickFilter = 'all' | 'products' | 'services' | 'talents' | 'businesses' | 'bs4u';

interface HomeViewProps {
  products: EnrichedProduct[];
  services: EnrichedService[];
  talents: EnrichedTalent[];
  businesses: EnrichedBusiness[];
  publicProfiles: PublicProfileSummary[];
  announcements: Announcement[];
  successStories: SuccessStory[];
  favorites: Favorite[];
  onNavigate: (view: AppView, initialCategory?: string) => void;
  onSelectProduct: (p: EnrichedProduct) => void;
  onSelectService: (s: EnrichedService) => void;
  onSelectTalent: (t: EnrichedTalent) => void;
  onSelectBusiness: (b: EnrichedBusiness) => void;
  onToggleFavorite: (type: 'product' | 'service' | 'talent' | 'business', id: string) => void;
  onOpenAuth: () => void;
  onOpenPublish: () => void;
}

const HERO_SLIDES: {
  id: string;
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetView: AppView;
  kind: 'product' | 'service' | 'talent' | 'business';
}[] = [
  {
    id: 'slide-ecosystem',
    image: '/src/assets/images/hero_bs4u_marketplace_1795808535227.jpg',
    alt: 'Entrepreneurs, artisans et talents réunis sur BS4U DISCOVER',
    eyebrow: 'Écosystème Business Starter For You',
    title: 'Le marché où les talents, les entreprises et les opportunités se rencontrent.',
    subtitle: 'Ouvert aux membres BS4U et à tous les commerçants, artisans et indépendants.',
    ctaLabel: 'Découvrir le réseau BS4U',
    targetView: 'bs4u',
    kind: 'business',
  },
  {
    id: 'slide-products',
    image: '/src/assets/images/product_solar_kit_1795808535692.jpg',
    alt: 'Solutions d’énergie solaire et matériel professionnel en FCFA',
    eyebrow: 'Marketplace Produits',
    title: 'Équipements professionnels, énergie solaire et créations locales en FCFA.',
    subtitle: 'Comparez les offres neuves, reconditionnées ou d’occasion et contactez directement les vendeurs.',
    ctaLabel: 'Explorer les produits',
    targetView: 'products',
    kind: 'product',
  },
  {
    id: 'slide-services',
    image: '/src/assets/images/service_architecture_studio_1795808535965.jpg',
    alt: 'Prestations d’architecture, ingénierie et services B2B',
    eyebrow: 'Marketplace Services',
    title: 'Des prestataires qualifiés pour vos projets d’architecture, BTP et conseil.',
    subtitle: 'Tarifs fixes transparents ou demande de devis personnalisé en quelques clics.',
    ctaLabel: 'Découvrir les services',
    targetView: 'services',
    kind: 'service',
  },
  {
    id: 'slide-talents',
    image: '/src/assets/images/talent_creative_portrait_1795808535494.jpg',
    alt: 'Talents et experts disponibles pour missions et collaborations',
    eyebrow: 'Talent Marketplace',
    title: 'Recrutez des talents vérifiés pour vos missions, emplois ou partenariats.',
    subtitle: 'Consultez les portfolios, années d’expérience et disponibilités en temps réel.',
    ctaLabel: 'Parcourir les talents',
    targetView: 'talents',
    kind: 'talent',
  },
  {
    id: 'slide-artisan',
    image: '/src/assets/images/product_artisan_leather_1795808535882.jpg',
    alt: 'Savoir-faire artisanal et maroquinerie locale',
    eyebrow: 'Artisanat & Savoir-faire',
    title: 'Valorisez les producteurs, ateliers et entreprises de proximité.',
    subtitle: 'Des vitrines publiques professionnelles prêtes à être partagées avec vos clients.',
    ctaLabel: 'Voir les entreprises',
    targetView: 'businesses',
    kind: 'product',
  },
  {
    id: 'slide-tech',
    image: '/src/assets/images/product_tech_laptop_1795808534909.jpg',
    alt: 'Matériel informatique et outils numériques professionnels',
    eyebrow: 'Tech & Équipements',
    title: 'Équipez votre activité avec du matériel informatique fiable.',
    subtitle: 'Offres vérifiées à Douala, Yaoundé et partout au Cameroun.',
    ctaLabel: 'Voir le matériel tech',
    targetView: 'products',
    kind: 'product',
  },
];

const BOTTOM_SLIDES: {
  id: string;
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetView: AppView;
  kind: 'product' | 'service' | 'talent' | 'business';
}[] = [
  {
    id: 'bottom-slide-artisan',
    image: '/src/assets/images/product_artisan_leather_1795808535882.jpg',
    alt: 'Maroquinerie artisanale et ateliers créatifs BS4U',
    eyebrow: 'Savoir-faire & Production locale',
    title: 'Soutenez les artisans, ateliers et créateurs camerounais.',
    subtitle: 'Des créations authentiques fabriquées localement et prêtes pour vos commandes.',
    ctaLabel: 'Découvrir les entreprises',
    targetView: 'businesses',
    kind: 'business',
  },
  {
    id: 'bottom-slide-architecture',
    image: '/src/assets/images/service_architecture_studio_1795808535965.jpg',
    alt: 'Bureau d’études, architecture et maîtrise d’œuvre',
    eyebrow: 'Expertise & Accompagnement',
    title: 'Confiez vos projets d’ingénierie et de conseil à des experts.',
    subtitle: 'Comparez les délais d’exécution et demandez un devis structuré en ligne.',
    ctaLabel: 'Solliciter un service',
    targetView: 'services',
    kind: 'service',
  },
  {
    id: 'bottom-slide-talents',
    image: '/src/assets/images/talent_creative_portrait_1795808535494.jpg',
    alt: 'Professionnels indépendants et talents disponibles',
    eyebrow: 'Réseau des Talents',
    title: 'Collaborez avec des profils qualifiés en freelance, mission ou emploi.',
    subtitle: 'Des compétences vérifiées dans le design, la tech, la gestion et le BTP.',
    ctaLabel: 'Explorer les talents',
    targetView: 'talents',
    kind: 'talent',
  },
  {
    id: 'bottom-slide-solar',
    image: '/src/assets/images/product_solar_kit_1795808535692.jpg',
    alt: 'Équipements solaires professionnels et autonomie énergétique',
    eyebrow: 'Énergie & Matériel Pro',
    title: 'Des solutions énergétiques robustes pour PME et commerces.',
    subtitle: 'Tarifs transparents en FCFA avec suivi et garantie de proximité.',
    ctaLabel: 'Voir les équipements',
    targetView: 'products',
    kind: 'product',
  },
  {
    id: 'bottom-slide-tech',
    image: '/src/assets/images/product_tech_laptop_1795808534909.jpg',
    alt: 'Outils informatiques et bureautiques pour entrepreneurs',
    eyebrow: 'Digitalisation PME',
    title: 'Modernisez votre poste de travail avec du matériel testé.',
    subtitle: 'Ordinateurs professionnels, accessoires connectés et maintenance locale.',
    ctaLabel: 'Parcourir le catalogue',
    targetView: 'products',
    kind: 'product',
  },
  {
    id: 'bottom-slide-community',
    image: '/src/assets/images/hero_bs4u_marketplace_1795808535227.jpg',
    alt: 'Communauté Business Starter For You en action',
    eyebrow: 'Association BS4U',
    title: 'Rejoignez une communauté active d’entrepreneurs et de mentors.',
    subtitle: 'Formations, visibilité réseau et accès au badge officiel « Membre BS4U ».',
    ctaLabel: 'Rejoindre le réseau BS4U',
    targetView: 'bs4u',
    kind: 'business',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  services,
  talents,
  businesses,
  publicProfiles,
  announcements,
  successStories,
  favorites,
  onNavigate,
  onSelectProduct,
  onSelectService,
  onSelectTalent,
  onSelectBusiness,
  onToggleFavorite,
  onOpenAuth,
  onOpenPublish,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [activeSlide, setActiveSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [bottomSlide, setBottomSlide] = useState(0);
  const [bottomCarouselPaused, setBottomCarouselPaused] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || carouselPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [carouselPaused]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || bottomCarouselPaused) return;
    const timer = window.setInterval(() => {
      setBottomSlide((prev) => (prev + 1) % BOTTOM_SLIDES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [bottomCarouselPaused]);

  const isFav = (type: string, id: string) =>
    favorites.some((f) => f.targetType === type && f.targetId === id);

  const popularCategories = useMemo(
    () => [
      { name: 'Matériel professionnel', view: 'products' as AppView, count: products.filter((p) => p.category === 'Matériel professionnel').length },
      { name: 'Informatique et électronique', view: 'products' as AppView, count: products.filter((p) => p.category === 'Informatique et électronique').length },
      { name: 'Mode et habillement', view: 'products' as AppView, count: products.filter((p) => p.category === 'Mode et habillement').length },
      { name: 'Architecture et ingénierie', view: 'services' as AppView, count: services.filter((s) => s.category === 'Architecture et ingénierie').length },
      { name: 'Informatique et développement', view: 'services' as AppView, count: services.filter((s) => s.category === 'Informatique et développement').length },
      { name: 'Conseil professionnel', view: 'services' as AppView, count: services.filter((s) => s.category === 'Conseil professionnel').length },
    ],
    [products, services]
  );

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        query: searchQuery,
        bs4uOnly: quickFilter === 'bs4u',
        sortBy: 'recent',
      }),
    [products, searchQuery, quickFilter]
  );

  const filteredServices = useMemo(
    () =>
      filterServices(services, {
        query: searchQuery,
        bs4uOnly: quickFilter === 'bs4u',
      }),
    [services, searchQuery, quickFilter]
  );

  const filteredTalents = useMemo(
    () =>
      filterTalents(talents, {
        query: searchQuery,
        bs4uOnly: quickFilter === 'bs4u',
      }),
    [talents, searchQuery, quickFilter]
  );

  const filteredBusinesses = useMemo(
    () =>
      filterBusinesses(businesses, {
        query: searchQuery,
        bs4uOnly: quickFilter === 'bs4u',
      }),
    [businesses, searchQuery, quickFilter]
  );

  const bs4uMembers = useMemo(
    () => publicProfiles.filter((p) => p.isBs4uMember),
    [publicProfiles]
  );

  const sponsoredProducts = useMemo(
    () => products.filter((p) => p.isSponsored).slice(0, 3),
    [products]
  );

  const activeAnnouncement = announcements[0];

  const quickTabs: { id: QuickFilter; label: string }[] = [
    { id: 'all', label: 'Tout découvrir' },
    { id: 'products', label: 'Produits' },
    { id: 'services', label: 'Services' },
    { id: 'talents', label: 'Talents' },
    { id: 'businesses', label: 'Entreprises' },
    { id: 'bs4u', label: 'Membres BS4U' },
  ];

  const showProducts = quickFilter === 'all' || quickFilter === 'products' || quickFilter === 'bs4u';
  const showServices = quickFilter === 'all' || quickFilter === 'services' || quickFilter === 'bs4u';
  const showTalents = quickFilter === 'all' || quickFilter === 'talents' || quickFilter === 'bs4u';
  const showBusinesses = quickFilter === 'all' || quickFilter === 'businesses' || quickFilter === 'bs4u';

  return (
    <div>
      {/* Slim institutional announcement bar if active */}
      {activeAnnouncement && (
        <div className="border-b border-emerald-900/10 bg-emerald-900 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
            <p className="font-medium">
              <span className="font-semibold">{activeAnnouncement.title}</span>
              <span className="mx-2 text-emerald-300" aria-hidden="true">·</span>
              <span className="text-emerald-100">{activeAnnouncement.subtitle}</span>
            </p>
            <button
              type="button"
              onClick={() => onNavigate('bs4u')}
              className="font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap"
            >
              {activeAnnouncement.ctaLabel} →
            </button>
          </div>
        </div>
      )}

      <div className="space-y-16">
      {/* Hero Section: Full-width Image Carousel + Headline & Global Search */}
      <section>
        {/* Full-width edge-to-edge image carousel */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Galerie d’images BS4U DISCOVER"
          className="relative h-[240px] w-full overflow-hidden bg-slate-900 sm:h-[320px] lg:h-[380px]"
          onMouseEnter={() => setCarouselPaused(true)}
          onMouseLeave={() => setCarouselPaused(false)}
          onFocusCapture={() => setCarouselPaused(true)}
          onBlurCapture={() => setCarouselPaused(false)}
          onTouchStart={() => setCarouselPaused(true)}
        >
          <div
            className="flex h-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          >
            {HERO_SLIDES.map((slide) => (
              <div key={slide.id} className="relative h-full w-full shrink-0">
                <SafeImage
                  src={slide.image}
                  alt={slide.alt}
                  kind={slide.kind}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/15" />
                <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-14 pb-6 sm:px-16 sm:pb-8 lg:px-16">
                  <p className="text-xs font-semibold text-amber-300">{slide.eyebrow}</p>
                  <p className="mt-1 max-w-2xl font-display text-lg font-bold leading-snug text-white sm:text-2xl lg:text-3xl">
                    {slide.title}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <p className="hidden max-w-xl text-sm text-slate-200 sm:block">
                      {slide.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate(slide.targetView)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0 sm:text-sm"
                    >
                      {slide.ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            aria-label="Image précédente du carrousel principal"
            className="absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/60 text-white backdrop-blur-xs transition-colors hover:bg-slate-950/85 sm:left-5"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Image suivante du carrousel principal"
            className="absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/60 text-white backdrop-blur-xs transition-colors hover:bg-slate-950/85 sm:right-5"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            className="absolute right-6 bottom-4 flex items-center gap-1.5 sm:right-8 sm:bottom-6"
            role="tablist"
            aria-label="Diapositives du carrousel principal"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isCurrent = idx === activeSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Afficher l'image ${idx + 1} : ${slide.eyebrow}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    isCurrent ? 'w-6 bg-amber-300' : 'w-2.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Hero Headline, Global Search & Metrics */}
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-emerald-700">
                Association Business Starter For You · Découvrez. Connectez. Développez.
              </p>
              <h1 className="mt-2.5 max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl" style={{ textWrap: 'balance' }}>
                Tout ce que vous recherchez. Tous les talents que vous pouvez découvrir.
              </h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
                Découvrez des produits, trouvez les bons professionnels et donnez de la visibilité à vos activités.
              </p>
            </div>

            <div className="lg:col-span-6">
              {/* Global Search + Quick Filters */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <form
                  onSubmit={(e) => e.preventDefault()}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center"
                >
                  <label htmlFor="global-hero-search" className="sr-only">
                    Que recherchez-vous aujourd&apos;hui ?
                  </label>
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input
                      id="global-hero-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Que recherchez-vous aujourd'hui ?"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(quickFilter === 'services' ? 'services' : quickFilter === 'talents' ? 'talents' : quickFilter === 'businesses' ? 'businesses' : 'products')}
                    className="h-11 rounded-lg bg-emerald-700 px-5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
                  >
                    Explorer le catalogue
                  </button>
                </form>

                <div className="mt-3 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filtres rapides">
                  {quickTabs.map((tab) => {
                    const active = quickFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setQuickFilter(tab.id)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-slate-200 pt-5 text-sm text-slate-600">
            <div>
              <span className="font-mono-num text-lg font-bold text-slate-900">{products.length}</span>{' '}
              produits actifs
            </div>
            <div>
              <span className="font-mono-num text-lg font-bold text-slate-900">{services.length}</span>{' '}
              prestations de services
            </div>
            <div>
              <span className="font-mono-num text-lg font-bold text-slate-900">{talents.length}</span>{' '}
              talents qualifiés
            </div>
            <div>
              <span className="font-mono-num text-lg font-bold text-slate-900">{bs4uMembers.length}</span>{' '}
              membres BS4U actifs
            </div>
          </div>
        </div>
      </section>

      {/* 1. Catégories populaires */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Catégories populaires</h2>
            <p className="mt-1 text-sm text-slate-600">Accédez directement aux filières les plus recherchées.</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
          >
            Toutes les catégories →
          </button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {popularCategories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => onNavigate(cat.view, cat.name)}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-emerald-700 hover:bg-emerald-50/30"
            >
              <span className="text-sm font-semibold text-slate-900 line-clamp-2">{cat.name}</span>
              <span className="mt-3 font-mono-num text-xs text-slate-500">
                {cat.count} annonce{cat.count > 1 ? 's' : ''}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Produits récemment publiés & Sponsorisés */}
      {showProducts && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {quickFilter === 'bs4u' ? 'Produits des membres BS4U' : 'Produits récemment publiés'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Équipements professionnels, artisanat local et solutions tech en FCFA.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              Voir le catalogue produits
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm font-medium text-slate-700">Aucun produit ne correspond à votre recherche « {searchQuery} ».</p>
              <button
                type="button"
                onClick={() => { setSearchQuery(''); setQuickFilter('all'); }}
                className="mt-3 text-sm font-semibold text-emerald-700 hover:underline"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.slice(0, 6).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorited={isFav('product', product.id)}
                  onSelect={() => onSelectProduct(product)}
                  onToggleFavorite={(e) => {
                    e.stopPropagation();
                    onToggleFavorite('product', product.id);
                  }}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3. Services à découvrir & Talents */}
      {(showServices || showTalents) && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          {showServices && (
            <div>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">Services à découvrir</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Des prestataires qualifiés avec tarif fixe ou devis personnalisé.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                >
                  Tous les services
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredServices.slice(0, 3).map((srv) => (
                  <ServiceCard
                    key={srv.id}
                    service={srv}
                    isFavorited={isFav('service', srv.id)}
                    onSelect={() => onSelectService(srv)}
                    onToggleFavorite={(e) => {
                      e.stopPropagation();
                      onToggleFavorite('service', srv.id);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {showTalents && (
            <div>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">Talents à découvrir</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Compétences vérifiées disponibles pour missions, freelance, emploi ou partenariat.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('talents')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                >
                  Annuaire des talents
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTalents.slice(0, 3).map((tal) => (
                  <TalentCard
                    key={tal.id}
                    talent={tal}
                    isFavorited={isFav('talent', tal.id)}
                    onSelect={() => onSelectTalent(tal)}
                    onToggleFavorite={(e) => {
                      e.stopPropagation();
                      onToggleFavorite('talent', tal.id);
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. Entreprises recommandées & Membres BS4U à l'honneur */}
      {showBusinesses && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Entreprises & Membres BS4U à l’honneur
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Vitrines professionnelles publiques et réussites du réseau Business Starter For You.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('businesses')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              Voir les entreprises
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBusinesses.slice(0, 3).map((biz) => (
              <BusinessCard
                key={biz.id}
                business={biz}
                isFavorited={isFav('business', biz.id)}
                onSelect={() => onSelectBusiness(biz)}
                onToggleFavorite={(e) => {
                  e.stopPropagation();
                  onToggleFavorite('business', biz.id);
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. Annonces sponsorisées & Nouveaux membres / Success Stories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Retours d’expérience — Membres BS4U
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('bs4u')}
                className="text-xs font-semibold text-emerald-700 hover:underline whitespace-nowrap"
              >
                Success Stories →
              </button>
            </div>
            <div className="mt-5 divide-y divide-slate-100">
              {successStories.slice(0, 2).map((story) => (
                <div key={story.id} className="py-4 first:pt-0 last:pb-0">
                  <p className="text-sm leading-relaxed text-slate-700">« {story.quote} »</p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900">
                      {story.memberName} — {story.businessName} ({story.location})
                    </span>
                    <span className="font-medium text-emerald-700">{story.impactMetric}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Nouveaux membres & Offres mises en avant
              </h2>
              <Users className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {publicProfiles.slice(0, 4).map((prof) => (
                <div key={prof.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{prof.fullName}</p>
                    <p className="text-xs text-slate-500">
                      {prof.location} · {prof.isBs4uMember ? 'Membre BS4U' : 'Membre indépendant'}
                    </p>
                  </div>
                  {prof.isBs4uMember && (
                    <Award className="h-4 w-4 shrink-0 text-amber-600" aria-label="Membre BS4U" />
                  )}
                </div>
              ))}
            </div>
            {sponsoredProducts.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-500">Annonce sponsorisée du moment</p>
                <button
                  type="button"
                  onClick={() => onSelectProduct(sponsoredProducts[0])}
                  className="mt-1 block text-left text-sm font-semibold text-emerald-800 hover:underline"
                >
                  {sponsoredProducts[0].name} →
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. Présentation BS4U & Appel à rejoindre l'association */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-slate-900 p-8 text-white sm:p-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold text-amber-300">Association Business Starter For You</p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Propulsez votre activité avec BS4U et BS4U DISCOVER
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                Que vous soyez adhérent BS4U ou entrepreneur indépendant, publiez vos produits, prestations et compétences gratuitement. Rejoignez l’association pour accéder aux formations, au mentorat et au badge officiel « Membre BS4U ».
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <button
                type="button"
                onClick={onOpenPublish}
                className="rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
              >
                Publier gratuitement
              </button>
              <button
                type="button"
                onClick={() => onNavigate('bs4u')}
                className="rounded-lg border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700 whitespace-nowrap"
              >
                Rejoindre BS4U
              </button>
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-lg border border-slate-700 px-4 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                Créer un compte
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Deuxième carrousel d'images pleine largeur en bas de page */}
      <section aria-label="Deuxième carrousel d’images BS4U DISCOVER en bas de page">
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Vitrine visuelle BS4U DISCOVER en bas de page"
          className="relative h-[240px] w-full overflow-hidden bg-slate-900 sm:h-[300px] lg:h-[360px]"
          onMouseEnter={() => setBottomCarouselPaused(true)}
          onMouseLeave={() => setBottomCarouselPaused(false)}
          onFocusCapture={() => setBottomCarouselPaused(true)}
          onBlurCapture={() => setBottomCarouselPaused(false)}
          onTouchStart={() => setBottomCarouselPaused(true)}
        >
          <div
            className="flex h-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${bottomSlide * 100}%)` }}
          >
            {BOTTOM_SLIDES.map((slide) => (
              <div key={slide.id} className="relative h-full w-full shrink-0">
                <SafeImage
                  src={slide.image}
                  alt={slide.alt}
                  kind={slide.kind}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/15" />
                <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-14 pb-6 sm:px-16 sm:pb-8 lg:px-16">
                  <p className="text-xs font-semibold text-amber-300">{slide.eyebrow}</p>
                  <p className="mt-1 max-w-2xl font-display text-lg font-bold leading-snug text-white sm:text-2xl lg:text-3xl">
                    {slide.title}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <p className="hidden max-w-xl text-sm text-slate-200 sm:block">
                      {slide.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate(slide.targetView)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0 sm:text-sm"
                    >
                      {slide.ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setBottomSlide((prev) => (prev - 1 + BOTTOM_SLIDES.length) % BOTTOM_SLIDES.length)}
            aria-label="Image précédente du carrousel en bas de page"
            className="absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/60 text-white backdrop-blur-xs transition-colors hover:bg-slate-950/85 sm:left-5"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setBottomSlide((prev) => (prev + 1) % BOTTOM_SLIDES.length)}
            aria-label="Image suivante du carrousel en bas de page"
            className="absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/60 text-white backdrop-blur-xs transition-colors hover:bg-slate-950/85 sm:right-5"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            className="absolute right-6 bottom-4 flex items-center gap-1.5 sm:right-8 sm:bottom-6"
            role="tablist"
            aria-label="Diapositives du carrousel en bas de page"
          >
            {BOTTOM_SLIDES.map((slide, idx) => {
              const isCurrent = idx === bottomSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Diapositive bas de page ${idx + 1} : ${slide.eyebrow}`}
                  onClick={() => setBottomSlide(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    isCurrent ? 'w-6 bg-amber-300' : 'w-2.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>
      </div>
    </div>
  );
};
