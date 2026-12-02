import React, { useEffect, useRef, useState } from 'react';
import {
  Flag,
  Globe,
  Heart,
  MapPin,
  MessageSquare,
  Phone,
  Share2,
  Star,
  X,
} from 'lucide-react';
import {
  calculateDiscountPercent,
  formatFCFA,
  formatWhatsappUrl,
} from '../shared/marketplaceLogic';
import type {
  EnrichedBusiness,
  EnrichedProduct,
  EnrichedService,
  EnrichedTalent,
  Favorite,
  Review,
} from '../shared/types';
import { api, type SelfUser } from '../utils/api';
import { Bs4uInlineMarker, SafeImage } from './MarketplaceCards';

export type SelectedItem =
  | { type: 'product'; data: EnrichedProduct }
  | { type: 'service'; data: EnrichedService }
  | { type: 'talent'; data: EnrichedTalent }
  | { type: 'business'; data: EnrichedBusiness };

interface DetailModalProps {
  item: SelectedItem | null;
  favorites: Favorite[];
  reviews: Review[];
  products: EnrichedProduct[];
  services: EnrichedService[];
  currentUser: SelfUser | null;
  onClose: () => void;
  onToggleFavorite: (type: 'product' | 'service' | 'talent' | 'business', id: string) => void;
  onSelectOther: (item: SelectedItem) => void;
  onRefresh: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  item,
  favorites,
  reviews,
  products,
  services,
  currentUser,
  onClose,
  onToggleFavorite,
  onSelectOther,
  onRefresh,
}) => {
  const [contactOpen, setContactOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollRef, setEnrollRef] = useState<string | null>(null);
  const enrollIdempotencyKey = useRef<string>('');

  const [senderName, setSenderName] = useState(currentUser?.fullName || '');
  const [senderEmail, setSenderEmail] = useState(currentUser?.email || '');
  const [senderPhone, setSenderPhone] = useState(currentUser?.phone || '');
  const [message, setMessage] = useState('');

  const [projectDetails, setProjectDetails] = useState('');
  const [budgetFcfa, setBudgetFcfa] = useState('');
  const [desiredTimeline, setDesiredTimeline] = useState('');

  const [reportReason, setReportReason] = useState('Annonce trompeuse ou suspecte');
  const [reportDetails, setReportDetails] = useState('');

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    if (!item) return;
    setContactOpen(false);
    setQuoteOpen(false);
    setReportOpen(false);
    setEnrollOpen(false);
    setEnrollRef(null);
    setStatusMsg(null);
    setSenderName(currentUser?.fullName || '');
    setSenderEmail(currentUser?.email || '');
    setSenderPhone(currentUser?.phone || '');
    api.trackView(item.type, item.data.id).catch(() => {});
  }, [item?.type, item?.data.id, currentUser]);

  if (!item) return null;

  const isFav = favorites.some(
    (f) => f.targetType === item.type && f.targetId === item.data.id
  );
  const itemReviews = reviews.filter(
    (r) => r.targetType === item.type && r.targetId === item.data.id
  );

  const recipientUserId =
    item.type === 'product'
      ? item.data.sellerId
      : item.type === 'service'
        ? item.data.providerId
        : item.type === 'talent'
          ? item.data.userId
          : item.data.ownerId;

  const title =
    item.type === 'product' || item.type === 'service' || item.type === 'business'
      ? item.data.name
      : item.data.displayName;

  const contactPhone =
    item.type === 'product' || item.type === 'service'
      ? item.data.contactPhone
      : item.type === 'business'
        ? item.data.phone
        : undefined;

  const contactWhatsapp =
    item.type === 'product' || item.type === 'service'
      ? item.data.contactWhatsapp
      : item.type === 'business'
        ? item.data.whatsapp
        : undefined;

  const isTalentProtected = item.type === 'talent' && item.data.contactProtected;
  const whatsappUrl =
    !isTalentProtected
      ? formatWhatsappUrl(contactWhatsapp || contactPhone, `Bonjour, je vous contacte via BS4U DISCOVER au sujet de : ${title}`)
      : null;

  const handleShare = () => {
    const shareText = `${title} — BS4U DISCOVER (${window.location.origin})`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  const handleSendContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    try {
      await api.sendInquiry({
        senderName,
        senderEmail,
        senderPhone,
        recipientUserId,
        targetType: item.type,
        targetId: item.data.id,
        targetTitle: title,
        message,
      });
      setStatusMsg({ type: 'ok', text: 'Votre message a bien été envoyé. Le destinataire a reçu une notification.' });
      setMessage('');
      setContactOpen(false);
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: err.message });
    }
  };

  const handleSendQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (item.type !== 'service') return;
    setStatusMsg(null);
    try {
      await api.requestQuote({
        requesterName: senderName,
        requesterEmail: senderEmail,
        requesterPhone: senderPhone,
        serviceId: item.data.id,
        projectDetails,
        budgetFcfa: budgetFcfa ? Number(budgetFcfa) : undefined,
        desiredTimeline,
      });
      setStatusMsg({ type: 'ok', text: 'Demande de devis envoyée avec succès.' });
      setProjectDetails('');
      setQuoteOpen(false);
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: err.message });
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    try {
      await api.submitReport({
        targetType: item.type,
        targetId: item.data.id,
        targetLabel: title,
        reason: reportReason,
        details: reportDetails,
        reporterEmail: senderEmail || undefined,
      });
      setStatusMsg({ type: 'ok', text: 'Signalement transmis à l’équipe de modération BS4U.' });
      setReportDetails('');
      setReportOpen(false);
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: err.message });
    }
  };

  const handleEnroll = async () => {
    if (!currentUser) {
      setStatusMsg({ type: 'err', text: 'Connectez-vous pour vous inscrire à cette offre.' });
      setEnrollOpen(false);
      return;
    }
    if (item?.type !== 'service') return;
    setEnrolling(true);
    setStatusMsg(null);
    try {
      const offerType = (item.data as any).offerType ?? 'service';
      const result = await api.enroll({
        offerId: item.data.id,
        offerType,
        idempotencyKey: enrollIdempotencyKey.current,
      });
      setEnrollRef(result.reference);
      setEnrollOpen(false);
      setStatusMsg({ type: 'ok', text: `Inscription confirmée — Référence : ${result.reference}` });
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: err.message });
    } finally {
      setEnrolling(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setStatusMsg({ type: 'err', text: 'Connectez-vous pour publier un avis.' });
      return;
    }
    try {
      await api.createReview({
        targetType: item.type,
        targetId: item.data.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewComment('');
      setStatusMsg({ type: 'ok', text: 'Merci ! Votre avis a été publié.' });
      onRefresh();
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: err.message });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <p className="truncate text-xs font-semibold text-slate-500">
            {item.type === 'product'
              ? `Produit · ${item.data.category}`
              : item.type === 'service'
                ? `Service · ${item.data.category}`
                : item.type === 'talent'
                  ? `Profil Talent · ${item.data.profession}`
                  : `Vitrine Entreprise · ${item.data.sector}`}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              {copiedShare ? 'Lien copié' : 'Partager'}
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(item.type, item.data.id)}
              aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium ${
                isFav
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
              {isFav ? 'Enregistré' : 'Favori'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la fiche"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-8">
          {statusMsg && (
            <div
              role="status"
              className={`rounded-lg p-3.5 text-sm font-medium ${
                statusMsg.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            {/* Media Column */}
            <div className="md:col-span-5">
              <div className="aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <SafeImage
                  src={
                    item.type === 'product'
                      ? item.data.images[0]
                      : item.type === 'service'
                        ? item.data.images[0]
                        : item.type === 'talent'
                          ? item.data.avatarUrl || item.data.profile.avatarUrl
                          : item.data.logoUrl || item.data.gallery[0]
                  }
                  alt={title}
                  fallbackLabel={title}
                  kind={item.type}
                />
              </div>

              {/* Action buttons */}
              <div className="mt-4 space-y-2.5">
                {item.type === 'service' && (item.data as any).offerType && (
                  <button
                    type="button"
                    onClick={() => {
                      enrollIdempotencyKey.current = `${currentUser?.id ?? 'anon'}:${item.data.id}:${Date.now().toString(36)}`;
                      setEnrollOpen((prev) => !prev);
                      setQuoteOpen(false);
                      setContactOpen(false);
                    }}
                    className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    {enrollRef ? `✓ Inscrit — Réf. ${enrollRef}` : 'S\'inscrire à cette offre'}
                  </button>
                )}
                {item.type === 'service' && !(item.data as any).offerType && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuoteOpen(true);
                      setContactOpen(false);
                    }}
                    className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    Demander un devis
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setContactOpen((prev) => !prev);
                    setQuoteOpen(false);
                  }}
                  className={`w-full rounded-lg py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                    item.type === 'service'
                      ? 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                      : 'bg-emerald-700 text-white hover:bg-emerald-800'
                  }`}
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  {item.type === 'talent'
                    ? 'Contacter ce talent (protégé)'
                    : 'Envoyer un message'}
                </button>

                {!isTalentProtected && (whatsappUrl || contactPhone) && (
                  <div className="grid grid-cols-2 gap-2">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        WhatsApp
                      </a>
                    )}
                    {contactPhone && (
                      <a
                        href={`tel:${contactPhone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        Appeler
                      </a>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setReportOpen((prev) => !prev)}
                  className="inline-flex w-full items-center justify-center gap-1.5 pt-2 text-xs text-slate-500 hover:text-rose-700"
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  Signaler cette fiche
                </button>
              </div>
            </div>

            {/* Info Column */}
            <div className="md:col-span-7 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">{title}</h2>

                {item.type === 'product' && (
                  <>
                    <div className="mt-2 flex flex-wrap items-baseline gap-3">
                      <span className="font-mono-num text-2xl font-bold text-emerald-800">
                        {formatFCFA(
                          item.data.promoPriceFcfa && item.data.promoPriceFcfa > 0
                            ? item.data.promoPriceFcfa
                            : item.data.priceFcfa
                        )}
                      </span>
                      {calculateDiscountPercent(item.data.priceFcfa, item.data.promoPriceFcfa) > 0 && (
                        <>
                          <span className="font-mono-num text-sm text-slate-400 line-through">
                            {formatFCFA(item.data.priceFcfa)}
                          </span>
                          <span className="text-xs font-semibold text-amber-700">
                            -{calculateDiscountPercent(item.data.priceFcfa, item.data.promoPriceFcfa)}%
                          </span>
                        </>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      État : {item.data.condition} · {item.data.location} ·{' '}
                      {item.data.isAvailable ? 'Disponible' : 'Indisponible'}
                      {item.data.stockQuantity !== undefined ? ` (${item.data.stockQuantity} en stock)` : ''}
                    </p>
                    <div className="mt-3">
                      <Bs4uInlineMarker
                        isBs4uMember={item.data.seller.isBs4uMember}
                        isVerifiedProfessional={item.data.seller.isVerifiedProfessional}
                      />
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-slate-700">{item.data.description}</p>
                    <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      Vendu par <strong className="text-slate-900">{item.data.businessName || item.data.seller.fullName}</strong> · {item.data.seller.location}
                    </div>
                  </>
                )}

                {item.type === 'service' && (
                  <>
                    <div className="mt-2 font-mono-num text-xl font-bold text-emerald-800">
                      {item.data.pricingMode === 'fixed' ? formatFCFA(item.data.priceFcfa) : 'Tarif sur devis'}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Modalité : {item.data.modality} · Zone : {item.data.interventionZone} · Délai : {item.data.deliveryDelay} · {item.data.availability}
                    </p>
                    <div className="mt-3">
                      <Bs4uInlineMarker
                        isBs4uMember={item.data.provider.isBs4uMember}
                        isVerifiedProfessional={item.data.provider.isVerifiedProfessional}
                      />
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-slate-700">{item.data.description}</p>
                    <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      Prestataire : <strong className="text-slate-900">{item.data.businessName || item.data.provider.fullName}</strong>
                    </div>

                    {/* Autres prestations du prestataire */}
                    {services.filter((s) => s.providerId === item.data.providerId && s.id !== item.data.id).length > 0 && (
                      <div className="mt-4 border-t border-slate-100 pt-4">
                        <p className="text-xs font-semibold text-slate-700">Autres prestations du prestataire</p>
                        <div className="mt-2 space-y-1.5">
                          {services
                            .filter((s) => s.providerId === item.data.providerId && s.id !== item.data.id)
                            .map((other) => (
                              <button
                                key={other.id}
                                type="button"
                                onClick={() => onSelectOther({ type: 'service', data: other })}
                                className="block text-left text-xs font-medium text-emerald-700 hover:underline"
                              >
                                {other.name} →
                              </button>
                            ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {item.type === 'talent' && (
                  <>
                    <p className="mt-1 text-base font-medium text-emerald-800">{item.data.profession}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.data.location} · {item.data.yearsExperience} ans d’expérience · {item.data.availability}
                      {item.data.rateLabel ? ` · ${item.data.rateLabel}` : ''}
                    </p>
                    <div className="mt-3">
                      <Bs4uInlineMarker
                        isBs4uMember={item.data.profile.isBs4uMember}
                        isVerifiedProfessional={item.data.profile.isVerifiedProfessional}
                      />
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-slate-700">{item.data.presentation}</p>
                    <div className="mt-4 space-y-3 text-sm">
                      <div>
                        <p className="text-xs font-semibold text-slate-700">Compétences clés</p>
                        <p className="mt-1 text-xs text-slate-600">{item.data.skills.join(' · ')}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-700">Collaborations recherchées</p>
                        <p className="mt-1 text-xs text-slate-600">{item.data.collaborationTypes.join(' · ')}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-700">Formation</p>
                        <p className="mt-1 text-xs text-slate-600">{item.data.education}</p>
                      </div>
                      {item.data.achievements.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-slate-700">Réalisations</p>
                          <ul className="mt-1 list-disc pl-4 text-xs text-slate-600 space-y-1">
                            {item.data.achievements.map((a) => (
                              <li key={a}>{a}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {item.data.portfolio.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-slate-700">Portfolio</p>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {item.data.portfolio.map((pf) => (
                              <div key={pf.id} className="rounded-lg border border-slate-200 p-3 text-xs">
                                <p className="font-semibold text-slate-900">{pf.title} ({pf.year})</p>
                                <p className="mt-1 text-slate-600">{pf.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {item.type === 'business' && (
                  <>
                    <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.data.address}, {item.data.location} · {item.data.viewsCount} vues
                    </p>
                    <div className="mt-3">
                      <Bs4uInlineMarker
                        isBs4uMember={item.data.owner.isBs4uMember}
                        isVerifiedProfessional={item.data.isVerifiedBusiness}
                      />
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-slate-700">{item.data.description}</p>
                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
                      <span>Tél : {item.data.phone}</span>
                      <span>Email : {item.data.email}</span>
                      {item.data.website && (
                        <a
                          href={item.data.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                        >
                          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                          Site web
                        </a>
                      )}
                    </div>
                    {item.data.teamMembers.length > 0 && (
                      <div className="mt-4 border-t border-slate-100 pt-4">
                        <p className="text-xs font-semibold text-slate-700">Équipe</p>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs">
                          {item.data.teamMembers.map((tm) => (
                            <span key={tm.id} className="text-slate-700">
                              <strong>{tm.name}</strong> ({tm.roleTitle})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Products & Services of this business */}
                    <div className="mt-4 border-t border-slate-100 pt-4 space-y-2">
                      <p className="text-xs font-semibold text-slate-700">Catalogue de l’entreprise</p>
                      {products
                        .filter((p) => p.businessId === item.data.id)
                        .map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => onSelectOther({ type: 'product', data: p })}
                            className="block text-left text-xs font-medium text-emerald-700 hover:underline"
                          >
                            Produit : {p.name} ({formatFCFA(p.promoPriceFcfa || p.priceFcfa)}) →
                          </button>
                        ))}
                      {services
                        .filter((s) => s.businessId === item.data.id)
                        .map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => onSelectOther({ type: 'service', data: s })}
                            className="block text-left text-xs font-medium text-emerald-700 hover:underline"
                          >
                            Service : {s.name} →
                          </button>
                        ))}
                    </div>
                  </>
                )}
              </div>

              {/* Contact Form */}
              {contactOpen && (
                <form onSubmit={handleSendContact} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-sm font-semibold text-slate-900">Formulaire de contact sécurisé</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Votre nom complet"
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                    <input
                      type="tel"
                      required
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="Téléphone (+237...)"
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                  </div>
                  <input
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="Votre adresse email"
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Précisez votre demande (quantité, disponibilité, collaboration)..."
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    Envoyer le message
                  </button>
                </form>
              )}

              {/* Enrollment Form */}
              {enrollOpen && item.type === 'service' && (
                <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <h3 className="text-sm font-semibold text-emerald-900">
                    {(item.data as any).offerType === 'training' ? 'S\'inscrire à la formation' : 'Souscrire à ce service'}
                  </h3>
                  <div className="rounded-lg border border-emerald-100 bg-white p-3 text-sm">
                    <p className="font-semibold text-slate-900">{item.data.name}</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Prestataire : {item.data.businessName || item.data.provider.fullName}
                    </p>
                    <p className="mt-1 font-mono-num font-bold text-emerald-800">
                      {item.data.priceFcfa ? item.data.priceFcfa.toLocaleString('fr-FR') + ' FCFA' : 'Gratuit'}
                    </p>
                    {(item.data as any).durationHours && (
                      <p className="mt-1 text-xs text-slate-500">Durée : {(item.data as any).durationHours} h</p>
                    )}
                  </div>
                  {!currentUser ? (
                    <p className="text-sm text-amber-800 font-medium">
                      Connectez-vous pour confirmer votre inscription.
                    </p>
                  ) : (
                    <p className="text-xs text-slate-600">
                      Votre inscription sera enregistrée au nom de <strong>{currentUser.fullName}</strong> ({currentUser.email}).
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleEnroll}
                    disabled={enrolling || !currentUser}
                    className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {enrolling ? 'Enregistrement…' : 'Confirmer l\'inscription'}
                  </button>
                </div>
              )}

              {/* Quote Form */}
              {quoteOpen && item.type === 'service' && (
                <form onSubmit={handleSendQuote} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="text-sm font-semibold text-slate-900">Demander un devis</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Votre nom"
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                    <input
                      type="email"
                      required
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="Email"
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                    <input
                      type="tel"
                      required
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="Téléphone"
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="number"
                      value={budgetFcfa}
                      onChange={(e) => setBudgetFcfa(e.target.value)}
                      placeholder="Budget estimé en FCFA (facultatif)"
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                    <input
                      type="text"
                      value={desiredTimeline}
                      onChange={(e) => setDesiredTimeline(e.target.value)}
                      placeholder="Échéance souhaitée (ex: 2 semaines)"
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={projectDetails}
                    onChange={(e) => setProjectDetails(e.target.value)}
                    placeholder="Décrivez votre projet et vos attentes..."
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    Envoyer la demande de devis
                  </button>
                </form>
              )}

              {/* Report Form */}
              {reportOpen && (
                <form onSubmit={handleSubmitReport} className="space-y-3 rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                  <h3 className="text-sm font-semibold text-rose-900">Signaler un abus ou contenu non conforme</h3>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="h-10 w-full rounded-lg border border-rose-200 bg-white px-3 text-sm"
                  >
                    <option>Annonce trompeuse ou suspecte</option>
                    <option>Usurpation du badge Membre BS4U</option>
                    <option>Contenu interdit ou inapproprié</option>
                    <option>Tentative de fraude ou spam</option>
                  </select>
                  <textarea
                    rows={2}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Précisez les éléments constatés..."
                    className="w-full rounded-lg border border-rose-200 bg-white p-3 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
                  >
                    Transmettre le signalement
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Avis */}
          <div className="border-t border-slate-200 pt-6">
            <h3 className="font-display text-base font-bold text-slate-900">
              Avis clients ({itemReviews.length})
            </h3>
            {itemReviews.length > 0 && (
              <div className="mt-3 space-y-3">
                {itemReviews.map((rev) => (
                  <div key={rev.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-slate-900">{rev.authorName}</span>
                      <span className="inline-flex items-center gap-1 font-mono-num text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        {rev.rating}/5
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}

            {currentUser && (
              <form onSubmit={handleReviewSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
                <select
                  aria-label="Note"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                >
                  <option value={5}>5 / 5</option>
                  <option value={4}>4 / 5</option>
                  <option value={3}>3 / 5</option>
                  <option value={2}>2 / 5</option>
                  <option value={1}>1 / 5</option>
                </select>
                <input
                  type="text"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Partagez votre retour d'expérience..."
                  className="h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <button
                  type="submit"
                  className="h-10 rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Publier l’avis
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
