import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Heart,
  MapPin,
  Package,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  calculateDiscountPercent,
  formatFCFA,
} from '../shared/marketplaceLogic';
import type {
  EnrichedBusiness,
  EnrichedProduct,
  EnrichedService,
  EnrichedTalent,
} from '../shared/types';

export const SafeImage: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  kind?: 'product' | 'service' | 'talent' | 'business';
}> = ({ src, alt, className = 'h-full w-full object-cover', fallbackLabel, kind = 'product' }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const Icon =
      kind === 'service'
        ? Wrench
        : kind === 'talent'
          ? Briefcase
          : kind === 'business'
            ? Building2
            : Package;
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4 text-center text-slate-500">
        <Icon className="h-7 w-7 text-slate-400" aria-hidden="true" />
        {fallbackLabel && (
          <span className="mt-2 line-clamp-2 text-xs font-medium text-slate-600">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const Bs4uInlineMarker: React.FC<{
  isBs4uMember: boolean;
  isVerifiedProfessional?: boolean;
}> = ({ isBs4uMember, isVerifiedProfessional }) => {
  if (!isBs4uMember && !isVerifiedProfessional) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
      {isBs4uMember && (
        <span className="inline-flex items-center gap-1 text-amber-700">
          <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Membre BS4U
        </span>
      )}
      {isVerifiedProfessional && (
        <span className="inline-flex items-center gap-1 text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Professionnel vérifié
        </span>
      )}
    </div>
  );
};

export const ProductCard: React.FC<{
  product: EnrichedProduct;
  isFavorited: boolean;
  onSelect: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
}> = ({ product, isFavorited, onSelect, onToggleFavorite }) => {
  const discount = calculateDiscountPercent(product.priceFcfa, product.promoPriceFcfa);
  const displayPrice =
    product.promoPriceFcfa && product.promoPriceFcfa > 0
      ? product.promoPriceFcfa
      : product.priceFcfa;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:border-slate-300">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <button
          type="button"
          onClick={onSelect}
          className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-emerald-700"
        >
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            fallbackLabel={product.name}
            kind="product"
          />
        </button>
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorited ? `Retirer ${product.name} des favoris` : `Ajouter ${product.name} aux favoris`}
          className={`absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
            isFavorited
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-slate-200/80 bg-white/95 text-slate-600 hover:text-rose-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate">{product.category}</span>
          {product.isSponsored && (
            <span className="shrink-0 font-medium text-amber-700">Sponsorisé</span>
          )}
        </div>

        <button
          type="button"
          onClick={onSelect}
          className="mt-1.5 text-left font-display text-base font-semibold leading-snug text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-2"
        >
          {product.name}
        </button>

        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
          <span>{product.condition}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" aria-hidden="true" />
            {product.location}
          </span>
          <span aria-hidden="true">·</span>
          <span>{product.isAvailable ? 'Disponible' : 'Rupture'}</span>
        </div>

        <div className="mt-3">
          <Bs4uInlineMarker
            isBs4uMember={product.seller.isBs4uMember}
            isVerifiedProfessional={product.seller.isVerifiedProfessional}
          />
        </div>

        <div className="mt-auto flex items-baseline justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-num text-base font-semibold text-slate-900">
              {formatFCFA(displayPrice)}
            </span>
            {discount > 0 && (
              <span className="font-mono-num text-xs text-slate-400 line-through">
                {formatFCFA(product.priceFcfa)}
              </span>
            )}
          </div>
          <span className="truncate text-xs text-slate-500 max-w-[130px]">
            {product.businessName || product.seller.fullName}
          </span>
        </div>
      </div>
    </article>
  );
};

export const ServiceCard: React.FC<{
  service: EnrichedService;
  isFavorited: boolean;
  onSelect: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
}> = ({ service, isFavorited, onSelect, onToggleFavorite }) => {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:border-slate-300">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <button
          type="button"
          onClick={onSelect}
          className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-emerald-700"
        >
          <SafeImage
            src={service.images[0]}
            alt={service.name}
            fallbackLabel={service.name}
            kind="service"
          />
        </button>
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorited ? `Retirer ${service.name} des favoris` : `Ajouter ${service.name} aux favoris`}
          className={`absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
            isFavorited
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-slate-200/80 bg-white/95 text-slate-600 hover:text-rose-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate">{service.category}</span>
          {service.isSponsored && (
            <span className="shrink-0 font-medium text-amber-700">Mis en avant</span>
          )}
        </div>

        <button
          type="button"
          onClick={onSelect}
          className="mt-1.5 text-left font-display text-base font-semibold leading-snug text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-2"
        >
          {service.name}
        </button>

        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>{service.modality}</span>
          <span aria-hidden="true">·</span>
          <span>{service.interventionZone}</span>
          <span aria-hidden="true">·</span>
          <span>{service.deliveryDelay}</span>
        </div>

        <div className="mt-3">
          <Bs4uInlineMarker
            isBs4uMember={service.provider.isBs4uMember}
            isVerifiedProfessional={service.provider.isVerifiedProfessional}
          />
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="font-mono-num text-sm font-semibold text-emerald-800">
            {service.pricingMode === 'fixed' ? formatFCFA(service.priceFcfa) : 'Sur devis'}
          </span>
          <button
            type="button"
            onClick={onSelect}
            className="text-xs font-semibold text-slate-700 hover:text-emerald-700 whitespace-nowrap"
          >
            Demander un devis →
          </button>
        </div>
      </div>
    </article>
  );
};

export const TalentCard: React.FC<{
  talent: EnrichedTalent;
  isFavorited: boolean;
  onSelect: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
}> = ({ talent, isFavorited, onSelect, onToggleFavorite }) => {
  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5 hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <SafeImage
              src={talent.avatarUrl || talent.profile.avatarUrl}
              alt={talent.displayName}
              fallbackLabel={talent.displayName}
              kind="talent"
            />
          </div>
          <div className="min-w-0">
            <button
              type="button"
              onClick={onSelect}
              className="block truncate text-left font-display text-base font-semibold text-slate-900 hover:text-emerald-700"
            >
              {talent.displayName}
            </button>
            <p className="truncate text-sm font-medium text-slate-600">{talent.profession}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              {talent.location} · {talent.yearsExperience} ans d’exp. · {talent.availability}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorited ? `Retirer ${talent.displayName} des favoris` : `Ajouter ${talent.displayName} aux favoris`}
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            isFavorited
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-slate-200 text-slate-500 hover:text-rose-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-slate-600">
        {talent.presentation}
      </p>

      <div className="mt-3 text-xs text-slate-500">
        {talent.skills.slice(0, 4).join(' · ')}
      </div>

      <div className="mt-3">
        <Bs4uInlineMarker
          isBs4uMember={talent.profile.isBs4uMember}
          isVerifiedProfessional={talent.profile.isVerifiedProfessional}
        />
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span className="font-mono-num text-xs font-medium text-slate-700">
          {talent.rateLabel || 'Tarif sur demande'}
        </span>
        <button
          type="button"
          onClick={onSelect}
          className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
        >
          Voir le profil →
        </button>
      </div>
    </article>
  );
};

export const BusinessCard: React.FC<{
  business: EnrichedBusiness;
  isFavorited: boolean;
  onSelect: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
}> = ({ business, isFavorited, onSelect, onToggleFavorite }) => {
  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-slate-300">
      <div className="relative h-36 w-full overflow-hidden bg-slate-100">
        <button
          type="button"
          onClick={onSelect}
          className="block h-full w-full text-left"
        >
          <SafeImage
            src={business.logoUrl || business.gallery[0]}
            alt={business.name}
            fallbackLabel={business.name}
            kind="business"
          />
        </button>
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorited ? `Retirer ${business.name} des favoris` : `Ajouter ${business.name} aux favoris`}
          className={`absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
            isFavorited
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-slate-200/80 bg-white/95 text-slate-600 hover:text-rose-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="text-xs text-slate-500">
          {business.sector} · {business.location}
        </div>
        <button
          type="button"
          onClick={onSelect}
          className="mt-1 text-left font-display text-base font-semibold text-slate-900 hover:text-emerald-700"
        >
          {business.name}
        </button>
        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{business.description}</p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium">
          {business.owner.isBs4uMember && (
            <span className="inline-flex items-center gap-1 text-amber-700">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              Membre BS4U
            </span>
          )}
          {business.isVerifiedBusiness && (
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Entreprise vérifiée
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span className="tabular-nums">
            {business.productsCount} produits · {business.servicesCount} services
          </span>
          <button
            type="button"
            onClick={onSelect}
            className="font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
          >
            Ouvrir la vitrine →
          </button>
        </div>
      </div>
    </article>
  );
};
