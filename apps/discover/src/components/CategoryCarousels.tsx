import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  Calendar,
  Camera,
  Car,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  GraduationCap,
  Hammer,
  HardHat,
  Home,
  Languages,
  Laptop,
  Layers,
  Megaphone,
  Palette,
  Shirt,
  Smartphone,
  Sparkles,
  Sprout,
  TrendingUp,
  Truck,
  Users,
  Utensils,
  Video,
  Wrench,
} from 'lucide-react';
import type { CategoryCarouselItem, CategoryCarouselPillar } from '../shared/marketplaceLogic';
import type { AppView } from './Header';

interface CategoryCarouselProps {
  position: 'top' | 'bottom';
  items: CategoryCarouselItem[];
  activeView: AppView;
  activeCategory: string;
  onSelectCategory: (view: CategoryCarouselPillar, category: string) => void;
}

type FilterTab = 'all' | CategoryCarouselPillar;

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'Toutes' },
  { id: 'products', label: 'Produits' },
  { id: 'services', label: 'Services' },
  { id: 'talents', label: 'Talents' },
];

function getCategoryIcon(name: string): React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }> {
  const key = name.toLowerCase();
  if (key.includes('informatique') || key.includes('développeur')) return Laptop;
  if (key.includes('téléphone')) return Smartphone;
  if (key.includes('mode')) return Shirt;
  if (key.includes('maison')) return Home;
  if (key.includes('alimentation')) return Utensils;
  if (key.includes('agriculture')) return Sprout;
  if (key.includes('construction') || key.includes('btp')) return HardHat;
  if (key.includes('beauté')) return Sparkles;
  if (key.includes('livres') || key.includes('formation') || key.includes('enseignant')) return BookOpen;
  if (key.includes('véhicules')) return Car;
  if (key.includes('matériel') || key.includes('réparation') || key.includes('technicien')) return Wrench;
  if (key.includes('architecture') || key.includes('dessinateur')) return Compass;
  if (key.includes('design') || key.includes('graphiste')) return Palette;
  if (key.includes('communication')) return Megaphone;
  if (key.includes('comptabilité') || key.includes('comptable')) return Calculator;
  if (key.includes('secrétariat') || key.includes('secrétaire')) return FileText;
  if (key.includes('transport')) return Truck;
  if (key.includes('événementiel')) return Calendar;
  if (key.includes('photographe')) return Camera;
  if (key.includes('vidéaste')) return Video;
  if (key.includes('artisan')) return Hammer;
  if (key.includes('traducteur')) return Languages;
  if (key.includes('commercial') || key.includes('entrepreneur')) return TrendingUp;
  if (key.includes('conseil') || key.includes('consultant')) return Briefcase;
  if (key.includes('enseignement')) return GraduationCap;
  if (key.includes('talent')) return Users;
  return Layers;
}

export const CategoryCarousel: React.FC<CategoryCarouselProps> = ({
  position,
  items,
  activeView,
  activeCategory,
  onSelectCategory,
}) => {
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const visibleItems = useMemo(() => {
    if (filterTab === 'all') return items;
    return items.filter((item) => item.pillar === filterTab);
  }, [items, filterTab]);

  // Reset scroll offset cleanly when switching filter tab
  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [filterTab]);

  // Gentle auto-advance that pauses on hover/focus/touch and respects reduced motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || isPaused) return;

    const intervalMs = position === 'top' ? 5200 : 6000;
    const timer = window.setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 16) return;

      if (el.scrollLeft >= maxScroll - 16) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: position === 'top' ? 320 : 420, behavior: 'smooth' });
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPaused, position, visibleItems.length]);

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.7));
    if (direction === 'prev') {
      if (el.scrollLeft <= 8) {
        el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: -step, behavior: 'smooth' });
      }
    } else {
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    }
  };

  if (visibleItems.length === 0) return null;

  if (position === 'top') {
    return (
      <section
        aria-label="Carrousel des catégories en haut de page"
        className="w-full border-b border-slate-200 bg-white"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
      >
        <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-4 py-2.5 sm:px-6 lg:px-8">
          {/* Compact pillar filter switcher */}
          <div
            role="tablist"
            aria-label="Filtrer les catégories du haut"
            className="hidden md:flex items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0"
          >
            {FILTER_TABS.map((tab) => {
              const active = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilterTab(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollTrack('prev')}
            aria-label="Catégories précédentes (haut de page)"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Edge-to-edge horizontal category strip */}
          <div
            ref={trackRef}
            className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto scroll-smooth snap-x py-0.5"
          >
            {visibleItems.map((item) => {
              const Icon = getCategoryIcon(item.name);
              const isSelected = activeView === item.pillar && activeCategory === item.name;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectCategory(item.pillar, item.name)}
                  aria-label={`Haut de page — ${item.pillarLabel} : ${item.name}`}
                  className={`inline-flex shrink-0 snap-start items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:border-emerald-700 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${isSelected ? 'text-emerald-700' : 'text-slate-500'}`} aria-hidden={true} />
                  <span>{item.name}</span>
                  <span className="text-[11px] text-slate-400" aria-hidden="true">·</span>
                  <span className="text-[11px] text-slate-500">{item.pillarLabel}</span>
                  {item.count > 0 && (
                    <span className="font-mono-num text-[11px] font-semibold text-emerald-700">
                      ({item.count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollTrack('next')}
            aria-label="Catégories suivantes (haut de page)"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Carrousel des catégories en bas de page"
      className="w-full border-t border-slate-200 bg-white py-10 sm:py-12"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              Explorer toutes les catégories
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Naviguez librement entre nos filières produits, prestations de services et métiers de talents.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filtrer les catégories du bas"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {FILTER_TABS.map((tab) => {
                const active = filterTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilterTab(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollTrack('prev')}
                aria-label="Catégories précédentes (bas de page)"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack('next')}
                aria-label="Catégories suivantes (bas de page)"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          className="no-scrollbar mt-6 flex gap-4 overflow-x-auto scroll-smooth snap-x pb-1"
        >
          {visibleItems.map((item) => {
            const Icon = getCategoryIcon(item.name);
            const isSelected = activeView === item.pillar && activeCategory === item.name;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCategory(item.pillar, item.name)}
                aria-label={`Bas de page — ${item.pillarLabel} : ${item.name}`}
                className={`flex w-60 shrink-0 snap-start flex-col justify-between rounded-xl border p-4 text-left transition-colors sm:w-64 ${
                  isSelected
                    ? 'border-emerald-700 bg-emerald-50/40'
                    : 'border-slate-200 bg-slate-50/70 hover:border-emerald-700 hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium">{item.pillarLabel}</span>
                    <Icon className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden={true} />
                  </div>
                  <p className="mt-3 font-display text-base font-semibold leading-snug text-slate-900 line-clamp-2">
                    {item.name}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-xs">
                  <span className="font-mono-num text-slate-500">
                    {item.count > 0
                      ? `${item.count} actif${item.count > 1 ? 's' : ''}`
                      : 'Découvrir'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    Explorer
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
