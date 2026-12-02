import React, { useEffect, useState } from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  RefreshCw,
  Settings,
  Trash2,
  User,
  Wrench,
} from 'lucide-react';
import { CAMEROON_LOCATIONS } from '../shared/constants';
import { formatFCFA } from '../shared/marketplaceLogic';
import type {
  EnrichedBusiness,
  EnrichedProduct,
  EnrichedService,
  EnrichedTalent,
} from '../shared/types';
import { api, type SelfUser } from '../utils/api';
import { Bs4uInlineMarker } from './MarketplaceCards';

type DashTab =
  | 'overview'
  | 'profile'
  | 'listings'
  | 'products'
  | 'services'
  | 'talent'
  | 'business'
  | 'favorites'
  | 'quotes'
  | 'contacts'
  | 'stats'
  | 'notifications'
  | 'settings';

interface UserDashboardProps {
  currentUser: SelfUser;
  allProducts: EnrichedProduct[];
  allServices: EnrichedService[];
  allTalents: EnrichedTalent[];
  allBusinesses: EnrichedBusiness[];
  onOpenPublish: () => void;
  onRefreshGlobal: () => void;
  onUserUpdated: (u: SelfUser) => void;
  onLogout: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  currentUser,
  allProducts,
  allServices,
  allTalents,
  allBusinesses,
  onOpenPublish,
  onRefreshGlobal,
  onUserUpdated,
  onLogout,
}) => {
  const [tab, setTab] = useState<DashTab>('overview');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Profile edit
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [phone, setPhone] = useState(currentUser.phone);
  const [location, setLocation] = useState(currentUser.location);
  const [bio, setBio] = useState(currentUser.bio || '');
  const [verifyCode, setVerifyCode] = useState('');

  // Messaging reply
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [quoteAmounts, setQuoteAmounts] = useState<Record<string, string>>({});
  const [quoteNotes, setQuoteNotes] = useState<Record<string, string>>({});

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.getDashboardOverview();
      setData(res);
      onUserUpdated(res.user);
    } catch (err: any) {
      setFeedback(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const menuItems: { id: DashTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Vue générale', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'profile', label: 'Mon profil', icon: <User className="h-4 w-4" /> },
    { id: 'listings', label: 'Mes annonces', icon: <Package className="h-4 w-4" /> },
    { id: 'products', label: 'Mes produits', icon: <Package className="h-4 w-4" /> },
    { id: 'services', label: 'Mes services', icon: <Wrench className="h-4 w-4" /> },
    { id: 'talent', label: 'Mon profil talent', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'business', label: 'Ma vitrine entreprise', icon: <Building2 className="h-4 w-4" /> },
    { id: 'favorites', label: 'Mes favoris', icon: <Heart className="h-4 w-4" /> },
    { id: 'quotes', label: 'Mes demandes de devis', icon: <FileText className="h-4 w-4" /> },
    { id: 'contacts', label: 'Contacts & Messagerie', icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'stats', label: 'Mes statistiques', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'notifications', label: 'Mes notifications', icon: <Bell className="h-4 w-4" /> },
    { id: 'settings', label: 'Paramètres du compte', icon: <Settings className="h-4 w-4" /> },
  ];

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.updateProfile({ fullName, phone, location, bio });
      onUserUpdated(res.user);
      setFeedback('Profil mis à jour avec succès.');
      loadDashboard();
    } catch (err: any) {
      setFeedback(err.message);
    }
  };

  const handleVerifyContact = async (channel: 'email' | 'phone') => {
    try {
      const res = await api.verifyContact(channel, verifyCode || '2026');
      onUserUpdated(res.user);
      setVerifyCode('');
      setFeedback(`${channel === 'email' ? 'Email' : 'Téléphone'} vérifié.`);
      loadDashboard();
    } catch (err: any) {
      setFeedback(err.message);
    }
  };

  const handleProductAction = async (id: string, action: 'suspend' | 'activate' | 'renew' | 'delete') => {
    try {
      if (action === 'delete') {
        await api.deleteProduct(id);
      } else if (action === 'renew') {
        await api.updateProduct(id, { renew: true });
      } else {
        await api.updateProduct(id, { status: action === 'suspend' ? 'suspended' : 'active' });
      }
      await loadDashboard();
      onRefreshGlobal();
    } catch (err: any) {
      setFeedback(err.message);
    }
  };

  const handleServiceAction = async (id: string, action: 'suspend' | 'activate' | 'renew' | 'delete') => {
    try {
      if (action === 'delete') {
        await api.deleteService(id);
      } else if (action === 'renew') {
        await api.updateService(id, { renew: true });
      } else {
        await api.updateService(id, { status: action === 'suspend' ? 'suspended' : 'active' });
      }
      await loadDashboard();
      onRefreshGlobal();
    } catch (err: any) {
      setFeedback(err.message);
    }
  };

  const handleSendMessage = async (convId: string) => {
    const body = (replyText[convId] || '').trim();
    if (!body) return;
    await api.sendMessage(convId, body);
    setReplyText((prev) => ({ ...prev, [convId]: '' }));
    loadDashboard();
  };

  const handleRespondQuote = async (quoteId: string, status: 'quoted' | 'declined') => {
    await api.respondQuote(quoteId, {
      status,
      quotedAmountFcfa: quoteAmounts[quoteId] ? Number(quoteAmounts[quoteId]) : undefined,
      providerResponse: quoteNotes[quoteId] || (status === 'quoted' ? 'Devis disponible.' : 'Indisponible actuellement.'),
    });
    loadDashboard();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Espace personnel — {currentUser.fullName}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span>{currentUser.email}</span>
            <span aria-hidden="true">·</span>
            <span>{currentUser.location}</span>
            <Bs4uInlineMarker
              isBs4uMember={currentUser.isBs4uMember}
              isVerifiedProfessional={currentUser.isVerifiedProfessional}
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenPublish}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 whitespace-nowrap"
          >
            Publier une annonce
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </div>

      {feedback && (
        <div role="status" className="mt-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="text-xs font-semibold underline">
            Fermer
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <nav aria-label="Menu tableau de bord" className="space-y-1 rounded-xl border border-slate-200 bg-white p-2">
            {menuItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                  {item.id === 'notifications' && data?.stats?.unreadNotifications > 0 && (
                    <span className="ml-auto font-mono-num text-xs font-bold text-amber-500">
                      {data.stats.unreadNotifications}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {loading || !data ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
              Chargement de votre espace...
            </div>
          ) : (
            <div className="space-y-6">
              {tab === 'overview' && (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <p className="text-xs text-slate-500">Annonces actives</p>
                      <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">{data.stats.activeListings}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <p className="text-xs text-slate-500">Vues cumulées</p>
                      <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">{data.stats.totalViews}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <p className="text-xs text-slate-500">Sollicitations</p>
                      <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">{data.stats.totalSolicitations}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <p className="text-xs text-slate-500">Favoris</p>
                      <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">{data.myFavorites.length}</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-lg font-bold text-slate-900">État du compte & Rôles actifs</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Rôles : {currentUser.roles.join(', ')} · Abonnement : {data.subscription ? data.subscription.tierName : 'Découverte (Gratuit)'}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3 text-xs">
                      <span className={`font-medium ${currentUser.emailVerified ? 'text-emerald-700' : 'text-amber-700'}`}>
                        Email : {currentUser.emailVerified ? 'Vérifié' : 'Non vérifié'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${currentUser.phoneVerified ? 'text-emerald-700' : 'text-amber-700'}`}>
                        Téléphone : {currentUser.phoneVerified ? 'Vérifié' : 'Non vérifié'}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {tab === 'profile' && (
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">Mon profil</h2>
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">Nom complet</label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">Téléphone</label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Ville</label>
                      <select
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                      >
                        {CAMEROON_LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Biographie</label>
                      <textarea
                        rows={3}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"
                      />
                    </div>
                    <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
                      Enregistrer les modifications
                    </button>
                  </form>

                  <div className="border-t border-slate-200 pt-5">
                    <h3 className="text-sm font-semibold text-slate-900">Vérification email & téléphone</h3>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        value={verifyCode}
                        onChange={(e) => setVerifyCode(e.target.value)}
                        placeholder="Code reçu (ex: 2026)"
                        className="h-9 rounded-lg border border-slate-300 px-3 text-sm"
                      />
                      {!currentUser.emailVerified && (
                        <button
                          type="button"
                          onClick={() => handleVerifyContact('email')}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Vérifier l’email
                        </button>
                      )}
                      {!currentUser.phoneVerified && (
                        <button
                          type="button"
                          onClick={() => handleVerifyContact('phone')}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Vérifier le téléphone
                        </button>
                      )}
                      {currentUser.emailVerified && currentUser.phoneVerified && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" /> Coordonnées vérifiées
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {(tab === 'listings' || tab === 'products') && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Mes produits ({data.myProducts.length})
                    </h2>
                    <button type="button" onClick={onOpenPublish} className="text-sm font-semibold text-emerald-700 hover:underline">
                      + Ajouter
                    </button>
                  </div>
                  {data.myProducts.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500">Aucun produit publié pour le moment.</p>
                  ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                      {data.myProducts.map((p: any) => (
                        <div key={p.id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                            <p className="font-mono-num text-xs text-slate-500">
                              {formatFCFA(p.priceFcfa)} · {p.status === 'active' ? 'Actif' : 'Suspendu'} · {p.viewsCount} vues
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleProductAction(p.id, p.status === 'active' ? 'suspend' : 'activate')}
                              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              {p.status === 'active' ? 'Suspendre' : 'Réactiver'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleProductAction(p.id, 'renew')}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              <RefreshCw className="h-3 w-3" /> Renouveler
                            </button>
                            <button
                              type="button"
                              onClick={() => handleProductAction(p.id, 'delete')}
                              aria-label={`Supprimer ${p.name}`}
                              className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3 w-3" /> Supprimer
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(tab === 'listings' || tab === 'services') && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Mes services ({data.myServices.length})
                    </h2>
                    <button type="button" onClick={onOpenPublish} className="text-sm font-semibold text-emerald-700 hover:underline">
                      + Ajouter
                    </button>
                  </div>
                  {data.myServices.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500">Aucun service publié.</p>
                  ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                      {data.myServices.map((s: any) => (
                        <div key={s.id} className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                            <p className="text-xs text-slate-500">
                              {s.pricingMode === 'fixed' ? formatFCFA(s.priceFcfa) : 'Sur devis'} · {s.status} · {s.viewsCount} vues
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleServiceAction(s.id, s.status === 'active' ? 'suspend' : 'activate')}
                              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              {s.status === 'active' ? 'Suspendre' : 'Réactiver'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleServiceAction(s.id, 'renew')}
                              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Renouveler
                            </button>
                            <button
                              type="button"
                              onClick={() => handleServiceAction(s.id, 'delete')}
                              className="rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                            >
                              Supprimer
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'talent' && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">Mon profil talent</h2>
                  {data.myTalent ? (
                    <div className="mt-4 space-y-2 text-sm text-slate-700">
                      <p className="font-semibold text-slate-900">{data.myTalent.displayName} — {data.myTalent.profession}</p>
                      <p>{data.myTalent.presentation}</p>
                      <p className="text-xs text-slate-500">Compétences : {data.myTalent.skills.join(' · ')}</p>
                      <button type="button" onClick={onOpenPublish} className="mt-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold hover:bg-slate-50">
                        Mettre à jour mon profil talent
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4">
                      <p className="text-sm text-slate-500">Vous n’avez pas encore créé votre profil talent.</p>
                      <button type="button" onClick={onOpenPublish} className="mt-3 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">
                        Créer mon profil talent
                      </button>
                    </div>
                  )}
                </div>
              )}

              {tab === 'business' && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">Ma vitrine entreprise</h2>
                  {data.myBusiness ? (
                    <div className="mt-4 space-y-2 text-sm text-slate-700">
                      <p className="font-semibold text-slate-900">{data.myBusiness.name}</p>
                      <p className="text-xs text-slate-500">{data.myBusiness.sector} · {data.myBusiness.location} · {data.myBusiness.viewsCount} vues</p>
                      <p>{data.myBusiness.description}</p>
                      <button type="button" onClick={onOpenPublish} className="mt-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold hover:bg-slate-50">
                        Modifier ma vitrine
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4">
                      <p className="text-sm text-slate-500">Aucune vitrine entreprise enregistrée.</p>
                      <button type="button" onClick={onOpenPublish} className="mt-3 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">
                        Créer ma vitrine entreprise
                      </button>
                    </div>
                  )}
                </div>
              )}

              {tab === 'favorites' && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">Mes favoris ({data.myFavorites.length})</h2>
                  {data.myFavorites.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500">Aucun favori enregistré.</p>
                  ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                      {data.myFavorites.map((fav: any) => {
                        const item =
                          fav.targetType === 'product'
                            ? allProducts.find((x) => x.id === fav.targetId)?.name
                            : fav.targetType === 'service'
                              ? allServices.find((x) => x.id === fav.targetId)?.name
                              : fav.targetType === 'talent'
                                ? allTalents.find((x) => x.id === fav.targetId)?.displayName
                                : allBusinesses.find((x) => x.id === fav.targetId)?.name;
                        return (
                          <div key={fav.id} className="flex items-center justify-between py-3 text-sm">
                            <span>
                              <strong className="text-slate-900">{item || fav.targetId}</strong>
                              <span className="ml-2 text-xs text-slate-500">({fav.targetType})</span>
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.toggleFavorite(fav.targetType, fav.targetId);
                                loadDashboard();
                                onRefreshGlobal();
                              }}
                              className="text-xs font-medium text-rose-700 hover:underline"
                            >
                              Retirer
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {tab === 'quotes' && (
                <div className="space-y-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Demandes de devis reçues ({data.receivedQuotes.length})
                    </h2>
                    {data.receivedQuotes.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">Aucune demande de devis reçue.</p>
                    ) : (
                      <div className="mt-4 space-y-4">
                        {data.receivedQuotes.map((q: any) => (
                          <div key={q.id} className="rounded-lg border border-slate-200 p-4 text-sm">
                            <div className="flex flex-wrap justify-between gap-2">
                              <p className="font-semibold text-slate-900">{q.serviceTitle}</p>
                              <span className="font-mono-num text-xs font-semibold text-amber-700">{q.status}</span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              De {q.requesterName} ({q.requesterPhone}) · Échéance : {q.desiredTimeline}
                            </p>
                            <p className="mt-2 text-slate-700">{q.projectDetails}</p>
                            {q.status === 'pending' && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                <input
                                  type="number"
                                  placeholder="Montant proposé (FCFA)"
                                  value={quoteAmounts[q.id] || ''}
                                  onChange={(e) => setQuoteAmounts((p) => ({ ...p, [q.id]: e.target.value }))}
                                  className="h-9 rounded-lg border border-slate-300 px-3 text-xs"
                                />
                                <input
                                  type="text"
                                  placeholder="Précision / délai"
                                  value={quoteNotes[q.id] || ''}
                                  onChange={(e) => setQuoteNotes((p) => ({ ...p, [q.id]: e.target.value }))}
                                  className="h-9 flex-1 rounded-lg border border-slate-300 px-3 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRespondQuote(q.id, 'quoted')}
                                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                                >
                                  Envoyer le devis
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Mes devis demandés ({data.sentQuotes.length})
                    </h2>
                    {data.sentQuotes.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">Vous n’avez pas encore demandé de devis.</p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {data.sentQuotes.map((q: any) => (
                          <div key={q.id} className="rounded-lg border border-slate-200 p-4 text-sm">
                            <p className="font-semibold text-slate-900">{q.serviceTitle} — {q.status}</p>
                            {q.quotedAmountFcfa && (
                              <p className="mt-1 font-mono-num text-xs font-semibold text-emerald-700">
                                Proposition : {formatFCFA(q.quotedAmountFcfa)} · {q.providerResponse}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tab === 'contacts' && (
                <div className="space-y-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-lg font-bold text-slate-900">Messagerie interne</h2>
                    {data.conversations.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">Aucune conversation active.</p>
                    ) : (
                      <div className="mt-4 space-y-4">
                        {data.conversations.map((conv: any) => (
                          <div key={conv.id} className="rounded-xl border border-slate-200 p-4">
                            <p className="text-sm font-semibold text-slate-900">{conv.subject}</p>
                            <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                              {conv.messages.map((m: any) => (
                                <div
                                  key={m.id}
                                  className={`rounded-lg p-2.5 text-xs ${
                                    m.senderId === currentUser.id
                                      ? 'ml-8 bg-emerald-50 text-emerald-950'
                                      : 'mr-8 bg-slate-100 text-slate-800'
                                  }`}
                                >
                                  {m.body}
                                </div>
                              ))}
                            </div>
                            <div className="mt-3 flex gap-2">
                              <input
                                type="text"
                                value={replyText[conv.id] || ''}
                                onChange={(e) => setReplyText((p) => ({ ...p, [conv.id]: e.target.value }))}
                                placeholder="Répondre..."
                                className="h-9 flex-1 rounded-lg border border-slate-300 px-3 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => handleSendMessage(conv.id)}
                                className="rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white"
                              >
                                Envoyer
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Sollicitations reçues ({data.receivedInquiries.length})
                    </h2>
                    {data.receivedInquiries.map((inq: any) => (
                      <div key={inq.id} className="mt-3 border-b border-slate-100 pb-3 text-sm last:border-0">
                        <p className="font-semibold text-slate-900">{inq.senderName} · {inq.targetTitle}</p>
                        <p className="text-xs text-slate-500">{inq.senderEmail} · {inq.senderPhone}</p>
                        <p className="mt-1 text-slate-700">{inq.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'stats' && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">Mes statistiques de visibilité</h2>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                          <th className="py-2">Élément</th>
                          <th className="py-2">Type</th>
                          <th className="py-2 text-right">Vues</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.myProducts.map((p: any) => (
                          <tr key={p.id}>
                            <td className="py-2.5 font-medium text-slate-900">{p.name}</td>
                            <td className="py-2.5 text-slate-500">Produit</td>
                            <td className="py-2.5 text-right font-mono-num">{p.viewsCount}</td>
                          </tr>
                        ))}
                        {data.myServices.map((s: any) => (
                          <tr key={s.id}>
                            <td className="py-2.5 font-medium text-slate-900">{s.name}</td>
                            <td className="py-2.5 text-slate-500">Service</td>
                            <td className="py-2.5 text-right font-mono-num">{s.viewsCount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'notifications' && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">Mes notifications</h2>
                  <div className="mt-4 divide-y divide-slate-100">
                    {data.notifications.map((n: any) => (
                      <div key={n.id} className="flex items-start justify-between gap-4 py-3">
                        <div>
                          <p className={`text-sm ${n.isRead ? 'text-slate-700' : 'font-semibold text-slate-900'}`}>
                            {n.title}
                          </p>
                          <p className="text-xs text-slate-500">{n.body}</p>
                        </div>
                        {!n.isRead && (
                          <button
                            type="button"
                            onClick={async () => {
                              await api.markNotificationRead(n.id);
                              loadDashboard();
                            }}
                            className="text-xs font-semibold text-emerald-700 whitespace-nowrap"
                          >
                            Marquer lu
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'settings' && (
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-slate-900">Paramètres du compte</h2>
                  <p className="text-sm text-slate-600">
                    Compte créé le {new Date(currentUser.createdAt).toLocaleDateString('fr-FR')} · Conditions acceptées.
                  </p>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    Se déconnecter de cette session
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
