# 📱 Playbook Módulo M3 — La Grada (App Móvil Android + Fachada Offline + Evidencias 5.2 DAM)

> **Rol:** **ROL 3 · Marco Barbero Gómez** (`@MarcoBarberoG`) — *(Desarrollador Móvil Android React Native + Evidencias 5.2 DAM · ROL 4 puede apoyarle en `backend/.../grada` si prioriza el APK)*.  
> **Rama Git:** `feat/mobile-grada`.  
> **Carpetas de Propiedad Exclusiva:**  
> `mobile/**` (completo), `backend/.../grada/**`.

---

## 1. Qué hay que montar

### A. Backend Fachada (`backend/.../grada`)
* **`GET /api/v1/grada/sync`** (`FAMILIA`) — deduce `teamId` y `playerId` del JWT (verificando `parent_user_id`), y devuelve en un solo JSON `GradaSyncResponse` (`record`):
  * `nextCallup`
  * `announcements`
  * `myFees`
  * `myCard`
  * `activeSponsors`
  * `syncedAt`
* *Nota:* Si algún módulo (`M1`, `M2`, `M4`) aún no se ha fusionado en `main` durante la Semana 1, `GradaController` puede empezar devolviendo los datos de `M0`/`M1` o integrarse por fases en `H1`–`H2`.

### B. App Móvil Android (`mobile/` en React Native + TypeScript)
> **Importante:** `Frontend_App/CanteraOS_App` es solo una maqueta visual de referencia (web 390px). El código entregable **debe construirse en React Native** dentro de `mobile/` para generar la `.apk` real en Android y cumplir el apartado **5.2 (RA02)** de DAM.

1. **Arquitectura por capas (Criterio 5.2.a):**
   * `mobile/src/models/`: Tipos/interfaces estrictas `User`, `Callup`, `Announcement`, `Fee`, `Scoreboard`, `PlayerCard`, `Sponsor`, `BleDevice`.
   * `mobile/src/services/`:
     * `apiClient.ts` **(5.2.e):** Cliente HTTP/HTTPS con `Authorization: Bearer <token>` y **URL base configurable** en el Login (ej. `http://192.168.1.X:8080`) persistida en `AsyncStorage` para pruebas en móvil físico.
     * `storageService.ts` **(5.2.f):** Persistencia offline en `AsyncStorage` del payload de `/api/v1/grada/sync` + estado local de lectura de avisos.
     * `locationService.ts` **(5.2.d):** Solicita permisos GPS en tiempo de ejecución (`ACCESS_FINE_LOCATION`), lee la posición real del dispositivo, calcula la distancia en km al campo (`Haversine`) y abre Google Maps (`geo:lat,lng?q=...`), manejando tanto permiso concedido como denegado.
     * `bleService.ts` **(5.2.c):** Solicita permisos Bluetooth en Android 12+ (`BLUETOOTH_SCAN`, `BLUETOOTH_CONNECT`, `ACCESS_FINE_LOCATION`) y escanea dispositivos BLE cercanos mostrando nombre, ID y potencia de señal (`RSSI`).
   * `mobile/src/navigation/`: `AuthStack` (`LoginScreen`) + `BottomTabNavigator` con las 4 pestañas principales de `Frontend_App/CanteraOS_App` (`Inicio`, `Avisos`, `Cuotas`, `Perfil`) y navegación a `MatchLiveScreen` y `PlayerCardScreen`.
2. **Pantallas (`mobile/src/screens/` — Criterio 5.2.b):**
   * `LoginScreen`: Email, contraseña, campo desplegable o visible de `"Servidor API (IP local)"`, guardado seguro de sesión.
   * `HomeScreen` (**Inicio**): `OfflineBanner` si no hay red, tarjeta del próximo partido con distancia GPS y botón **"Cómo llegar"**, botones **"Asistiré" / "No asistiré"** con **modal/alerta de confirmación** antes de enviar `POST /api/v1/banquillo/callups/{id}/respond`, acceso rápido al marcador en directo, anuncio destacado y **`SponsorFooter`** con patrocinador activo.
   * `AnnouncementsScreen` (**Avisos**): Lista de avisos con badge de no leídos.
   * `FeesScreen` (**Cuotas**): Lista de cuotas (`PAGADA` / `PENDIENTE`) con nota informativa de cobro manual en *El Despacho*.
   * `ProfileScreen` (**Perfil**): Ficha del jugador (`Álvaro Martín`, `Dorsal 9`, `Infantil A`), botón **"Ver mi cromo"**, sección **Herramientas / Escáner BLE del Club** (lista de dispositivos detectados con RSSI), ajuste de URL API y botón **Cerrar sesión**.
   * `MatchLiveScreen` (**Marcador en directo**): Polling cada 5–10 s a `GET /api/v1/extras/scoreboard/teams/{teamId}/active` y cronología de goles.
   * `PlayerCardScreen` (**Mi Cromo**): Cromo visual estilo FIFA (`BRONCE` / `PLATA` / `ORO`) con barras de Asistencia, Juego limpio y Compañerismo desde `GET /api/v1/extras/cards/my-player`.
3. **Configuración Android y Despliegue (`mobile/android/` — Criterios 5.2.g–j):**
   * `AndroidManifest.xml` con permisos declarados (`INTERNET`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `BLUETOOTH_SCAN`, `BLUETOOTH_CONNECT`) + `usesCleartextTraffic="true"` para demos por HTTP en red local.
   * Compilación Gradle (`./gradlew assembleRelease` o `assembleDebug`) generando `CanteraOS.apk` instalada y probada en smartphone Android real.

---

## 2. Cómo montarlo (Paso a Paso)

1. Inicializar proyecto React Native (`npx @react-native-community/cli init` o Expo Dev Client / Prebuild con módulos nativos para BLE y GPS — **no Expo Go puro si bloquea BLE nativo**).
2. Configurar permisos en `AndroidManifest.xml` y probar en emulador Android que arranca sin errores (**5.2.g**).
3. Crear `models/` y `storageService.ts` + `apiClient.ts` usando inicialmente mocks con los JSON exactos de `03_base_de_datos_y_contratos_de_api.md` para no esperar al resto del equipo.
4. Maquetar las 4 pestañas y 2 subvistas siguiendo exactamente la estética verde pizarra/crema de `Frontend_App/CanteraOS_App/src/components/grada/LaGrada.tsx`.
5. Implementar `locationService.ts` (GPS real) y `bleService.ts` (`react-native-ble-plx`) y verificar ambos en **teléfono Android físico** (el emulador no suele tener Bluetooth real).
6. Conectar al backend real en Docker/Spring Boot en **Hito H2**, compilar `CanteraOS.apk` y recopilar capturas/vídeos para la rúbrica 5.2.

---

## 3. Cuándo y cómo conecta con los demás módulos

| Conexión | Cuándo | Qué ocurre / Qué haces mientras tanto |
| :--- | :--- | :--- |
| **M0 $\rightarrow$ M3** | **Día 2 (H0)** | Conectas `LoginScreen` contra `POST /api/v1/auth/login` real de M0 usando la IP de tu PC en red local (`http://192.168.X.X:8080`). |
| **M1 $\rightarrow$ M3** | **S1 (Mock) $\rightarrow$ S2 (Real, H1–H2)** | En S1 mockeas `next-callup` y `announcements`; en S2 conectas a los endpoints de M1 y pruebas `T-02` (confirmar *"Asistiré"* en Android y verlo en Web). |
| **M2 $\rightarrow$ M3** | **S2 (H1–H2)** | Conectas `FeesScreen` y `SponsorFooter` a `GET /despacho/fees/my-player` y `GET /despacho/sponsors/active`; pruebas `T-03` (cuota marcada `PAGADA` en Web). |
| **M4 $\rightarrow$ M3** | **S2–S3 (H2–H3)** | Conectas `MatchLiveScreen` (`/extras/scoreboard/...`) y `PlayerCardScreen` (`/extras/cards/my-player`) para ver subir goles por voz en directo y la evolución del cromo. |
| **M3 (`backend/.../grada`)** | **S2 (H2)** | Una vez M1, M2 y M4 estén en `main`, implementas `GET /api/v1/grada/sync` inyectando sus servicios para tener caché offline completa en 1 llamada. |

---

## 4. `AGENTS.md` y Guardarraíles de M3

```markdown
### Reglas específicas M3 (La Grada)
- Ámbito exclusivo: `mobile/**` y `backend/.../grada/**`.
- PROHIBIDO entregar una web envuelta en WebView como solución final si impide cumplir BLE/GPS nativos; debe ser React Native compilable a `.apk` Android.
- En `apiClient.ts`, nunca hardcodear `localhost` ni una IP fija sin permitir editarla en la UI de Login (en Android físico `localhost` apunta al propio teléfono, no al PC).
- Toda llamada de `FAMILIA` debe enviar `Authorization: Bearer <token>`.
- Manejar siempre el caso **permiso denegado** tanto en GPS (`locationService`) como en Bluetooth (`bleService`) mostrando un mensaje claro sin cerrar la app (`crash`).
- En modo sin conexión (sin Wi-Fi ni datos), `HomeScreen`, `AnnouncementsScreen`, `FeesScreen` y `PlayerCardScreen` deben seguir mostrando el último estado guardado en `AsyncStorage` junto al `OfflineBanner`.
- No modificar archivos de `web/`, `auth/`, `club/`, `banquillo/`, `despacho/` ni `extras/`.
```

---

## 5. Prompt Listo para Copiar y Pegar

```text
Actúa como un desarrollador senior especialista en React Native (TypeScript), Android nativo y Spring Boot 3.
Estás ejecutando el módulo M3 (La Grada — App Móvil Android + Fachada Offline) de "CanteraOS".

FUENTES DE VERDAD DEL REPO:
- Contratos y esquema: `Documentos/03_base_de_datos_y_contratos_de_api.md` (Secciones 3.1–3.5)
- Diseño visual y flujo de pantallas de referencia: `Frontend_App/CanteraOS_App/src/components/grada/LaGrada.tsx` y `styles.css`
- Evidencias técnicas obligatorias (RA02): `Documentos/04_prompts_para_agentes_ia_y_r_brica_dam.md` (Sección 3.A)

TUS CARPETAS EXCLUSIVAS (NO MODIFIQUES NADA FUERA):
- `mobile/**`
- `backend/src/main/java/com/canteraos/grada/**`

GUARDARRAÍLES OBLIGATORIOS:
1. Estructura limpia en `mobile/src/` dividida en `models/`, `services/`, `navigation/`, `screens/` y `components/`.
2. Usa como guía visual exacta la paleta verde pizarra/crema y las 4 pestañas inferiores de `LaGrada.tsx` (`Inicio`, `Avisos`, `Cuotas`, `Perfil`) más las vistas `MatchLiveScreen` y `PlayerCardScreen`.
3. En `LoginScreen`, incluye un campo editable para la URL base de la API (persistido en `AsyncStorage`) para poder apuntar a la IP local del servidor desde un móvil físico.
4. Implementa `storageService.ts` con `AsyncStorage` y muestra el componente `OfflineBanner` ("Modo sin conexión") cuando falle la red, sirviendo los últimos datos guardados de `/api/v1/grada/sync`.
5. Implementa `locationService.ts` solicitando permiso de ubicación en tiempo de ejecución, leyendo coordenadas reales, calculando la distancia al campo y abriendo Google Maps; maneja explícitamente permiso concedido y denegado.
6. Implementa `bleService.ts` (`react-native-ble-plx`) dentro de `PerfilScreen`, solicitando permisos Bluetooth de Android y listando dispositivos BLE cercanos con nombre y RSSI.
7. Al pulsar "Asistiré" o "No asistiré" en `HomeScreen`, muestra una alerta/modal de confirmación (`Alert.alert`) antes de llamar a `POST /api/v1/banquillo/callups/{callupId}/respond`.
8. Incluye `SponsorFooter` con el patrocinador activo y polling periódico en `MatchLiveScreen`.
9. En `backend/.../grada/`, implementa `GET /api/v1/grada/sync` con DTO `record` verificando `FAMILIA` y `parent_user_id`.
10. Entrega código completo y compilable sin `// TODO`.
```
