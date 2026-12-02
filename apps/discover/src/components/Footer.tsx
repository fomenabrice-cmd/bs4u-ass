import React from 'react';
import type { AppView } from './Header';
import { PWAInstallButton } from './PWAControls';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onOpenLegal: (tab: 'terms' | 'privacy' | 'faq') => void;
  onOpenAdminAuth: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenLegal,
  onOpenAdminAuth,
}) => {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold tracking-tight text-white">
              BS4U DISCOVER
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Découvrez. Connectez. Développez. Le marché numérique de l’association Business Starter For You où les talents, les entreprises et les opportunités se rencontrent.
            </p>
            <div className="pt-1">
              <PWAInstallButton />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Marketplace</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('products')} className="hover:text-white transition-colors">
                  Produits à vendre
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('services')} className="hover:text-white transition-colors">
                  Prestations de services
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('talents')} className="hover:text-white transition-colors">
                  Annuaire de talents
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('businesses')} className="hover:text-white transition-colors">
                  Vitrines d’entreprises
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Écosystème BS4U</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('bs4u')} className="hover:text-white transition-colors">
                  Association Business Starter For You
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('bs4u')} className="hover:text-white transition-colors">
                  Membres BS4U & Success Stories
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenLegal('faq')} className="hover:text-white transition-colors">
                  Foire aux questions (FAQ)
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenAdminAuth} className="hover:text-white transition-colors">
                  Administration plateforme
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Confiance & Conformité</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onOpenLegal('terms')} className="hover:text-white transition-colors">
                  Conditions d’utilisation
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenLegal('privacy')} className="hover:text-white transition-colors">
                  Politique de confidentialité
                </button>
              </li>
              <li className="text-slate-400">
                Paiements évolutifs : MTN Mobile Money · Orange Money
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} BS4U DISCOVER — Business Starter For You. Tous droits réservés.</p>
          <p>Ouvert aux membres BS4U et à tous les entrepreneurs indépendants.</p>
        </div>
      </div>
    </footer>
  );
};
