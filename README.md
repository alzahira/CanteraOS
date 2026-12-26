# ⚽ CanteraOS

**Plataforma integral de gestión para clubes de fútbol base** (**Web de Directiva y Entrenadores + App Móvil Android + Automatización IA por Voz**).  
Proyecto de Fin de Ciclo Formativo de Grado Superior en Desarrollo de Aplicaciones Multiplataforma (**DAM**).

---

## 📌 Qué problema resuelve

La operativa diaria de un club de fútbol base suele repartirse entre grupos de WhatsApp saturados, hojas de cálculo manuales para cuotas y herramientas desconectadas. **CanteraOS** unifica todo el ciclo semanal de un equipo (**CD Encinar · Infantil A** en la demo) sobre un único servidor:

| Entorno | Plataforma | Usuarios | Funcionalidades Clave |
| :--- | :--- | :--- | :--- |
| **🏢 El Despacho** | Panel Web (React) | **Directiva** | Alta/edición de plantillas, vinculación con familias, registro manual de cuotas (sin pasarelas de pago) y patrocinadores. |
| **📋 El Banquillo** | Panel Web (React) | **Entrenadores** | Convocatorias con coordenadas GPS, control de respuestas, pizarra táctica `1-4-3-3`, pase de lista, cierre de actas, tablón de anuncios, confirmación de goles por voz y cartelería PNG. |
| **📱 La Grada** | App Android (React Native `.apk`) | **Familias y Jugadores** | Confirmación de asistencia en 1 clic, ruta GPS al campo, caché *offline* (`AsyncStorage`), avisos, estado de cuotas, marcador en directo, cromo gamificado y escáner BLE. |

---

## 🏗️ Arquitectura y Stack Tecnológico

```text
  ┌─────────────────────────┐             ┌──────────────────────────┐
  │    PANEL WEB (React)    │             │  APP MÓVIL (React Native)│
  │  Despacho + Banquillo   │             │    La Grada (Android)    │
  └────────────┬────────────┘             └────────────┬─────────────┘
               │ HTTPS / REST + JWT                    │ HTTPS / REST + JWT + Offline
               ▼                                       ▼
  ┌──────────────────────────────────────────────────────────────────┐
  │              BACKEND CORE (Java 21 · Spring Boot 3)              │
  │  [Auth/JWT] · [Club] · [Despacho] · [Banquillo] · [Grada] · [Extras]
  └─────────────────────────┬──────────────────────────▲─────────────┘
                            │ JPA / Flyway             │ REST + X-Api-Key
                            ▼                          │
               ┌─────────────────────────┐  ┌──────────┴─────────────┐
               │     PostgreSQL 16       │  │   n8n + IA (Whisper)   │
               │   (12 Tablas Núcleo)    │  │  Bot Telegram (Audio)  │
               └─────────────────────────┘  └────────────────────────┘
```

* **Backend:** Java 21 · Spring Boot 3 · Spring Security (JWT) · Flyway · PostgreSQL 16.
* **Web:** React · TypeScript · Vite · Tailwind CSS.
* **Móvil:** React Native · TypeScript (Android `.apk`, GPS, BLE, `AsyncStorage`).
* **Automatización IA:** n8n · Bot de Telegram · Transcripción/extracción LLM.
* **DevOps & Gestión:** Docker Compose · GitHub Actions · Atlassian Jira (`KAN`).

---

## 👥 Organización del Equipo (4 Roles · 5 Módulos Técnicos)

El proyecto está estructurado por paquetes exclusivos para trabajar en paralelo sin conflictos de *merge*:

| Rol | Integrante (GitHub) | Módulos | Epics Jira | Carpetas de Propiedad | Playbook y Prompt |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ROL 1** | **Javier Jaenes Molina** (`@alzahira`) | **M0 + M4** *(Núcleo, Auth/CI + Extras IA)* | `KAN-1`, `KAN-5` | `docker-compose.yml`, `.github/workflows/`, `automation/n8n/`, `backend/.../{config,shared,auth,club,extras}`, `web/src/{api,context,components,modules/extras}` | [M0 Núcleo](Documentos/06_playbook_modulo_0_nucleo.md) · [M4 Extras IA](Documentos/10_playbook_modulo_4_extras_ia.md) |
| **ROL 2** | **Mario Villa Carro** (`@marioovc`) | **M1** *(El Banquillo)* | `KAN-2` | `backend/.../banquillo`, `web/src/modules/banquillo` | [M1 Banquillo](Documentos/07_playbook_modulo_1_banquillo.md) |
| **ROL 3** | **Marco Barbero Gómez** (`@MarcoBarberoG`) | **M3** *(La Grada · App Android)* | `KAN-4` | `mobile/` (completo), `backend/.../grada` | [M3 La Grada](Documentos/09_playbook_modulo_3_la_grada.md) |
| **ROL 4** | **Javier Samaniego Rodríguez** (`@Jxvi07`) | **M2 + QA** *(El Despacho + Pruebas y Defensa)* | `KAN-3`, `KAN-6` | `backend/.../despacho`, `web/src/modules/despacho` | [M2 Despacho](Documentos/08_playbook_modulo_2_despacho.md) |

---

## 📂 Estructura Actual del Repositorio

```text
CanteraOS/
├── .github/workflows/ci.yml        # Build automático Backend (Maven) + Web (Vite/Vitest)
├── docker-compose.yml              # PostgreSQL 16 + Adminer (localhost:8081)
├── backend/                        # API REST Java 21 + Spring Boot 3 + Flyway + JWT (M0 operativo)
├── web/                            # Panel Web React + Vite + Tailwind v4 (Login + AppShell operativos)
├── Documentos/                     # Especificación completa, contratos API, playbooks y Jira CSV
├── Frontend_Web/CanteraOS-main/    # Prototipo UI de referencia Web (El Banquillo y El Despacho)
├── Frontend_App/CanteraOS_App/     # Prototipo UI de referencia Móvil (La Grada)
├── AGENTS.md                       # Guardarraíles globales del monorepo para agentes de IA
└── README.md
```

### Índice de Documentación (`Documentos/`)
1. [00 · Resumen Ejecutivo y Visión de Producto](Documentos/00_resumen_ejecutivo_y_visi_n_de_producto.md)
2. [01 · PDD, Planificación y Reglas de Equipo](Documentos/01_pdd_planificaci_n_y_reglas_de_equipo.md)
3. [02 · Arquitectura Técnica y Organigramas](Documentos/02_arquitectura_y_organigramas.md)
4. [03 · Base de Datos y Contratos de API REST](Documentos/03_base_de_datos_y_contratos_de_api.md)
5. [04 · Prompts Maestros y Rúbrica Fase II (DAM)](Documentos/04_prompts_para_agentes_ia_y_r_brica_dam.md)
6. [05 · Guion Genérico de Equipo y Mapa de Conexiones](Documentos/05_guion_generico_roles_y_presentacion.md)
7. [06–10 · Playbooks por Módulo (`M0` a `M4`)](Documentos/06_playbook_modulo_0_nucleo.md)
8. [11 · Guía Rápida de Jira para el Equipo (`KAN`)](Documentos/11_guia_rapida_jira_equipo.md)
9. [Backlog Importable de Jira (`CSV`)](Documentos/jira_backlog_canteraos.csv)

---

## 🚀 Cómo arrancar el proyecto en local (`M0` ya operativo en `main`)

> Requisitos: **Docker Desktop**, **JDK 21+** (Windows: si `JAVA_HOME` apunta a JDK 17, ajusta `$env:JAVA_HOME` a tu JDK 21/25 antes de ejecutar Maven) y **Node.js 20+**.

### 1. Base de datos (PostgreSQL 16 + Adminer)
```bash
docker compose up -d
```
*(Adminer queda disponible en `http://localhost:8081`.)*

### 2. Backend (`Spring Boot 3` + Flyway + JWT + Swagger)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
> Si en Windows el puerto `8080` está ocupado por otro servicio, arranca en `8082`:
> ```powershell
> $env:SERVER_PORT = "8082"
> .\mvnw.cmd spring-boot:run
> ```
* **Swagger UI:** `http://localhost:8080/swagger-ui/index.html` (o `8082` si cambiaste el puerto).

### 3. Frontend Web (`web/` · Login + AppShell)
```powershell
cd web
npm install
npm run dev
```
> Si arrancaste el backend en `8082`, indica la URL de la API antes de `npm run dev`:
> ```powershell
> $env:VITE_API_URL = "http://localhost:8082/api/v1"
> npm run dev
> ```
* **Web local:** `http://localhost:5173`
* **Cuentas demo (contraseña `password123`):**
  * **Entrenador (`/banquillo`):** `mister@cantera.es`
  * **Directiva (`/despacho`):** `directiva@cantera.es`
  * **Familias (App móvil `La Grada`):** `familia1@cantera.es` / `familia2@cantera.es`

### Prototipos UI de referencia visual (solo lectura/diseño)

Los dos prototipos visuales sirven de guía de diseño y flujo mientras se completan `M1`–`M4`:

#### Prototipo Web (`El Banquillo` y `El Despacho`)
```bash
cd Frontend_Web/CanteraOS-main
npm install
npm run dev
```

#### Prototipo Móvil UI (`La Grada`)
```bash
cd Frontend_App/CanteraOS_App
npm install
npm run dev
```

---

## 🛡️ Reglas de Colaboración y Git

1. **Contratos primero:** Cualquier cambio de rutas o JSON se actualiza antes en [03_base_de_datos_y_contratos_de_api.md](Documentos/03_base_de_datos_y_contratos_de_api.md).
2. **Ramas vinculadas a Jira (`KAN`):** Nombra tus ramas y PRs con la clave del ticket (ejemplo: `feat/KAN-12-convocatorias`).
3. **Migraciones Flyway por timestamp:** Siempre con formato `VYYYYMMDD_HHMM__modulo_descripcion.sql`.
4. **Seguridad de menores:** Toda petición de rol `FAMILIA` debe validar `parent_user_id` contra el usuario autenticado (`403 Forbidden` si no coincide).
5. **Secretos fuera del repo:** Nunca subas tokens de Telegram, claves LLM, `N8N_SECRET` ni archivos `.env`.
