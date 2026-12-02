import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  CAMEROON_LOCATIONS,
  COLLABORATION_TYPES,
  PRODUCT_CATEGORIES,
  PRODUCT_CONDITIONS,
  SERVICE_CATEGORIES,
  SERVICE_MODALITIES,
} from '../shared/constants';
import {
  filterAndSortProducts,
  filterBusinesses,
  filterServices,
  filterTalents,
} from '../shared/marketplaceLogic';
import type {
  EnrichedBusiness,
  EnrichedProduct,
  EnrichedService,
  EnrichedTalent,
  Favorite,
  ProductCondition,
  ServiceModality,
} from '../shared/types';
import {
  BusinessCard,
  ProductCard,
  ServiceCard,
  TalentCard,
} from './MarketplaceCards';

interface CatalogCommonProps {
  favorites: Favorite[];
  onToggleFavorite: (type: 'product' | 'service' | 'talent' | 'business', id: string) => void;
  initialCategory?: string;
}

export const ProductsCatalogView: React.FC<
  CatalogCommonProps & {
    products: EnrichedProduct[];
    onSelectProduct: (p: EnrichedProduct) => void;
    onOpenPublish: () => void;
  }
> = ({ products, favorites, onToggleFavorite, onSelectProduct, onOpenPublish, initialCategory = '' }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);
  const [condition, setCondition] = useState<ProductCondition | ''>('');
  const [location, setLocation] = useState('');
  const [bs4uOnly, setBs4uOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'price_asc' | 'price_desc'>('recent');

  const filtered = useMemo(
    () =>
      filterAndSortProducts(products, {
        query,
        category,
        condition,
        location,
        bs4uOnly,
        sortBy,
      }),
    [products, query, category, condition, location, bs4uOnly, sortBy]
  );

  const isFav = (id: string) => favorites.some((f) => f.targetType === 'product' && f.targetId === id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Marketplace Produits</h1>
          <p className="mt-1 text-sm text-slate-600">
            Achetez et vendez des produits neufs, reconditionnés ou d’occasion en FCFA.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPublish}
          className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
        >
          Publier un produit
        </button>
      </div>

      {/* Filters Bar */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Rechercher un produit"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nom, mot-clé, vendeur..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm focus:border-emerald-700 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filtrer par catégorie de produit"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-emerald-700 focus:outline-none"
        >
          <option value="">Toutes catégories</option>
          {PRODUCT_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          aria-label="Filtrer par état"
          value={condition}
          onChange={(e) => setCondition(e.target.value as ProductCondition | '')}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-emerald-700 focus:outline-none"
        >
          <option value="">Tous états</option>
          {PRODUCT_CONDITIONS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          aria-label="Filtrer par ville"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-emerald-700 focus:outline-none"
        >
          <option value="">Toutes villes</option>
          {CAMEROON_LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>

        <select
          aria-label="Trier les produits"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'recent' | 'price_asc' | 'price_desc')}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-emerald-700 focus:outline-none"
        >
          <option value="recent">Plus récents</option>
          <option value="price_asc">Prix croissant</option>
          <option value="price_desc">Prix décroissant</option>
        </select>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700">
          <input
            type="checkbox"
            checked={bs4uOnly}
            onChange={(e) => setBs4uOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
          />
          Uniquement les vendeurs « Membre BS4U »
        </label>
        <span className="font-mono-num text-xs text-slate-500">
          {filtered.length} produit{filtered.length > 1 ? 's' : ''} trouvé{filtered.length > 1 ? 's' : ''}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <SlidersHorizontal className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-slate-800">Aucun produit ne correspond à ces critères</p>
          <p className="mt-1 text-sm text-slate-500">Essayez d’élargir votre recherche ou réinitialisez les filtres.</p>
          <button
            type="button"
            onClick={() => {
              setQuery(''); setCategory(''); setCondition(''); setLocation(''); setBs4uOnly(false);
            }}
            className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isFavorited={isFav(product.id)}
              onSelect={() => onSelectProduct(product)}
              onToggleFavorite={(e) => {
                e.stopPropagation();
                onToggleFavorite('product', product.id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const ServicesCatalogView: React.FC<
  CatalogCommonProps & {
    services: EnrichedService[];
    onSelectService: (s: EnrichedService) => void;
    onOpenPublish: () => void;
  }
> = ({ services, favorites, onToggleFavorite, onSelectService, onOpenPublish, initialCategory = '' }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);
  const [modality, setModality] = useState<ServiceModality | ''>('');
  const [location, setLocation] = useState('');
  const [bs4uOnly, setBs4uOnly] = useState(false);
  const [offerType, setOfferType] = useState<'training' | 'service' | ''>('');

  const filtered = useMemo(() => {
    let items = filterServices(services, { query, category, modality, location, bs4uOnly });
    if (offerType) items = items.filter((s) => (s as any).offerType === offerType);
    return items;
  }, [services, query, category, modality, location, bs4uOnly, offerType]);

  const isFav = (id: string) => favorites.some((f) => f.targetType === 'service' && f.targetId === id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Formations &amp; Services</h1>
          <p className="mt-1 text-sm text-slate-600">
            Inscrivez-vous à une formation BS4U ou sollicitez un prestataire qualifié.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPublish}
          className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
        >
          Proposer un service
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Rechercher un service"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Prestation, compétence, prestataire..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm focus:border-emerald-700 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          aria-label="Catégorie de service"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"
        >
          <option value="">Toutes catégories</option>
          {SERVICE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Modalité"
          value={modality}
          onChange={(e) => setModality(e.target.value as ServiceModality | '')}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"
        >
          <option value="">Toutes modalités</option>
          {SERVICE_MODALITIES.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <input
          type="text"
          aria-label="Zone d'intervention"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Ville / Zone..."
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 text-xs font-semibold">
            {(['', 'training', 'service'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setOfferType(v)}
                className={`px-3 py-1.5 transition-colors ${
                  offerType === v
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {v === '' ? 'Tout' : v === 'training' ? 'Formations' : 'Services'}
              </button>
            ))}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              checked={bs4uOnly}
              onChange={(e) => setBs4uOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            Membres BS4U uniquement
          </label>
        </div>
        <span className="font-mono-num text-xs text-slate-500">
          {filtered.length} offre{filtered.length > 1 ? 's' : ''}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">Aucun service trouvé</p>
          <button
            type="button"
            onClick={() => { setQuery(''); setCategory(''); setModality(''); setLocation(''); setBs4uOnly(false); }}
            className="mt-3 text-sm font-semibold text-emerald-700 hover:underline"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((srv) => (
            <ServiceCard
              key={srv.id}
              service={srv}
              isFavorited={isFav(srv.id)}
              onSelect={() => onSelectService(srv)}
              onToggleFavorite={(e) => {
                e.stopPropagation();
                onToggleFavorite('service', srv.id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const TalentsCatalogView: React.FC<
  CatalogCommonProps & {
    talents: EnrichedTalent[];
    onSelectTalent: (t: EnrichedTalent) => void;
    onOpenPublish: () => void;
  }
> = ({ talents, favorites, onToggleFavorite, onSelectTalent, onOpenPublish, initialCategory = '' }) => {
  const [query, setQuery] = useState(initialCategory);

  useEffect(() => {
    setQuery(initialCategory);
  }, [initialCategory]);
  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState('');
  const [collaborationType, setCollaborationType] = useState('');
  const [bs4uOnly, setBs4uOnly] = useState(false);

  const filtered = useMemo(
    () => filterTalents(talents, { query, location, availability, collaborationType, bs4uOnly }),
    [talents, query, location, availability, collaborationType, bs4uOnly]
  );

  const isFav = (id: string) => favorites.some((f) => f.targetType === 'talent' && f.targetId === id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Talent Marketplace</h1>
          <p className="mt-1 text-sm text-slate-600">
            Découvrez des profils experts par compétences, disponibilités et types de collaboration.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPublish}
          className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
        >
          Créer mon profil talent
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Rechercher par compétence ou métier"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Compétence (ex: ArchiCAD, React, BTP)..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm focus:border-emerald-700 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          aria-label="Filtrer par localisation"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"
        >
          <option value="">Toutes villes</option>
          {CAMEROON_LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
        <select
          aria-label="Filtrer par disponibilité"
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"
        >
          <option value="">Toute disponibilité</option>
          {AVAILABILITY_OPTIONS.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
        <select
          aria-label="Type de collaboration"
          value={collaborationType}
          onChange={(e) => setCollaborationType(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"
        >
          <option value="">Toute collaboration</option>
          {COLLABORATION_TYPES.map((ct) => (
            <option key={ct} value={ct}>{ct}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700">
          <input
            type="checkbox"
            checked={bs4uOnly}
            onChange={(e) => setBs4uOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-emerald-700"
          />
          Talents « Membre BS4U » uniquement
        </label>
        <span className="font-mono-num text-xs text-slate-500">
          {filtered.length} profil{filtered.length > 1 ? 's' : ''}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">Aucun talent ne correspond à ces critères</p>
          <button
            type="button"
            onClick={() => { setQuery(''); setLocation(''); setAvailability(''); setCollaborationType(''); setBs4uOnly(false); }}
            className="mt-3 text-sm font-semibold text-emerald-700 hover:underline"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
            <TalentCard
              key={t.id}
              talent={t}
              isFavorited={isFav(t.id)}
              onSelect={() => onSelectTalent(t)}
              onToggleFavorite={(e) => {
                e.stopPropagation();
                onToggleFavorite('talent', t.id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const BusinessesCatalogView: React.FC<
  CatalogCommonProps & {
    businesses: EnrichedBusiness[];
    onSelectBusiness: (b: EnrichedBusiness) => void;
    onOpenPublish: () => void;
  }
> = ({ businesses, favorites, onToggleFavorite, onSelectBusiness, onOpenPublish }) => {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [bs4uOnly, setBs4uOnly] = useState(false);

  const filtered = useMemo(
    () => filterBusinesses(businesses, { query, location, bs4uOnly }),
    [businesses, query, location, bs4uOnly]
  );

  const isFav = (id: string) => favorites.some((f) => f.targetType === 'business' && f.targetId === id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Entreprises & Professionnels</h1>
          <p className="mt-1 text-sm text-slate-600">
            Consultez les vitrines publiques d’entreprises, leurs équipes et leurs catalogues.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPublish}
          className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
        >
          Créer une vitrine entreprise
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Rechercher une entreprise"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nom commercial, secteur d'activité..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm focus:border-emerald-700 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          aria-label="Ville de l'entreprise"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"
        >
          <option value="">Toutes villes</option>
          {CAMEROON_LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700">
          <input
            type="checkbox"
            checked={bs4uOnly}
            onChange={(e) => setBs4uOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-emerald-700"
          />
          Entreprises dirigées par un « Membre BS4U »
        </label>
        <span className="font-mono-num text-xs text-slate-500">
          {filtered.length} entreprise{filtered.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((biz) => (
          <BusinessCard
            key={biz.id}
            business={biz}
            isFavorited={isFav(biz.id)}
            onSelect={() => onSelectBusiness(biz)}
            onToggleFavorite={(e) => {
              e.stopPropagation();
              onToggleFavorite('business', biz.id);
            }}
          />
        ))}
      </div>
    </div>
  );
};
