-- CanteraOS Unified Demo Seed (M0)
-- Common demo password for all accounts: password123

INSERT INTO clubs (id, name, shield_url, primary_color, secondary_color)
VALUES (1, 'CD Encinar', NULL, '#224a42', '#f8f7f2');

INSERT INTO teams (id, club_id, name, category, season, formation)
VALUES (1, 1, 'Infantil A', 'Infantil', '2026 / 27', '1-4-3-3');

INSERT INTO users (id, club_id, email, password_hash, full_name, role, active)
VALUES
    (1, 1, 'directiva@cantera.es', '$2a$10$UMoGq.c4yVTO9DD6aEAQq.2zvhil41JhSvDHnhJcw/dbkxyNYqgvq', 'Marta Ruiz', 'DIRECTIVA', TRUE),
    (2, 1, 'mister@cantera.es', '$2a$10$UMoGq.c4yVTO9DD6aEAQq.2zvhil41JhSvDHnhJcw/dbkxyNYqgvq', 'Javier Molina', 'ENTRENADOR', TRUE),
    (3, 1, 'familia1@cantera.es', '$2a$10$UMoGq.c4yVTO9DD6aEAQq.2zvhil41JhSvDHnhJcw/dbkxyNYqgvq', 'Laura Martín', 'FAMILIA', TRUE),
    (4, 1, 'familia2@cantera.es', '$2a$10$UMoGq.c4yVTO9DD6aEAQq.2zvhil41JhSvDHnhJcw/dbkxyNYqgvq', 'Ana García', 'FAMILIA', TRUE);

INSERT INTO team_coaches (team_id, user_id)
VALUES (1, 2);

INSERT INTO players (id, team_id, parent_user_id, first_name, last_name, dorsal, position, fair_play_points, teamwork_points)
VALUES
    (1, 1, 4, 'Lucas', 'García', 1, 'POR', 80, 75),
    (2, 1, 4, 'Mateo', 'Fernández', 2, 'DEF', 80, 75),
    (3, 1, 4, 'Hugo', 'Martínez', 3, 'DEF', 80, 75),
    (4, 1, 4, 'Daniel', 'López', 4, 'DEF', 80, 75),
    (5, 1, 4, 'Pablo', 'Sánchez', 5, 'DEF', 80, 75),
    (6, 1, 4, 'Adrián', 'Pérez', 6, 'CEN', 80, 75),
    (7, 1, 4, 'Mario', 'Ruiz', 7, 'CEN', 80, 75),
    (8, 1, 4, 'Diego', 'Gómez', 8, 'CEN', 80, 75),
    (9, 1, 3, 'Álvaro', 'Martín', 9, 'DEL', 80, 75),
    (10, 1, 4, 'Nicolás', 'Martín', 10, 'DEL', 80, 75),
    (11, 1, 4, 'Leo', 'Jiménez', 11, 'DEL', 80, 75),
    (12, 1, 4, 'Bruno', 'Díaz', 12, 'POR', 80, 75),
    (13, 1, 4, 'Javier', 'Moreno', 13, 'DEF', 80, 75),
    (14, 1, 4, 'Óscar', 'Muñoz', 14, 'CEN', 80, 75),
    (15, 1, 4, 'Marcos', 'Alonso', 15, 'DEL', 80, 75),
    (16, 1, 4, 'David', 'Romero', 16, 'DEF', 80, 75);

SELECT setval(pg_get_serial_sequence('clubs', 'id'), COALESCE((SELECT MAX(id) FROM clubs), 1));
SELECT setval(pg_get_serial_sequence('teams', 'id'), COALESCE((SELECT MAX(id) FROM teams), 1));
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('players', 'id'), COALESCE((SELECT MAX(id) FROM players), 1));
