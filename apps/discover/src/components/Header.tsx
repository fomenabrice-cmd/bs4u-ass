import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { SelfUser } from '../utils/api';

export type AppView =
  | 'home'
  | 'products'
  | 'services'
  | 'talents'
  | 'businesses'
  | 'bs4u'
  | 'dashboard'
  | 'admin';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenPublish: () => void;
  onOpenAuth: () => void;
  currentUser: SelfUser | null;
  isAdmin: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  onOpenPublish,
  onOpenAuth,
  currentUser,
  isAdmin,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'products', label: 'Produits' },
    { id: 'services', label: 'Services' },
    { id: 'talents', label: 'Talents' },
    { id: 'businesses', label: 'Entreprises' },
    { id: 'bs4u', label: 'Réseau BS4U' },
  ];

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 transition-colors hover:text-emerald-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-700"
        >
          BS4U DISCOVER
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  active
                    ? 'border-emerald-700 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Account access + 1 primary CTA */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          {isAdmin ? (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="text-sm font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0 px-2 py-1.5"
            >
              Back-Office
            </button>
          ) : currentUser ? (
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="text-sm font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0 px-2 py-1.5 max-w-[160px] truncate"
            >
              {currentUser.fullName}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="text-sm font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0 px-2 py-1.5"
            >
              Se connecter
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPublish}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Publier une annonce
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium ${
                  currentView === item.id
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="my-2 border-t border-slate-200" />
            {isAdmin ? (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                Back-Office Administrateur
              </button>
            ) : currentUser ? (
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                Mon espace ({currentUser.fullName})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth();
                }}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                Se connecter / S’inscrire
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPublish();
              }}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Publier une annonce
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
