import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Plus, Upload, Mic, FileText, CheckCircle2, Clock,
  Download, ArrowLeft, Save, Loader2,
  Square, Trash2, ChevronRight, User, Calendar as CalendarIcon,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../hooks/useAuth";

const ease = [0.22, 1, 0.36, 1] as const;

interface Action { id: string; assignee: string; description: string; deadline: string }
interface Reunion {
  id: string; organisation_id?: string; titre: string; date_reunion: string;
  duree_secondes: number | null; participants: string[]; audio_path: string | null;
  transcript: string; pv: string; actions: Action[]; statut: string; created_at: string;
}

const STATUS: Record<string, { label: string; bg: string; color: string }> = {
  nouveau:      { label: "Nouveau",       bg: "#F5F7F5", color: "#66736A" },
  en_revision:  { label: "PV en révision",bg: "#FFFBEB", color: "#92400E" },
  pv_valide:    { label: "PV validé",     bg: "#E8F3EC", color: "#075B32" },
};

function fmtDuration(s: number | null) {
  if (!s) return "";
  const m = Math.floor(s / 60), sec = s % 60;
  return `${m}min${sec > 0 ? ` ${sec}s` : ""}`;
}

// ── Éditeur d'actions ──────────────────────────────────────────────────────
function ActionsEditor({ actions, onChange }: { actions: Action[]; onChange: (a: Action[]) => void }) {
  const [form, setForm] = useState<Omit<Action, "id">>({ assignee: "", description: "", deadline: "" });
  const add = () => {
    if (!form.description.trim()) return;
    onChange([...actions, { ...form, id: crypto.randomUUID() }]);
    setForm({ assignee: "", description: "", deadline: "" });
  };
  return (
    <div className="space-y-3">
      {actions.map(a => (
        <div key={a.id} className="flex items-start gap-3 bg-[#F5F7F5] rounded-xl p-3 text-sm">
          <div className="flex-1 min-w-0">
            <p className="font-medium text-[#17231C]">{a.description}</p>
            <div className="flex items-center gap-3 mt-1 text-xs text-[#66736A]">
              {a.assignee && <span className="flex items-center gap-1"><User size={10} /> {a.assignee}</span>}
              {a.deadline && <span className="flex items-center gap-1"><CalendarIcon size={10} /> {a.deadline}</span>}
            </div>
          </div>
          <button onClick={() => onChange(actions.filter(x => x.id !== a.id))}
            className="p-1 hover:bg-red-50 rounded text-[#A0ADA5] hover:text-red-500">
            <Trash2 size={13} />
          </button>
        </div>
      ))}
      <div className="border border-[#E2E8E3] rounded-xl p-3 space-y-2">
        <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          placeholder="Action à réaliser…" onKeyDown={e => e.key === "Enter" && add()}
          className="w-full text-sm bg-transparent outline-none text-[#17231C] placeholder:text-[#A0ADA5]" />
        <div className="flex gap-2">
          <input value={form.assignee} onChange={e => setForm(f => ({ ...f, assignee: e.target.value }))}
            placeholder="Responsable" className="flex-1 text-xs bg-[#F5F7F5] rounded-lg px-2 py-1.5 outline-none text-[#17231C] placeholder:text-[#A0ADA5]" />
          <input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
            className="flex-1 text-xs bg-[#F5F7F5] rounded-lg px-2 py-1.5 outline-none text-[#17231C]" />
          <button onClick={add}
            className="text-xs bg-[#075B32] text-white px-3 py-1.5 rounded-lg hover:bg-[#063A22] transition-colors">
            <Plus size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Vue détail réunion ─────────────────────────────────────────────────────
function ReunionDetail({
  reunion, orgId, onBack, onSaved,
}: { reunion: Reunion; orgId: string; onBack: () => void; onSaved: (r: Reunion) => void }) {
  const [tab, setTab] = useState<"transcript" | "pv" | "actions">("transcript");
  const [titre, setTitre] = useState(reunion.titre);
  const [transcript, setTranscript] = useState(reunion.transcript);
  const [pv, setPv] = useState(reunion.pv || reunion.transcript);
  const [actions, setActions] = useState<Action[]>(reunion.actions ?? []);
  const [saving, setSaving] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!reunion.audio_path) return;
    supabase.storage.from("reunions-audio").createSignedUrl(reunion.audio_path, 3600)
      .then(({ data }) => { if (data) setAudioUrl(data.signedUrl); });
  }, [reunion.audio_path]);

  const save = async () => {
    setSaving(true);
    const { data } = await supabase.from("reunions").update({
      titre, transcript, pv, actions, statut: "en_revision",
    }).eq("id", reunion.id).select().single();
    setSaving(false);
    if (data) onSaved(data as Reunion);
  };

  const downloadPV = () => {
    const blob = new Blob([`# ${titre}\nDate : ${reunion.date_reunion}\n\n## Procès-Verbal\n\n${pv}\n\n## Actions\n\n${actions.map(a => `- ${a.description}${a.assignee ? ` (${a.assignee})` : ""}${a.deadline ? ` — ${a.deadline}` : ""}`).join("\n")}`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `PV_${titre.replace(/\s+/g, "_")}.txt`;
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Entête */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 hover:bg-[#F5F7F5] rounded-lg text-[#66736A] hover:text-[#17231C] transition-colors">
          <ArrowLeft size={18} />
        </button>
        <input value={titre} onChange={e => setTitre(e.target.value)}
          className="flex-1 text-xl font-bold text-[#17231C] bg-transparent outline-none border-b border-transparent focus:border-[#075B32] transition-colors" />
        <button onClick={downloadPV}
          className="flex items-center gap-1.5 text-xs text-[#66736A] hover:text-[#17231C] border border-[#E2E8E3] px-3 py-1.5 rounded-lg hover:bg-[#F5F7F5] transition-colors">
          <Download size={12} /> Télécharger PV
        </button>
        <button onClick={save} disabled={saving}
          className="flex items-center gap-1.5 text-xs bg-[#075B32] text-white px-3 py-1.5 rounded-lg hover:bg-[#063A22] disabled:opacity-50 transition-colors">
          {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
          Sauvegarder
        </button>
      </div>

      {/* Lecteur audio */}
      {audioUrl && (
        <div className="bg-[#F5F7F5] rounded-2xl px-4 py-3 flex items-center gap-3">
          <Mic size={16} className="text-[#075B32] shrink-0" />
          <audio src={audioUrl} controls className="flex-1 h-8" style={{ accentColor: "#075B32" }} />
          {reunion.duree_secondes && <p className="text-xs text-[#66736A] shrink-0">{fmtDuration(reunion.duree_secondes)}</p>}
        </div>
      )}

      {/* Onglets */}
      <div className="bg-white rounded-2xl border border-[#E2E8E3] overflow-hidden">
        <div className="flex border-b border-[#E2E8E3]">
          {(["transcript", "pv", "actions"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-3 text-xs font-semibold transition-colors ${tab === t ? "text-[#075B32] border-b-2 border-[#075B32] bg-[#F0F9F4]" : "text-[#66736A] hover:bg-[#F5F7F5]"}`}>
              {t === "transcript" ? "Transcription" : t === "pv" ? "Procès-Verbal" : `Actions (${actions.length})`}
            </button>
          ))}
        </div>
        <div className="p-4">
          {tab === "transcript" && (
            <div>
              <p className="text-xs text-[#A0ADA5] mb-2">Éditez la transcription. Elle sert de base au PV.</p>
              <textarea value={transcript} onChange={e => setTranscript(e.target.value)}
                placeholder="Copiez ou tapez la transcription ici en écoutant l'audio…"
                className="w-full h-72 text-sm text-[#17231C] resize-none outline-none placeholder:text-[#A0ADA5] font-mono leading-relaxed" />
              {transcript && (
                <button onClick={() => { setPv(transcript); setTab("pv"); }}
                  className="mt-2 text-xs text-[#075B32] hover:underline flex items-center gap-1">
                  Utiliser comme base du PV <ChevronRight size={11} />
                </button>
              )}
            </div>
          )}
          {tab === "pv" && (
            <div>
              <p className="text-xs text-[#A0ADA5] mb-2">Rédigez le procès-verbal formel de la réunion.</p>
              <textarea value={pv} onChange={e => setPv(e.target.value)}
                placeholder="Rédigez le PV ici…"
                className="w-full h-72 text-sm text-[#17231C] resize-none outline-none placeholder:text-[#A0ADA5] leading-relaxed" />
            </div>
          )}
          {tab === "actions" && <ActionsEditor actions={actions} onChange={setActions} />}
        </div>
      </div>
    </div>
  );
}

// ── Composant principal ────────────────────────────────────────────────────
export function ReunionsIA() {
  const { session } = useAuth();
  const [reunions, setReunions] = useState<Reunion[]>([]);
  const [selected, setSelected] = useState<Reunion | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const orgId = session?.user?.app_metadata?.organization_id as string | undefined;

  const load = useCallback(async () => {
    if (!orgId) return;
    const { data } = await supabase.from("reunions")
      .select("*").order("created_at", { ascending: false });
    if (data) setReunions(data as Reunion[]);
  }, [orgId]);

  useEffect(() => { load(); }, [load]);

  // ── Créer et uploader une réunion ──
  const createReunion = async (file: File | Blob, durationSec: number, transcript: string, filename: string) => {
    if (!orgId) return;
    setUploading(true);
    const reunionId = crypto.randomUUID();
    const ext = filename.split(".").pop() ?? "audio";
    const path = `${orgId}/${reunionId}.${ext}`;

    await supabase.storage.from("reunions-audio").upload(path, file, { upsert: false });

    const { data } = await supabase.from("reunions").insert({
      id: reunionId,
      organization_id: orgId,
      created_by: session?.user?.id,
      titre: filename.replace(/\.[^.]+$/, ""),
      audio_path: path,
      duree_secondes: durationSec > 0 ? durationSec : null,
      transcript,
      pv: transcript,
      statut: "en_revision",
    }).select().single();

    setUploading(false);
    if (data) { setReunions(r => [data as Reunion, ...r]); setSelected(data as Reunion); }
  };

  const handleFile = async (file: File) => {
    const duration = await new Promise<number>(resolve => {
      const a = new Audio(); a.src = URL.createObjectURL(file);
      a.onloadedmetadata = () => resolve(Math.round(a.duration));
      a.onerror = () => resolve(0);
    });
    createReunion(file, duration, "", file.name);
  };

  // ── Enregistrement ──
  const startRecording = async () => {
    setLiveTranscript(""); setRecSeconds(0);
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    chunksRef.current = [];
    const mr = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/ogg" });
    mr.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    mr.start(500);
    mediaRecorderRef.current = mr;

    // Web Speech API (Chrome/Edge)
    const SR = (window as unknown as { SpeechRecognition?: typeof SpeechRecognition; webkitSpeechRecognition?: typeof SpeechRecognition }).SpeechRecognition
            ?? (window as unknown as { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition;
    if (SR) {
      const rec = new SR();
      rec.continuous = true; rec.interimResults = true; rec.lang = "fr-FR";
      let finalText = "";
      rec.onresult = e => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalText += e.results[i][0].transcript + " ";
          else interim += e.results[i][0].transcript;
        }
        setLiveTranscript(finalText + interim);
      };
      rec.start();
      recognitionRef.current = rec;
    }

    timerRef.current = setInterval(() => setRecSeconds(s => s + 1), 1000);
    setRecording(true);
  };

  const stopRecording = async () => {
    setRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (recognitionRef.current) { recognitionRef.current.stop(); recognitionRef.current = null; }

    await new Promise<void>(resolve => {
      const mr = mediaRecorderRef.current;
      if (!mr) { resolve(); return; }
      mr.onstop = () => resolve();
      mr.stop();
      mr.stream.getTracks().forEach(t => t.stop());
    });

    const blob = new Blob(chunksRef.current, { type: chunksRef.current[0]?.type ?? "audio/webm" });
    const ext = blob.type.includes("ogg") ? "ogg" : "webm";
    const name = `Réunion_${new Date().toLocaleDateString("fr")}.${ext}`;
    createReunion(blob, recSeconds, liveTranscript.trim(), name);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  if (selected) {
    return (
      <div className="p-6 lg:p-8 max-w-5xl mx-auto">
        <ReunionDetail
          reunion={selected} orgId={orgId ?? ""}
          onBack={() => setSelected(null)}
          onSaved={r => { setSelected(r); setReunions(prev => prev.map(x => x.id === r.id ? r : x)); }}
        />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}
        className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17231C]">Réunions IA</h1>
          <p className="text-sm text-[#66736A] mt-0.5">Import audio · transcription · éditeur de PV · actions</p>
        </div>
      </motion.div>

      {/* Zone d'enregistrement live */}
      {recording && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-red-700">
              Enregistrement en cours — {Math.floor(recSeconds / 60)}:{String(recSeconds % 60).padStart(2, "0")}
            </p>
            {liveTranscript ? (
              <p className="text-xs text-red-600 mt-1 line-clamp-2 italic">{liveTranscript}</p>
            ) : (
              <p className="text-xs text-red-400 mt-1">Parlez… (transcription automatique si Chrome/Edge)</p>
            )}
          </div>
          <button onClick={stopRecording}
            className="flex items-center gap-2 bg-red-600 text-white text-sm px-4 py-2 rounded-xl hover:bg-red-700 transition-colors">
            <Square size={14} /> Arrêter
          </button>
        </div>
      )}

      {/* Zone d'import audio */}
      {!recording && (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease, delay: 0.1 }}>
          <input ref={fileInputRef} type="file" accept="audio/*,video/mp4" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }} />
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className="border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer"
            style={{ borderColor: dragging ? "#075B32" : "#E2E8E3", background: dragging ? "#E8F3EC" : "#F5F7F5" }}>
            {uploading ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 size={30} className="text-[#075B32] animate-spin" />
                <p className="text-sm font-semibold text-[#17231C]">Envoi en cours…</p>
              </div>
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-white border border-[#E2E8E3] flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <Upload size={22} className="text-[#075B32]" />
                </div>
                <p className="text-sm font-semibold text-[#17231C]">Déposez votre enregistrement audio ici</p>
                <p className="text-xs text-[#A0ADA5] mt-1">MP3, MP4, WAV, M4A — max 500 Mo</p>
                <div className="flex items-center justify-center gap-3 mt-4" onClick={e => e.stopPropagation()}>
                  <button onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 bg-[#075B32] text-white text-xs px-4 py-2 rounded-lg font-medium hover:bg-[#063A22] transition-colors">
                    <Upload size={13} /> Choisir un fichier
                  </button>
                  <button onClick={startRecording}
                    className="flex items-center gap-2 border border-[#E2E8E3] bg-white text-xs px-4 py-2 rounded-lg text-[#17231C] font-medium hover:bg-[#F5F7F5] transition-colors">
                    <Mic size={13} /> Enregistrer maintenant
                  </button>
                </div>
                <p className="text-[10px] text-[#A0ADA5] mt-3">
                  L'IA ne peut pas inventer un participant, une décision ou une échéance.
                  Chaque point du PV renvoie au passage audio correspondant.
                </p>
              </>
            )}
          </div>
        </motion.div>
      )}

      {/* Liste des réunions */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[#17231C]">Réunions récentes</h2>
        {reunions.length === 0 && (
          <p className="text-sm text-[#A0ADA5] text-center py-6">Aucune réunion enregistrée.</p>
        )}
        {reunions.map((r, i) => {
          const s = STATUS[r.statut] ?? STATUS.nouveau;
          return (
            <motion.div key={r.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelected(r)}
              className="bg-white rounded-2xl border border-[#E2E8E3] p-5 hover:border-[#075B32]/30 hover:shadow-sm transition-all cursor-pointer">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E8F3EC] flex items-center justify-center shrink-0">
                    <Mic size={18} className="text-[#075B32]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#17231C]">{r.titre}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-[#A0ADA5]">
                      <span>{new Date(r.date_reunion).toLocaleDateString("fr")}</span>
                      {r.duree_secondes && <span>{fmtDuration(r.duree_secondes)}</span>}
                      {r.participants?.length > 0 && <span>{r.participants.length} participants</span>}
                      {r.transcript && <span className="text-[#9AA79F]">{r.transcript.slice(0, 50)}…</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {r.statut === "pv_valide" && (
                    <button onClick={e => { e.stopPropagation(); setSelected(r); }}
                      className="p-2 hover:bg-[#E8F3EC] rounded-lg transition-colors" title="Télécharger PV">
                      <Download size={14} className="text-[#075B32]" />
                    </button>
                  )}
                  <button className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-[#E2E8E3] hover:bg-[#F5F7F5] text-[#17231C] font-medium transition-colors">
                    <FileText size={12} /> Ouvrir
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
                    style={{ background: s.bg, color: s.color }}>
                    {r.statut === "pv_valide" ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                    {s.label}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
