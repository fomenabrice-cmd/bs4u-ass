import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  CAMEROON_LOCATIONS,
  COLLABORATION_TYPES,
  PRODUCT_CATEGORIES,
  PRODUCT_CONDITIONS,
  SERVICE_CATEGORIES,
  SERVICE_MODALITIES,
} from '../shared/constants';
import type { CollaborationType } from '../shared/types';
import { api, type SelfUser } from '../utils/api';

interface PublishModalProps {
  open: boolean;
  currentUser: SelfUser | null;
  onClose: () => void;
  onRequireAuth: () => void;
  onPublished: () => void;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  open,
  currentUser,
  onClose,
  onRequireAuth,
  onPublished,
}) => {
  const [kind, setKind] = useState<'product' | 'service' | 'talent' | 'business'>('product');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Product fields
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pCat, setPCat] = useState(PRODUCT_CATEGORIES[0]);
  const [pPrice, setPPrice] = useState('');
  const [pPromoPrice, setPPromoPrice] = useState('');
  const [pCondition, setPCondition] = useState(PRODUCT_CONDITIONS[0]);
  const [pStock, setPStock] = useState('');
  const [pLocation, setPLocation] = useState(currentUser?.location || 'Douala');

  // Service fields
  const [sName, setSName] = useState('');
  const [sDesc, setSDesc] = useState('');
  const [sCat, setSCat] = useState(SERVICE_CATEGORIES[0]);
  const [sPricingMode, setSPricingMode] = useState<'quote' | 'fixed'>('quote');
  const [sPrice, setSPrice] = useState('');
  const [sZone, setSZone] = useState('Douala & Yaoundé');
  const [sModality, setSModality] = useState(SERVICE_MODALITIES[2]);
  const [sDelay, setSDelay] = useState('5 jours ouvrés');

  // Talent fields
  const [tProfession, setTProfession] = useState('');
  const [tPresentation, setTPresentation] = useState('');
  const [tSkills, setTSkills] = useState('');
  const [tExp, setTExp] = useState('3');
  const [tEdu, setTEdu] = useState('');
  const [tLocation, setTLocation] = useState(currentUser?.location || 'Douala');
  const [tAvail, setTAvail] = useState(AVAILABILITY_OPTIONS[0]);
  const [tCollabs, setTCollabs] = useState<CollaborationType[]>(['Freelance', 'Mission ponctuelle']);
  const [tRate, setTRate] = useState('');

  // Business fields
  const [bName, setBName] = useState('');
  const [bSector, setBSector] = useState(SERVICE_CATEGORIES[0]);
  const [bDesc, setBDesc] = useState('');
  const [bAddress, setBAddress] = useState('');
  const [bLocation, setBLocation] = useState(currentUser?.location || 'Douala');
  const [bPhone, setBPhone] = useState(currentUser?.phone || '');
  const [bEmail, setBEmail] = useState(currentUser?.email || '');
  const [bWebsite, setBWebsite] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      if (kind === 'product') {
        await api.createProduct({
          name: pName,
          description: pDesc,
          category: pCat,
          priceFcfa: Number(pPrice),
          promoPriceFcfa: pPromoPrice ? Number(pPromoPrice) : undefined,
          condition: pCondition,
          stockQuantity: pStock ? Number(pStock) : undefined,
          location: pLocation,
        });
      } else if (kind === 'service') {
        await api.createService({
          name: sName,
          description: sDesc,
          category: sCat,
          pricingMode: sPricingMode,
          priceFcfa: sPricingMode === 'fixed' ? Number(sPrice) : undefined,
          interventionZone: sZone,
          modality: sModality,
          deliveryDelay: sDelay,
        });
      } else if (kind === 'talent') {
        await api.upsertTalent({
          profession: tProfession,
          presentation: tPresentation,
          skills: tSkills.split(',').map((x) => x.trim()).filter(Boolean),
          yearsExperience: Number(tExp),
          education: tEdu,
          location: tLocation,
          availability: tAvail,
          collaborationTypes: tCollabs,
          rateLabel: tRate,
          contactProtected: true,
        });
      } else {
        await api.upsertBusiness({
          name: bName,
          sector: bSector,
          description: bDesc,
          address: bAddress,
          location: bLocation,
          phone: bPhone,
          email: bEmail,
          website: bWebsite || undefined,
        });
      }
      onPublished();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Publier une annonce sur BS4U DISCOVER"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Publier sur BS4U DISCOVER
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le formulaire de publication"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!currentUser && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <span>Connectez-vous ou créez un compte gratuit pour publier votre annonce.</span>
            <button
              type="button"
              onClick={onRequireAuth}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Se connecter / S’inscrire
            </button>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 sm:grid-cols-4">
          {[
            { id: 'product', label: 'Produit' },
            { id: 'service', label: 'Service' },
            { id: 'talent', label: 'Profil Talent' },
            { id: 'business', label: 'Entreprise' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => { setKind(tab.id as any); setError(null); }}
              className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                kind === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {kind === 'product' && (
            <>
              <div>
                <label htmlFor="pub-p-name" className="block text-xs font-semibold text-slate-700">Nom du produit *</label>
                <input
                  id="pub-p-name"
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Ex: Onduleur Solaire Hybride 3kVA"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="pub-p-cat" className="block text-xs font-semibold text-slate-700">Catégorie *</label>
                  <select
                    id="pub-p-cat"
                    value={pCat}
                    onChange={(e) => setPCat(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="pub-p-cond" className="block text-xs font-semibold text-slate-700">État *</label>
                  <select
                    id="pub-p-cond"
                    value={pCondition}
                    onChange={(e) => setPCondition(e.target.value as any)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    {PRODUCT_CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="pub-p-price" className="block text-xs font-semibold text-slate-700">Prix (FCFA) *</label>
                  <input
                    id="pub-p-price"
                    type="number"
                    required
                    min={1}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="150000"
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="pub-p-promo" className="block text-xs font-semibold text-slate-700">Prix promo (FCFA)</label>
                  <input
                    id="pub-p-promo"
                    type="number"
                    min={1}
                    value={pPromoPrice}
                    onChange={(e) => setPPromoPrice(e.target.value)}
                    placeholder="Facultatif"
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="pub-p-stock" className="block text-xs font-semibold text-slate-700">Quantité</label>
                  <input
                    id="pub-p-stock"
                    type="number"
                    min={0}
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    placeholder="Facultatif"
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="pub-p-loc" className="block text-xs font-semibold text-slate-700">Localisation *</label>
                <select
                  id="pub-p-loc"
                  value={pLocation}
                  onChange={(e) => setPLocation(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                >
                  {CAMEROON_LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="pub-p-desc" className="block text-xs font-semibold text-slate-700">Description détaillée *</label>
                <textarea
                  id="pub-p-desc"
                  required
                  minLength={15}
                  rows={3}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="Caractéristiques, garantie, livraison..."
                  className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>
            </>
          )}

          {kind === 'service' && (
            <>
              <div>
                <label htmlFor="pub-s-name" className="block text-xs font-semibold text-slate-700">Nom du service *</label>
                <input
                  id="pub-s-name"
                  type="text"
                  required
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  placeholder="Ex: Création d'identité visuelle & Charte graphique"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="pub-s-cat" className="block text-xs font-semibold text-slate-700">Catégorie *</label>
                  <select
                    id="pub-s-cat"
                    value={sCat}
                    onChange={(e) => setSCat(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="pub-s-mod" className="block text-xs font-semibold text-slate-700">Modalité *</label>
                  <select
                    id="pub-s-mod"
                    value={sModality}
                    onChange={(e) => setSModality(e.target.value as any)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    {SERVICE_MODALITIES.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="pub-s-mode" className="block text-xs font-semibold text-slate-700">Tarification *</label>
                  <select
                    id="pub-s-mode"
                    value={sPricingMode}
                    onChange={(e) => setSPricingMode(e.target.value as any)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    <option value="quote">Sur devis</option>
                    <option value="fixed">Tarif fixe (FCFA)</option>
                  </select>
                </div>
                {sPricingMode === 'fixed' && (
                  <div>
                    <label htmlFor="pub-s-price" className="block text-xs font-semibold text-slate-700">Montant FCFA *</label>
                    <input
                      id="pub-s-price"
                      type="number"
                      required
                      min={1}
                      value={sPrice}
                      onChange={(e) => setSPrice(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="pub-s-delay" className="block text-xs font-semibold text-slate-700">Délai d’exécution</label>
                  <input
                    id="pub-s-delay"
                    type="text"
                    value={sDelay}
                    onChange={(e) => setSDelay(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="pub-s-zone" className="block text-xs font-semibold text-slate-700">Zone d’intervention *</label>
                <input
                  id="pub-s-zone"
                  type="text"
                  required
                  value={sZone}
                  onChange={(e) => setSZone(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pub-s-desc" className="block text-xs font-semibold text-slate-700">Description de la prestation *</label>
                <textarea
                  id="pub-s-desc"
                  required
                  minLength={15}
                  rows={3}
                  value={sDesc}
                  onChange={(e) => setSDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>
            </>
          )}

          {kind === 'talent' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="pub-t-prof" className="block text-xs font-semibold text-slate-700">Métier / Titre *</label>
                  <input
                    id="pub-t-prof"
                    type="text"
                    required
                    value={tProfession}
                    onChange={(e) => setTProfession(e.target.value)}
                    placeholder="Ex: Développeur Full-Stack React"
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="pub-t-exp" className="block text-xs font-semibold text-slate-700">Années d’expérience</label>
                  <input
                    id="pub-t-exp"
                    type="number"
                    min={0}
                    value={tExp}
                    onChange={(e) => setTExp(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="pub-t-skills" className="block text-xs font-semibold text-slate-700">Compétences (séparées par des virgules) *</label>
                <input
                  id="pub-t-skills"
                  type="text"
                  required
                  value={tSkills}
                  onChange={(e) => setTSkills(e.target.value)}
                  placeholder="React, TypeScript, Node.js, UI Design"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="pub-t-loc" className="block text-xs font-semibold text-slate-700">Localisation</label>
                  <select
                    id="pub-t-loc"
                    value={tLocation}
                    onChange={(e) => setTLocation(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    {CAMEROON_LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="pub-t-avail" className="block text-xs font-semibold text-slate-700">Disponibilité</label>
                  <select
                    id="pub-t-avail"
                    value={tAvail}
                    onChange={(e) => setTAvail(e.target.value as any)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    {AVAILABILITY_OPTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="pub-t-rate" className="block text-xs font-semibold text-slate-700">Tarification (facultatif)</label>
                  <input
                    id="pub-t-rate"
                    type="text"
                    value={tRate}
                    onChange={(e) => setTRate(e.target.value)}
                    placeholder="Ex: 50 000 FCFA / jour"
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700">Collaborations recherchées</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {COLLABORATION_TYPES.map((ct) => (
                    <label key={ct} className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={tCollabs.includes(ct)}
                        onChange={() =>
                          setTCollabs((prev) =>
                            prev.includes(ct) ? prev.filter((x) => x !== ct) : [...prev, ct]
                          )
                        }
                        className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-700"
                      />
                      {ct}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="pub-t-edu" className="block text-xs font-semibold text-slate-700">Formation / Diplôme</label>
                <input
                  id="pub-t-edu"
                  type="text"
                  value={tEdu}
                  onChange={(e) => setTEdu(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pub-t-pres" className="block text-xs font-semibold text-slate-700">Présentation & Savoir-faire *</label>
                <textarea
                  id="pub-t-pres"
                  required
                  minLength={15}
                  rows={3}
                  value={tPresentation}
                  onChange={(e) => setTPresentation(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>
            </>
          )}

          {kind === 'business' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="pub-b-name" className="block text-xs font-semibold text-slate-700">Nom commercial *</label>
                  <input
                    id="pub-b-name"
                    type="text"
                    required
                    value={bName}
                    onChange={(e) => setBName(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="pub-b-sector" className="block text-xs font-semibold text-slate-700">Secteur d’activité *</label>
                  <select
                    id="pub-b-sector"
                    value={bSector}
                    onChange={(e) => setBSector(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="pub-b-loc" className="block text-xs font-semibold text-slate-700">Ville *</label>
                  <select
                    id="pub-b-loc"
                    value={bLocation}
                    onChange={(e) => setBLocation(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    {CAMEROON_LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="pub-b-addr" className="block text-xs font-semibold text-slate-700">Adresse</label>
                  <input
                    id="pub-b-addr"
                    type="text"
                    value={bAddress}
                    onChange={(e) => setBAddress(e.target.value)}
                    placeholder="Quartier, Rue"
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="tel"
                  required
                  aria-label="Téléphone professionnel"
                  value={bPhone}
                  onChange={(e) => setBPhone(e.target.value)}
                  placeholder="Téléphone *"
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="email"
                  required
                  aria-label="Email professionnel"
                  value={bEmail}
                  onChange={(e) => setBEmail(e.target.value)}
                  placeholder="Email *"
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="url"
                  aria-label="Site web"
                  value={bWebsite}
                  onChange={(e) => setBWebsite(e.target.value)}
                  placeholder="https://..."
                  className="h-10 rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pub-b-desc" className="block text-xs font-semibold text-slate-700">Présentation de l’entreprise *</label>
                <textarea
                  id="pub-b-desc"
                  required
                  minLength={15}
                  rows={3}
                  value={bDesc}
                  onChange={(e) => setBDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>
            </>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting || !currentUser}
              className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {submitting ? 'Publication...' : 'Publier maintenant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
