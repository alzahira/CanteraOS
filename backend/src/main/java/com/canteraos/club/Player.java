package com.canteraos.club;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * Youth player belonging to a team and optionally linked to a guardian account.
 */
@Entity
@Table(name = "players")
public class Player {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private Team team;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_user_id")
    private User parentUser;

    @Column(name = "first_name", nullable = false, length = 80)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(nullable = false)
    private Integer dorsal;

    @Column(nullable = false, length = 30)
    private String position;

    @Column(name = "photo_url", length = 500)
    private String photoUrl;

    @Column(name = "fair_play_points", nullable = false)
    private Integer fairPlayPoints = 80;

    @Column(name = "teamwork_points", nullable = false)
    private Integer teamworkPoints = 75;

    protected Player() {
    }

    public Player(Team team, User parentUser, String firstName, String lastName, Integer dorsal, String position) {
        this.team = team;
        this.parentUser = parentUser;
        this.firstName = firstName;
        this.lastName = lastName;
        this.dorsal = dorsal;
        this.position = position;
    }

    public Long getId() { return id; }
    public Team getTeam() { return team; }
    public void setTeam(Team team) { this.team = team; }
    public User getParentUser() { return parentUser; }
    public void setParentUser(User parentUser) { this.parentUser = parentUser; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getFullName() { return firstName + " " + lastName; }
    public Integer getDorsal() { return dorsal; }
    public void setDorsal(Integer dorsal) { this.dorsal = dorsal; }
    public String getPosition() { return position; }
    public void setPosition(String position) { this.position = position; }
    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
    public Integer getFairPlayPoints() { return fairPlayPoints; }
    public void setFairPlayPoints(Integer fairPlayPoints) { this.fairPlayPoints = fairPlayPoints; }
    public Integer getTeamworkPoints() { return teamworkPoints; }
    public void setTeamworkPoints(Integer teamworkPoints) { this.teamworkPoints = teamworkPoints; }
}
