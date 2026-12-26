# 🧱 Playbook Módulo M0 — Núcleo, Auth, Club, Docker y CI

> **Rol:** **ROL 1 · Javier Jaenes Molina** (`@alzahira`) — *(Arquitecto Base e Integración · **✅ M0 completado y fusionado en `main`**; continúa con `M4 · Extras IA`)*.  
> **Rama Git:** `main` / `feat/core-base`.  
> **Carpetas de Propiedad Exclusiva:**  
> `docker-compose.yml`, `.github/workflows/ci.yml`, `backend/.../config`, `backend/.../shared`, `backend/.../auth`, `backend/.../club`, `backend/.../resources/application.yml`, `backend/.../db/migration/V20261210_01*`, `web/src/api/`, `web/src/context/`, `web/src/components/`, `web/src/styles.css`, `web/src/App.tsx`.

---

## 1. Qué hay que montar

### A. Infraestructura y DevOps
1. **`docker-compose.yml`:** Servicio `postgres:16-alpine` (puerto `5432`, BD `canteraos`, usuario/password configurables) + `adminer` (puerto `8081`) con volumen persistente y healthcheck.
2. **`.github/workflows/ci.yml`:** Workflow en push/PR a `main` que ejecute `mvn test` (Java 21) en `backend/` y `npm ci && npm run build && npm test` en `web/`.

### B. Backend (`Spring Boot 3 / Java 21`)
1. **`config/`:**
   * `SecurityConfig`: Stateless JWT, whitelist exclusiva para `/api/v1/auth/login`, `/api/v1/webhooks/voice-event` (validado con `X-Api-Key`), `/swagger-ui/**`, `/v3/api-docs/**`.
   * `CorsConfig`: Orígenes permitidos para `http://localhost:*`, `http://127.0.0.1:*` y red local móvil (`192.168.*` / `*` en desarrollo con métodos `GET, POST, PUT, PATCH, DELETE, OPTIONS`).
   * `GlobalExceptionHandler`: `@RestControllerAdvice` devolviendo JSON uniforme para `400`, `401`, `403 Forbidden`, `404 Not Found` y `409 Conflict`.
   * `OpenApiConfig`: Swagger UI con soporte de `BearerAuth`.
2. **`shared/`:**
   * `ApiError` (`record`), `AuthenticatedUser` (helper/principal para obtener `userId`, `role`, `clubId`), excepciones `ResourceNotFoundException` (`404`) y `ForbiddenAccessException` (`403`).
3. **Migraciones Flyway:**
   * `V20261210_0100__init_core_tables.sql`: Tablas `clubs`, `users`, `teams`, `team_coaches`, `players`.
   * `V20261210_0105__seed_demo.sql`:
     * Club `id=1`: `"CD Encinar"`
     * Equipo `id=1`: `"Infantil A"`, `category="Infantil"`, `season="2026 / 27"`, `formation="1-4-3-3"`
     * Usuarios (`password123` hasheada con BCrypt):
       * `id=1`: `directiva@cantera.es` · `"Marta Ruiz"` (`DIRECTIVA`)
       * `id=2`: `mister@cantera.es` · `"Javier Molina"` (`ENTRENADOR`, vinculado a `team_coaches` equipo `1`)
       * `id=3`: `familia1@cantera.es` · `"Laura Martín"` (`FAMILIA`)
       * `id=4`: `familia2@cantera.es` · `"Ana García"` (`FAMILIA`)
     * Jugadores (16 jugadores coherentes con `Frontend_Web/CanteraOS-main/src/features/cantera/data.ts`), incluyendo:
       * `id=1`: `Lucas García` (`dorsal=1`, `POR`, `parent_user_id=4`)
       * `id=9`: `Álvaro Martín` (`dorsal=9`, `DEL`, `parent_user_id=3`, `fair_play_points=80`, `teamwork_points=75`)
4. **`auth/` y `club/`:**
   * Entidades JPA (`Club`, `User`, `Team`, `Player`) + Repositorios públicos (`UserRepository`, `TeamRepository`, `PlayerRepository`, `TeamCoachRepository`) para que `M1`–`M4` puedan consultarlos sin duplicar tablas.
   * `JwtService`, `JwtAuthenticationFilter`, `AuthController` con `POST /api/v1/auth/login` y `GET /api/v1/auth/me` (usando Java `record` DTOs exactos de `Documentos/03_base_de_datos_y_contratos_de_api.md`).

### C. Frontend Web (`web/` · Shell `M0` implementado)
1. **`web/src/styles.css` e `index.html`:** Sistema visual moderno *sports-tech* (esmeralda `#0f7653` / `#0b1f1a`, fondo claro con halos sutiles, tipografía `Plus Jakarta Sans` + `Manrope`, tokens CSS heredados por `M1` y `M2` y clases utilitarias listas: `.kpi-card`, `.glass-panel`, `.match-banner`, `.table-panel`, `.status-badge`, `.form-field`).
2. **`web/src/components/LoginPage.tsx` y `AppShell.tsx`:** Pantalla de acceso dividida (panel visual del club con tarjetas *glassmorphism* + acceso rápido en `DEV` para `mister@cantera.es` y `directiva@cantera.es`) y layout con sidebar degradada + topbar fija translúcida (`backdrop-filter: blur`).
3. **`web/src/api/httpClient.ts`:** Cliente Fetch tipado con baseURL por `VITE_API_URL` (por defecto `http://localhost:8080/api/v1`) que inyecta `Authorization: Bearer <token>` y redirige a `/login` si recibe `401`.
4. **`web/src/context/AuthContext.tsx`:** Guarda token y usuario (`/auth/me`), expone `login()`, `logout()` y estado de carga.
5. **Rutas protegidas (`App.tsx`):**
   * `/login`: Formulario email/password (con botones rápidos de relleno para demo en desarrollo).
   * `/banquillo/*`: Protegido para `ENTRENADOR` (monta el módulo de `M1` y slots para `M4`).
   * `/despacho/*`: Protegido para `DIRECTIVA` (monta el módulo de `M2`).
   * Redirección automática según rol al iniciar sesión.

---

## 2. Cómo montarlo (Paso a Paso)

1. Crear `docker-compose.yml` y levantar PostgreSQL 16 (`docker compose up -d`).
2. Inicializar Maven (`pom.xml` con Spring Boot 3.x, Web, Security, Data JPA, Validation, PostgreSQL, Flyway, JJWT, Springdoc OpenAPI).
3. Escribir `V20261210_0100__init_core_tables.sql` y `V20261210_0105__seed_demo.sql`; arrancar Spring Boot para verificar que Flyway aplica sin errores y Hibernate valida el esquema (`ddl-auto: validate`).
4. Implementar `JwtService` + `SecurityConfig` + `AuthController` y probar `/api/v1/auth/login` y `/api/v1/auth/me` en Swagger/curl.
5. Inicializar `web/` (React + Vite + TypeScript + Tailwind v4), migrar `styles.css` y `components/ui/` desde `Frontend_Web/CanteraOS-main`, añadir `LoginPage`, `AuthContext` y layout shell con outlets/rutas vacías para `/banquillo` y `/despacho`.
6. Añadir `.github/workflows/ci.yml` y hacer merge inicial en `main` (**Hito H0**).

---

## 3. Cuándo y cómo conecta con los demás módulos

| Conexión | Cuándo | Qué entregas / recibes |
| :--- | :--- | :--- |
| **M0 $\rightarrow$ M1, M2, M3, M4** | **Fin Día 2 (Hito H0)** | Entregas `main` compilando en verde con `Club`, `User`, `Team`, `Player`, JWT funcionando y cuentas de demo (`password123`). **Bloqueante para que los otros 4 arranquen.** |
| **M0 $\leftrightarrow$ M4 (Webhook)** | **Día 3** | Confirmas que `/api/v1/webhooks/voice-event` queda excluido del filtro JWT en `SecurityConfig` (para que `M4` aplique su filtro/validación `X-Api-Key`). |
| **M0 $\leftrightarrow$ M3 (CORS/Red)** | **Semana 2** | Verificas que `CorsConfig` y el arranque de Spring Boot escuchan en `0.0.0.0:8080` para que el móvil Android físico conecte por IP local. |
| **M0 $\leftrightarrow$ M1/M2 (Integración Web)** | **Semanas 2–3** | Revisas PRs que toquen el menú lateral o rutas en `App.tsx` sin dejar que nadie modifique `AuthContext` ni `httpClient.ts` por su cuenta. |

---

## 4. `AGENTS.md` y Guardarraíles de M0

```markdown
### Reglas específicas M0
- Ámbito exclusivo: `docker-compose.yml`, `.github/workflows/`, `backend/.../{config,shared,auth,club}`, `web/src/{api,context,components,styles.css,App.tsx}`.
- Prohibido crear tablas o lógica de `fees`, `sponsors`, `events`, `callups`, `lineups`, `announcements` o `match_events` (pertenecen a M1, M2 y M4).
- Usar `spring.jpa.hibernate.ddl-auto=validate` para garantizar que las migraciones Flyway de todos coinciden con las entidades JPA.
- Los IDs del seed (`clubId=1`, `teamId=1`, `playerId=9` Álvaro Martín, `playerId=1` Lucas García) deben ser explícitos (`OVERRIDING SYSTEM VALUE` o secuencias ajustadas con `setval`) para que no fallen los seeds de M1 y M2.
- Nunca almacenar contraseñas en texto plano; generar el hash BCrypt real de `password123` en `V20261210_0105__seed_demo.sql`.
- Mantener la estética de `Frontend_Web/CanteraOS-main/src/styles.css` (paleta verde pizarra/crema y fuente Manrope).
```

---

## 5. Prompt Listo para Copiar y Pegar

```text
Actúa como un desarrollador senior especialista en Spring Boot 3 (Java 21), React + TypeScript y Docker.
Estás ejecutando el módulo M0 (Núcleo, Auth, Club, Docker y CI) de "CanteraOS", un proyecto de gestión de fútbol base (CD Encinar · Infantil A · Temporada 2026/27).

FUENTES DE VERDAD DEL REPO:
- Contratos y esquema: `Documentos/03_base_de_datos_y_contratos_de_api.md`
- Reglas de equipo: `Documentos/01_pdd_planificaci_n_y_reglas_de_equipo.md`
- Diseño visual Web de referencia: `Frontend_Web/CanteraOS-main/`

TUS CARPETAS EXCLUSIVAS (NO TOQUES NINGUNA OTRA):
- `docker-compose.yml`, `.github/workflows/ci.yml`
- `backend/pom.xml`, `backend/src/main/resources/application.yml`
- `backend/src/main/resources/db/migration/V20261210_0100__init_core_tables.sql`
- `backend/src/main/resources/db/migration/V20261210_0105__seed_demo.sql`
- `backend/src/main/java/com/canteraos/{config,shared,auth,club}/**`
- `web/src/{api,context,components}/**`, `web/src/styles.css`, `web/src/App.tsx`

GUARDARRAÍLES OBLIGATORIOS:
1. Usa `record` de Java para todos los DTOs (`LoginRequest`, `LoginResponse`, `UserProfileDto`). Nunca expongas `@Entity` en controladores.
2. Configura `spring.jpa.hibernate.ddl-auto=validate`.
3. En `SecurityConfig`, protege `/api/v1/**` con JWT stateless excepto `/api/v1/auth/login` y `/api/v1/webhooks/voice-event` (que validará M4 por `X-Api-Key`).
4. Expón un helper en `shared/` (`SecurityUtils` o `AuthenticatedUser`) para que M1, M2, M3 y M4 obtengan `userId`, `role` y `clubId` del JWT, más `ForbiddenAccessException` (`403`).
5. En `V20261210_0105__seed_demo.sql`, inserta exactamente el seed unificado (CD Encinar id=1, Infantil A id=1, Directiva Marta Ruiz, Entrenador Javier Molina, Familia1 Laura Martín tutora de Álvaro Martín id=9 dorsal 9, Familia2 Ana García tutora de Lucas García id=1 dorsal 1, más los 14 jugadores restantes hasta 16; contraseña común `password123` en BCrypt) y ajusta las secuencias SQL con `setval`.
6. En `web/`, replica la estética exacta de `Frontend_Web/CanteraOS-main/src/styles.css`, crea la pantalla de Login, `AuthContext`, `httpClient` con interceptor Bearer JWT y un router protegido que redirija a `/despacho` o `/banquillo` según el rol, dejando montados componentes placeholder limpios para `modules/banquillo` y `modules/despacho`.
7. Entrega código completo, compilable y sin `// TODO`.
```
