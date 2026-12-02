import React, { useEffect, useState } from 'react';
import { Shield, X } from 'lucide-react';
import { CAMEROON_LOCATIONS } from '../shared/constants';
import { api, setAuthToken, type SelfUser } from '../utils/api';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register' | 'admin';
  onClose: () => void;
  onAuthenticated: (payload: { user: SelfUser | null; isAdmin: boolean }) => void;
  onOpenLegal: (tab: 'terms' | 'privacy') => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'login',
  onClose,
  onAuthenticated,
  onOpenLegal,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'admin'>(initialMode);
  const [adminStatus, setAdminStatus] = useState<{ isClaimed: boolean; hasEnvPasscode: boolean }>({
    isClaimed: false,
    hasEnvPasscode: false,
  });

  // Login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Douala');
  const [roles, setRoles] = useState<string[]>(['client', 'seller']);
  const [wantsBs4u, setWantsBs4u] = useState(false);
  const [membershipNumber, setMembershipNumber] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Admin
  const [adminPasscode, setAdminPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    if (open) {
      api.getAdminStatus().then(setAdminStatus).catch(() => {});
    }
  }, [open, initialMode]);

  if (!open) return null;

  const toggleRole = (role: string) => {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.login(email, password);
      setAuthToken(res.token);
      onAuthenticated({ user: res.user, isAdmin: false });
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.login(demoEmail, 'Bs4uDemo2026!');
      setAuthToken(res.token);
      onAuthenticated({ user: res.user, isAdmin: false });
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.register({
        fullName,
        email,
        phone,
        password,
        location,
        roles,
        wantsBs4uVerification: wantsBs4u,
        membershipNumber,
        acceptedTerms,
      });
      setAuthToken(res.token);
      onAuthenticated({ user: res.user, isAdmin: false });
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = adminStatus.isClaimed
        ? await api.loginAdmin(adminPasscode)
        : await api.claimAdmin(adminPasscode);
      setAuthToken(res.token);
      onAuthenticated({ user: null, isAdmin: true });
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    { id: 'client', label: 'Client / Acheteur' },
    { id: 'seller', label: 'Vendeur de produits' },
    { id: 'provider', label: 'Prestataire de services' },
    { id: 'talent', label: 'Talent / Indépendant' },
    { id: 'business', label: 'Entreprise' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Authentification BS4U DISCOVER"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            {mode === 'login'
              ? 'Connexion à BS4U DISCOVER'
              : mode === 'register'
                ? 'Créer un compte BS4U DISCOVER'
                : 'Accès Back-Office Administrateur'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de connexion"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="mt-4 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Inscription
          </button>
          <button
            type="button"
            onClick={() => { setMode('admin'); setError(null); }}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              mode === 'admin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Administration
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </p>
        )}

        {mode === 'login' && (
          <div className="mt-5 space-y-5">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
                  Adresse email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@exemple.cm"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                  Mot de passe
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>

            <div className="border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold text-slate-500">Accès rapide de démonstration</p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('membre@bs4u.cm')}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span className="block font-semibold text-slate-900">Amina Kouam</span>
                  Membre BS4U · Entreprise
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('vendeur@bs4u.cm')}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span className="block font-semibold text-slate-900">Patrick Ndongo</span>
                  Vendeur indépendant (non-membre)
                </button>
              </div>
            </div>
          </div>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="mt-5 space-y-4">
            <p className="text-xs text-slate-600">
              L’inscription est ouverte à tous (membres BS4U et entrepreneurs indépendants).
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700">
                  Nom et prénom *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700">
                  Téléphone *
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+237 6XX XX XX XX"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700">
                  Email *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="reg-location" className="block text-xs font-semibold text-slate-700">
                  Localisation *
                </label>
                <select
                  id="reg-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                >
                  {CAMEROON_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700">
                Mot de passe (6 caractères min.) *
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700">Type(s) de profil (cumulables)</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {roleOptions.map((opt) => (
                  <label key={opt.id} className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={roles.includes(opt.id)}
                      onChange={() => toggleRole(opt.id)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-700"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={wantsBs4u}
                  onChange={(e) => setWantsBs4u(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700"
                />
                Je suis membre BS4U (soumettre pour vérification par l’association)
              </label>
              {wantsBs4u && (
                <input
                  type="text"
                  value={membershipNumber}
                  onChange={(e) => setMembershipNumber(e.target.value)}
                  placeholder="N° d'adhérent BS4U (facultatif)"
                  className="mt-2 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
                />
              )}
            </div>

            <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                required
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              <span>
                J’accepte les{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="font-semibold text-emerald-700 underline"
                >
                  conditions d’utilisation
                </button>{' '}
                et la{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="font-semibold text-emerald-700 underline"
                >
                  politique de confidentialité
                </button>.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {loading ? 'Création du compte...' : 'Créer mon compte'}
            </button>
          </form>
        )}

        {mode === 'admin' && (
          <form onSubmit={handleAdminSubmit} className="mt-5 space-y-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <Shield className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                {adminStatus.isClaimed
                  ? 'Authentification Back-Office Administrateur'
                  : 'Initialisation unique du compte Administrateur'}
              </div>
              <p className="mt-1 leading-relaxed">
                {adminStatus.isClaimed
                  ? 'Saisissez votre code administrateur pour gérer les utilisateurs, annonces, badges BS4U et signalements.'
                  : 'Aucun code administrateur n’est encore défini. Définissez votre mot de passe administrateur (8 caractères min.) pour verrouiller et ouvrir le Back-Office.'}
              </p>
            </div>
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-slate-700">
                {adminStatus.isClaimed ? 'Code administrateur' : 'Nouveau mot de passe administrateur (8 car. min.)'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={adminStatus.isClaimed ? 1 : 8}
                value={adminPasscode}
                onChange={(e) => setAdminPasscode(e.target.value)}
                placeholder="••••••••"
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {loading
                ? 'Vérification...'
                : adminStatus.isClaimed
                  ? 'Ouvrir le Back-Office'
                  : 'Initialiser et ouvrir le Back-Office'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
