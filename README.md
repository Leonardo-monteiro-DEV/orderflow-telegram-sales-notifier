# Telegram Sales Notifier API

A REST API built with Node.js, TypeScript, and Express that validates incoming orders and sends notifications to Telegram.

## Features

- Receives orders through an HTTP endpoint.
- Validates request data using Zod.
- Protects the endpoint with an API key.
- Sends order notifications through the Telegram Bot API.
- Returns an error if Telegram notification delivery fails.
- Includes automated tests with Vitest.

## Requirements

- Node.js 20 or newer.
- npm.
- A Telegram bot token and chat ID for real notifications.

## Installation

```bash
git clone YOUR_REPOSITORY_URL
cd telegram-sales-notifier
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Configure the variables in `.env`:

```env
API_KEY=your_private_api_key
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id
```

Never commit your `.env` file or share your credentials.

## Development

```bash
npm run dev
```

The API runs at `http://localhost:3000`.

## API

### Health check

`GET /`

Returns the API status.

### Create order

`POST /api/orders`

Required header:

```http
Content-Type: application/json
x-api-key: your_private_api_key
```

Example request:

```json
{
  "orderId": "1042",
  "customer": "Juan Pérez",
  "product": "Auriculares Bluetooth",
  "total": 35000,
  "status": "paid"
}
```

Allowed statuses: `paid`, `pending`, `cancelled`.

Successful response: `201 Created`, returned only after Telegram accepts the notification.

Invalid order data: `400 Bad Request`.

Missing or invalid API key: `401 Unauthorized`.

Telegram notification failure: `502 Bad Gateway`.

Unknown route: `404 Not Found`.

## Tests and build

Run the automated tests:

```bash
npm test
```

Check TypeScript:

```bash
npm run typecheck
```

Build the project:

```bash
npm run build
```

Run the production build:

```bash
npm start
```

## Project structure

```text
src/
  controllers/
  middleware/
  routes/
  schemas/
  services/
  app.ts
  server.ts
test/
```

## Notes

This project sends notifications but does not store orders in a database.

The automated Telegram service tests mock the external API. Real message delivery requires valid Telegram credentials and a working bot.

## License

MIT
