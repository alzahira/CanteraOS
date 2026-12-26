# 📋 Playbook Módulo M1 — El Banquillo (Entrenadores)

> **Rol:** **ROL 2 · Mario Villa Carro** (`@marioovc`) — *(Desarrollador Full-Stack de El Banquillo — Gestión deportiva y convocatorias)*.  
> **Rama Git:** `feat/banquillo`.  
> **Carpetas de Propiedad Exclusiva:**  
> `backend/.../banquillo/**`, `backend/.../db/migration/V20261210_02*`, `web/src/modules/banquillo/**`.

---

## 1. Qué hay que montar

### A. Base de Datos y Backend (`backend/.../banquillo`)
1. **Migración `V20261210_0200__banquillo_tables.sql`:**
   * Tablas `events`, `callups`, `lineups`, `announcements` según `Documentos/03_base_de_datos_y_contratos_de_api.md`.
   * Datos seed iniciales:
     * Evento `id=50`: `PARTIDO`, `CD Encinar` (local) vs `"Atlético Norte"`, `event_date` próximo sábado `10:30`, `location_name="Campo Municipal"`, `latitude=36.6231`, `longitude=-4.5012`, `status="PROGRAMADO"`.
     * Evento `id=51` y `52`: 2 `ENTRENAMIENTO` (martes `18:00` y jueves `18:30`).
     * `callups` para los 16 jugadores del equipo `1` en el evento `50` (11 `ASISTIRE`, 2 `NO_ASISTIRE`, 2 `PENDIENTE`, y `Álvaro Martín id=9` en `PENDIENTE` para poder pulsar *"Asistiré"* en vivo durante la demo).
     * 11 filas en `lineups` (formación `1-4-3-3`) y 2 `announcements` iniciales (`"Cambio de hora de entrenamiento"` el jueves a las `18:30`, y `"Equipación del sábado"`).
2. **Endpoints REST bajo `/api/v1/banquillo`:**
   * `GET /teams/{teamId}/events` (`ENTRENADOR`)
   * `POST /teams/{teamId}/events` (`ENTRENADOR`) — al crear un `PARTIDO`, genera automáticamente las `callups` en `PENDIENTE` para toda la plantilla del equipo.
   * `GET /teams/{teamId}/next-callup` (`ENTRENADOR`, `FAMILIA`) — devuelve el próximo evento y `myPlayerStatus` si es familia.
   * `POST /callups/{callupId}/respond` (`FAMILIA`) — **valida obligatoriamente** que `player.parentUser.id == authenticatedUser.id` (`403 Forbidden` si no).
   * `GET /callups/{callupId}/summary` (`ENTRENADOR`) — contadores `asistire`, `noAsistire`, `pendiente` y listado de jugadores.
   * `PUT /events/{eventId}/lineup` (`ENTRENADOR`) — guarda el once inicial (`pitchSlot` 1..11).
   * `PATCH /events/{eventId}/attendance` (`ENTRENADOR`) — pase de lista real (`PRESENTE`, `AUSENTE`, `RETRASO`).
   * `PATCH /events/{eventId}/report` (`ENTRENADOR`) — guarda `homeScore`, `awayScore`, `matchReportNotes` y marca `FINALIZADO`.
   * `GET /teams/{teamId}/announcements` (`ENTRENADOR`, `FAMILIA`) y `POST /teams/{teamId}/announcements` (`ENTRENADOR`).

### B. Frontend Web (`web/src/modules/banquillo`)
Migrar y modularizar desde `Frontend_Web/CanteraOS-main/src/features/cantera/cantera-app.tsx`:
1. **`ConvocatoriasPage.tsx`:** Banner del próximo partido, contadores dinámicos, filtros (`Todos`, `Confirmados`, `Bajas`, `Pendientes`), buscador, botón de refresco manual para ver confirmaciones desde Android y modal **"Nueva convocatoria"** con campos de latitud/longitud GPS.
2. **`AlineacionTab.tsx`:** Pizarra táctica `1-4-3-3` con intercambio clic/drag & drop entre titulares **y selector para dar entrada a suplentes del banquillo**, más botón `"Guardar alineación"`.
3. **`ActaTab.tsx`:** Marcador local/visitante, notas del partido, **pase de lista real** (`PRESENTE`/`AUSENTE`/`RETRASO`) por jugador y botón `"Cerrar acta"`.
4. **`EntrenamientosPage.tsx`:** Lista de sesiones y formulario para crear nuevos entrenamientos.
5. **`TablonAnunciosPage.tsx`:** Publicación y listado de avisos que luego leen las familias en Android.
6. **Slots de integración para M4:** Contenedor en la vista de partido para montar `<VoiceProposalsWidget />` (goles por voz), `<ValuesPointsModal />` (puntos de valores post-partido) y el botón que abre `<PosterGeneratorModal />` exportados desde `web/src/modules/extras/`.

---

## 2. Cómo montarlo (Paso a Paso)

1. Esperar a **Hito H0** (`M0` en `main`) y crear rama `feat/banquillo`.
2. Crear `V20261210_0200__banquillo_tables.sql` y verificar en PostgreSQL Docker que las tablas y el seed cargan limpios.
3. Implementar entidades JPA, repositorios, `record` DTOs, servicios (con validación de pertenencia de entrenador a equipo y de tutor a jugador) y controladores en `backend/.../banquillo`.
4. Probar en Swagger/Postman el ciclo completo: crear partido $\rightarrow$ responder como `familia1` (`200 OK`) $\rightarrow$ intentar responder con `playerId` ajeno (`403 Forbidden`) $\rightarrow$ guardar alineación $\rightarrow$ cerrar acta.
5. Trocear la UI de `Frontend_Web/CanteraOS-main` en `web/src/modules/banquillo/` y conectar cada vista al `httpClient` de M0.
6. Dejar un archivo `BanquilloRoutes.tsx` limpio que exponga todas las subrutas bajo `/banquillo`.

---

## 3. Cuándo y cómo conecta con los demás módulos

| Conexión | Cuándo | Qué ocurre exactamente |
| :--- | :--- | :--- |
| **M0 $\rightarrow$ M1** | **Día 2 (H0)** | M1 reutiliza `Team`, `Player`, `User`, `TeamCoachRepository`, `SecurityUtils` y `httpClient`. |
| **M2 $\rightarrow$ M1** | **Inicio S2 (H1)** | Al crear M2 un jugador nuevo en `players`, `M1` al publicar un evento crea `callups` leyendo todos los jugadores actuales de `teamId`. |
| **M1 $\rightarrow$ M3 (Móvil)** | **Fin S1 / Inicio S2 (H1–H2)** | M3 consume `GET /next-callup`, `POST /callups/{id}/respond` y `GET /announcements`. Si cambias un campo, avisas antes en `03_base_de_datos_y_contratos_de_api.md`. |
| **M4 $\rightarrow$ M1 (Web y BD)** | **S2–S3 (H2–H3)** | 1) En backend, `M4` actualiza `home_score`/`away_score` en `events` cuando confirma un gol por voz (mediante un servicio público de `M1` o método en `EventService`/`EventRepository`). 2) En web, `M1` importa los componentes de `web/src/modules/extras/` sin modificar su código interno. |

---

## 4. `AGENTS.md` y Guardarraíles de M1

```markdown
### Reglas específicas M1 (El Banquillo)
- Ámbito exclusivo: `backend/.../banquillo/**`, `V20261210_02*`, `web/src/modules/banquillo/**`.
- Prohibido modificar `auth/`, `club/`, `despacho/`, `extras/` o `AuthContext.tsx`.
- Seguridad obligatoria en `/callups/{callupId}/respond`: verificar `player.getParentUser().getId().equals(currentUserId)` y devolver `403` si no coincide; nunca aceptar un `playerId` de otro tutor.
- Verificar que el entrenador pertenece al `teamId` usando `TeamCoachRepository` antes de permitir crear eventos, guardar alineación o ver resúmenes.
- Todos los contadores en la UI (`Confirmados`, `Bajas`, `Pendientes`, total convocados) deben calcularse dinámicamente desde la respuesta real de la API, nunca números fijos.
- Usa exactamente la paleta y clases de `styles.css` y `components/ui/button.tsx` definidos por M0.
```

---

## 5. Prompt Listo para Copiar y Pegar

```text
Actúa como un desarrollador senior especialista en Spring Boot 3 (Java 21) y React + TypeScript.
Estás ejecutando el módulo M1 (El Banquillo — Entrenadores) de "CanteraOS".

FUENTES DE VERDAD DEL REPO:
- Contratos y esquema: `Documentos/03_base_de_datos_y_contratos_de_api.md` (Sección 3.2)
- Diseño visual de referencia: `Frontend_Web/CanteraOS-main/src/features/cantera/cantera-app.tsx`

TUS CARPETAS EXCLUSIVAS (NO MODIFIQUES NADA FUERA):
- `backend/src/main/resources/db/migration/V20261210_0200__banquillo_tables.sql`
- `backend/src/main/java/com/canteraos/banquillo/**`
- `web/src/modules/banquillo/**`

GUARDARRAÍLES OBLIGATORIOS:
1. Usa Java `record` para todos los DTOs en `banquillo/dto/`. Nunca devuelvas `@Entity` en controladores.
2. En `POST /api/v1/banquillo/callups/{callupId}/respond` (rol `FAMILIA`), valida que `player.parentUser.id` coincide con el usuario autenticado del JWT; si no, lanza `ForbiddenAccessException` (HTTP 403).
3. Al crear un partido con `POST /api/v1/banquillo/teams/{teamId}/events`, genera automáticamente filas en `callups` con estado `PENDIENTE` para los jugadores del equipo.
4. En el seed `V20261210_0200__banquillo_tables.sql`, crea el partido `id=50` (CD Encinar vs Atlético Norte, sábado 10:30, Campo Municipal, lat 36.6231, lng -4.5012), dejando a `Álvaro Martín (id=9)` en estado `PENDIENTE` para la demo en vivo, más 2 entrenamientos y 2 anuncios iniciales.
5. En `web/src/modules/banquillo/`, divide la UI en componentes limpios (Convocatorias con filtros, búsqueda y modal con lat/lng; Pizarra 1-4-3-3 permitiendo intercambiar titulares y suplentes; Pase de lista + Acta; Entrenamientos; Tablón de anuncios).
6. Prepara en la vista de partido un slot opcional para montar componentes de `web/src/modules/extras/` (goles por voz, valores y cartel PNG) sin acoplarte ni fallar si aún no existen.
7. Entrega código completo y funcional sin `// TODO`.
```
