package com.canteraos.extras;

import com.canteraos.club.Player;
import com.canteraos.club.Team;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Match event received via voice automation (Telegram + n8n) or live tracking.
 */
@Entity
@Table(name = "match_events")
public class MatchEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private Team team;

    @Column(name = "event_id", nullable = false)
    private Long eventId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id")
    private Player player;

    @Column(name = "scorer_name", length = 150)
    private String scorerName;

    @Enumerated(EnumType.STRING)
    @Column(name = "team_side", nullable = false, length = 20)
    private TeamSide teamSide;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 20)
    private MatchEventType eventType;

    @Column(name = "\"minute\"", nullable = false)
    private Integer minute;

    @Column(name = "raw_transcript", nullable = false, columnDefinition = "TEXT")
    private String rawTranscript;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private MatchEventStatus status = MatchEventStatus.PENDIENTE_CONFIRMACION;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected MatchEvent() {
    }

    public MatchEvent(
            Team team,
            Long eventId,
            Player player,
            String scorerName,
            TeamSide teamSide,
            MatchEventType eventType,
            Integer minute,
            String rawTranscript
    ) {
        this.team = team;
        this.eventId = eventId;
        this.player = player;
        this.scorerName = scorerName;
        this.teamSide = teamSide;
        this.eventType = eventType;
        this.minute = minute;
        this.rawTranscript = rawTranscript;
    }

    public Long getId() { return id; }
    public Team getTeam() { return team; }
    public Long getEventId() { return eventId; }
    public Player getPlayer() { return player; }
    public void setPlayer(Player player) { this.player = player; }
    public String getScorerName() { return scorerName; }
    public void setScorerName(String scorerName) { this.scorerName = scorerName; }
    public TeamSide getTeamSide() { return teamSide; }
    public void setTeamSide(TeamSide teamSide) { this.teamSide = teamSide; }
    public MatchEventType getEventType() { return eventType; }
    public Integer getMinute() { return minute; }
    public void setMinute(Integer minute) { this.minute = minute; }
    public String getRawTranscript() { return rawTranscript; }
    public MatchEventStatus getStatus() { return status; }
    public void setStatus(MatchEventStatus status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
}
