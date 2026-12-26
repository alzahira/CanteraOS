# 📋 Documento de Diseño y Desarrollo (PDD) — CanteraOS

Este documento establece la organización del equipo humano, el reparto de responsabilidades en el código, las reglas de trabajo en Git y la planificación temporal de 4 semanas.

---

## 1. Reparto de Responsabilidades y Propiedad de Código (Equipo de 4 Personas)

Para que los **4 integrantes** y sus respectivos agentes de IA trabajen en paralelo sin provocar conflictos de fusión (*merge conflicts*), el proyecto se divide en 5 módulos técnicos (`M0`–`M4`) agrupados en **4 roles equilibrados**. Cada persona es dueña exclusiva de sus paquetes en backend, su carpeta en frontend/móvil y sus migraciones SQL.

| Rol | Titular Confirmado | Módulos Asignados | Área | Carpetas de Propiedad Exclusiva | Ramas de Trabajo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ROL 1** | **Javier Jaenes Molina** (`@alzahira`) | **M0 + M4** | **Núcleo, Auth, Infraestructura y Extras IA** | `backend/.../{config,shared,auth,club,extras}`, `automation/n8n`, `docker-compose.yml`, `.github/workflows`, `web/src/{api,context,components,App.tsx}`, `web/src/modules/extras` | `main` / `feat/core-base` *(M0 ✅)* y `feat/extras-ia` |
| **ROL 2** | **Mario Villa Carro** (`@marioovc`) | **M1** | **El Banquillo** (Entrenadores) | `backend/.../banquillo`, `web/src/modules/banquillo` | `feat/banquillo` |
| **ROL 3** | **Marco Barbero Gómez** (`@MarcoBarberoG`) | **M3** | **La Grada** (App Móvil Android + 5.2 DAM) | `mobile/` (completo), `backend/.../grada` *(con apoyo opcional de ROL 4 en `/grada/sync`)* | `feat/mobile-grada` |
| **ROL 4** | **Javier Samaniego Rodríguez** (`@Jxvi07`) | **M2 + QA** | **El Despacho** (Directiva/Cuotas) + **QA/Defensa** | `backend/.../despacho`, `web/src/modules/despacho` | `feat/despacho` |

---

## 2. Reglas de Oro de Colaboración (Humanos y Agentes IA)

1. **Una única Web, dos paneles por rol:** ROL 2 (M1) y ROL 4 (M2) desarrollan sus vistas sobre el mismo proyecto `web/` (tomando como referencia visual el prototipo de `Frontend_Web/CanteraOS-main`). El enrutador principal redirige automáticamente a `/despacho` o `/banquillo` según el rol del JWT. Ninguno modifica las carpetas del otro.
2. **Migraciones Flyway con marca temporal:** Nunca usar números secuenciales simples (`V2__...`, `V3__...`). Todas las migraciones SQL deben nombrarse como:
   `VYYYYMMDD_HHMM__modulo_descripcion.sql` (ejemplo: `V20261211_1030__banquillo_callups.sql`).
3. **DTOs obligatorios con `record` de Java:** Prohibido devolver entidades JPA (`@Entity`) directamente en los controladores REST. Cada endpoint entra y sale con un `record` dentro del subpaquete `dto/` de su módulo.
4. **Cero desviaciones de contrato:** Cualquier cambio en rutas o campos JSON debe actualizarse primero en `Documentos/03_base_de_datos_y_contratos_de_api.md` y notificarse al consumidor (especialmente a ROL 3 en móvil).
5. **Flujo Git:**
   * `main` es la rama estable de integración y demo.
   * Cada módulo trabaja en su rama `feat/...` y abre *Pull Requests* pequeñas hacia `main`.
   * Si una PR modifica un endpoint consumido por otro módulo, el dueño del módulo consumidor debe aprobarla.

---

## 3. Hoja de Ruta en 4 Semanas

### Semana 1 — Cimientos, Contratos y Pruebas de Riesgo Técnico
* **Días 1–2 (Bloqueante · ✅ Completado en `main`):** **ROL 1 · Javier Jaenes Molina (M0)** inicializó el monorepo, Docker Compose (PostgreSQL 16), seguridad JWT, entidades base (`clubs`, `users`, `teams`, `players`) y datos de demo estables en `main`.
* **Días 3–5 (En paralelo):**
  * **ROL 1 (M4):** Tras fusionar `M0`, valida el flujo crítico de riesgo: audio en Telegram $\rightarrow$ n8n $\rightarrow$ transcripción IA $\rightarrow$ `POST` en Spring Boot.
  * **ROL 2 (M1):** Crea endpoints y vista básica para publicar partidos y convocatorias en *El Banquillo*.
  * **ROL 3 (M3):** Levanta la app React Native, conecta login JWT, lee la convocatoria (mock y luego real) y genera una primera `.apk` instalable en Android físico.
  * **ROL 4 (M2):** Crea endpoints y vista de gestión de plantillas y cuotas manuales en *El Despacho*.

### Semana 2 — Hito Crítico: Flujo Principal Cerrado
* **Objetivo principal:** El entrenador publica una convocatoria en la web, la familia recibe los datos en Android, responde *"Asistiré"* (con soporte *offline* y ruta GPS) y el entrenador ve la confirmación en su panel.
* **En paralelo:**
  * La directiva (**ROL 4**) marca una cuota como pagada en web y la familia (**ROL 3**) la ve actualizada en su móvil.
  * El entrenador confirma un gol recibido por voz desde Telegram (**ROL 1 · M4**) y el marcador en vivo sube en la app móvil.

### Semana 3 — Jornada Completa e Integración Visual
* **ROL 1 (M4):** Generador de cartelería descargable en PNG (versión pública e interna con alineación) y motor de cálculo de puntos de cromos.
* **ROL 2 (M1):** Pizarra táctica 4-3-3 con *drag & drop*, pase de lista real, cierre de acta y tablón de anuncios.
* **ROL 3 (M3):** Pantalla de cromo digital (Bronce/Plata/Oro), marcador en directo y escáner Bluetooth Low Energy (BLE) en Perfil.
* **ROL 4 (M2 + QA):** Gestión completa de patrocinadores activos con vista previa de logotipo, apoyo en `GET /api/v1/grada/sync` si hace falta y preparación de pruebas `T-01`..`T-06`.
* **Viernes de Semana 3 — Congelación de Código (*Code Freeze*):** Toda la demo debe ejecutarse de principio a fin usando las cuentas de prueba sin tocar la base de datos manualmente.

### Semana 4 — Calidad, Evidencias Fase II DAM y Defensa
* **Lunes–Martes:** Pruebas de seguridad (verificar que `familia1` recibe `403 Forbidden` al intentar acceder a datos de `familia2`), pruebas de modo avión (*offline*) y corrección de errores detectados.
* **Miércoles:** Prueba de usabilidad real con dos personas externas simulando a un entrenador y a una familia, registrando incidencias y mejoras aplicadas.
* **Jueves–Viernes:** Cierre de manuales (instalación y usuario), recopilación de capturas/vídeos para la rúbrica 5.2 (RA02) y ensayo cronometrado de la presentación ante el tribunal.