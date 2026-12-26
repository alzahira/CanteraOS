package com.canteraos.extras;

import com.canteraos.club.Player;
import com.canteraos.extras.dto.PlayerCardResponse;
import com.canteraos.extras.dto.PlayerCardStatsDto;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/**
 * Calculates FIFA-style gamified player card ratings from attendance and coach-awarded values.
 */
@Service
public class CardCalculatorService {

    private static final int DEFAULT_ATTENDANCE_PERCENTAGE = 92;
    private final JdbcTemplate jdbcTemplate;

    public CardCalculatorService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public PlayerCardResponse buildCard(Player player) {
        int attendance = computeAttendancePercentage(player.getId());
        int fairPlay = player.getFairPlayPoints();
        int teamwork = player.getTeamworkPoints();

        double rawScore = calculateRawScore(attendance, fairPlay, teamwork);
        CardTier tier = determineTier(rawScore);
        int overall = (int) Math.round(rawScore);

        return new PlayerCardResponse(
                player.getId(),
                player.getFullName(),
                player.getDorsal(),
                player.getPosition(),
                tier,
                overall,
                new PlayerCardStatsDto(attendance, fairPlay, teamwork)
        );
    }

    public double calculateRawScore(int attendancePct, int fairPlay, int teamwork) {
        return (attendancePct * 0.5) + (fairPlay * 0.25) + (teamwork * 0.25);
    }

    public CardTier determineTier(double rawScore) {
        if (rawScore >= 85.0) {
            return CardTier.ORO;
        }
        if (rawScore >= 70.0) {
            return CardTier.PLATA;
        }
        return CardTier.BRONCE;
    }

    public int clampPoints(int current, int delta) {
        return Math.clamp((long) current + delta, 0, 100);
    }

    public int computeAttendancePercentage(Long playerId) {
        if (!tableExists("callups")) {
            return DEFAULT_ATTENDANCE_PERCENTAGE;
        }
        Integer totalClosed = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM callups WHERE player_id = ? AND actual_attendance IS NOT NULL",
                Integer.class,
                playerId
        );
        if (totalClosed == null || totalClosed == 0) {
            return DEFAULT_ATTENDANCE_PERCENTAGE;
        }
        Integer attended = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM callups WHERE player_id = ? AND actual_attendance IN ('PRESENTE', 'RETRASO')",
                Integer.class,
                playerId
        );
        int presentCount = attended == null ? 0 : attended;
        return (int) Math.round((presentCount * 100.0) / totalClosed);
    }

    boolean tableExists(String tableName) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM information_schema.tables WHERE LOWER(table_name) = ?",
                Integer.class,
                tableName.toLowerCase()
        );
        return count != null && count > 0;
    }
}
