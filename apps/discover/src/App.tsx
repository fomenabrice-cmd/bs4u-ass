import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { Bs4uNetworkView } from './components/Bs4uNetworkView';
import {
  BusinessesCatalogView,
  ProductsCatalogView,
  ServicesCatalogView,
  TalentsCatalogView,
} from './components/CatalogViews';
import { CategoryCarousel } from './components/CategoryCarousels';
import { DetailModal, type SelectedItem } from './components/DetailModal';
import { Footer } from './components/Footer';
import { Header, type AppView } from './components/Header';
import { HomeView } from './components/HomeView';
import { OfflineIndicator } from './components/PWAControls';
import { PublishModal } from './components/PublishModal';
import { UserDashboard } from './components/UserDashboard';
import { buildCategoryCarouselItems } from './shared/marketplaceLogic';
import type { Favorite } from './shared/types';
import { api, setAuthToken, type BootstrapPayload, type SelfUser } from './utils/api';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [initialCategory, setInitialCategory] = useState<string>('');
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<SelfUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'admin'>('login');
  const [publishOpen, setPublishOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<'terms' | 'privacy' | 'faq' | null>(null);

  const loadBootstrap = async () => {
    try {
      const res = await api.getBootstrap();
      setData(res);
      setFavorites(res.favorites || []);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Impossible de charger la plateforme.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBootstrap();
  }, []);

  const handleNavigate = (nextView: AppView, cat = '') => {
    setInitialCategory(cat);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = async (
    targetType: 'product' | 'service' | 'talent' | 'business',
    targetId: string
  ) => {
    if (!currentUser) {
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }
    try {
      const res = await api.toggleFavorite(targetType, targetId);
      setFavorites(res.favorites);
    } catch {
      // Ignore transient toggle failures
    }
  };

  const handleAuthenticated = ({ user, isAdmin: adminFlag }: { user: SelfUser | null; isAdmin: boolean }) => {
    setCurrentUser(user);
    setIsAdmin(adminFlag);
    loadBootstrap();
    if (adminFlag) {
      setView('admin');
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setIsAdmin(false);
    setFavorites([]);
    setView('home');
  };

  const categoryItems = useMemo(() => {
    if (!data) return [];
    return buildCategoryCarouselItems({
      products: data.products,
      services: data.services,
      talents: data.talents,
    });
  }, [data]);

  const showCategoryCarousels = Boolean(data) && view !== 'dashboard' && view !== 'admin';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        currentView={view}
        onNavigate={(v) => handleNavigate(v)}
        onOpenPublish={() => setPublishOpen(true)}
        onOpenAuth={() => {
          setAuthModalMode('login');
          setAuthModalOpen(true);
        }}
        currentUser={currentUser}
        isAdmin={isAdmin}
      />

      {showCategoryCarousels && (
        <CategoryCarousel
          position="top"
          items={categoryItems}
          activeView={view}
          activeCategory={initialCategory}
          onSelectCategory={(targetView, cat) => handleNavigate(targetView, cat)}
        />
      )}

      <main className="flex-1">
        {loading && !data ? (
          <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-500">
            Chargement de BS4U DISCOVER...
          </div>
        ) : error && !data ? (
          <div className="mx-auto max-w-xl px-4 py-16 text-center">
            <p className="text-base font-semibold text-rose-700">{error}</p>
            <button
              type="button"
              onClick={loadBootstrap}
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
            >
              Réessayer
            </button>
          </div>
        ) : data ? (
          <>
            {view === 'home' && (
              <HomeView
                products={data.products}
                services={data.services}
                talents={data.talents}
                businesses={data.businesses}
                publicProfiles={data.publicProfiles}
                announcements={data.announcements}
                successStories={data.successStories}
                favorites={favorites}
                onNavigate={handleNavigate}
                onSelectProduct={(p) => setSelectedItem({ type: 'product', data: p })}
                onSelectService={(s) => setSelectedItem({ type: 'service', data: s })}
                onSelectTalent={(t) => setSelectedItem({ type: 'talent', data: t })}
                onSelectBusiness={(b) => setSelectedItem({ type: 'business', data: b })}
                onToggleFavorite={handleToggleFavorite}
                onOpenAuth={() => {
                  setAuthModalMode('register');
                  setAuthModalOpen(true);
                }}
                onOpenPublish={() => setPublishOpen(true)}
              />
            )}

            {view === 'products' && (
              <ProductsCatalogView
                products={data.products}
                favorites={favorites}
                initialCategory={initialCategory}
                onToggleFavorite={handleToggleFavorite}
                onSelectProduct={(p) => setSelectedItem({ type: 'product', data: p })}
                onOpenPublish={() => setPublishOpen(true)}
              />
            )}

            {view === 'services' && (
              <ServicesCatalogView
                services={data.services}
                favorites={favorites}
                initialCategory={initialCategory}
                onToggleFavorite={handleToggleFavorite}
                onSelectService={(s) => setSelectedItem({ type: 'service', data: s })}
                onOpenPublish={() => setPublishOpen(true)}
              />
            )}

            {view === 'talents' && (
              <TalentsCatalogView
                talents={data.talents}
                favorites={favorites}
                initialCategory={initialCategory}
                onToggleFavorite={handleToggleFavorite}
                onSelectTalent={(t) => setSelectedItem({ type: 'talent', data: t })}
                onOpenPublish={() => setPublishOpen(true)}
              />
            )}

            {view === 'businesses' && (
              <BusinessesCatalogView
                businesses={data.businesses}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onSelectBusiness={(b) => setSelectedItem({ type: 'business', data: b })}
                onOpenPublish={() => setPublishOpen(true)}
              />
            )}

            {view === 'bs4u' && (
              <Bs4uNetworkView
                publicProfiles={data.publicProfiles}
                businesses={data.businesses}
                successStories={data.successStories}
                pricingTiers={data.pricingTiers}
                institutionalContent={data.institutionalContent}
                currentUser={currentUser}
                onOpenAuth={() => {
                  setAuthModalMode('register');
                  setAuthModalOpen(true);
                }}
                onSelectBusiness={(b) => setSelectedItem({ type: 'business', data: b })}
                onRefresh={loadBootstrap}
              />
            )}

            {view === 'dashboard' && currentUser && (
              <UserDashboard
                currentUser={currentUser}
                allProducts={data.products}
                allServices={data.services}
                allTalents={data.talents}
                allBusinesses={data.businesses}
                onOpenPublish={() => setPublishOpen(true)}
                onRefreshGlobal={loadBootstrap}
                onUserUpdated={setCurrentUser}
                onLogout={handleLogout}
              />
            )}

            {view === 'admin' && isAdmin && (
              <AdminDashboard
                onRefreshGlobal={loadBootstrap}
                onLogout={handleLogout}
              />
            )}
          </>
        ) : null}
      </main>

      {showCategoryCarousels && (
        <CategoryCarousel
          position="bottom"
          items={categoryItems}
          activeView={view}
          activeCategory={initialCategory}
          onSelectCategory={(targetView, cat) => handleNavigate(targetView, cat)}
        />
      )}

      <Footer
        onNavigate={(v) => handleNavigate(v)}
        onOpenLegal={(tab) => setLegalTab(tab)}
        onOpenAdminAuth={() => {
          if (isAdmin) {
            handleNavigate('admin');
          } else {
            setAuthModalMode('admin');
            setAuthModalOpen(true);
          }
        }}
      />

      <DetailModal
        item={selectedItem}
        favorites={favorites}
        reviews={data?.reviews || []}
        products={data?.products || []}
        services={data?.services || []}
        currentUser={currentUser}
        onClose={() => setSelectedItem(null)}
        onToggleFavorite={handleToggleFavorite}
        onSelectOther={setSelectedItem}
        onRefresh={loadBootstrap}
      />

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
        onOpenLegal={(tab) => setLegalTab(tab)}
      />

      <PublishModal
        open={publishOpen}
        currentUser={currentUser}
        onClose={() => setPublishOpen(false)}
        onRequireAuth={() => {
          setPublishOpen(false);
          setAuthModalMode('login');
          setAuthModalOpen(true);
        }}
        onPublished={() => {
          loadBootstrap();
        }}
      />

      {/* Institutional Legal / FAQ Modal */}
      {legalTab && data && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Informations légales et FAQ"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {legalTab === 'terms'
                  ? data.institutionalContent.termsTitle
                  : legalTab === 'privacy'
                    ? data.institutionalContent.privacyTitle
                    : 'Foire aux questions — BS4U DISCOVER'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalTab(null)}
                aria-label="Fermer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-700">
              {legalTab === 'terms' && <p>{data.institutionalContent.termsBody}</p>}
              {legalTab === 'privacy' && <p>{data.institutionalContent.privacyBody}</p>}
              {legalTab === 'faq' && (
                <div className="space-y-4">
                  {data.faqItems.map((f) => (
                    <div key={f.id} className="rounded-lg border border-slate-200 p-4">
                      <p className="font-semibold text-slate-900">{f.question}</p>
                      <p className="mt-1.5 text-slate-600">{f.answer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
