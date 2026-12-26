import { useState, type FormEvent } from "react";
import { Award, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updatePlayerValues, type PlayerValuesResponse } from "./extrasApi";

export interface ValuesPlayerOption {
  id: number;
  name: string;
  dorsal: number;
}

const DEFAULT_INFANTIL_PLAYERS: ValuesPlayerOption[] = [
  { id: 1, name: "Lucas García", dorsal: 1 },
  { id: 9, name: "Álvaro Martín", dorsal: 9 },
  { id: 10, name: "Nicolás Martín", dorsal: 10 },
  { id: 11, name: "Leo Jiménez", dorsal: 11 },
];

interface ValuesPointsFormProps {
  players?: ValuesPlayerOption[];
  onUpdated?: (result: PlayerValuesResponse) => void;
}

export function ValuesPointsForm({
  players = DEFAULT_INFANTIL_PLAYERS,
  onUpdated,
}: ValuesPointsFormProps) {
  const [playerId, setPlayerId] = useState<number>(players.find((p) => p.id === 9)?.id ?? players[0]?.id ?? 9);
  const [fairPlayDelta, setFairPlayDelta] = useState<number>(2);
  const [teamworkDelta, setTeamworkDelta] = useState<number>(3);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<PlayerValuesResponse | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const updated = await updatePlayerValues(playerId, fairPlayDelta, teamworkDelta);
      setResult(updated);
      onUpdated?.(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron actualizar los valores.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="table-panel p-5 space-y-4">
      <div className="flex items-center gap-3">
        <span className="w-9 h-9 rounded-xl bg-secondary text-primary grid place-items-center">
          <Award size={17} />
        </span>
        <div>
          <h2 className="text-base font-bold leading-tight">Puntos de Valores (Cromo FIFA)</h2>
          <p className="text-xs text-muted-foreground">
            Reconoce el Juego Limpio y el Compañerismo tras el partido (sube nivel Bronce / Plata / Oro)
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <label className="form-field sm:col-span-5">
          Jugador
          <select value={playerId} onChange={(e) => setPlayerId(Number(e.target.value))}>
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                #{p.dorsal} · {p.name}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field sm:col-span-2">
          Juego Limpio (+)
          <input
            type="number"
            min={-20}
            max={25}
            value={fairPlayDelta}
            onChange={(e) => setFairPlayDelta(Number(e.target.value))}
          />
        </label>

        <label className="form-field sm:col-span-2">
          Compañerismo (+)
          <input
            type="number"
            min={-20}
            max={25}
            value={teamworkDelta}
            onChange={(e) => setTeamworkDelta(Number(e.target.value))}
          />
        </label>

        <div className="sm:col-span-3 flex gap-2">
          <Button type="submit" className="w-full" disabled={submitting}>
            <Sparkles size={15} />
            {submitting ? "Guardando..." : "Sumar puntos"}
          </Button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="filter"
          onClick={() => {
            setFairPlayDelta(2);
            setTeamworkDelta(3);
          }}
        >
          +2 Juego Limpio / +3 Compañerismo
        </Button>
        <Button
          type="button"
          variant="filter"
          onClick={() => {
            setFairPlayDelta(5);
            setTeamworkDelta(5);
          }}
        >
          MVP Valores (+5 / +5)
        </Button>
      </div>

      {error && <div className="rounded-xl px-3.5 py-2 text-xs font-semibold status-absent">{error}</div>}

      {result && (
        <div className="rounded-xl border bg-secondary/50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span>
            Actualizado: Juego Limpio <strong>{result.fairPlayPoints}</strong> · Compañerismo{" "}
            <strong>{result.teamworkPoints}</strong>
          </span>
          <span className="status-badge status-confirmed">Nivel actual: {result.tier}</span>
        </div>
      )}
    </section>
  );
}
