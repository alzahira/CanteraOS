# CanteraOS — Reglas Globales del Monorepo

## Contexto y Fuente de Verdad
- Proyecto: CanteraOS (Club CD Encinar · Infantil A · Temporada 2026/27 · Equipo de 4 personas: Javier Jaenes Molina, Mario Villa Carro, Marco Barbero Gómez y Javier Samaniego Rodríguez).
- Contratos oficiales: `Documentos/03_base_de_datos_y_contratos_de_api.md`.
- Diseño visual de referencia Web: `Frontend_Web/CanteraOS-main`.
- Diseño visual de referencia Móvil: `Frontend_App/CanteraOS_App`.

## Guardarraíles Obligatorios (Zero-Violation)
1. **Propiedad estricta de carpetas:** Cada rol (`ROL 1 Javier Jaenes: M0+M4`, `ROL 2 Mario Villa: M1`, `ROL 3 Marco Barbero: M3`, `ROL 4 Javier Samaniego: M2+QA`) solo crea y modifica archivos dentro de las carpetas asignadas a su módulo. Si necesita un cambio en otro módulo o en los contratos, se detiene y lo solicita antes de editar fuera de su ámbito.
2. **Migraciones Flyway:** Formato obligatorio `VYYYYMMDD_HHMM__modulo_descripcion.sql`. Prohibido usar `V2__`, `V3__`, etc. Prohibido editar migraciones ya fusionadas en `main`.
3. **Java `record` en API:** Prohibido devolver o recibir entidades JPA (`@Entity`) en controladores REST. Todo DTO de entrada/salida es un `record` en `<modulo>/dto/`.
4. **Seguridad y protección de menores:** Todo endpoint con rol `FAMILIA` debe extraer `authenticatedUser.id` del JWT y verificar `player.parentUser.id.equals(userId)`. Si no coincide, lanzar `403 Forbidden`. Nunca confiar en un `playerId` pasado por query/body sin validarlo.
5. **Alcance cerrado:** Prohibido implementar pasarelas de pago (Stripe/Redsys). Las cuotas son estrictamente de registro manual (`EFECTIVO` / `TRANSFERENCIA`).
6. **Sin placeholders:** Prohibido entregar `// TODO`, funciones vacías o datos hardcodeados en endpoints reales de producción.
7. **Estabilidad de contratos:** Ninguna ruta ni campo JSON definido en `Documentos/03_base_de_datos_y_contratos_de_api.md` puede renombrarse unilateralmente.
