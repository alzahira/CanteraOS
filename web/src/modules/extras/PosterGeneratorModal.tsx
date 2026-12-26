import { useEffect, useRef, useState } from "react";
import { Download, Image as ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { httpClient } from "@/api/httpClient";

export interface PosterMatchData {
  clubName?: string;
  teamName?: string;
  opponentName: string;
  dateLabel: string;
  timeLabel: string;
  locationName: string;
  isHome?: boolean;
  starters?: Array<{ dorsal: number; name: string; position?: string }>;
  sponsorNames?: string[];
}

interface SponsorDto {
  name: string;
  active?: boolean;
}

interface PosterGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  match?: PosterMatchData;
}

const DEFAULT_MATCH: PosterMatchData = {
  clubName: "CD Encinar",
  teamName: "Infantil A · Temporada 2026 / 27",
  opponentName: "Atlético Norte",
  dateLabel: "Sábado",
  timeLabel: "10:30 h",
  locationName: "Campo Municipal",
  isHome: true,
  starters: [
    { dorsal: 1, name: "Lucas García", position: "POR" },
    { dorsal: 2, name: "Mateo Fernández", position: "DEF" },
    { dorsal: 3, name: "Hugo Martínez", position: "DEF" },
    { dorsal: 4, name: "Daniel López", position: "DEF" },
    { dorsal: 5, name: "Pablo Sánchez", position: "DEF" },
    { dorsal: 6, name: "Adrián Pérez", position: "CEN" },
    { dorsal: 7, name: "Mario Ruiz", position: "CEN" },
    { dorsal: 8, name: "Diego Gómez", position: "CEN" },
    { dorsal: 9, name: "Álvaro Martín", position: "DEL" },
    { dorsal: 10, name: "Nicolás Martín", position: "DEL" },
    { dorsal: 11, name: "Leo Jiménez", position: "DEL" },
  ],
};

const FALLBACK_SPONSORS = ["Deportes Encinar", "Panadería La Espiga", "Clínica Norte"];

export function PosterGeneratorModal({
  open,
  onClose,
  match = DEFAULT_MATCH,
}: PosterGeneratorModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<"PUBLICO" | "INTERNO">("PUBLICO");
  const [sponsors, setSponsors] = useState<string[]>(match.sponsorNames ?? FALLBACK_SPONSORS);

  useEffect(() => {
    if (!open || match.sponsorNames?.length) {
      return;
    }
    httpClient
      .get<SponsorDto[]>("/despacho/sponsors/active")
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setSponsors(list.map((s) => s.name));
        }
      })
      .catch(() => {
        setSponsors(FALLBACK_SPONSORS);
      });
  }, [open, match.sponsorNames]);

  useEffect(() => {
    if (!open || !canvasRef.current) {
      return;
    }
    drawPoster(canvasRef.current, match, mode, sponsors);
  }, [open, match, mode, sponsors]);

  if (!open) {
    return null;
  }

  function handleDownloadPng() {
    if (!canvasRef.current) {
      return;
    }
    const link = document.createElement("a");
    link.download = `cartel-${mode.toLowerCase()}-${match.opponentName.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-card border rounded-2xl shadow-2xl overflow-hidden my-6">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-secondary text-primary grid place-items-center">
              <ImageIcon size={17} />
            </span>
            <div>
              <h2 className="text-base font-bold">Generador Automático de Cartelería PNG</h2>
              <p className="text-xs text-muted-foreground">
                Versión pública para redes o versión interna con el 11 titular confirmado
              </p>
            </div>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </Button>
        </div>

        <div className="p-6 grid md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5 space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Formato del cartel
              </span>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={mode === "PUBLICO" ? "default" : "outline"}
                  onClick={() => setMode("PUBLICO")}
                >
                  Público (Redes)
                </Button>
                <Button
                  type="button"
                  variant={mode === "INTERNO" ? "default" : "outline"}
                  onClick={() => setMode("INTERNO")}
                >
                  Interno (11 Titular)
                </Button>
              </div>
            </div>

            <div className="rounded-xl border bg-background/70 p-4 space-y-2 text-xs">
              <div>
                <span className="text-muted-foreground">Partido:</span>{" "}
                <strong>
                  {match.clubName ?? "CD Encinar"} vs {match.opponentName}
                </strong>
              </div>
              <div>
                <span className="text-muted-foreground">Horario:</span>{" "}
                <strong>
                  {match.dateLabel} · {match.timeLabel}
                </strong>
              </div>
              <div>
                <span className="text-muted-foreground">Campo:</span>{" "}
                <strong>{match.locationName}</strong>
              </div>
              <div>
                <span className="text-muted-foreground">Patrocinadores:</span>{" "}
                <strong>{sponsors.join(" · ")}</strong>
              </div>
            </div>

            <Button type="button" className="w-full h-11" onClick={handleDownloadPng}>
              <Download size={16} />
              Descargar PNG ({mode === "PUBLICO" ? "Público" : "Interno"})
            </Button>
          </div>

          <div className="md:col-span-7 flex justify-center bg-muted/50 rounded-2xl p-4 border">
            <canvas
              ref={canvasRef}
              width={1080}
              height={1350}
              className="w-full max-w-[360px] h-auto rounded-xl shadow-lg border"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function drawPoster(
  canvas: HTMLCanvasElement,
  match: PosterMatchData,
  mode: "PUBLICO" | "INTERNO",
  sponsors: string[],
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }
  const w = canvas.width;
  const h = canvas.height;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b241d");
  bg.addColorStop(0.55, "#0f3c2e");
  bg.addColorStop(1, "#071612");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 44, w - 88, h - 88);
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 160, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#34d399";
  ctx.font = "700 28px Manrope, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("JORNADA OFICIAL · " + (match.teamName ?? "INFANTIL A").toUpperCase(), w / 2, 130);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 68px Manrope, sans-serif";
  const home = match.isHome === false ? match.opponentName : (match.clubName ?? "CD Encinar");
  const away = match.isHome === false ? (match.clubName ?? "CD Encinar") : match.opponentName;
  ctx.fillText(home.toUpperCase(), w / 2, 265);

  ctx.fillStyle = "#6ee7b7";
  ctx.font = "800 40px Manrope, sans-serif";
  ctx.fillText("VS", w / 2, 330);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 64px Manrope, sans-serif";
  ctx.fillText(away.toUpperCase(), w / 2, 410);

  ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
  ctx.fillRect(110, 470, w - 220, 120);
  ctx.fillStyle = "#ecfdf5";
  ctx.font = "700 34px Manrope, sans-serif";
  ctx.fillText(`${match.dateLabel.toUpperCase()} · ${match.timeLabel}`, w / 2, 522);
  ctx.fillStyle = "#a7f3d0";
  ctx.font = "600 28px Manrope, sans-serif";
  ctx.fillText(match.locationName, w / 2, 566);

  if (mode === "INTERNO" && match.starters?.length) {
    ctx.fillStyle = "#34d399";
    ctx.font = "800 28px Manrope, sans-serif";
    ctx.fillText("ALINEACIÓN TITULAR (1-4-3-3)", w / 2, 665);

    ctx.textAlign = "left";
    ctx.font = "600 28px Manrope, sans-serif";
    match.starters.slice(0, 11).forEach((player, idx) => {
      const col = idx < 6 ? 0 : 1;
      const row = idx < 6 ? idx : idx - 6;
      const x = col === 0 ? 120 : 570;
      const y = 725 + row * 68;
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(x - 16, y - 34, 410, 50);
      ctx.fillStyle = "#34d399";
      ctx.fillText(`#${player.dorsal}`, x, y);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(player.name, x + 70, y);
    });
  } else {
    ctx.textAlign = "center";
    ctx.fillStyle = "#d1fae5";
    ctx.font = "600 34px Manrope, sans-serif";
    ctx.fillText("¡TODOS A ANIMAR AL CD ENCINAR!", w / 2, 840);
    ctx.fillStyle = "#6ee7b7";
    ctx.font = "500 26px Manrope, sans-serif";
    ctx.fillText("Confirma tu asistencia desde la app La Grada", w / 2, 895);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  ctx.fillRect(80, h - 190, w - 160, 95);
  ctx.fillStyle = "#a7f3d0";
  ctx.font = "700 20px Manrope, sans-serif";
  ctx.fillText("PATROCINADORES OFICIALES DEL CLUB", w / 2, h - 150);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 26px Manrope, sans-serif";
  ctx.fillText(sponsors.join("   •   "), w / 2, h - 112);
}
