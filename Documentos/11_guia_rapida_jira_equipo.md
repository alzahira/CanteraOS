# 📌 Guía Rápida de Jira para el Equipo — CanteraOS (`KAN`)

> **Pásale este documento a tus compañeros** para que sepan cómo entrar al tablero, elegir módulo sin pisarse y trabajar sincronizados con Git y los playbooks.

---

## 1. Dónde está el tablero

* **Sitio Atlassian:** `https://alzahira.atlassian.net`
* **Proyecto:** `CanteraOS` (clave **`KAN`**)
* **Qué hay dentro:** 6 *Epics* (uno por módulo + QA) y 25 tareas (`KAN-7` a `KAN-31`) ya ordenadas por semana, módulo y dependencias bloqueantes.

---

## 2. Cómo repartiros en 4 personas y asignaros los tickets

Como sois **4 personas** y hay **5 módulos técnicos** (`M0`–`M4`), **ROL 1 asume `M0 + M2`** (porque `M0` ocurre en Días 1–2 y `M2` es el módulo funcional más ligero, sin Stripe). Cada persona elige un rol, abre sus **Epics** y se asigna sus tareas en Jira (`Persona asignada` → tu nombre):

| Rol (4 Personas) | Módulos | Epics | Tus Tareas | Etiquetas filtro | Playbooks + Prompts en el repo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ROL 1** | **M0 + M2** *(Núcleo + Despacho)* | `KAN-1` y `KAN-3` | `KAN-7`..`10` y `KAN-16`..`18` | `Rol-1`, `M0-Core`, `M2-Despacho` | `06_playbook_modulo_0_nucleo.md` y `08_playbook_modulo_2_despacho.md` |
| **ROL 2** | **M1** *(El Banquillo)* | `KAN-2` | `KAN-11`..`15` | `Rol-2`, `M1-Banquillo` | `07_playbook_modulo_1_banquillo.md` |
| **ROL 3** | **M3** *(La Grada · Android)* | `KAN-4` | `KAN-19`..`24` | `Rol-3`, `M3-LaGrada` | `09_playbook_modulo_3_la_grada.md` |
| **ROL 4** | **M4** *(Extras IA)* | `KAN-5` | `KAN-25`..`28` | `Rol-4`, `M4-ExtrasIA` | `10_playbook_modulo_4_extras_ia.md` |
| **Todos (QA)** | **QA · Pruebas y Defensa DAM** | `KAN-6` | `KAN-29`..`31` | `QA-DAM` | `04_prompts_para_agentes_ia_y_r_brica_dam.md` |

> *Reparto de `KAN-29`..`31` y apoyo:* ROL 1 lleva la prueba de seguridad `403` (`T-01`) y puede ayudar a ROL 3 con el endpoint Java `GET /api/v1/grada/sync` (`KAN-22`); ROL 3 recopila las evidencias Android RA02 (`KAN-30`); ROL 4 coordina la prueba externa `T-06` y el guion final (`KAN-31`).

---

## 3. Cómo usar el tablero día a día

### A. Columnas (Estados)
1. **Por hacer:** Tareas pendientes del módulo.
2. **En curso:** La tarea en la que estás trabajando ahora mismo. **Regla:** ten solo **1 o 2 tareas en curso a la vez** para que el resto vea en qué estás.
3. **En revisión:** Ya has terminado el código y has abierto una *Pull Request* hacia `main` (o estás esperando que otro módulo pruebe la conexión contigo).
4. **Hecho:** Código probado y fusionado en `main`.

### B. Cómo usar los filtros y etiquetas (`Labels`)
Como este tablero es Kanban (sin sprints separados), cada tarjeta lleva 4 tipos de etiquetas para filtrar rápido en la barra superior del tablero:
* **Por persona (rol):** `Rol-1`, `Rol-2`, `Rol-3`, `Rol-4`.
* **Por módulo:** `M0-Core`, `M1-Banquillo`, `M2-Despacho`, `M3-LaGrada`, `M4-ExtrasIA`, `QA-DAM`.
* **Por semana:** `Semana-1`, `Semana-2`, `Semana-3`, `Semana-4`.
* **Por prioridad:** `Critica`, `Alta`, `Media`.

### C. Cómo leer las dependencias (`Blocks` / `is blocked by`)
Dentro de cada ticket verás enlaces a otras tarjetas:
* **`is blocked by KAN-9`:** Significa que esa tarea necesita que `KAN-9` (JWT/CORS de `M0`) esté en `main` para integrarse en real.
* **¿Qué hago si mi ticket aparece bloqueado hoy?**
  * Si estás en **M1, M2 o M4**: puedes ir montando tu rama/entorno o probar contra el JSON de `Documentos/03_base_de_datos_y_contratos_de_api.md`, pero no fusiones a `main` hasta que `M0` termine `KAN-7` → `KAN-9`.
  * Si estás en **M3 (Móvil)**: `KAN-19` (crear proyecto React Native + permisos + primera `.apk`) **no tiene ningún bloqueo** — puedes empezar desde el minuto 1 y maquetar las pantallas con los JSON de ejemplo.

---

## 4. Qué hacer cada uno HOY (Orden de arranque para 4 personas)

1. **ROL 1 (`M0 + M2`):** Arranca ya `KAN-7` (Docker + Postgres 16) → `KAN-8` → `KAN-9` → `KAN-10`. Es la prioridad crítica del equipo (Días 1–2); en cuanto lo fusione en `main`, sigue con `KAN-16`..`KAN-18` (*El Despacho*).
2. **ROL 3 (`M3`):** Arranca ya `KAN-19` (levantar proyecto React Native + permisos `AndroidManifest.xml` + probar `.apk` en móvil) y maqueta las pantallas con los JSON de ejemplo.
3. **ROL 2 (`M1`) y ROL 4 (`M4`):**
   * Leed vuestro playbook (`07` / `10`) y el contrato `03_base_de_datos_y_contratos_de_api.md`.
   * En **ROL 4 (`M4`)**, podéis ir creando el Bot de Telegram y el flujo en `n8n` (`KAN-25`) mientras ROL 1 termina `M0`.
   * En cuanto ROL 1 pase `KAN-9` a **Hecho**, creáis vuestra rama desde `main` y arrancáis backend en paralelo.

---

## 5. Buenas prácticas Git ↔ Jira (para no liaros)

* **Pon siempre la clave del ticket en tu rama o PR:** por ejemplo `feat/KAN-12-convocatorias` o título `[KAN-12] API de convocatorias`.
* **Respeta tus carpetas exclusivas:** están escritas dentro de la descripción de cada Epic/Playbook. Si necesitas un cambio en otro módulo, coméntalo en la tarjeta correspondiente de Jira antes de tocar archivos ajenos.
* **Antes de pasar a *Hecho*:** comprueba que el checklist de la descripción del ticket se cumple y que no has roto el build (`mvn test` / `npm run build`).
