# 🎯 Guion Genérico de Equipo, Presentación y Mapa de Conexiones — CanteraOS

> **Reparto confirmado (4 personas · 5 módulos `M0`–`M4`):** Javier Jaenes Molina (`ROL 1 · M0+M4`), Mario Villa Carro (`ROL 2 · M1`), Marco Barbero Gómez (`ROL 3 · M3`) y Javier Samaniego Rodríguez (`ROL 4 · M2+QA`). El núcleo `M0` ya está completado y fusionado en `main`.

---

## 1. Presentación del Proyecto (Guion de Apertura)

### El Problema
En la mayoría de clubes de fútbol base amateur o semiprofesional, la operativa semanal depende de herramientas desconectadas:
1. **Grupos de WhatsApp saturados:** Convocatorias, ubicaciones de campos rivales y cambios de hora se pierden entre mensajes; los entrenadores persiguen confirmaciones uno a uno.
2. **Administración dispersa:** La directiva lleva cuotas, plantillas y patrocinadores en hojas de cálculo manuales.
3. **Sobrecarga técnica:** El entrenador dedica tiempo extra a pasar lista, dibujar alineaciones, diseñar carteles para redes y redactar actas tras cada partido.

### La Solución: CanteraOS
**CanteraOS** centraliza la operativa completa de un club de fútbol base (**CD Encinar · Infantil A** en la demo) en una única API REST con PostgreSQL, conectando tres interfaces especializadas:

| Entorno | Plataforma | Usuario Final | Qué Resuelve |
| :--- | :--- | :--- | :--- |
| **🏢 El Despacho** | Panel Web (React) | **Directiva** | Plantillas, vinculación con familias, cuotas manuales (sin pasarelas de pago) y patrocinadores. |
| **📋 El Banquillo** | Panel Web (React) | **Entrenador** | Partidos/entrenamientos con GPS, convocatorias, pizarra 4-3-3, pase de lista, actas, anuncios, goles por voz y cartelería PNG. |
| **📱 La Grada** | App Android (React Native `.apk`) | **Familias y Jugadores** | Convocatorias, confirmación en 1 clic, ruta GPS al campo, avisos, estado de cuotas, marcador en directo, cromo gamificado y escáner BLE. |

### Flujo de Demo Integrada (5 Escenas de Extremo a Extremo)
1. **Directiva (`El Despacho`):** Revisa la plantilla del *Infantil A* y mantiene la cuota mensual (`35 €`) de *Álvaro Martín* (vinculado a *Laura Martín*).
2. **Entrenador (`El Banquillo`):** Publica la convocatoria del partido `CD Encinar – Atlético Norte` (sábado `10:30`, `Campo Municipal` con coordenadas GPS) y genera el cartel descargable en PNG.
3. **Familia (`La Grada` · Android):** Consulta la convocatoria (incluso en modo sin conexión tras sincronizar), abre la ruta GPS al campo y pulsa **"Asistiré"**.
4. **En Vivo (`Telegram + n8n + Web + Android`):** El entrenador envía una nota de voz a Telegram (*"Minuto 15, gol de Álvaro"*); n8n la transcribe y la envía al backend; el entrenador la confirma en su panel y el marcador sube al instante en la app móvil.
5. **Post-Partido (`Acta + Cromo + Cuota`):** El entrenador pasa lista, cierra el acta y suma puntos de compañerismo y juego limpio (subiendo el cromo de *Plata* a *Oro*); la directiva marca la cuota como pagada y la familia lo ve reflejado en su móvil.

---

## 2. Reparto Genérico para 4 Personas (Elige tu Rol)

Como el proyecto tiene **5 módulos técnicos (`M0`–`M4`)** y sois **4 personas**, el reparto más eficaz une en **ROL 1** el núcleo (`M0`, Días 1–2) y la automatización IA (`M4`, de mayor riesgo técnico), mientras **ROL 4** asume *El Despacho* (`M2`, CRUD clásico sin Stripe) más el liderazgo de **QA, pruebas y manuales**:

| Rol (4 Personas) | Titular Confirmado | Módulos | Perfil Recomendado | Carga Real | Referencia Visual Ya Disponible |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ROL 1** | **Javier Jaenes Molina** (`@alzahira`) | **M0 + M4** *(Núcleo/Auth/CI + Extras IA)* | Backend / DevOps / Automatización IA | `44 pts` · Días 1–2 levanta Docker, Postgres, JWT, seed y shell Web (`M0` — **completado y fusionado en `main`**); luego Bot Telegram + n8n + IA, marcador live, cromos FIFA y cartel PNG (`M4`). | Shell Web + diálogo base de cartel en `Frontend_Web/CanteraOS-main` |
| **ROL 2** | **Mario Villa Carro** (`@marioovc`) | **M1** *(El Banquillo)* | Full-Stack (Spring + React) | `26 pts` · Tablas `events`, `callups`, `lineups`, `announcements` + vistas web de convocatorias, pizarra 4-3-3 con suplentes, pase de lista, acta y tablón. | Vistas de entrenador en `Frontend_Web/CanteraOS-main` |
| **ROL 3** | **Marco Barbero Gómez** (`@MarcoBarberoG`) | **M3** *(La Grada · App Android)* | Móvil (React Native / Android) | `34 pts` · App Android `.apk` completa (4 pestañas, GPS, BLE, `AsyncStorage` offline, cromo, marcador) + evidencias 5.2 DAM. *(ROL 4 puede ayudarle con `/grada/sync`)*. | Pantallas y flujo en `Frontend_App/CanteraOS_App` |
| **ROL 4** | **Javier Samaniego Rodríguez** (`@Jxvi07`) | **M2 + QA** *(El Despacho + Calidad/Defensa)* | Full-Stack + QA/Seguridad | `26 pts` · Tablas `fees`, `sponsors` + CRUD plantillas/cuotas manuales/patrocinadores (`M2`) + pruebas `T-01`..`T-06`, manuales y coordinación de defensa. | Vistas de directiva en `Frontend_Web/CanteraOS-main` |

---

## 3. Cuándo y Cómo Conecta Cada Módulo (Mapa de Dependencias)

### Línea Temporal de Integración (4 Semanas)

```text
SEMANA 1 (Días 1-2) ──► HITO H0 [ROL 1 · M0 Bloqueante]: Monorepo + Docker + JWT + Seed + Shell Web en `main`.
                           │
        ┌──────────────────┼──────────────────┬──────────────────┐
        ▼                  ▼                  ▼                  ▼
SEMANA 1 (Días 3-5): 4 personas en paralelo (contratos de `03_base_de_datos_y_contratos_de_api.md`)
   [ROL 1 · M4]       [ROL 2 · M1]       [ROL 3 · M3]       [ROL 4 · M2]
   Telegram->n8n      Banquillo/Callups  Móvil RN (Mock)    Despacho/Fees
        │                  │                  │                  │
        └────────┬─────────┴────────┬─────────┘                  │
                 ▼                  ▼                            ▼
SEMANA 2 ──► HITO H1: M1 + M2 en `main` ──► HITO H2: M3 conecta API real (sin mocks) + M4 webhook en `main`
                 │                                               │
                 └───────────────────────┬───────────────────────┘
                                         ▼
SEMANA 3 ──► HITO H3: Integración total en Web (`M1` embebe `VoiceProposalsWidget` y botón Cartel de `M4`) + APK física + CODE FREEZE
                                         │
                                         ▼
SEMANA 4 ──► HITO H4: Pruebas cruzadas T-01..T-06 + Evidencias 5.2 (RA02) + Ensayo de defensa
```

### Matriz de Conexiones Exactas entre Módulos

| Origen | Conecta con | Qué comparte / consume | Cuándo ocurre | Cómo se coordina sin conflictos |
| :--- | :--- | :--- | :--- | :--- |
| **M0** | **M1, M2, M3, M4** | JWT (`Authorization: Bearer`), entidades `Club`, `Team`, `User`, `Player`, cliente Axios/Fetch y `AuthContext`. | **Día 2 (H0)** | M0 publica en `main` con el seed estable (`CD Encinar`, `Infantil A`, `id=1`, `Álvaro Martín id=9`). Nadie arranca rama definitiva antes de `H0`. |
| **M1** | **M3 (Móvil)** | `GET /next-callup`, `POST /callups/{id}/respond`, `GET /announcements`. | **Fin S1 / Inicio S2 (H1–H2)** | M3 arranca S1 usando el JSON exacto de `03` en local; en cuanto M1 fusiona en `main`, M3 cambia la URL mock por la IP de Docker/Spring Boot. |
| **M2** | **M3 (Móvil)** | `GET /fees/my-player`, `GET /sponsors/active`. | **Fin S1 / Inicio S2 (H1–H2)** | M2 marca una cuota `PAGADA` en Web y M3 verifica que aparece `PAGADA` al recargar la app Android. |
| **M2** | **M1 (Web)** | Alta de jugadores en plantilla (`players`) que aparecen en convocatorias. | **Inicio S2 (H1)** | Comparten la tabla `players` creada por M0. M2 solo inserta/edita; M1 solo lee y genera `callups`. |
| **M4** | **M1 (Web)** | Widget de goles por voz (`VoiceProposalsWidget`), selector de valores y botón de cartel PNG. | **S2–S3 (H2–H3)** | M1 deja un slot/pestaña o contenedor en la vista de partido donde monta los componentes exportados por `web/src/modules/extras/`. M4 **no edita** archivos de `banquillo/`. |
| **M4** | **M3 (Móvil)** | `GET /extras/scoreboard/teams/{teamId}/active`, `GET /extras/cards/my-player`. | **S2–S3 (H2–H3)** | M3 hace polling cada 5–10 s en `MatchLiveScreen` y lee el cromo calculado desde `PlayerCardScreen`. |
| **M3** | **M1, M2, M4** | Endpoint agregador `GET /api/v1/grada/sync` en `backend/.../grada`. | **S2 (H2)** | `GradaController` inyecta los servicios (o repositorios de lectura) de `banquillo`, `despacho` y `extras` usando interfaces/DTOs públicos sin duplicar lógica. |

---

## 4. `AGENTS.md` Común para Todo el Repositorio

Copiad este archivo como `AGENTS.md` en la raíz del monorepo definitivo (`CanteraOS/AGENTS.md`) para que cualquier agente de IA que trabaje en un módulo respete las mismas reglas:

```markdown
# CanteraOS — Reglas Globales del Monorepo

## Contexto y Fuente de Verdad
- Proyecto: CanteraOS (Club CD Encinar · Infantil A · Temporada 2026/27).
- Contratos oficiales: `Documentos/03_base_de_datos_y_contratos_de_api.md`.
- Diseño visual de referencia Web: `Frontend_Web/CanteraOS-main`.
- Diseño visual de referencia Móvil: `Frontend_App/CanteraOS_App`.

## Guardarraíles Obligatorios (Zero-Violation)
1. **Propiedad estricta de carpetas:** Cada agente/desarrollador solo crea y modifica archivos dentro de las carpetas de su módulo asignado (`M0`–`M4`). Si necesita un cambio en otro módulo o en los contratos, se detiene y lo solicita antes de editar fuera de su ámbito.
2. **Migraciones Flyway:** Formato obligatorio `VYYYYMMDD_HHMM__modulo_descripcion.sql`. Prohibido usar `V2__`, `V3__`, etc. Prohibido editar migraciones ya fusionadas en `main`.
3. **Java `record` en API:** Prohibido devolver o recibir entidades JPA (`@Entity`) en controladores REST. Todo DTO de entrada/salida es un `record` en `<modulo>/dto/`.
4. **Seguridad y protección de menores:** Todo endpoint con rol `FAMILIA` debe extraer `authenticatedUser.id` del JWT y verificar `player.parentUser.id.equals(userId)`. Si no coincide, lanzar `403 Forbidden`. Nunca confiar en un `playerId` pasado por query/body sin validarlo.
5. **Alcance cerrado:** Prohibido implementar pasarelas de pago (Stripe/Redsys). Las cuotas son estrictamente de registro manual (`EFECTIVO` / `TRANSFERENCIA`).
6. **Sin placeholders:** Prohibido entregar `// TODO`, funciones vacías o datos hardcodeados en endpoints reales de producción.
7. **Estabilidad de contratos:** Ninguna ruta ni campo JSON definido en `Documentos/03_base_de_datos_y_contratos_de_api.md` puede renombrarse unilateralmente.
```
