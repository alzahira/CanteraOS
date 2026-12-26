import { useCallback, useEffect, useState } from "react";
import { Check, Mic, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  confirmVoiceProposal,
  discardVoiceProposal,
  getPendingVoiceProposals,
  type TeamSide,
  type VoiceProposal,
} from "./extrasApi";

interface DraftEdit {
  minute: number;
  scorerName: string;
  teamSide: TeamSide;
}

interface VoiceProposalsWidgetProps {
  teamId?: number;
  pollIntervalMs?: number;
  onScoreUpdated?: () => void;
}

export function VoiceProposalsWidget({
  teamId = 1,
  pollIntervalMs = 5000,
  onScoreUpdated,
}: VoiceProposalsWidgetProps) {
  const [proposals, setProposals] = useState<VoiceProposal[]>([]);
  const [drafts, setDrafts] = useState<Record<number, DraftEdit>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string>("");
  const [error, setError] = useState<string>("");

  const loadProposals = useCallback(async () => {
    try {
      const items = await getPendingVoiceProposals(teamId);
      setProposals(items);
      setDrafts((prev) => {
        const next: Record<number, DraftEdit> = {};
        for (const item of items) {
          next[item.matchEventId] = prev[item.matchEventId] ?? {
            minute: item.minute,
            scorerName: item.scorerName ?? "",
            teamSide: item.teamSide,
          };
        }
        return next;
      });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar las propuestas de voz.");
    } finally {
      setLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    void loadProposals();
    const timer = window.setInterval(() => {
      void loadProposals();
    }, pollIntervalMs);
    return () => window.clearInterval(timer);
  }, [loadProposals, pollIntervalMs]);

  function updateDraft(id: number, patch: Partial<DraftEdit>) {
    setDrafts((prev) => {
      const current = prev[id] ?? { minute: 0, scorerName: "", teamSide: "LOCAL" as TeamSide };
      return { ...prev, [id]: { ...current, ...patch } };
    });
  }

  async function handleConfirm(item: VoiceProposal) {
    const draft = drafts[item.matchEventId] ?? {
      minute: item.minute,
      scorerName: item.scorerName ?? "",
      teamSide: item.teamSide,
    };
    setBusyId(item.matchEventId);
    setFeedback("");
    setError("");
    try {
      await confirmVoiceProposal(item.matchEventId, {
        minute: Number.isFinite(draft.minute) ? draft.minute : item.minute,
        scorerName: draft.scorerName.trim() || null,
        teamSide: draft.teamSide,
      });
      setProposals((prev) => prev.filter((p) => p.matchEventId !== item.matchEventId));
      setFeedback(`Evento del minuto ${draft.minute}' confirmado en el marcador.`);
      onScoreUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al confirmar la propuesta.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDiscard(matchEventId: number) {
    setBusyId(matchEventId);
    setFeedback("");
    setError("");
    try {
      await discardVoiceProposal(matchEventId);
      setProposals((prev) => prev.filter((p) => p.matchEventId !== matchEventId));
      setFeedback("Propuesta descartada sin modificar el marcador.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al descartar la propuesta.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="table-panel p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-secondary text-primary grid place-items-center">
            <Mic size={17} />
          </span>
          <div>
            <h2 className="text-base font-bold leading-tight">Bandeja de Voz en Directo</h2>
            <p className="text-xs text-muted-foreground">
              Propuestas recibidas desde Telegram + n8n pendientes de validación del entrenador
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="status-badge status-pending">{proposals.length} pendientes</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void loadProposals()}>
            <RefreshCw size={14} />
            Actualizar
          </Button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl px-3.5 py-2 text-xs font-semibold status-confirmed">{feedback}</div>
      )}
      {error && (
        <div className="rounded-xl px-3.5 py-2 text-xs font-semibold status-absent">{error}</div>
      )}

      {loading ? (
        <p className="text-xs text-muted-foreground">Sincronizando bandeja de eventos...</p>
      ) : proposals.length === 0 ? (
        <div className="rounded-xl border border-dashed p-5 text-center text-xs text-muted-foreground">
          No hay eventos de voz pendientes. Envía una nota de audio al bot de Telegram para registrar un gol o incidencia.
        </div>
      ) : (
        <div className="space-y-3">
          {proposals.map((item) => {
            const draft = drafts[item.matchEventId] ?? {
              minute: item.minute,
              scorerName: item.scorerName ?? "",
              teamSide: item.teamSide,
            };
            const isBusy = busyId === item.matchEventId;
            return (
              <div
                key={item.matchEventId}
                className="rounded-xl border bg-background/60 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="status-badge status-pending">
                    {item.eventType} · Pendiente
                  </span>
                  <span className="text-[11px] text-muted-foreground italic">
                    “{item.rawTranscript}”
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <label className="form-field sm:col-span-2">
                    Minuto
                    <input
                      type="number"
                      min={0}
                      max={130}
                      value={draft.minute}
                      onChange={(e) => updateDraft(item.matchEventId, { minute: Number(e.target.value) })}
                    />
                  </label>

                  <label className="form-field sm:col-span-5">
                    Jugador / Goleador
                    <input
                      type="text"
                      value={draft.scorerName}
                      placeholder="Nombre del jugador"
                      onChange={(e) => updateDraft(item.matchEventId, { scorerName: e.target.value })}
                    />
                  </label>

                  <label className="form-field sm:col-span-3">
                    Equipo
                    <select
                      value={draft.teamSide}
                      onChange={(e) =>
                        updateDraft(item.matchEventId, { teamSide: e.target.value as TeamSide })
                      }
                    >
                      <option value="LOCAL">CD Encinar (LOCAL)</option>
                      <option value="VISITANTE">Rival (VISITANTE)</option>
                    </select>
                  </label>

                  <div className="sm:col-span-2 flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="flex-1"
                      disabled={isBusy}
                      onClick={() => void handleConfirm(item)}
                    >
                      <Check size={14} />
                      Confirmar
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={isBusy}
                      title="Descartar propuesta"
                      aria-label="Descartar propuesta"
                      onClick={() => void handleDiscard(item.matchEventId)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
