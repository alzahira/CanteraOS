# ⚽ CanteraOS — Resumen Ejecutivo y Visión del Proyecto

**Proyecto de Fin de Ciclo Formativo de Grado Superior en Desarrollo de Aplicaciones Multiplataforma (DAM)**  
**Equipo de desarrollo:** 4 integrantes (`ROL 1 · Javier Jaenes Molina`: Núcleo M0 + Extras IA M4 · `ROL 2 · Mario Villa Carro`: El Banquillo M1 · `ROL 3 · Marco Barbero Gómez`: La Grada Móvil M3 · `ROL 4 · Javier Samaniego Rodríguez`: El Despacho M2 + QA).

---

## 1. El Problema Real del Fútbol Base

La gestión diaria de un club de fútbol base amateur o semiprofesional suele depender de herramientas desconectadas que generan fricción constante entre directiva, cuerpo técnico y familias:

* **Caos en grupos de WhatsApp:** Horarios de partidos, convocatorias, ubicaciones de campos rivales y cambios de última hora se pierden entre decenas de mensajes. El entrenador invierte tiempo persiguiendo confirmaciones de asistencia una a una.
* **Gestión administrativa manual:** La directiva controla cuotas mensuales, plantillas y patrocinadores en hojas de cálculo dispersas o papel.
* **Sobrecarga del entrenador:** Además de preparar entrenamientos, debe pasar lista, diseñar carteles semanales para redes sociales y redactar actas internas tras cada encuentro.

---

## 2. La Solución: Ecosistema CanteraOS

**CanteraOS** es una plataforma integral (**Web de Gestión + App Móvil + Automatización con IA**) que centraliza la operativa semanal del club en un único servidor, conectando en tiempo real a los tres perfiles principales:

| Entorno | Plataforma | Usuarios | Función Principal |
| :--- | :--- | :--- | :--- |
| **🏢 El Despacho** | Panel Web (React) | **Directiva** | Gestión de equipos y plantillas, control manual de cuotas mensuales y administración de patrocinadores. |
| **📋 El Banquillo** | Panel Web (React) | **Entrenadores** | Creación de partidos y entrenamientos, publicación de convocatorias, control de confirmaciones, pizarra táctica *drag & drop*, pase de lista, actas y tablón de anuncios. |
| **📱 La Grada** | App Móvil (Android) | **Familias y Jugadores** | Consulta de convocatorias, confirmación de asistencia en 1 clic, ruta GPS al campo, tablón oficial, estado de cuotas, marcador en directo y cromo digital del jugador. |

---

## 3. Alcance Comprometido (Entrega de 4 Semanas)

El objetivo del proyecto es entregar una **demo funcional integrada de extremo a extremo** capaz de simular la semana completa de un equipo ante el tribunal de DAM:

* **Incluido en el alcance:**
  * Autenticación y control de acceso estricto por rol (`DIRECTIVA`, `ENTRENADOR`, `FAMILIA`) con aislamiento de datos de menores.
  * Flujo completo de convocatorias y confirmaciones web $\leftrightarrow$ móvil.
  * Gestión manual de cuotas mensuales desde *El Despacho* y consulta desde *La Grada* (**Stripe queda excluido** de esta versión).
  * **🎙️ Marcador por Voz (IA):** Envío de nota de voz por Telegram durante el partido $\rightarrow$ transcripción y extracción estructurada en n8n $\rightarrow$ confirmación del entrenador $\rightarrow$ actualización del marcador en la app móvil.
  * **🏆 Cromos Gamificados (Estilo FIFA):** Cálculo automático de nivel (*Bronce*, *Plata*, *Oro*) según asistencia real y puntos de valores deportivos (*Juego Limpio* y *Compañerismo*).
  * **🎨 Cartelería Automática:** Generación descargable en PNG con escudos, horario, patrocinador y alineación titular.
  * Requisitos técnicos de desarrollo móvil (RA02): persistencia local *offline*, uso de sensor GPS, escáner inalámbrico Bluetooth Low Energy (BLE) y despliegue en dispositivo Android real (`.apk`).

---

## 4. Stack Tecnológico

* **Backend (Núcleo y API REST):** Java 21 + Spring Boot 3 + Spring Security (JWT) + Flyway.
* **Base de Datos:** PostgreSQL 16.
* **Frontend Web (El Despacho y El Banquillo):** React + TypeScript + Vite + Tailwind CSS.
* **Frontend Móvil (La Grada):** React Native + TypeScript (compilado a Android APK).
* **Automatización e Inteligencia Artificial:** n8n + Bot de Telegram + API de transcripción/LLM (Whisper / Groq / Gemini).
* **Infraestructura y DevOps:** Docker, Docker Compose y GitHub Actions.

---

## 5. Guion de la Demo ante el Tribunal (La Semana de un Equipo)

Escenario unificado sobre el club **CD Encinar** y su equipo **Infantil A** (Temporada 2026/27):

1. **Directiva (`El Despacho` — Marta Ruiz):** Da de alta o gestiona al jugador *Álvaro Martín* (dorsal 9) en el *Infantil A*, lo vincula a la cuenta de su familia (*Laura Martín*, `familia1@cantera.es`) y emite la cuota mensual (`35 €`).
2. **Entrenador (`El Banquillo` — Javier Molina):** Publica la convocatoria del partido del sábado contra el *Atlético Norte* en el *Campo Municipal* (con coordenadas GPS) y descarga el cartel promocional generado automáticamente.
3. **Familia (`La Grada` - Android — Laura Martín):** Recibe el aviso, abre la ruta al campo con el GPS del móvil y confirma asistencia pulsando **"Asistiré"**.
4. **En Vivo (`Telegram + IA + Móvil`):** El entrenador envía un audio cantando un gol (*"Minuto 15, gol de Álvaro"*), revisa y confirma la propuesta en su panel y el marcador sube al instante en el móvil de la familia.
5. **Post-Partido (`Acta y Cromo`):** El entrenador pasa lista, cierra el acta y suma puntos de compañerismo y juego limpio; la familia ve evolucionar el cromo digital de su hijo (de *Plata* a *Oro*) y consulta su cuota marcada como pagada por la directiva.