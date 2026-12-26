import { httpClient } from "@/api/httpClient";

export type TeamSide = "LOCAL" | "VISITANTE";
export type MatchEventType = "GOL" | "AMARILLA" | "ROJA";
export type CardTier = "BRONCE" | "PLATA" | "ORO";

export interface VoiceProposal {
  matchEventId: number;
  eventId: number;
  teamId: number;
  minute: number;
  scorerName: string | null;
  playerId: number | null;
  teamSide: TeamSide;
  eventType: MatchEventType;
  rawTranscript: string;
  status: "PENDIENTE_CONFIRMACION" | "CONFIRMADO" | "DESCARTADO";
  createdAt: string;
}

export interface ConfirmVoiceProposalPayload {
  minute: number;
  scorerName: string | null;
  teamSide: TeamSide;
}

export interface VoiceEventActionResponse {
  matchEventId: number;
  status: string;
}

export interface ScoreboardEvent {
  minute: number;
  type: MatchEventType;
  scorerName: string;
  teamSide: TeamSide;
}

export interface ScoreboardResponse {
  eventId: number;
  matchTitle: string;
  status: string;
  homeScore: number;
  awayScore: number;
  events: ScoreboardEvent[];
}

export interface PlayerValuesResponse {
  playerId: number;
  fairPlayPoints: number;
  teamworkPoints: number;
  tier: CardTier;
}

export function getPendingVoiceProposals(teamId: number): Promise<VoiceProposal[]> {
  return httpClient.get<VoiceProposal[]>(`/extras/voice-events/teams/${teamId}/pending`);
}

export function confirmVoiceProposal(
  matchEventId: number,
  payload: ConfirmVoiceProposalPayload,
): Promise<VoiceEventActionResponse> {
  return httpClient.post<VoiceEventActionResponse>(`/extras/voice-events/${matchEventId}/confirm`, payload);
}

export function discardVoiceProposal(matchEventId: number): Promise<VoiceEventActionResponse> {
  return httpClient.post<VoiceEventActionResponse>(`/extras/voice-events/${matchEventId}/discard`);
}

export function getActiveScoreboard(teamId: number): Promise<ScoreboardResponse> {
  return httpClient.get<ScoreboardResponse>(`/extras/scoreboard/teams/${teamId}/active`);
}

export function updatePlayerValues(
  playerId: number,
  fairPlayDelta: number,
  teamworkDelta: number,
): Promise<PlayerValuesResponse> {
  return httpClient.patch<PlayerValuesResponse>(`/extras/players/${playerId}/values`, {
    fairPlayDelta,
    teamworkDelta,
  });
}
