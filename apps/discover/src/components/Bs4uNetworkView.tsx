import React, { useState } from 'react';
import { Award, CheckCircle2, ShieldCheck } from 'lucide-react';
import { CAMEROON_LOCATIONS } from '../shared/constants';
import { formatFCFA } from '../shared/marketplaceLogic';
import type {
  EnrichedBusiness,
  InstitutionalContent,
  PricingTier,
  PublicProfileSummary,
  SuccessStory,
} from '../shared/types';
import { api, type SelfUser } from '../utils/api';

interface Bs4uNetworkViewProps {
  publicProfiles: PublicProfileSummary[];
  businesses: EnrichedBusiness[];
  successStories: SuccessStory[];
  pricingTiers: PricingTier[];
  institutionalContent: InstitutionalContent;
  currentUser: SelfUser | null;
  onOpenAuth: () => void;
  onSelectBusiness: (b: EnrichedBusiness) => void;
  onRefresh: () => void;
}

export const Bs4uNetworkView: React.FC<Bs4uNetworkViewProps> = ({
  publicProfiles,
  businesses,
  successStories,
  pricingTiers,
  institutionalContent,
  currentUser,
  onOpenAuth,
  onSelectBusiness,
  onRefresh,
}) => {
  const [chapter, setChapter] = useState(currentUser?.location || 'Douala');
  const [membershipNumber, setMembershipNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const bs4uMembers = publicProfiles.filter((p) => p.isBs4uMember);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      await api.applyBs4u({ chapter, membershipNumber, notes });
      setFeedback({
        type: 'ok',
        text: 'Votre demande de vérification / adhésion BS4U a été transmise au comité pour validation.',
      });
      setNotes('');
      onRefresh();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="rounded-2xl bg-slate-900 p-8 text-white sm:p-12">
        <p className="text-xs font-semibold text-amber-300">Association Business Starter For You</p>
        <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold sm:text-4xl">
          Réseau BS4U, Membres vérifiés & Success Stories
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">
          {institutionalContent.associationIntro} {institutionalContent.associationMission}
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-800 pt-6 sm:grid-cols-3">
          <div>
            <p className="font-mono-num text-2xl font-bold text-white">{bs4uMembers.length}</p>
            <p className="text-xs text-slate-400">Membres BS4U vérifiés sur la marketplace</p>
          </div>
          <div>
            <p className="font-mono-num text-2xl font-bold text-white">{successStories.length}</p>
            <p className="text-xs text-slate-400">Success Stories documentées</p>
          </div>
          <div>
            <p className="font-mono-num text-2xl font-bold text-white">100%</p>
            <p className="text-xs text-slate-400">Attribution des badges tracée par audit</p>
          </div>
        </div>
      </section>

      {/* Gouvernance des badges */}
      <section>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Système de valorisation et gouvernance des badges
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          BS4U DISCOVER distingue clairement l’appartenance associative de la vérification professionnelle : un membre BS4U n’obtient jamais automatiquement le statut « Professionnel vérifié ».
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-700">
              <Award className="h-4 w-4" aria-hidden="true" />
              Membre BS4U
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Atteste uniquement de l’adhésion active et vérifiée à l’association Business Starter For You.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Professionnel vérifié
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Attribué indépendamment après contrôle d’identité et justificatifs d’activité (ouvert aux non-membres).
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              Entreprise vérifiée
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Confirme l’existence commerciale et la vitrine validée par la modération.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Award className="h-4 w-4 text-slate-700" aria-hidden="true" />
              Talent recommandé
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Profil sélectionné pour la qualité de son portfolio et ses réalisations vérifiables.
            </p>
          </div>
        </div>
      </section>

      {/* Membres BS4U à l'honneur */}
      <section>
        <h2 className="font-display text-2xl font-bold text-slate-900">Membres BS4U vérifiés</h2>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {bs4uMembers.map((member) => {
            const biz = businesses.find((b) => b.ownerId === member.id);
            return (
              <div key={member.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900">{member.fullName}</h3>
                    <p className="text-xs text-slate-500">{member.location}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    Membre BS4U
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-600 line-clamp-2">
                  {member.bio || 'Entrepreneur actif au sein de Business Starter For You.'}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className={member.isVerifiedProfessional ? 'font-medium text-emerald-700' : 'text-slate-400'}>
                    {member.isVerifiedProfessional ? 'Professionnel vérifié' : 'Vérification pro en attente'}
                  </span>
                  {biz && (
                    <button
                      type="button"
                      onClick={() => onSelectBusiness(biz)}
                      className="font-semibold text-emerald-700 hover:underline"
                    >
                      Vitrine →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Success Stories */}
      <section>
        <h2 className="font-display text-2xl font-bold text-slate-900">Success Stories</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {successStories.map((story) => (
            <article key={story.id} className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>{story.sector} · {story.location}</span>
                <span className="font-semibold text-emerald-700">{story.impactMetric}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-slate-900">{story.businessName}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">« {story.quote} »</p>
              <p className="mt-4 text-xs font-semibold text-slate-900">— {story.memberName}, Membre BS4U</p>
            </article>
          ))}
        </div>
      </section>

      {/* Modèle économique & Formules */}
      <section>
        <h2 className="font-display text-2xl font-bold text-slate-900">Offres & Monétisation évolutive</h2>
        <p className="mt-1 text-sm text-slate-600">
          L’inscription et la publication de base sont gratuites. Des options payantes évolutives (MTN Mobile Money, Orange Money) permettent de sponsoriser vos annonces.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pricingTiers.map((tier) => (
            <div key={tier.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-6">
              <h3 className="font-display text-lg font-bold text-slate-900">{tier.name}</h3>
              <p className="mt-1 text-xs text-slate-500">{tier.audience}</p>
              <div className="mt-4 border-b border-slate-100 pb-4">
                <span className="font-mono-num text-2xl font-bold text-slate-900">
                  {tier.priceFcfa === 0 ? 'Gratuit' : formatFCFA(tier.priceFcfa)}
                </span>
                {tier.priceFcfa > 0 && (
                  <span className="ml-1.5 text-xs text-slate-500">{tier.periodLabel}</span>
                )}
              </div>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Demande d'adhésion / vérification BS4U */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Rejoindre l’association BS4U ou faire vérifier votre adhésion
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Déjà adhérent ? Indiquez votre numéro de membre et votre antenne locale pour obtenir le badge « Membre BS4U » après validation de l’administration.
            </p>
            {currentUser?.membership && (
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
                <p className="font-semibold text-slate-900">
                  Statut actuel :{' '}
                  {currentUser.membership.status === 'verified'
                    ? 'Membre BS4U vérifié'
                    : currentUser.membership.status === 'pending'
                      ? 'Vérification en cours'
                      : 'Révoqué'}
                </p>
                <p className="mt-1 font-mono-num text-xs text-slate-600">
                  N° {currentUser.membership.membershipNumber} · Antenne {currentUser.membership.chapter}
                </p>
              </div>
            )}
          </div>

          <form onSubmit={handleApply} className="space-y-4 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="bs4u-chapter" className="block text-xs font-semibold text-slate-700">
                  Antenne / Ville
                </label>
                <select
                  id="bs4u-chapter"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                >
                  {CAMEROON_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="bs4u-number" className="block text-xs font-semibold text-slate-700">
                  N° d’adhérent (facultatif)
                </label>
                <input
                  id="bs4u-number"
                  type="text"
                  value={membershipNumber}
                  onChange={(e) => setMembershipNumber(e.target.value)}
                  placeholder="Ex: BS4U-DLA-2026-045"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="bs4u-notes" className="block text-xs font-semibold text-slate-700">
                Présentation de votre activité ou motif d’adhésion
              </label>
              <textarea
                id="bs4u-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Décrivez votre projet ou entreprise..."
                className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"
              />
            </div>

            {feedback && (
              <p
                role="status"
                className={`rounded-lg p-3 text-sm ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-rose-50 text-rose-800'
                }`}
              >
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {currentUser
                ? submitting
                  ? 'Envoi en cours...'
                  : 'Soumettre ma demande BS4U'
                : 'Se connecter pour adhérer'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
