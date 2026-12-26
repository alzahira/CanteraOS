package com.canteraos.auth;

import com.canteraos.auth.dto.LoginRequest;
import com.canteraos.auth.dto.LoginResponse;
import com.canteraos.auth.dto.UserProfileDto;
import com.canteraos.club.Player;
import com.canteraos.club.PlayerRepository;
import com.canteraos.club.Team;
import com.canteraos.club.TeamCoachRepository;
import com.canteraos.club.TeamRepository;
import com.canteraos.club.User;
import com.canteraos.club.UserRepository;
import com.canteraos.shared.ResourceNotFoundException;
import com.canteraos.shared.Role;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles credential verification and builds the role-aware {@link UserProfileDto}.
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final TeamCoachRepository teamCoachRepository;
    private final PlayerRepository playerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            TeamRepository teamRepository,
            TeamCoachRepository teamCoachRepository,
            PlayerRepository playerRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
        this.teamCoachRepository = teamCoachRepository;
        this.playerRepository = playerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .filter(User::isActive)
                .orElseThrow(() -> new BadCredentialsException("Credenciales inválidas"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Credenciales inválidas");
        }

        String token = jwtService.generateToken(user);
        return new LoginResponse(token, buildProfile(user));
    }

    @Transactional(readOnly = true)
    public UserProfileDto getCurrentProfile(Long userId) {
        User user = userRepository.findWithClubById(userId)
                .filter(User::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        return buildProfile(user);
    }

    private UserProfileDto buildProfile(User user) {
        Long teamId = null;
        String teamName = null;
        Long playerId = null;

        if (user.getRole() == Role.FAMILIA) {
            Player player = playerRepository.findFirstByParentUserId(user.getId()).orElse(null);
            if (player != null) {
                playerId = player.getId();
                teamId = player.getTeam().getId();
                teamName = player.getTeam().getName();
            }
        } else if (user.getRole() == Role.ENTRENADOR) {
            Team team = teamCoachRepository.findFirstByIdUserId(user.getId())
                    .map(tc -> tc.getTeam())
                    .orElse(null);
            if (team != null) {
                teamId = team.getId();
                teamName = team.getName();
            }
        }

        if (teamId == null) {
            Team fallbackTeam = teamRepository.findByClubId(user.getClub().getId()).stream().findFirst().orElse(null);
            if (fallbackTeam != null) {
                teamId = fallbackTeam.getId();
                teamName = fallbackTeam.getName();
            }
        }

        return new UserProfileDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getClub().getId(),
                user.getClub().getName(),
                teamId,
                teamName,
                playerId
        );
    }
}
