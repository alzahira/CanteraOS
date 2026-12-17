# 📌 Guía Rápida de Jira para el Equipo — CanteraOS (`KAN`)

> **Pásale este documento a tus compañeros** para que sepan cómo entrar al tablero, elegir módulo sin pisarse y trabajar sincronizados con Git y los playbooks.

---

## 1. Dónde está el tablero

* **Sitio Atlassian:** `https://alzahira.atlassian.net`
* **Proyecto:** `CanteraOS` (clave **`KAN`**)
* **Qué hay dentro:** 6 *Epics* (uno por módulo + QA) y 25 tareas (`KAN-7` a `KAN-31`) ya ordenadas por semana, módulo y dependencias bloqueantes.

---

## 2. Cómo repartiros en 4 personas y asignaros los tickets

Como sois **4 personas** y hay **5 módulos técnicos** (`M0`–`M4`), **ROL 1 asume `M0 + M4`** (Días 1–2 levanta la base `M0` y después aborda la parte de IA/n8n `M4`), mientras **ROL 4 asume `M2 + QA`** (*El Despacho*, sin Stripe, más la coordinación de pruebas y manuales). Cada persona elige un rol, abre sus **Epics** y se asigna sus tareas en Jira (`Persona asignada` → tu nombre):

| Rol (4 Personas) | Módulos | Epics | Tus Tareas | Etiquetas filtro | Playbooks + Prompts en el repo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ROL 1** | **M0 + M4** *(Núcleo + Extras IA)* | `KAN-1` y `KAN-5` | `KAN-7`..`10` y `KAN-25`..`28` | `Rol-1`, `M0-Core`, `M4-ExtrasIA` | `06_playbook_modulo_0_nucleo.md` y `10_playbook_modulo_4_extras_ia.md` |
| **ROL 2** | **M1** *(El Banquillo)* | `KAN-2` | `KAN-11`..`15` | `Rol-2`, `M1-Banquillo` | `07_playbook_modulo_1_banquillo.md` |
| **ROL 3** | **M3** *(La Grada · Android)* | `KAN-4` | `KAN-19`..`24` | `Rol-3`, `M3-LaGrada` | `09_playbook_modulo_3_la_grada.md` |
| **ROL 4** | **M2 + QA** *(El Despacho + Pruebas DAM)* | `KAN-3` y `KAN-6` | `KAN-16`..`18` y `KAN-29`..`31` | `Rol-4`, `M2-Despacho`, `QA-DAM` | `08_playbook_modulo_2_despacho.md` y `04_prompts...md` |

> *Apoyo y QA:* ROL 4 coordina la batería de pruebas `T-01`..`T-06` (`KAN-29`, `KAN-30`, `KAN-31`) y puede echar una mano a ROL 3 con el endpoint Java `GET /api/v1/grada/sync` (`KAN-22`); ROL 3 recopila las evidencias Android RA02.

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

1. **ROL 1 (`M0 + M4`):** Arranca ya `KAN-7` (Docker + Postgres 16) → `KAN-8` → `KAN-9` → `KAN-10`. Es la prioridad crítica del equipo (Días 1–2); en cuanto lo fusione en `main`, continúa con `KAN-25`..`KAN-28` (*Extras IA*).
2. **ROL 3 (`M3`):** Arranca ya `KAN-19` (levantar proyecto React Native + permisos `AndroidManifest.xml` + probar `.apk` en móvil) y maqueta las pantallas con los JSON de ejemplo.
3. **ROL 2 (`M1`) y ROL 4 (`M2 + QA`):**
   * Leed vuestro playbook (`07` / `08`) y el contrato `03_base_de_datos_y_contratos_de_api.md`.
   * En cuanto ROL 1 pase `KAN-9` a **Hecho**, creáis vuestra rama desde `main` y arrancáis backend y web en paralelo.

---

## 5. Buenas prácticas Git ↔ Jira (para no liaros)

* **Pon siempre la clave del ticket en tu rama o PR:** por ejemplo `feat/KAN-12-convocatorias` o título `[KAN-12] API de convocatorias`.
* **Respeta tus carpetas exclusivas:** están escritas dentro de la descripción de cada Epic/Playbook. Si necesitas un cambio en otro módulo, coméntalo en la tarjeta correspondiente de Jira antes de tocar archivos ajenos.
* **Antes de pasar a *Hecho*:** comprueba que el checklist de la descripción del ticket se cumple y que no has roto el build (`mvn test` / `npm run build`).

---

## 6. ¿Hace falta contratar un servidor? Cómo probar cada uno desde su casa

**No hace falta pagar ningún servidor en la nube (VPS).** Todo el proyecto está pensado para ejecutarse **100% en local y gratis** en el ordenador de cada integrante:

1. **Sincronización mediante Git + Docker + Flyway (cada uno en su PC):**
   * Cuando un compañero fusiona una tarea en `main`, los demás solo tienen que hacer `git pull origin main`.
   * Ejecutando `docker compose up -d` (PostgreSQL 16) + arrancando el `backend` (Spring Boot) + `web` (React), **Flyway crea automáticamente las tablas y datos nuevos de tus compañeros** en tu máquina. Así pruebas el proyecto entero en tu casa sin depender de internet ni de otro PC.
2. **Probar la App Android (`ROL 3`) contra tu propio PC:**
   * Aunque estéis en casas distintas, tu móvil Android y tu propio PC sí están en el **mismo Wi-Fi de tu casa**.
   * Arrancas `docker compose up -d` y el `backend` en tu PC, miras tu IP local (`ipconfig` en Windows $\rightarrow$ ej. `192.168.1.45`) y pones `http://192.168.1.45:8080` en la pantalla de Login de la app móvil.
3. **¿Y el flujo de Telegram + n8n (`ROL 1 · M4`)?**
   * El nodo `Telegram Trigger` de `n8n` funciona por *polling* saliente, así que **corre en local en Docker** en el PC de ROL 1 sin abrir puertos del router ni contratar servidor, enviando los goles al backend local (`http://host.docker.internal:8080/api/v1/webhooks/voice-event`).
   * **Si queréis hacer una prueba conjunta desde 4 casas a la vez** (por ejemplo, todos conectados al mismo backend donde corre n8n): basta con que quien tenga el backend encendido lance un túnel temporal gratuito (`cloudflared tunnel --url http://localhost:8080` o `ngrok`), o conectéis los portátiles con **Tailscale** (gratis).
4. **Consejo para el día de la defensa en el instituto:**
   * Llevad el proyecto corriendo en **un portátil principal** y cread una zona Wi-Fi (**hotspot con el móvil**) para conectar ese portátil y el teléfono de la demo: muchas redes Wi-Fi de institutos bloquean la comunicación directa entre dispositivos (*AP Isolation*).
