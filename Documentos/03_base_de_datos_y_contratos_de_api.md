# 🗄️ Esquema de Base de Datos y Contratos de API — CanteraOS

---

## 1. Modelo Relacional en PostgreSQL (12 Tablas)

### Bloque A · Núcleo, Usuarios y Club (Propietario: Mario)
1. **`clubs`**: `id`, `name`, `shield_url`, `primary_color`, `secondary_color`, `created_at`
2. **`users`**: `id`, `club_id` (FK), `email` (UNIQUE), `password_hash`, `full_name`, `role` (`DIRECTIVA` | `ENTRENADOR` | `FAMILIA`), `telegram_chat_id`, `fcm_token`, `active`
3. **`teams`**: `id`, `club_id` (FK), `name`, `category`, `season`, `formation` (ej. `'1-4-3-3'`)
4. **`team_coaches`**: `team_id` (FK), `user_id` (FK) — *Clave primaria compuesta (N:M entre entrenadores y equipos).*
5. **`players`**: `id`, `team_id` (FK), `parent_user_id` (FK $\rightarrow$ `users`), `first_name`, `last_name`, `dorsal`, `position`, `photo_url`, `fair_play_points`, `teamwork_points`

### Bloque B · El Despacho (Propietario: Javier Jaenes)
6. **`fees`**: `id`, `club_id` (FK), `player_id` (FK), `concept`, `amount`, `due_date`, `status` (`PENDIENTE` | `PAGADA` | `VENCIDA`), `payment_method` (`EFECTIVO` | `TRANSFERENCIA`), `paid_at`, `notes`
7. **`sponsors`**: `id`, `club_id` (FK), `name`, `logo_url`, `website_url`, `active`

### Bloque C · El Banquillo (Propietario: Marco)
8. **`events`**: `id`, `team_id` (FK), `type` (`PARTIDO` | `ENTRENAMIENTO`), `opponent_name`, `opponent_shield_url`, `is_home`, `event_date`, `location_name`, `latitude`, `longitude`, `status` (`PROGRAMADO` | `EN_JUEGO` | `FINALIZADO`), `home_score`, `away_score`, `match_report_notes`
9. **`callups`**: `id`, `event_id` (FK), `player_id` (FK), `family_status` (`PENDIENTE` | `ASISTIRE` | `NO_ASISTIRE`), `family_comment`, `responded_at`, `actual_attendance` (`PRESENTE` | `AUSENTE` | `RETRASO`)
10. **`lineups`**: `id`, `event_id` (FK), `player_id` (FK), `is_starter`, `pitch_slot` (`1..11`)
11. **`announcements`**: `id`, `club_id` (FK), `team_id` (FK nullable), `author_id` (FK $\rightarrow$ `users`), `title`, `body`, `created_at`

### Bloque D · Extras IA (Propietario: Juan Carlos)
12. **`match_events`**: `id`, `event_id` (FK), `player_id` (FK nullable), `team_side` (`LOCAL` | `VISITANTE`), `event_type` (`GOL` | `AMARILLA` | `ROJA`), `minute`, `raw_transcript`, `status` (`PENDIENTE_CONFIRMACION` | `CONFIRMADO` | `DESCARTADO`), `created_at`

> **Regla de cálculo de Cromos (sin tabla extra, escala `0..100` en puntos de valores):**  
> `overallRating = Math.round((porcentaje_asistencia * 0.5) + (fair_play_points * 0.25) + (teamwork_points * 0.25))`  
> *Valor inicial recomendado al dar de alta un jugador:* `fair_play_points = 80`, `teamwork_points = 75` (los incrementos post-partido se acotan al rango `[0, 100]`).  
> **Niveles:** `BRONCE` ($< 70$), `PLATA` ($70 - 84$), `ORO` ($\ge 85$).

---

## 2. Reglas de Seguridad y Protección de Menores

* **Autenticación:** Todas las rutas bajo `/api/v1/**` (excepto `/api/v1/auth/login` y `/api/v1/webhooks/voice-event`) exigen cabecera `Authorization: Bearer <token>`.
* **Aislamiento de familias:** Los endpoints consumidos por el rol `FAMILIA` **nunca** confían en un `playerId` enviado libremente por el cliente sin verificar que `player.parent_user_id == authenticatedUser.id`. Si no coincide, el backend devuelve `403 Forbidden`.
* **Webhook n8n:** El endpoint de recepción de voz valida la cabecera estática `X-Api-Key: <N8N_SECRET>`.

---

## 3. Contratos JSON de la API REST (`/api/v1`)

### 3.1. Autenticación (Mario)
* **`POST /api/v1/auth/login`**
  * *Request:* `{ "email": "familia1@cantera.es", "password": "password123" }`
  * *Response `200 OK`:*
    ```json
    {
      "token": "eyJhbGciOiJIUzI1Ni...",
      "user": {
        "id": 3,
        "fullName": "Laura Martín",
        "email": "familia1@cantera.es",
        "role": "FAMILIA",
        "clubId": 1,
        "clubName": "CD Encinar",
        "teamId": 1,
        "teamName": "Infantil A",
        "playerId": 9
      }
    }
    ```
  > *Nota de alcance:* En la demo cada entrenador lleva un equipo activo y cada cuenta `FAMILIA` tiene un jugador principal vinculado (`teamId` y `playerId` en el perfil autenticado).
* **`GET /api/v1/auth/me`** $\rightarrow$ Devuelve el objeto `user` autenticado.

### 3.2. El Banquillo (Marco)
* **`GET /api/v1/banquillo/teams/{teamId}/events`** *(Roles: `ENTRENADOR`)* $\rightarrow$ Listado de partidos y entrenamientos del equipo.
* **`POST /api/v1/banquillo/teams/{teamId}/events`** *(Rol: `ENTRENADOR`)*
  * *Request:* `{ "type": "PARTIDO", "opponentName": "Atlético Norte", "isHome": true, "eventDate": "2026-10-17T10:30:00Z", "locationName": "Campo Municipal", "latitude": 36.6231, "longitude": -4.5012, "notes": "Estar 45 minutos antes con primera equipación." }`
  * *Response `201 Created`:* `{ "eventId": 50, "status": "PROGRAMADO" }`
* **`GET /api/v1/banquillo/teams/{teamId}/next-callup`** *(Roles: `ENTRENADOR`, `FAMILIA`)*
  * *Response `200 OK`:*
    ```json
    {
      "callupId": 10,
      "eventId": 50,
      "type": "PARTIDO",
      "opponentName": "Atlético Norte",
      "eventDate": "2026-10-17T10:30:00Z",
      "locationName": "Campo Municipal",
      "latitude": 36.6231,
      "longitude": -4.5012,
      "notes": "Estar 45 minutos antes con primera equipación.",
      "myPlayerStatus": "PENDIENTE"
    }
    ```
* **`POST /api/v1/banquillo/callups/{callupId}/respond`** *(Rol: `FAMILIA`)*
  * *Request:* `{ "playerId": 9, "familyStatus": "ASISTIRE", "familyComment": "" }`
  * *Response `200 OK`:* `{ "callupId": 10, "playerId": 9, "familyStatus": "ASISTIRE", "respondedAt": "2026-10-15T18:00:00Z" }`
* **`GET /api/v1/banquillo/callups/{callupId}/summary`** *(Rol: `ENTRENADOR`)*
  * *Response `200 OK`:*
    ```json
    {
      "callupId": 10,
      "counts": { "asistire": 11, "noAsistire": 2, "pendiente": 3 },
      "players": [
        { "playerId": 9, "name": "Álvaro Martín", "dorsal": 9, "position": "DEL", "familyStatus": "ASISTIRE" },
        { "playerId": 1, "name": "Lucas García", "dorsal": 1, "position": "POR", "familyStatus": "ASISTIRE" },
        { "playerId": 14, "name": "Óscar Muñoz", "dorsal": 14, "position": "CEN", "familyStatus": "PENDIENTE" }
      ]
    }
    ```
* **`PUT /api/v1/banquillo/events/{eventId}/lineup`** *(Rol: `ENTRENADOR`)*
  * *Request:* `{ "formation": "1-4-3-3", "slots": [{ "playerId": 1, "isStarter": true, "pitchSlot": 1 }] }`
  * *Response `200 OK`:* `{ "eventId": 50, "startersCount": 11 }`
* **`PATCH /api/v1/banquillo/events/{eventId}/attendance`** *(Rol: `ENTRENADOR`)*
  * *Request:* `{ "items": [{ "playerId": 9, "actualAttendance": "PRESENTE" }] }`
  * *Response `200 OK`:* `{ "eventId": 50, "updated": 16 }`
* **`PATCH /api/v1/banquillo/events/{eventId}/report`** *(Rol: `ENTRENADOR`)*
  * *Request:* `{ "homeScore": 2, "awayScore": 1, "matchReportNotes": "Buen partido en defensa." }`
  * *Response `200 OK`:* `{ "eventId": 50, "status": "FINALIZADO", "homeScore": 2, "awayScore": 1 }`
* **`GET /api/v1/banquillo/teams/{teamId}/announcements`** *(Roles: `ENTRENADOR`, `FAMILIA`)*
  * *Response `200 OK`:*
    ```json
    [
      {
        "id": 1,
        "title": "Cambio de hora de entrenamiento",
        "body": "El jueves el entrenamiento pasa a las 18:30 en el Campo Municipal.",
        "createdAt": "2026-10-14T09:00:00Z",
        "authorName": "Javier Molina"
      }
    ]
    ```
* **`POST /api/v1/banquillo/teams/{teamId}/announcements`** *(Rol: `ENTRENADOR`)*
  * *Request:* `{ "title": "Equipación del sábado", "body": "Recordad traer la equipación verde este sábado." }`
  * *Response `201 Created`:* `{ "id": 2, "title": "Equipación del sábado", "createdAt": "2026-10-15T10:00:00Z" }`

### 3.3. El Despacho (Javier Jaenes)
* **`GET /api/v1/despacho/teams/{teamId}/players`** *(Roles: `DIRECTIVA`, `ENTRENADOR`)* $\rightarrow$ Plantilla completa del equipo.
* **`POST /api/v1/despacho/players`** y **`PUT /api/v1/despacho/players/{playerId}`** *(Rol: `DIRECTIVA`)*
  * *Request:* `{ "teamId": 1, "parentUserId": 3, "firstName": "Álvaro", "lastName": "Martín", "dorsal": 9, "position": "DEL" }`
  * *Response `200/201`:* `{ "playerId": 9, "fullName": "Álvaro Martín", "dorsal": 9, "teamId": 1 }`
* **`GET /api/v1/despacho/fees?teamId=1&status=PENDIENTE`** *(Rol: `DIRECTIVA`)* $\rightarrow$ Lista todas las cuotas con filtro opcional por equipo/estado.
* **`POST /api/v1/despacho/fees/generate`** *(Rol: `DIRECTIVA`)*
  * *Request:* `{ "teamId": 1, "concept": "Cuota Mensual - Octubre 2026", "amount": 35.00, "dueDate": "2026-10-31" }`
  * *Response `201 Created`:* `{ "generatedCount": 16 }`
* **`GET /api/v1/despacho/fees/my-player`** *(Rol: `FAMILIA` — deduce `playerId` del JWT)*
  * *Response `200 OK`:*
    ```json
    [
      {
        "feeId": 201,
        "concept": "Cuota Mensual - Octubre 2026",
        "amount": 35.00,
        "dueDate": "2026-10-31",
        "status": "PENDIENTE",
        "paymentMethod": null,
        "paidAt": null
      }
    ]
    ```
* **`PATCH /api/v1/despacho/fees/{feeId}/mark-paid`** *(Rol: `DIRECTIVA`)*
  * *Request:* `{ "paymentMethod": "EFECTIVO", "notes": "Pagado en oficina" }`
  * *Response `200 OK`:* `{ "feeId": 201, "status": "PAGADA", "paidAt": "2026-10-15T19:15:00Z" }`
* **`GET /api/v1/despacho/sponsors/active`** *(Roles: `DIRECTIVA`, `ENTRENADOR`, `FAMILIA`)*
  * *Response `200 OK`:* `[{ "id": 1, "name": "Deportes Encinar", "logoUrl": "https://...", "websiteUrl": "https://..." }]`
* **`POST /api/v1/despacho/sponsors`**, **`PUT /api/v1/despacho/sponsors/{sponsorId}`**, **`DELETE /api/v1/despacho/sponsors/{sponsorId}`** *(Rol: `DIRECTIVA`)*

### 3.4. La Grada — Fachada Offline Móvil (Javier Samaniego)
* **`GET /api/v1/grada/sync`** *(Rol: `FAMILIA` — deduce `teamId` y `playerId` del JWT)*
  * Devuelve en una sola llamada cacheable en `AsyncStorage` (`5.2.f`): `nextCallup`, `announcements`, `myFees`, `myCard`, `activeSponsors` y `syncedAt`.

### 3.5. Extras IA — Voz, Marcador y Cromos (Juan Carlos)
* **`POST /api/v1/webhooks/voice-event`** *(Header: `X-Api-Key: <N8N_SECRET>`)*
  * *Request (desde n8n):*
    ```json
    {
      "teamId": 1,
      "rawTranscript": "Minuto 15 gol de falta de Álvaro",
      "minute": 15,
      "scorerName": "Álvaro Martín",
      "teamSide": "LOCAL",
      "eventType": "GOL"
    }
    ```
  * *Response `201 Created`:* `{ "matchEventId": 55, "status": "PENDIENTE_CONFIRMACION" }`
* **`GET /api/v1/extras/voice-events/teams/{teamId}/pending`** *(Rol: `ENTRENADOR`)* $\rightarrow$ Lista propuestas pendientes de revisión.
* **`POST /api/v1/extras/voice-events/{matchEventId}/confirm`** *(Rol: `ENTRENADOR`)*
  * *Request:* `{ "minute": 16, "scorerName": "Álvaro Martín", "teamSide": "LOCAL" }`
  * *Response `200 OK`:* `{ "matchEventId": 55, "status": "CONFIRMADO" }`
* **`POST /api/v1/extras/voice-events/{matchEventId}/discard`** *(Rol: `ENTRENADOR`)* $\rightarrow$ Marca el evento como `DESCARTADO`.
* **`GET /api/v1/extras/scoreboard/teams/{teamId}/active`** *(Roles: `ENTRENADOR`, `FAMILIA`)*
  * *Response `200 OK`:*
    ```json
    {
      "eventId": 50,
      "matchTitle": "CD Encinar vs Atlético Norte",
      "status": "EN_JUEGO",
      "homeScore": 1,
      "awayScore": 0,
      "events": [
        { "minute": 16, "type": "GOL", "scorerName": "Álvaro Martín", "teamSide": "LOCAL" }
      ]
    }
    ```
* **`GET /api/v1/extras/cards/my-player`** *(Rol: `FAMILIA` — deduce `playerId` del JWT)*
  * *Response `200 OK`:*
    ```json
    {
      "playerId": 9,
      "playerName": "Álvaro Martín",
      "dorsal": 9,
      "position": "DEL",
      "tier": "PLATA",
      "overallRating": 85,
      "stats": {
        "asistencia": 92,
        "fairPlay": 80,
        "teamwork": 75
      }
    }
    ```
  > *Nota de cálculo:* $(92 \times 0.5) + (80 \times 0.25) + (75 \times 0.25) = 46 + 20 + 18.75 = 84.75$. Si se evalúa el corte sobre el valor sin redondear ($< 85$), el nivel inicial es `PLATA`; al sumar $+2$ puntos de compañerismo tras el partido ($77$), sube a $85.25 \rightarrow$ `ORO`.
* **`PATCH /api/v1/extras/players/{playerId}/values`** *(Rol: `ENTRENADOR`)*
  * *Request:* `{ "fairPlayDelta": 2, "teamworkDelta": 3 }`
  * *Response `200 OK`:* `{ "playerId": 9, "fairPlayPoints": 82, "teamworkPoints": 78, "tier": "ORO" }`