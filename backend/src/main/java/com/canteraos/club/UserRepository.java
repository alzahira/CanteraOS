package com.canteraos.club;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    @EntityGraph(attributePaths = "club")
    Optional<User> findByEmailIgnoreCase(String email);

    @EntityGraph(attributePaths = "club")
    Optional<User> findWithClubById(Long id);
}
