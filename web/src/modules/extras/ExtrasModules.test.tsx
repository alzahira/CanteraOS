import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PosterGeneratorModal } from "./PosterGeneratorModal";
import { ValuesPointsForm } from "./ValuesPointsForm";
import { VoiceProposalsWidget } from "./VoiceProposalsWidget";
import * as extrasApi from "./extrasApi";

describe("CanteraOS M4 Extras UI Components", () => {
  it("renders VoiceProposalsWidget with pending proposal from API", async () => {
    vi.spyOn(extrasApi, "getPendingVoiceProposals").mockResolvedValueOnce([
      {
        matchEventId: 1,
        eventId: 50,
        teamId: 1,
        minute: 15,
        scorerName: "Álvaro Martín",
        playerId: 9,
        teamSide: "LOCAL",
        eventType: "GOL",
        rawTranscript: "Minuto 15 gol de falta de Álvaro",
        status: "PENDIENTE_CONFIRMACION",
        createdAt: new Date().toISOString(),
      },
    ]);

    render(<VoiceProposalsWidget teamId={1} pollIntervalMs={60000} />);
    expect(await screen.findByText(/1 pendientes/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue("Álvaro Martín")).toBeInTheDocument();
  });

  it("renders ValuesPointsForm and PosterGeneratorModal", () => {
    render(<ValuesPointsForm />);
    expect(screen.getByRole("button", { name: /Sumar puntos/i })).toBeInTheDocument();

    render(<PosterGeneratorModal open={true} onClose={() => undefined} />);
    expect(screen.getByRole("button", { name: /Descargar PNG/i })).toBeInTheDocument();
  });
});
