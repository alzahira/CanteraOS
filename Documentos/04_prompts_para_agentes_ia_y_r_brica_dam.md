# 🤖 Guía de Ejecución con Agentes IA y Rúbrica Fase II (DAM)

---

## 1. Prompt Maestro Común (Contexto Inicial para TODOS los Agentes)

Copia y pega este bloque al inicio de cada sesión con tu agente de IA antes de darle su tarjeta de encargo específica:

```text
Actúa como un desarrollador senior experto en arquitectura limpia y desarrollo ágil.
Estamos construyendo "CanteraOS", un proyecto de Fin de Ciclo de DAM para la gestión de un club de fútbol base, desarrollado por 4 personas en 4 semanas (agrupado en 5 módulos técnicos M0–M4).

STACK OBLIGATORIO:
- Backend: Java 21 + Spring Boot 3 + PostgreSQL 16 + Flyway + Spring Security (JWT).
- Web: React + TypeScript + Vite + Tailwind CSS.
- Móvil: React Native + TypeScript (objetivo Android APK).
- Automatización IA: n8n + Bot de Telegram + API LLM/Transcripción.

REGLAS ESTRICTAS DE COLABORACIÓN (NO VIOLAR):
1. Respeta estrictamente las carpetas asignadas a tu módulo. No modifiques archivos de otros módulos.
2. Si necesitas crear o modificar tablas en PostgreSQL, crea una migración Flyway con timestamp: VYYYYMMDD_HHMM__modulo_descripcion.sql.
3. Usa Java `record` para todos los DTOs de entrada/salida. Nunca expongas entidades JPA en los controladores.
4. Cumple exactamente las rutas y payloads JSON definidos en `Documentos/03_base_de_datos_y_contratos_de_api.md`.
5. Seguridad y menores: toda consulta de rol FAMILIA debe validar que el usuario autenticado es tutor del jugador (`parent_user_id`). Devuelve 403 Forbidden si intenta acceder a otro jugador.
6. Alcance cerrado: NO implementes Stripe ni pasarelas de pago. Las cuotas son de gestión manual.
7. Entrega código completo y funcional sin placeholders ni "// TODO".
```

---

## 2. Tarjetas de Encargo por Rol (4 Personas · 5 Módulos)

### 🧱 ENCARGO A0 — ROL 1 · Javier Jaenes Molina (`@alzahira`) — *(M0 ✅ Completado en `main`)*
> **Estado:** `M0` ya completado y fusionado en `main`. Ahora **ROL 1** continúa con **A4 (Extras IA)** mientras **ROL 2 (Mario)**, **ROL 3 (Marco)** y **ROL 4 (Javier Samaniego)** trabajan en paralelo.

```text
TU ROL: Agente A0 (Arquitecto Base e Integración · ROL 1).
CARPETAS ASIGNADAS: `backend/.../config`, `backend/.../shared`, `backend/.../auth`, `backend/.../club`, `docker-compose.yml`, `.github/workflows`, `web/src/api`, `web/src/context`, `web/src/App.tsx`.

TAREA:
Inicializa la estructura del monorepo de CanteraOS y deja operativo el núcleo común para que los otros 3 compañeros trabajen en paralelo sin bloqueos.

ENTREGABLES:
1. `docker-compose.yml` con PostgreSQL 16 y Adminer, más workflow de GitHub Actions que compile `backend` y `web`.
2. Migración Flyway `V20261210_0100__init_core_tables.sql` creando las tablas `clubs`, `users`, `teams`, `team_coaches` y `players` según `Documentos/03_base_de_datos_y_contratos_de_api.md`.
3. Migración de datos de prueba `V20261210_0105__seed_demo.sql` con:
   - 1 Club ("CD Encinar"), 1 Equipo ("Infantil A", id=1, Temporada 2026/27).
   - 1 Directiva (`directiva@cantera.es`, Marta Ruiz), 1 Entrenador (`mister@cantera.es`, Javier Molina), 2 Familias (`familia1@cantera.es` — Laura Martín, tutora de Álvaro Martín id=9 dorsal 9; y `familia2@cantera.es` — tutora de Lucas García id=1 dorsal 1). Contraseña común: `password123`.
4. Seguridad JWT y CORS:
   - Endpoints `POST /api/v1/auth/login` y `GET /api/v1/auth/me`.
   - CORS habilitado para localhost y dispositivos móviles en red local.
5. Base Web en React + Tailwind (tomando la identidad visual de `Frontend_Web/CanteraOS-main`): pantalla de Login, `AuthContext` y enrutado protegido que redirige a `/despacho` (si es DIRECTIVA) o `/banquillo` (si es ENTRENADOR).
```

### 📋 ENCARGO A1 — ROL 2 · Mario Villa Carro (`@marioovc`) — *(El Banquillo — Entrenadores)*

```text
TU ROL: Agente A1 (Módulo El Banquillo · ROL 2).
CARPETAS ASIGNADAS: `backend/.../banquillo` y `web/src/modules/banquillo`.

TAREA:
Implementa el backend y el panel web de "El Banquillo" siguiendo `Documentos/03_base_de_datos_y_contratos_de_api.md` y el diseño visual de `Frontend_Web/CanteraOS-main`.

ENTREGABLES:
1. Migración Flyway `V20261210_0200__banquillo_tables.sql` con `events`, `callups`, `lineups` y `announcements`, más el próximo partido (`CD Encinar – Atlético Norte`, sábado 10:30, `Campo Municipal`, con coordenadas GPS) y anuncios iniciales en el seed.
2. API REST en `/api/v1/banquillo/**`:
   - `GET /teams/{teamId}/next-callup` (valida pertenencia de entrenador o familia).
   - `POST /callups/{callupId}/respond` (solo FAMILIA sobre su propio `playerId`).
   - `GET /callups/{callupId}/summary` (contadores y listado de confirmados/ausentes/pendientes para ENTRENADOR).
   - Endpoints para crear eventos, guardar alineación titular (1-4-3-3), pasar lista real, cerrar acta y publicar anuncios.
3. Panel Web en `web/src/modules/banquillo`:
   - Calendario y creación de partidos/entrenamientos (con latitud/longitud).
   - Vista de Convocatoria con botón de actualización y estados visuales de cada jugador.
   - Pizarra táctica visual con Drag & Drop para colocar los 11 titulares.
   - Pase de lista, cierre de acta post-partido y tablón de anuncios.
```

### 🏢 ENCARGO A2 — ROL 4 · Javier Samaniego Rodríguez (`@Jxvi07`) — *(El Despacho — Directiva y Cuotas Manuales)*

```text
TU ROL: Agente A2 (Módulo El Despacho · ROL 4).
CARPETAS ASIGNADAS: `backend/.../despacho` y `web/src/modules/despacho`.

TAREA:
Implementa el backend y el panel web de "El Despacho" siguiendo `Documentos/03_base_de_datos_y_contratos_de_api.md` y el diseño visual de `Frontend_Web/CanteraOS-main`. SIN STRIPE: los cobros se registran manualmente.

ENTREGABLES:
1. Migración Flyway `V20261210_0300__despacho_tables.sql` con `fees` y `sponsors`, más cuotas de ejemplo de 35 € (con la cuota de octubre de Álvaro Martín pendiente) y patrocinadores activos (`Deportes Encinar`, etc.) en el seed.
2. API REST en `/api/v1/despacho/**`:
   - Gestión de plantillas: alta/edición de jugadores y vinculación a equipo y cuenta de familia.
   - `POST /fees/generate` (emite cuota mensual para todos los jugadores de un equipo).
   - `PATCH /fees/{feeId}/mark-paid` (marca cuota como PAGADA con método EFECTIVO o TRANSFERENCIA).
   - `GET /fees/my-player` (devuelve únicamente las cuotas del hijo del usuario FAMILIA autenticado).
   - CRUD de patrocinadores y `GET /sponsors/active`.
3. Panel Web en `web/src/modules/despacho`:
   - Gestión de plantillas por equipo.
   - Tesorería: emisión masiva de cuotas, filtro por estado y botón de 1 clic "Marcar como Pagada".
   - Gestión de patrocinadores con vista previa de logotipo.
```

### 📱 ENCARGO A3 — ROL 3 · Marco Barbero Gómez (`@MarcoBarberoG`) — *(La Grada — App Móvil Android)*

```text
TU ROL: Agente A3 (Módulo La Grada - App Móvil Android React Native · ROL 3).
CARPETAS ASIGNADAS: `mobile/` (exclusivo) y `backend/.../grada` (puede apoyarse en ROL 4 para el endpoint Java `/grada/sync`).

TAREA:
Desarrolla la aplicación móvil para familias en React Native (TypeScript) enfocada en Android (generación de APK), siguiendo el diseño y flujo visual del prototipo `Frontend_App/CanteraOS_App`, cumpliendo `Documentos/03_base_de_datos_y_contratos_de_api.md` y los criterios del apartado 5.2 (RA02) de DAM.

ENTREGABLES:
1. Arquitectura limpia en `mobile/src/` dividida en `models/`, `services/`, `navigation/`, `screens/` y `components/`, más el endpoint fachada `GET /api/v1/grada/sync` en `backend/.../grada`.
2. Login JWT (`POST /api/v1/auth/login`) con opción visible en la pantalla de Login para configurar la URL base de la API (ej. `http://192.168.1.X:8080`) para pruebas en dispositivo real.
3. Navegación inferior (Bottom Tabs) con 4 pestañas principales y 2 subvistas (siguiendo `Frontend_App/CanteraOS_App`):
   - **Inicio (`HomeScreen`):** Próxima convocatoria, botones "Asistiré" / "No asistiré" con modal/alerta de confirmación, botón GPS "Cómo llegar", acceso rápido al marcador en directo, anuncio destacado y banner de patrocinador.
   - **Avisos (`AnnouncementsScreen`):** Tablón de avisos del club y del entrenador con contador de no leídos.
   - **Cuotas (`FeesScreen`):** Lista de cuotas del jugador (`GET /api/v1/despacho/fees/my-player`) indicando que la directiva gestiona el cobro en *El Despacho*.
   - **Perfil (`ProfileScreen`):** Datos del jugador y familia, acceso a **Mi Cromo (`PlayerCardScreen`)**, herramienta de escaneo **Bluetooth Low Energy (BLE)**, configuración y cierre de sesión.
   - **Subvistas (`MatchLiveScreen` y `PlayerCardScreen`):** Marcador en directo (`GET /api/v1/extras/scoreboard/teams/{teamId}/active`) y Cromo FIFA Bronce/Plata/Oro (`GET /api/v1/extras/cards/my-player`).
4. Evidencias técnicas obligatorias RA02:
   - **Persistencia Offline (5.2.f):** Guardar en `AsyncStorage` los datos de `/api/v1/grada/sync` (última convocatoria, anuncios, cuotas y cromo) y mostrarlos con un banner "Modo sin conexión" si falla la red.
   - **Sensores GPS (5.2.d):** Botón "Cómo llegar" que solicita permiso de ubicación, lee las coordenadas GPS reales del teléfono, muestra la distancia al campo y abre Google Maps. Manejar permiso concedido y denegado.
   - **Inalámbricos BLE (5.2.c):** Solicitar permisos Bluetooth en Android y listar dispositivos BLE cercanos con su nombre y RSSI.
```

### 🎙️ ENCARGO A4 — ROL 1 · Javier Jaenes Molina (`@alzahira`) — *(Extras IA, Cartelería y Cromos)*

```text
TU ROL: Agente A4 (Módulos Estrella: Marcador por Voz, Cartelería y Cromos · ROL 1, tras cerrar A0).
CARPETAS ASIGNADAS: `backend/.../extras`, `automation/n8n`, `web/src/modules/extras`.

TAREA:
Implementa los tres módulos diferenciales del proyecto cumpliendo `Documentos/03_base_de_datos_y_contratos_de_api.md`.

ENTREGABLES:
1. Marcador por Voz (Telegram + n8n + IA):
   - Flujo exportado en `automation/n8n/voice-tracker.json`: recibe nota de voz en Telegram, la transcribe con Whisper/Groq/Gemini, extrae el JSON estructurado y lo envía con cabecera `X-Api-Key` a `POST /api/v1/webhooks/voice-event`.
   - Migración Flyway `V20261210_0400__voice_events_table.sql` para `match_events`.
   - Endpoints para listar propuestas pendientes, confirmar/corregir evento (`POST /api/v1/extras/voice-events/{matchEventId}/confirm`, que suma el gol en `events`) y consultar marcador activo (`GET /api/v1/extras/scoreboard/teams/{teamId}/active`).
   - Widget web en `web/src/modules/extras/VoiceProposalsWidget.tsx` para que el entrenador revise, edite minuto/goleador y confirme goles en vivo.
2. Cartelería Automática (`PosterGeneratorPage.tsx`):
   - Generador en HTML5 Canvas que toma el próximo partido, escudos, horario, patrocinador activo y alineación titular, permitiendo descargar un PNG en modo "Público" o "Interno (con 11 titulares)".
3. Motor de Cromos Gamificados (`CardCalculatorService.java`):
   - Calcula el % de asistencia real desde `callups` y lo combina con `fair_play_points` y `teamwork_points` de `players` para devolver nivel (`BRONCE`, `PLATA`, `ORO`) en `GET /api/v1/extras/cards/my-player`, más un formulario web para que el entrenador sume puntos de valores.
```

---

## 3. Matriz de Evidencias para la Fase II de DAM

### A. Desarrollo de App Móvil (Apartado 5.2 — RA02)
| Criterio | Evidencia a recopilar en la Memoria | Responsable | Estado |
| :--- | :--- | :--- | :---: |
| **5.2.a** Estructura de clases | Capturas y diagrama de `mobile/src/models/`, `services/` y `screens/` en TypeScript | ROL 3 (M3) | ⬜ |
| **5.2.b** Ventanas, menús y alertas | Capturas de Bottom Tab Navigation, modales de confirmación y alertas de error | ROL 3 (M3) | ⬜ |
| **5.2.c** Dispositivos inalámbricos | Vídeo/captura del escáner BLE detectando dispositivos cercanos en Android | ROL 3 (M3) | ⬜ |
| **5.2.d** Sensores | Captura obteniendo coordenadas GPS reales al pulsar "Cómo llegar" (permiso aceptado y denegado) | ROL 3 (M3) | ⬜ |
| **5.2.e** Conexiones HTTP/HTTPS | Trazas de red de peticiones REST a Spring Boot con cabecera JWT | ROL 3 / ROL 1 | ⬜ |
| **5.2.f** Persistencia | Vídeo abriendo la app en modo avión mostrando la última convocatoria cacheada | ROL 3 (M3) | ⬜ |
| **5.2.g** Pruebas en emulador | Registro de pruebas de interfaz en Android Studio Emulator | ROL 3 (M3) | ⬜ |
| **5.2.h** Despliegue en móvil real | Archivo `CanteraOS.apk` y fotografía/vídeo ejecutándose en smartphone Android físico | ROL 3 (M3) | ⬜ |
| **5.2.i–j** Documentación y permisos | Explicación de compilación Gradle y tabla de permisos declarados en `AndroidManifest.xml` | ROL 3 / ROL 1 | ⬜ |
| **5.2.k–l** Proyecto y manuales | Manual de instalación (ROL 1), Manuales de usuario (ROL 4 coordina, entre todo el equipo) y bibliografía | ROL 4 / Equipo (4) | ⬜ |

### B. Ejecución de Pruebas y Control (Apartado 5.a – 5.g)
| ID | Criterio / Requisito | Escenario de Prueba | Responsable | Resultado Esperado | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **T-01** | Seguridad menores (5.g) | `familia1` (tutora de Álvaro id=9) intenta consultar el cromo o cuota de `playerId: 1` (`familia2`) | ROL 4 (M2+QA) | Respuesta HTTP `403 Forbidden` | ⬜ |
| **T-02** | Flujo convocatoria (5.a) | Entrenador publica partido $\rightarrow$ Familia confirma en Android $\rightarrow$ Web refresca | ROL 2 / ROL 3 | Estado cambia a `ASISTIRE` | ⬜ |
| **T-03** | Cuotas manuales (5.a) | Directiva marca cuota como pagada $\rightarrow$ Familia consulta app móvil | ROL 4 / ROL 3 | Estado cambia a `PAGADA` | ⬜ |
| **T-04** | Marcador por voz (5.c) | Audio por Telegram con minuto erróneo $\rightarrow$ Entrenador corrige antes de confirmar | ROL 1 (M4) | Marcador publica minuto corregido | ⬜ |
| **T-05** | Persistencia offline (5.b) | Abrir app móvil sin Wi-Fi ni datos móviles tras haber cargado una convocatoria | ROL 3 (M3) | Muestra convocatoria guardada y banner offline | ⬜ |
| **T-06** | Prueba con usuarios (5.f) | 1 compañero externo actúa como entrenador y otro como padre sin instrucciones previas | ROL 4 (QA) | Completan convocatoria y registro de incidencias | ⬜ |