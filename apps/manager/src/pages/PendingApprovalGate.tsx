import { useState, useEffect } from "react";
import {
  Clock, Hash, Search, Check, AlertCircle, Loader2,
  LogOut, Building2, ChevronRight, Send, X, MapPin, RefreshCw,
} from "lucide-react";
import { supabase } from "../lib/supabase";

type Org = { id: string; name: string; city: string | null; slug: string };

interface PendingInfo {
  status: string;
  organizations: { name: string; city: string | null } | null;
}

export function PendingApprovalGate() {
  const [pending, setPending]           = useState<PendingInfo | null>(null);
  const [mode, setMode]                 = useState<"wait" | "code" | "browse">("wait");
  const [sent, setSent]                 = useState(false);

  // Code flow
  const [bsCode, setBsCode]             = useState("");
  const [codeOrg, setCodeOrg]           = useState<Org | null>(null);
  const [codeError, setCodeError]       = useState<string | null>(null);
  const [codeChecking, setCodeChecking] = useState(false);
  const [joining, setJoining]           = useState(false);

  // Browse flow
  const [orgs, setOrgs]                 = useState<Org[]>([]);
  const [orgsLoading, setOrgsLoading]   = useState(false);
  const [orgSearch, setOrgSearch]       = useState("");
  const [selectedOrg, setSelectedOrg]   = useState<Org | null>(null);
  const [sending, setSending]           = useState(false);
  const [refreshing, setRefreshing]     = useState(false);

  useEffect(() => {
    supabase.from("organization_requests")
      .select("status, organizations(name, city)")
      .maybeSingle()
      .then(({ data }) => { if (data) setPending(data as PendingInfo); });
  }, []);

  useEffect(() => {
    if (mode !== "browse" || orgs.length > 0) return;
    setOrgsLoading(true);
    supabase.rpc("list_public_orgs")
      .then(({ data }) => { setOrgs((data ?? []) as Org[]); setOrgsLoading(false); });
  }, [mode]);

  async function checkCode() {
    const raw = bsCode.trim().toUpperCase();
    if (!raw) return;
    setCodeChecking(true); setCodeError(null); setCodeOrg(null);
    const { data, error } = await supabase.rpc("lookup_invite_code", { p_code: raw });
    setCodeChecking(false);
    if (error || !data?.length) {
      setCodeError("Code introuvable. Vérifiez le code reçu de votre administrateur.");
      return;
    }
    const r = data[0];
    setCodeOrg({ id: r.org_id, name: r.org_name, city: r.org_city, slug: r.org_slug });
  }

  async function joinWithCode() {
    if (!codeOrg) return;
    setJoining(true);
    const { error } = await supabase.rpc("join_org_with_code", { p_code: bsCode.trim().toUpperCase() });
    if (error) { setCodeError(error.message); setJoining(false); return; }
    await supabase.auth.refreshSession();
    window.location.reload();
  }

  async function sendNewRequest() {
    if (!selectedOrg) return;
    setSending(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSending(false); return; }
    await supabase.from("organization_requests").upsert({
      user_id: user.id,
      organization_id: selectedOrg.id,
      full_name: user.user_metadata?.full_name ?? "Nouveau membre",
      email: user.email,
      role_requested: user.user_metadata?.role ?? "member",
      status: "pending",
    }, { onConflict: "user_id,organization_id" });
    setSending(false); setSent(true); setMode("wait");
    const { data } = await supabase.from("organization_requests")
      .select("status, organizations(name, city)").maybeSingle();
    if (data) setPending(data as PendingInfo);
  }

  const filteredOrgs = orgs.filter(o =>
    o.name.toLowerCase().includes(orgSearch.toLowerCase()) ||
    (o.city ?? "").toLowerCase().includes(orgSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F7F5] px-4 font-['Plus_Jakarta_Sans',system-ui,sans-serif]">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full">

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-amber-500" />
          </div>
          <h2 className="text-xl font-bold text-[#17231C] mb-1">Adhésion en attente</h2>
          {pending?.organizations
            ? <p className="text-sm text-[#66736A]">Votre demande pour <strong>{pending.organizations.name}</strong> est en cours de traitement.</p>
            : <p className="text-sm text-[#66736A]">Votre compte n'est pas encore rattaché à une agence.</p>
          }
          {sent && (
            <div className="mt-3 flex items-center gap-2 justify-center bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2 text-sm text-emerald-700">
              <Check size={14} /> Nouvelle demande envoyée !
            </div>
          )}
        </div>

        {mode === "wait" && (
          <div className="space-y-3">
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700 text-center">
              L'administrateur doit valider votre demande avant que vous puissiez accéder à l'application.
            </div>
            <button onClick={() => setMode("code")}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 border-[#E2E8E3] bg-white hover:border-[#075B32]/40 transition-all text-left">
              <div className="flex items-center gap-3">
                <Hash size={18} className="text-[#075B32]" />
                <div>
                  <p className="text-sm font-semibold text-[#17231C]">J'ai un code d'invitation</p>
                  <p className="text-xs text-[#A0ADA5]">Rejoindre immédiatement avec un code BS-XXXXXX</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#A0ADA5]" />
            </button>
            <button onClick={() => setMode("browse")}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 border-[#E2E8E3] bg-white hover:border-[#075B32]/40 transition-all text-left">
              <div className="flex items-center gap-3">
                <Building2 size={18} className="text-blue-500" />
                <div>
                  <p className="text-sm font-semibold text-[#17231C]">Choisir une autre agence</p>
                  <p className="text-xs text-[#A0ADA5]">Envoyer une nouvelle demande d'adhésion</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-[#A0ADA5]" />
            </button>
            <button onClick={async () => {
                setRefreshing(true);
                await supabase.auth.refreshSession();
                window.location.reload();
              }} disabled={refreshing}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#075B32] hover:bg-[#E8F3EC] transition-all border border-[#075B32]/30 disabled:opacity-50">
              {refreshing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              {refreshing ? "Vérification…" : "Vérifier mon accès"}
            </button>
            <button onClick={() => supabase.auth.signOut()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm text-[#66736A] hover:text-red-600 hover:bg-red-50 transition-all border border-transparent hover:border-red-100">
              <LogOut size={14} /> Se déconnecter
            </button>
          </div>
        )}

        {mode === "code" && (
          <div className="space-y-3">
            <button onClick={() => { setMode("wait"); setCodeOrg(null); setCodeError(null); setBsCode(""); }}
              className="flex items-center gap-1 text-xs text-[#66736A] hover:text-[#17231C]">
              <X size={12} /> Retour
            </button>
            <div className="relative">
              <Hash size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A0ADA5]" />
              <input value={bsCode}
                onChange={e => { setBsCode(e.target.value.toUpperCase()); setCodeOrg(null); setCodeError(null); }}
                onKeyDown={e => e.key === "Enter" && checkCode()}
                placeholder="BS-XXXXXX" maxLength={9}
                className="w-full pl-10 pr-4 py-3 font-mono text-sm text-[#17231C] placeholder:text-[#A0ADA5] border border-[#E2E8E3] rounded-xl bg-white focus:outline-none focus:border-[#075B32] focus:ring-2 focus:ring-[#075B32]/20 uppercase tracking-widest" />
            </div>
            <button onClick={checkCode} disabled={bsCode.trim().length < 3 || codeChecking}
              className="w-full flex items-center justify-center gap-2 border-2 border-[#075B32] text-[#075B32] py-2.5 rounded-xl text-sm font-semibold hover:bg-[#E8F3EC] disabled:opacity-50 transition-colors">
              {codeChecking ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
              {codeChecking ? "Vérification…" : "Vérifier"}
            </button>
            {codeOrg && (
              <div className="space-y-2">
                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                  <div className="w-9 h-9 rounded-lg bg-[#075B32] flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {codeOrg.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-emerald-800">{codeOrg.name}</p>
                    {codeOrg.city && <p className="text-xs text-emerald-600 flex items-center gap-1"><MapPin size={10} />{codeOrg.city}</p>}
                  </div>
                  <Check className="w-5 h-5 text-emerald-600" />
                </div>
                <button onClick={joinWithCode} disabled={joining}
                  className="w-full flex items-center justify-center gap-2 bg-[#075B32] hover:bg-[#063A22] disabled:opacity-50 text-white text-sm font-semibold py-3 rounded-xl transition-colors">
                  {joining ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                  {joining ? "Adhésion en cours…" : "Rejoindre cette agence"}
                </button>
              </div>
            )}
            {codeError && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                <AlertCircle size={15} className="shrink-0" /> {codeError}
              </div>
            )}
          </div>
        )}

        {mode === "browse" && (
          <div className="space-y-3">
            <button onClick={() => { setMode("wait"); setSelectedOrg(null); }}
              className="flex items-center gap-1 text-xs text-[#66736A] hover:text-[#17231C]">
              <X size={12} /> Retour
            </button>
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs text-blue-700">
              <Send size={12} className="shrink-0" />
              Sélectionnez une agence pour envoyer une demande d'adhésion.
            </div>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0ADA5]" />
              <input value={orgSearch} onChange={e => setOrgSearch(e.target.value)}
                placeholder="Rechercher une agence…"
                className="w-full pl-9 pr-3 py-2.5 text-sm text-[#17231C] placeholder:text-[#A0ADA5] border border-[#E2E8E3] rounded-xl bg-white focus:outline-none focus:border-[#075B32] focus:ring-2 focus:ring-[#075B32]/20" />
            </div>
            {orgsLoading
              ? <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-[#075B32]" /></div>
              : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {filteredOrgs.length === 0 && <p className="text-center text-sm text-[#A0ADA5] py-4">Aucune agence trouvée.</p>}
                  {filteredOrgs.map(org => (
                    <button key={org.id} onClick={() => setSelectedOrg(org)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 text-left transition-all ${
                        selectedOrg?.id === org.id ? "border-[#075B32] bg-[#E8F3EC]" : "border-[#E2E8E3] bg-white hover:border-[#075B32]/40"
                      }`}>
                      <div className="w-8 h-8 rounded-lg bg-[#075B32]/10 flex items-center justify-center text-xs font-bold text-[#075B32] shrink-0">
                        {org.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#17231C] truncate">{org.name}</p>
                        {org.city && <p className="text-xs text-[#A0ADA5] flex items-center gap-1"><MapPin size={9} />{org.city}</p>}
                      </div>
                      {selectedOrg?.id === org.id && <Check size={14} className="text-[#075B32] shrink-0" />}
                    </button>
                  ))}
                </div>
              )
            }
            {selectedOrg && (
              <button onClick={sendNewRequest} disabled={sending}
                className="w-full flex items-center justify-center gap-2 bg-[#075B32] hover:bg-[#063A22] disabled:opacity-50 text-white text-sm font-semibold py-3 rounded-xl transition-colors">
                {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                {sending ? "Envoi…" : `Envoyer ma demande à ${selectedOrg.name}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
