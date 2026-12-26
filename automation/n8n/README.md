# Automatización por Voz — Telegram + n8n + IA (`M4 · KAN-25`)

> **Seguridad:** Nunca subas tokens reales (`TELEGRAM_BOT_TOKEN`, `LLM_API_KEY`, `N8N_API_KEY`) a Git. Usa `.env` en local (ya ignorado o fuera del repo).

## 1. Crear el Bot en Telegram
1. Abre `@BotFather` en Telegram y ejecuta `/newbot`.
2. Copia el token HTTP API que te devuelva.

## 2. Arrancar `n8n` en local (Docker)
1. Copia `automation/n8n/.env.example` como `automation/n8n/.env` y rellena tus claves (`CANTERAOS_API_URL=http://host.docker.internal:8082` si ejecutas Spring Boot en el puerto `8082`, o `8080` si usas el puerto por defecto).
2. Levanta `n8n`:
   ```powershell
   docker compose -f automation/n8n/docker-compose.n8n.yml --env-file automation/n8n/.env up -d
   ```
3. Abre `http://localhost:5678`.

## 3. Importar y activar el flujo
1. En `n8n`, crea un nuevo Workflow → menú **Import from File** → selecciona `automation/n8n/voice-tracker.json`.
2. Configura la credencial **Telegram API** con tu token de `@BotFather` en los nodos `Telegram Trigger`, `Descargar Audio Telegram` y `Confirmar en Telegram`.
3. Activa el interruptor **Active** del workflow (el `Telegram Trigger` funciona por *polling* saliente: no necesitas abrir puertos ni pagar servidor).
4. Envía una nota de voz al bot: *"Minuto 15, gol de falta de Álvaro"* y comprueba que responde *"Propuesta recibida..."* y que aparece en `GET /api/v1/extras/voice-events/teams/1/pending`.
