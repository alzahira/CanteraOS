# 🎙️ Playbook Módulo M4 — Extras IA (Voz Telegram/n8n, Cartelería PNG y Cromos)

> **Rol:** **ROL 1 · Javier Jaenes Molina** (`@alzahira`) — *(Segunda fase tras cerrar `M0` · Automatización IA, Backend de Extras y Componentes Web Estrella)*.  
> **Rama Git:** `feat/extras-ia`.  
> **Carpetas de Propiedad Exclusiva:**  
> `automation/n8n/**`, `backend/.../extras/**`, `backend/.../db/migration/V20261210_04*`, `web/src/modules/extras/**`.

---

## 1. Qué hay que montar

### A. Automatización Externa (`automation/n8n/voice-tracker.json`)
1. **Bot de Telegram + Flujo `n8n` exportado a JSON:**
   * **Trigger:** Mensaje de voz (`voice` / `audio`) recibido por el Bot de Telegram.
   * **Descarga + Transcripción:** Descarga el archivo `.ogg` desde la API de Telegram y lo transcribe con Whisper / Groq / Gemini Audio.
   * **Extracción estructurada (LLM):** Convierte el texto libre (ej. *"Minuto 15 gol de falta de Álvaro"*) a JSON estricto con esquema:
     `{ "teamId": 1, "rawTranscript": "...", "minute": 15, "scorerName": "Álvaro Martín", "teamSide": "LOCAL", "eventType": "GOL" }`.
   * **Envío seguro a Spring Boot:** `POST http://<HOST>:8080/api/v1/webhooks/voice-event` con cabecera `X-Api-Key: <N8N_SECRET>`.
   * **Respuesta al bot:** Contesta en Telegram al entrenador: *"Propuesta recibida (Min 15 · Álvaro Martín). Revísala y confírmala en El Banquillo."*

### B. Backend (`backend/.../extras`)
1. **Migración `V20261210_0400__voice_events_table.sql`:**
   * Tabla `match_events` (`id`, `event_id`, `player_id` nullable, `team_side`, `event_type`, `minute`, `raw_transcript`, `status`, `created_at`).
   * Semilla opcional de 1 evento pendiente o confirmado en partido `id=50` para pruebas rápidas.
2. **Endpoints bajo `/api/v1/webhooks` y `/api/v1/extras`:**
   * `POST /api/v1/webhooks/voice-event` — valida `X-Api-Key` (si falta o no coincide con `app.n8n.api-key`, devuelve `401`/`403`), busca el partido activo/próximo del `teamId` (si está `PROGRAMADO`, puede pasarlo a `EN_JUEGO` o asociarlo al evento `50`), intenta emparejar `scorerName` con `players` y guarda el `match_event` como `PENDIENTE_CONFIRMACION`.
   * `GET /api/v1/extras/voice-events/teams/{teamId}/pending` (`ENTRENADOR`) — lista propuestas pendientes de revisión.
   * `POST /api/v1/extras/voice-events/{matchEventId}/confirm` (`ENTRENADOR`) — aplica el minuto/goleador/bando corregido, cambia el estado a `CONFIRMADO` y, si es `GOL`, suma `+1` a `home_score` o `away_score` en `events`.
   * `POST /api/v1/extras/voice-events/{matchEventId}/discard` (`ENTRENADOR`) — marca como `DESCARTADO`.
   * `GET /api/v1/extras/scoreboard/teams/{teamId}/active` (`ENTRENADOR`, `FAMILIA`) — devuelve marcador actual y lista de eventos confirmados.
   * `GET /api/v1/extras/cards/my-player` (`FAMILIA`) — **valida `parent_user_id`**, calcula `% asistencia` real desde `callups` (o valor base del seed si aún no hay historial cerrado) y aplica la fórmula oficial:
     `overall = (asistencia * 0.5) + (fair_play_points * 0.25) + (teamwork_points * 0.25)`, devolviendo `BRONCE` (`<70`), `PLATA` (`70..84.99`) u `ORO` (`>=85`).
   * `PATCH /api/v1/extras/players/{playerId}/values` (`ENTRENADOR`) — suma `fairPlayDelta` y `teamworkDelta` acotando a `[0, 100]` y devuelve el nuevo nivel del cromo.

### C. Frontend Web (`web/src/modules/extras`)
Tres componentes exportables para que **M1** los monte en *El Banquillo*:
1. **`VoiceProposalsWidget.tsx`:** Bandeja en vivo (polling cada 5 s) mostrando `rawTranscript`, inputs editables para `minute`, `scorerName` y `teamSide` (`LOCAL`/`VISITANTE`), botón **"Confirmar gol"** y botón **"Descartar"**.
2. **`ValuesPointsForm.tsx`:** Selector rápido de jugador tras el partido para sumar puntos de *Juego Limpio* (`+2`, `+5`) y *Compañerismo* (`+2`, `+5`).
3. **`PosterGeneratorModal.tsx`:** Evolución del diálogo de cartel de `Frontend_Web/CanteraOS-main`: dibuja en **HTML5 `<canvas>`** (1080×1350 o 1080×1080) el partido (`CD Encinar` vs rival, fecha, hora, campo), el logotipo/nombre del patrocinador activo (`/despacho/sponsors/active`), selector de modo **"Público"** vs **"Interno (con 11 titulares)"** desde `/banquillo/events/{id}/lineup`, y botón **"Descargar PNG"** (`canvas.toDataURL('image/png')`).

---

## 2. Cómo montarlo (Paso a Paso)

1. **Semana 1 (Prueba de riesgo crítico primero):** Levantar `n8n` local (Docker o nube), crear bot en `@BotFather` de Telegram, configurar nodo de transcripción + extracción JSON y probar el envío `POST` contra un endpoint mock o contra Spring Boot en `main`. Exportar el flujo a `automation/n8n/voice-tracker.json` (sin tokens reales ni API keys).
2. Crear `V20261210_0400__voice_events_table.sql` y las entidades/servicios/controladores en `backend/.../extras`.
3. Verificar en Swagger/curl la prueba **T-04** (mandar un gol en minuto 15, editarlo a minuto 16 antes de confirmar y comprobar que `/scoreboard/teams/1/active` refleja minuto 16 y `1–0`).
4. Implementar `CardCalculatorService.java` y comprobar que con `asistencia=92, fairPlay=80, teamwork=75` da `PLATA` (`84.75`), y al sumar `+3` en compañerismo sube a `ORO`.
5. Construir `VoiceProposalsWidget.tsx`, `ValuesPointsForm.tsx` y `PosterGeneratorModal.tsx` en `web/src/modules/extras/` y coordinar con **M1** el montaje en la vista de partido.

---

## 3. Cuándo y cómo conecta con los demás módulos

| Conexión | Cuándo | Qué ocurre exactamente |
| :--- | :--- | :--- |
| **M0 $\rightarrow$ M4** | **Día 2–3 (H0)** | M0 excluye `/api/v1/webhooks/voice-event` del filtro JWT en `SecurityConfig` y comparte `Player`, `Team`, `SecurityUtils`. |
| **M4 $\leftrightarrow$ M1 (Backend)** | **S2 (H2)** | Al confirmar un gol, `M4` actualiza `home_score`/`away_score` del `Event` de M1. Para el cálculo de `% asistencia`, M4 lee `callups` (de M1). |
| **M4 $\rightarrow$ M1 (Web)** | **S2–S3 (H2–H3)** | `M1` importa `<VoiceProposalsWidget />`, `<ValuesPointsForm />` y `<PosterGeneratorModal />` en la pantalla de partido de `El Banquillo`. M4 nunca edita archivos de `M1`. |
| **M2 $\rightarrow$ M4** | **S3 (H3)** | `PosterGeneratorModal` lee `GET /api/v1/despacho/sponsors/active` para estampar el patrocinador en el cartel PNG. |
| **M4 $\rightarrow$ M3 (Móvil)** | **S2–S3 (H2–H3)** | `M3` consulta `GET /extras/scoreboard/teams/{teamId}/active` (live) y `GET /extras/cards/my-player` (cromo) para demostrar el flujo completo de Telegram $\rightarrow$ Entrenador $\rightarrow$ Móvil de la familia. |

---

## 4. `AGENTS.md` y Guardarraíles de M4

```markdown
### Reglas específicas M4 (Extras IA)
- Ámbito exclusivo: `automation/n8n/**`, `backend/.../extras/**`, `V20261210_04*`, `web/src/modules/extras/**`.
- PROHIBIDO subir claves reales (Bot Token de Telegram, Groq/OpenAI/Gemini API Key o `N8N_SECRET`) en `voice-tracker.json` ni en `application.yml`; usar variables de entorno (`${N8N_API_KEY}`, etc.).
- El endpoint `/api/v1/webhooks/voice-event` debe rechazar con `401` o `403` cualquier petición sin cabecera `X-Api-Key` válida.
- Los goles recibidos por voz NUNCA modifican el marcador público directamente; siempre entran en `PENDIENTE_CONFIRMACION` hasta que el entrenador pulsa confirmar (`T-04`).
- En `GET /api/v1/extras/cards/my-player`, deducir `playerId` desde `authenticatedUser.id` (rol `FAMILIA`) y verificar pertenencia.
- El generador de carteles debe exportar un PNG real vía HTML5 `<canvas>` (no solo `window.print()`).
- No modificar archivos de `auth/`, `club/`, `banquillo/`, `despacho/` ni `mobile/`.
```

---

## 5. Prompt Listo para Copiar y Pegar

```text
Actúa como un desarrollador senior especialista en Spring Boot 3 (Java 21), React + TypeScript (HTML5 Canvas) y automatización con n8n + Telegram + LLMs.
Estás ejecutando el módulo M4 (Extras IA: Marcador por Voz, Cartelería PNG y Motor de Cromos) de "CanteraOS".

FUENTES DE VERDAD DEL REPO:
- Contratos y esquema: `Documentos/03_base_de_datos_y_contratos_de_api.md` (Sección 3.5)
- Diseño visual de cartel base: `Frontend_Web/CanteraOS-main/src/features/cantera/cantera-app.tsx`

TUS CARPETAS EXCLUSIVAS (NO MODIFIQUES NADA FUERA):
- `automation/n8n/voice-tracker.json`
- `backend/src/main/resources/db/migration/V20261210_0400__voice_events_table.sql`
- `backend/src/main/java/com/canteraos/extras/**`
- `web/src/modules/extras/**`

GUARDARRAÍLES OBLIGATORIOS:
1. Usa Java `record` para todos los DTOs en `extras/dto/`. Nunca expongas `@Entity`.
2. `POST /api/v1/webhooks/voice-event` valida la cabecera `X-Api-Key` contra propiedad configurable (`app.n8n.api-key`) y guarda el evento siempre en `PENDIENTE_CONFIRMACION` sin alterar todavía `events.home_score`/`away_score`.
3. `POST /api/v1/extras/voice-events/{matchEventId}/confirm` (rol `ENTRENADOR`) permite corregir `minute`, `scorerName` y `teamSide` antes de marcar `CONFIRMADO` y sumar el gol en el marcador de `events`.
4. `CardCalculatorService` calcula `(asistencia * 0.5) + (fairPlay * 0.25) + (teamwork * 0.25)` devolviendo `BRONCE` (<70), `PLATA` (70..84.99) u `ORO` (>=85), validando en `/cards/my-player` que `FAMILIA` solo accede a su propio hijo.
5. En `automation/n8n/voice-tracker.json`, exporta un workflow limpio sin secretos hardcodeados (usando placeholders/env vars) que reciba nota de voz de Telegram, transcriba, extraiga JSON estructurado y llame al webhook con `X-Api-Key`.
6. En `web/src/modules/extras/`, entrega 3 componentes independientes listos para ser montados por M1: `VoiceProposalsWidget.tsx`, `ValuesPointsForm.tsx` y `PosterGeneratorModal.tsx` (HTML5 Canvas descargable como `.png` en modo Público e Interno con los 11 titulares y patrocinador activo).
7. Entrega código completo y funcional sin `// TODO`.
```
