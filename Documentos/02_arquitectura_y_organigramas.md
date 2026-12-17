# 🏗️ Arquitectura Técnica y Organigramas — CanteraOS

---

## 1. Organigrama Funcional por Rol de Usuario

```text
                                 [ CANTERA OS ]
                                       │
         ┌─────────────────────────────┼─────────────────────────────┐
         ▼                             ▼                             ▼
  🏢 EL DESPACHO                📋 EL BANQUILLO                 📱 LA GRADA
  (Web · Directiva)            (Web · Entrenador)           (App Android · Familia)
         │                             │                             │
  ├── Alta de Equipos           ├── Partidos y Entrenos       ├── Tablón de Avisos
  ├── Gestión Plantillas        ├── Publicar Convocatoria     ├── Confirmar Asistencia
  ├── Cuotas Manuales           ├── Seguimiento Respuestas    ├── Ruta GPS al Campo
  └── Patrocinadores            ├── Pizarra Alineación 4-3-3  ├── Estado de Cuotas
                                ├── Pase de Lista y Acta      ├── Marcador en Directo
                                ├── Tablón de Anuncios        ├── Cromo Digital FIFA
                                ├── Cartelería Automática     └── Escáner BLE Club
                                └── Confirmar Goles por Voz
```

---

## 2. Diagrama de Arquitectura y Flujo de Datos

```text
  ┌─────────────────────────┐             ┌──────────────────────────┐
  │    PANEL WEB (React)    │             │  APP MÓVIL (React Native)│
  │  Despacho + Banquillo   │             │    La Grada (Android)    │
  └────────────┬────────────┘             └────────────┬─────────────┘
               │                                       │
               │ HTTPS / REST + Bearer JWT             │ HTTPS / REST + Bearer JWT
               │                                       ├── AsyncStorage (Offline)
               ▼                                       ├── Sensor GPS (Maps)
  ┌────────────────────────────────────────────────────┴─────────────┐
  │                  BACKEND CORE (Spring Boot 3 / Java 21)          │
  │   [Auth/JWT] · [Club] · [Despacho] · [Banquillo] · [Grada] · [Extras]
  └─────────────────────────┬──────────────────────────▲─────────────┘
                            │                          │
                     JPA / Flyway               REST + X-API-Key
                            ▼                          │
               ┌─────────────────────────┐  ┌──────────┴─────────────┐
               │     PostgreSQL 16       │  │   n8n + IA (Whisper)   │
               │   (12 Tablas Núcleo)    │  │  Bot Telegram (Audio)  │
               └─────────────────────────┘  └────────────────────────┘
```

---

## 3. Estructura de Carpetas del Monorepo (`alzahira/CanteraOS`)

```text
CanteraOS/
├── .github/workflows/ci.yml              # Build automático Backend + Web (ROL 1 · M0)
├── automation/n8n/voice-tracker.json     # Flujo Telegram -> IA -> Backend (ROL 1 · M4)
├── docker-compose.yml                    # PostgreSQL 16 + Adminer (ROL 1 · M0)
├── Documentos/                           # Documentación oficial del equipo y agentes
│   ├── 00_resumen_ejecutivo_y_visi_n_de_producto.md
│   ├── 01_pdd_planificaci_n_y_reglas_de_equipo.md
│   ├── 02_arquitectura_y_organigramas.md
│   ├── 03_base_de_datos_y_contratos_de_api.md
│   └── 04_prompts_para_agentes_ia_y_r_brica_dam.md
├── Frontend_Web/CanteraOS-main/          # Prototipo UI de referencia Web (React / TanStack)
├── Frontend_App/CanteraOS_App/           # Prototipo UI de referencia Móvil (React / TanStack)
│
├── backend/                              # Monolito Modular en Spring Boot 3
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/canteraos/
│       │   ├── CanteraOsApplication.java
│       │   ├── config/                   # SecurityConfig, CORS, OpenAPI, ExceptionHandler (ROL 1 · M0)
│       │   ├── shared/                   # DTOs base y excepciones comunes (ROL 1 · M0)
│       │   ├── auth/                     # Login, JwtService, filtros de rol (ROL 1 · M0)
│       │   ├── club/                     # Entidades base: Club, Team, Player, User (ROL 1 · M0)
│       │   ├── despacho/                 # Cuotas manuales y Patrocinadores (ROL 4 · M2)
│       │   ├── banquillo/                # Eventos, Convocatorias, Alineación, Actas (ROL 2 · M1)
│       │   ├── grada/                    # Fachada móvil (/api/v1/grada/sync para caché offline) (ROL 3 / ROL 4)
│       │   └── extras/                   # Voz (webhook), Cromos y Cartelería (ROL 1 · M4)
│       └── resources/
│           ├── application.yml
│           └── db/migration/             # Scripts SQL Flyway con marca temporal
│
├── web/                                  # Aplicación Web Única (React + TS + Vite + Tailwind)
│   └── src/
│       ├── api/                          # Cliente Axios con interceptor JWT (ROL 1 · M0)
│       ├── components/                   # Layout, Navbar, Sidebar, Tarjetas UI (ROL 1 · M0)
│       ├── context/                      # AuthContext (gestión de usuario y rol) (ROL 1 · M0)
│       ├── modules/
│       │   ├── despacho/                 # Vistas de Directiva (ROL 4 · M2)
│       │   ├── banquillo/                # Vistas de Entrenador (ROL 2 · M1)
│       │   └── extras/                   # Bandeja de goles por voz y Cartelería (ROL 1 · M4)
│       └── App.tsx                       # Enrutado protegido por rol (ROL 1 · M0)
│
└── mobile/                               # App Móvil Familias (React Native + TS - ROL 3 · M3)
    ├── android/                          # AndroidManifest.xml (permisos Internet, GPS, BLE)
    └── src/
        ├── models/                       # Interfaces/Clases de dominio (Criterio 5.2.a)
        ├── services/                     # apiClient, storageService, locationService, bleService
        ├── navigation/                   # AuthStack + BottomTabNavigator (Inicio, Avisos, Cuotas, Perfil)
        ├── screens/                      # Login, Home, Announcements, Fees, Profile, MatchLive, PlayerCard
        └── components/                   # OfflineBanner, CallupCard, FifaCardView, BleScanner, SponsorFooter
```

---

## 4. Arquitectura Interna de la App Móvil (`/mobile` — Criterio 5.2 DAM)

* **`src/models/` (5.2.a Estructura de clases):** Define los tipos estrictos `User`, `Callup`, `Announcement`, `Fee`, `Scoreboard` y `PlayerCard`.
* **`src/services/apiClient.ts` (5.2.e HTTP/HTTPS):** Gestiona peticiones REST con cabecera `Authorization: Bearer <token>` y permite configurar la IP local del servidor desde la pantalla de Login para demostraciones en red local.
* **`src/services/storageService.ts` (5.2.f Persistencia):** Almacena en `AsyncStorage` el paquete devuelto por `/api/v1/grada/sync` (última convocatoria, anuncios, cuotas y cromo). Si el dispositivo pierde conexión, `HomeScreen` renderiza los datos locales junto con el componente `OfflineBanner`.
* **`src/services/locationService.ts` (5.2.d Sensores):** Solicita permisos de ubicación en tiempo de ejecución, lee las coordenadas GPS reales del teléfono, calcula la distancia al campo y abre la navegación en Google Maps.
* **`src/services/bleService.ts` (5.2.c Dispositivos inalámbricos):** Integrado en la sección de ajustes de `PerfilScreen`. Solicita permisos de Bluetooth en Android y escanea balizas o periféricos BLE cercanos mostrando su nombre e intensidad de señal (RSSI).