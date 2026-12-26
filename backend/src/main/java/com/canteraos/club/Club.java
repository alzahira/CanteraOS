package com.canteraos.club;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Sports club root entity.
 */
@Entity
@Table(name = "clubs")
public class Club {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "shield_url", length = 500)
    private String shieldUrl;

    @Column(name = "primary_color", length = 20)
    private String primaryColor;

    @Column(name = "secondary_color", length = 20)
    private String secondaryColor;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected Club() {
    }

    public Club(String name, String shieldUrl, String primaryColor, String secondaryColor) {
        this.name = name;
        this.shieldUrl = shieldUrl;
        this.primaryColor = primaryColor;
        this.secondaryColor = secondaryColor;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getShieldUrl() { return shieldUrl; }
    public void setShieldUrl(String shieldUrl) { this.shieldUrl = shieldUrl; }
    public String getPrimaryColor() { return primaryColor; }
    public void setPrimaryColor(String primaryColor) { this.primaryColor = primaryColor; }
    public String getSecondaryColor() { return secondaryColor; }
    public void setSecondaryColor(String secondaryColor) { this.secondaryColor = secondaryColor; }
    public Instant getCreatedAt() { return createdAt; }
}
