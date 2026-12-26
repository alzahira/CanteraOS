# 🏢 Playbook Módulo M2 — El Despacho (Directiva, Cuotas Manuales y QA Seguridad)

> **Rol:** **ROL 4 · Javier Samaniego Rodríguez** (`@Jxvi07`) — *(Desarrollador de El Despacho + Liderazgo QA, Seguridad y Defensa)*.  
> **Rama Git:** `feat/despacho`.  
> **Carpetas de Propiedad Exclusiva:**  
> `backend/.../despacho/**`, `backend/.../db/migration/V20261210_03*`, `web/src/modules/despacho/**`.

---

## 1. Qué hay que montar

### A. Base de Datos y Backend (`backend/.../despacho`)
1. **Migración `V20261210_0300__despacho_tables.sql`:**
   * Tablas `fees` y `sponsors` según `Documentos/03_base_de_datos_y_contratos_de_api.md`.
   * Seed inicial coherente con la demo:
     * Cuotas mensuales (`35.00 €`) de octubre `2026` para el `Infantil A`: primeras 8 en estado `PAGADA` (`EFECTIVO`/`TRANSFERENCIA`) y 4 en `PENDIENTE`, asegurando que **Álvaro Martín (`player_id=9`)** tenga la cuota de octubre `PENDIENTE` (y opcionalmente septiembre `PAGADA` para coincidir con `LaGrada`).
     * 3 patrocinadores activos: `"Deportes Encinar"`, `"Panadería La Espiga"` y `"Clínica Norte"`.
2. **Endpoints REST bajo `/api/v1/despacho`:**
   * `GET /teams/{teamId}/players` (`DIRECTIVA`, `ENTRENADOR`) — lista plantilla del equipo.
   * `POST /players` y `PUT /players/{playerId}` (`DIRECTIVA`) — alta/edición de jugador, dorsal, posición y vinculación con `parentUserId` (verificando que ambos pertenecen al mismo `clubId`).
   * `GET /fees?teamId=1&status=...` (`DIRECTIVA`) — listado filtrable de cuotas del club.
   * `POST /fees/generate` (`DIRECTIVA`) — emite una cuota mensual para todos los jugadores del equipo indicado (evitando duplicar el mismo concepto en el mismo jugador).
   * `GET /fees/my-player` (`FAMILIA`) — deduce `playerId` desde `authenticatedUser.id` (nunca desde un parámetro libre del cliente) y devuelve únicamente las cuotas de su hijo.
   * `PATCH /fees/{feeId}/mark-paid` (`DIRECTIVA`) — marca como `PAGADA` guardando `paymentMethod` (`EFECTIVO` o `TRANSFERENCIA`), `paidAt = now()` y `notes`.
   * `GET /sponsors/active` (`DIRECTIVA`, `ENTRENADOR`, `FAMILIA`).
   * `POST /sponsors`, `PUT /sponsors/{sponsorId}`, `DELETE /sponsors/{sponsorId}` (`DIRECTIVA`).

### B. Frontend Web (`web/src/modules/despacho`)
Migrar y evolucionar desde `Frontend_Web/CanteraOS-main/src/features/cantera/cantera-app.tsx`:
1. **`CuotasPage.tsx`:** Resumen dinámico (pagadas, pendientes, total recaudado), filtros (`Todas`, `Pagadas`, `Pendientes`), buscador por jugador, botón **"Emitir cuotas del mes"** (modal con concepto, importe, fecha vencimiento) y modal **"Registrar cobro"** que permita elegir `EFECTIVO` o `TRANSFERENCIA` y notas opcionales.
2. **`PlantillasPage.tsx`:** Listado del `Infantil A` con botón **"Nuevo jugador"** y **"Editar"** para asignar dorsal, posición y cuenta familiar (`familia1@cantera.es`, etc.).
3. **`PatrocinadoresPage.tsx`:** Listado con estado activo/inactivo, vista previa de logotipo (`logoUrl`), enlace web y formulario CRUD de alta/edición.

### C. Bloque transversal de QA / Seguridad (Semana 4)
* Colección de pruebas automatizadas (`MockMvc` / JUnit) o script Postman verificando **T-01**: un usuario `FAMILIA` intentando consultar/modificar rutas de otro jugador o rutas de `DIRECTIVA`/`ENTRENADOR` recibe siempre `403 Forbidden`.

---

## 2. Cómo montarlo (Paso a Paso)

1. Esperar a **Hito H0** (`M0` en `main`) y crear rama `feat/despacho`.
2. Crear `V20261210_0300__despacho_tables.sql` con `fees`, `sponsors` y el seed de octubre/septiembre.
3. Implementar `despacho/dto/` (Java `record`), servicios (validando pertenencia al `clubId` del usuario autenticado) y controladores.
4. Verificar **sin Stripe**: comprobar que `mark-paid` rechaza métodos distintos de `EFECTIVO` / `TRANSFERENCIA`.
5. Construir `web/src/modules/despacho/` reutilizando las clases CSS de `styles.css` y `Dialog`/`Button` de `M0`, conectando a `/api/v1/despacho/**`.
6. Escribir tests JUnit/MockMvc para emisión masiva, cobro manual y aislamiento de `FAMILIA` (`403`).

---

## 3. Cuándo y cómo conecta con los demás módulos

| Conexión | Cuándo | Qué ocurre exactamente |
| :--- | :--- | :--- |
| **M0 $\rightarrow$ M2** | **Día 2 (H0)** | M2 utiliza `Club`, `Team`, `Player`, `User`, `SecurityUtils` y el shell web con ruta `/despacho`. |
| **M2 $\rightarrow$ M1** | **Inicio S2 (H1)** | Los jugadores dados de alta por M2 en `PlantillasPage` aparecen disponibles para las convocatorias de M1. |
| **M2 $\rightarrow$ M3 (Móvil)** | **S2 (H1–H2)** | M3 lee `GET /api/v1/despacho/fees/my-player` y `GET /api/v1/despacho/sponsors/active`. Cuando M2 marca pagada la cuota de *Álvaro Martín* en Web, M3 debe ver el cambio a `PAGADA` al recargar. |
| **M2 $\rightarrow$ M4 (Cartelería)** | **S3 (H3)** | M4 consume `GET /api/v1/despacho/sponsors/active` (o su servicio) para pintar el logotipo del patrocinador activo en el cartel PNG. |

---

## 4. `AGENTS.md` y Guardarraíles de M2

```markdown
### Reglas específicas M2 (El Despacho)
- Ámbito exclusivo: `backend/.../despacho/**`, `V20261210_03*`, `web/src/modules/despacho/**`.
- ALCANCE CERRADO: Prohibido integrar Stripe, Redsys, PayPal o webhooks de pago. Todo cobro es manual (`EFECTIVO` o `TRANSFERENCIA`).
- En `GET /api/v1/despacho/fees/my-player`, prohibido aceptar `?playerId=...`; deducir siempre el jugador a partir de `authenticatedUser.id` (`players.parent_user_id`).
- Toda operación de `DIRECTIVA` debe validar que el recurso (`team`, `player`, `fee`, `sponsor`) pertenece al mismo `clubId` que el usuario autenticado.
- No modificar archivos de `banquillo/`, `extras/`, `club/` ni `auth/`.
```

---

## 5. Prompt Listo para Copiar y Pegar

```text
Actúa como un desarrollador senior especialista en Spring Boot 3 (Java 21) y React + TypeScript.
Estás ejecutando el módulo M2 (El Despacho — Directiva, Tesorería Manual y Patrocinadores) de "CanteraOS".

FUENTES DE VERDAD DEL REPO:
- Contratos y esquema: `Documentos/03_base_de_datos_y_contratos_de_api.md` (Sección 3.3)
- Diseño visual de referencia: `Frontend_Web/CanteraOS-main/src/features/cantera/cantera-app.tsx`

TUS CARPETAS EXCLUSIVAS (NO MODIFIQUES NADA FUERA):
- `backend/src/main/resources/db/migration/V20261210_0300__despacho_tables.sql`
- `backend/src/main/java/com/canteraos/despacho/**`
- `web/src/modules/despacho/**`

GUARDARRAÍLES OBLIGATORIOS:
1. PROHIBIDO implementar Stripe o cualquier pasarela de pago. Solo cobros manuales (`EFECTIVO`, `TRANSFERENCIA`).
2. Usa Java `record` para todos los DTOs en `despacho/dto/`. Nunca expongas `@Entity`.
3. `GET /api/v1/despacho/fees/my-player` solo puede ejecutarse con rol `FAMILIA` y debe buscar los jugadores donde `parent_user_id == authenticatedUser.id` (devolviendo 403 o filtrando estrictamente, nunca aceptando un `playerId` ajeno).
4. En `POST /api/v1/despacho/fees/generate`, genera cuotas en estado `PENDIENTE` para todos los jugadores del `teamId` sin duplicar concepto/jugador.
5. En el seed `V20261210_0300__despacho_tables.sql`, asegúrate de que `Álvaro Martín (player_id=9)` tiene su cuota de octubre 2026 en estado `PENDIENTE` (35.00 €) y septiembre 2026 en `PAGADA`, y crea al menos 3 patrocinadores activos (`Deportes Encinar`, `Panadería La Espiga`, `Clínica Norte`).
6. En `web/src/modules/despacho/`, implementa `CuotasPage` (resumen, filtros, búsqueda, emisión masiva y modal de cobro con método EFECTIVO/TRANSFERENCIA), `PlantillasPage` (CRUD de jugadores y vinculación con tutor) y `PatrocinadoresPage` (CRUD con vista previa de logo).
7. Incluye tests `MockMvc` que verifiquen el `403 Forbidden` cuando una familia intenta acceder a endpoints de directiva.
8. Entrega código completo y funcional sin `// TODO`.
```
