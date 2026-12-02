import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  FileText,
  Flag,
  Layers,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { formatFCFA } from '../shared/marketplaceLogic';
import { api } from '../utils/api';

type AdminTab =
  | 'dashboard'
  | 'users'
  | 'listings'
  | 'bs4u'
  | 'commercial'
  | 'content'
  | 'moderation'
  | 'audit';

interface AdminDashboardProps {
  onRefreshGlobal: () => void;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onRefreshGlobal,
  onLogout,
}) => {
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Forms
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<'product' | 'service'>('product');
  const [storyMemberName, setStoryMemberName] = useState('');
  const [storyBizName, setStoryBizName] = useState('');
  const [storyQuote, setStoryQuote] = useState('');
  const [storyMetric, setStoryMetric] = useState('');
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSub, setBannerSub] = useState('');

  const loadAdmin = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminOverview();
      setData(res);
      if (res.announcements[0]) {
        setBannerTitle(res.announcements[0].title);
        setBannerSub(res.announcements[0].subtitle);
      }
    } catch (err: any) {
      setFeedback(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmin();
  }, []);

  const navTabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Vue générale', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'users', label: 'Utilisateurs', icon: <Users className="h-4 w-4" /> },
    { id: 'listings', label: 'Annonces', icon: <Layers className="h-4 w-4" /> },
    { id: 'bs4u', label: 'Gestion BS4U & Badges', icon: <Award className="h-4 w-4" /> },
    { id: 'commercial', label: 'Commercial & Tarifs', icon: <CheckCircle2 className="h-4 w-4" /> },
    { id: 'content', label: 'Contenu & Catégories', icon: <FileText className="h-4 w-4" /> },
    { id: 'moderation', label: 'Modération', icon: <Flag className="h-4 w-4" /> },
    { id: 'audit', label: 'Journal d’audit', icon: <ShieldCheck className="h-4 w-4" /> },
  ];

  const handleAction = async (fn: () => Promise<any>, message: string) => {
    try {
      await fn();
      setFeedback(message);
      await loadAdmin();
      onRefreshGlobal();
    } catch (err: any) {
      setFeedback(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-emerald-700">BS4U ADMIN · Back-Office</p>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Administration de BS4U DISCOVER
          </h1>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Quitter l’administration
        </button>
      </div>

      {feedback && (
        <div role="status" className="mt-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="text-xs font-semibold underline">
            Fermer
          </button>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-1.5 border-b border-slate-200 pb-4">
        {navTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {loading || !data ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Chargement du back-office...
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {tab === 'dashboard' && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {[
                { label: 'Utilisateurs', val: data.kpis.usersCount },
                { label: 'Membres BS4U', val: data.kpis.bs4uMembersCount },
                { label: 'Entreprises', val: data.kpis.businessesCount },
                { label: 'Produits', val: data.kpis.productsCount },
                { label: 'Services', val: data.kpis.servicesCount },
                { label: 'Talents', val: data.kpis.talentsCount },
                { label: 'Annonces actives', val: data.kpis.activeListingsCount },
                { label: 'Signalements ouverts', val: data.kpis.openReportsCount },
                { label: 'Vues totales', val: data.kpis.totalViewsCount },
                { label: 'Revenus mensuels', val: formatFCFA(data.kpis.estimatedRevenueFcfa) },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-xs text-slate-500">{kpi.label}</p>
                  <p className="mt-1 font-mono-num text-xl font-bold text-slate-900">{kpi.val}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'users' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 overflow-x-auto">
              <h2 className="font-display text-lg font-bold text-slate-900">Gestion des utilisateurs</h2>
              <table className="mt-4 w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-2">Nom</th>
                    <th className="py-2">Email & Ville</th>
                    <th className="py-2">Statuts & Badges</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.users.map((u: any) => (
                    <tr key={u.id}>
                      <td className="py-3 font-medium text-slate-900">{u.fullName}</td>
                      <td className="py-3 text-xs text-slate-500">{u.email} · {u.location}</td>
                      <td className="py-3 text-xs">
                        <span className="font-semibold">{u.accountStatus}</span>
                        {u.isBs4uMember && <span className="ml-2 text-amber-700">· Membre BS4U</span>}
                        {u.isVerifiedProfessional && <span className="ml-2 text-emerald-700">· Pro vérifié</span>}
                      </td>
                      <td className="py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            handleAction(
                              () => api.adminUpdateUser(u.id, { isVerifiedProfessional: !u.isVerifiedProfessional }),
                              `Badge Professionnel vérifié mis à jour pour ${u.fullName}.`
                            )
                          }
                          className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                        >
                          {u.isVerifiedProfessional ? 'Retirer Pro vérifié' : 'Vérifier Pro'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAction(
                              () => api.adminUpdateUser(u.id, { accountStatus: u.accountStatus === 'active' ? 'suspended' : 'active' }),
                              `Statut de ${u.fullName} mis à jour.`
                            )
                          }
                          className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                        >
                          {u.accountStatus === 'active' ? 'Suspendre' : 'Réactiver'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'listings' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">Produits ({data.products.length})</h2>
                <div className="mt-4 divide-y divide-slate-100">
                  {data.products.map((p: any) => (
                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{p.name}</p>
                        <p className="text-xs text-slate-500">
                          {formatFCFA(p.priceFcfa)} · Statut : {p.status} · {p.isSponsored ? 'Sponsorisé' : 'Standard'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleAction(
                              () => api.adminModerateListing('product', p.id, { isSponsored: !p.isSponsored }),
                              'Mise en avant mise à jour.'
                            )
                          }
                          className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                        >
                          {p.isSponsored ? 'Retirer sponsor' : 'Sponsoriser'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAction(
                              () => api.adminModerateListing('product', p.id, { status: p.status === 'active' ? 'suspended' : 'active' }),
                              'Statut annonce mis à jour.'
                            )
                          }
                          className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                        >
                          {p.status === 'active' ? 'Suspendre' : 'Valider'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">Talents & Entreprises</h2>
                <div className="mt-4 divide-y divide-slate-100">
                  {data.talents.map((t: any) => (
                    <div key={t.id} className="flex items-center justify-between py-2.5 text-sm">
                      <span>Talent : <strong>{t.displayName}</strong> ({t.profession})</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleAction(
                            () => api.adminModerateListing('talent', t.id, { isRecommended: !t.isRecommended }),
                            'Badge Talent recommandé mis à jour.'
                          )
                        }
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                      >
                        {t.isRecommended ? 'Retirer recommandé' : 'Recommander'}
                      </button>
                    </div>
                  ))}
                  {data.businesses.map((b: any) => (
                    <div key={b.id} className="flex items-center justify-between py-2.5 text-sm">
                      <span>Entreprise : <strong>{b.name}</strong> ({b.location})</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleAction(
                            () => api.adminModerateListing('business', b.id, { isVerifiedBusiness: !b.isVerifiedBusiness }),
                            'Badge Entreprise vérifiée mis à jour.'
                          )
                        }
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                      >
                        {b.isVerifiedBusiness ? 'Retirer vérifiée' : 'Vérifier entreprise'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'bs4u' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Vérification des membres BS4U & Attribution des badges
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Règle stricte : valider « Membre BS4U » n’accorde jamais automatiquement le badge « Professionnel vérifié ».
                </p>
                <div className="mt-4 divide-y divide-slate-100">
                  {data.users.map((u: any) => {
                    const mem = data.memberships.find((m: any) => m.userId === u.id);
                    return (
                      <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                        <div>
                          <p className="font-semibold text-slate-900">{u.fullName}</p>
                          <p className="text-xs text-slate-500">
                            Adhésion : {mem ? `${mem.status} (${mem.membershipNumber})` : 'Non membre BS4U'} · Pro vérifié : {u.isVerifiedProfessional ? 'Oui' : 'Non'}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleAction(
                                () => api.adminUpdateBs4u(u.id, { status: mem?.status === 'verified' ? 'revoked' : 'verified', isFeatured: true }),
                                `Adhésion BS4U mise à jour pour ${u.fullName}.`
                              )
                            }
                            className="rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                          >
                            {mem?.status === 'verified' ? 'Révoquer Membre BS4U' : 'Valider Membre BS4U'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAction(
                    () =>
                      api.adminAddSuccessStory({
                        memberName: storyMemberName,
                        businessName: storyBizName,
                        quote: storyQuote,
                        impactMetric: storyMetric,
                      }),
                    'Success Story publiée.'
                  );
                  setStoryMemberName('');
                  setStoryBizName('');
                  setStoryQuote('');
                  setStoryMetric('');
                }}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-3"
              >
                <h3 className="font-display text-base font-bold text-slate-900">Publier une Success Story BS4U</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={storyMemberName}
                    onChange={(e) => setStoryMemberName(e.target.value)}
                    placeholder="Nom du membre"
                    className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={storyBizName}
                    onChange={(e) => setStoryBizName(e.target.value)}
                    placeholder="Nom de l'entreprise"
                    className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={storyMetric}
                    onChange={(e) => setStoryMetric(e.target.value)}
                    placeholder="Impact chiffré (ex: +40% CA)"
                    className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <textarea
                  required
                  minLength={15}
                  rows={2}
                  value={storyQuote}
                  onChange={(e) => setStoryQuote(e.target.value)}
                  placeholder="Témoignage du membre..."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">
                  Publier la Success Story
                </button>
              </form>
            </div>
          )}

          {tab === 'commercial' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">Configuration tarifaire & Monétisation</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {data.pricingTiers.map((tier: any) => (
                  <div key={tier.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                    <p className="font-semibold text-slate-900">{tier.name}</p>
                    <p className="font-mono-num text-lg font-bold text-emerald-800">{formatFCFA(tier.priceFcfa)}</p>
                    <p className="text-xs text-slate-500">Limite : {tier.maxFreeListings} annonces</p>
                    <button
                      type="button"
                      onClick={() =>
                        handleAction(
                          () => api.adminUpdatePricing(tier.id, { priceFcfa: tier.priceFcfa + 2500 }),
                          'Tarif mis à jour (+2 500 FCFA).'
                        )
                      }
                      className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
                    >
                      Ajuster +2 500 FCFA
                    </button>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-100 pt-4 text-xs text-slate-600">
                Passerelles configurées pour le Cameroun : <strong>MTN Mobile Money</strong> · <strong>Orange Money</strong> · Abonnements actifs : {data.subscriptions.length} · Promotions : {data.promotions.length}
              </div>
            </div>
          )}

          {tab === 'content' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAction(
                    () => api.adminAddCategory({ name: newCatName, type: newCatType }),
                    'Catégorie ajoutée.'
                  );
                  setNewCatName('');
                }}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-3"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">Ajouter une catégorie</h2>
                <select
                  value={newCatType}
                  onChange={(e) => setNewCatType(e.target.value as any)}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                >
                  <option value="product">Catégorie Produit</option>
                  <option value="service">Catégorie Service</option>
                </select>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Nom de la nouvelle catégorie"
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
                  Créer la catégorie
                </button>
              </form>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAction(
                    () => api.adminUpdateContent({ announcementTitle: bannerTitle, announcementSubtitle: bannerSub }),
                    'Bannière d’accueil mise à jour.'
                  );
                }}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-3"
              >
                <h2 className="font-display text-lg font-bold text-slate-900">Bannière institutionnelle d’accueil</h2>
                <input
                  type="text"
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="text"
                  value={bannerSub}
                  onChange={(e) => setBannerSub(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">
                  Enregistrer la bannière
                </button>
              </form>
            </div>
          )}

          {tab === 'moderation' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">Signalements ({data.reports.length})</h2>
              {data.reports.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Aucun signalement enregistré actuellement.</p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {data.reports.map((rep: any) => (
                    <div key={rep.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{rep.targetLabel} — {rep.reason}</p>
                        <p className="text-xs text-slate-500">{rep.details || 'Sans détail supplémentaire'} · Statut : {rep.status}</p>
                      </div>
                      {rep.status === 'open' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleAction(() => api.adminResolveReport(rep.id, { status: 'resolved', resolutionNote: 'Traité par modération' }), 'Signalement résolu.')}
                            className="rounded-md bg-emerald-700 px-3 py-1 text-xs font-semibold text-white"
                          >
                            Résoudre
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAction(() => api.adminResolveReport(rep.id, { status: 'dismissed', resolutionNote: 'Classé sans suite' }), 'Signalement classé.')}
                            className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium"
                          >
                            Classer
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'audit' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">Journal d’audit administratif</h2>
              <div className="mt-4 divide-y divide-slate-100 text-xs">
                {data.auditLogs.map((log: any) => (
                  <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div>
                      <span className="font-mono-num font-semibold text-slate-900">{log.action}</span>
                      <span className="ml-2 text-slate-600">{log.details}</span>
                    </div>
                    <span className="font-mono-num text-slate-400">
                      {new Date(log.createdAt).toLocaleString('fr-FR')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
