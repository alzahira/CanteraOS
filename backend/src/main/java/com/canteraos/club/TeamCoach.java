package com.canteraos.club;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;

/**
 * N:M association between teams and coach users.
 */
@Entity
@Table(name = "team_coaches")
public class TeamCoach {

    @EmbeddedId
    private TeamCoachId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("teamId")
    @JoinColumn(name = "team_id", nullable = false)
    private Team team;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("userId")
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    protected TeamCoach() {
    }

    public TeamCoach(Team team, User user) {
        this.id = new TeamCoachId(team.getId(), user.getId());
        this.team = team;
        this.user = user;
    }

    public TeamCoachId getId() { return id; }
    public Team getTeam() { return team; }
    public User getUser() { return user; }
}
