# OrderFlow — Marketplace Sales Notification Prototype

OrderFlow is a Node.js and TypeScript prototype designed to process marketplace order events and prepare sales notifications for Telegram.

The goal is to help online sellers stay informed about new orders without constantly checking their marketplace dashboard.

**Project status:** Functional backend prototype with a simulated marketplace event flow. Real Mercado Libre integration and end-to-end Telegram delivery are not yet verified.

## Features

- REST API built with Express and TypeScript.
- API key authentication for order submissions.
- Request validation using Zod.
- Telegram notification service.
- Marketplace event processing through an adapter-based architecture.
- Backend-generated marketplace event simulation.
- Interactive dashboard built with HTML, CSS, and JavaScript.
- Automated tests using Vitest.
- Demo endpoint rate limiting.

## Demo

The dashboard demonstrates the complete simulated processing flow:

1. A fictional Mercado Libre order event is generated.
2. The backend receives and validates the event.
3. A simulated adapter retrieves the order details.
4. OrderFlow generates the Telegram notification message.
5. The dashboard displays the processed order and message preview.

No real marketplace account or Telegram message is used in simulation mode.

## Technology Stack

- Node.js
- TypeScript
- Express
- Zod
- Telegram Bot API
- HTML, CSS, JavaScript
- Vitest

## Requirements

- Node.js 20 or newer.
- npm.

## Installation

### Requirements

- Node.js 20 or newer.
- npm.

### Clone the repository

```bash
git clone https://github.com/Leonardo-monteiro-DEV/orderflow-telegram-sales-notifier.git
cd orderflow-telegram-sales-notifier
npm install
```

### Configure environment variables

Create your environment file:

```bash
cp .env.example .env
```

For local demo mode, configure:

```env
API_KEY=your_private_api_key
DEMO_MODE=true
```

Demo mode uses simulated marketplace events and does not require Telegram credentials.

For real Telegram notification delivery, configure:

```env
API_KEY=your_private_api_key
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id
DEMO_MODE=false
```

Never commit your `.env` file or expose your credentials.

**Important:** Demo mode and real notification delivery are separate configurations. The demo endpoint does not send real Telegram messages.

## Running the Application

For development:

```bash
npm run dev
```

For production:

```bash
npm run build
npm start
```

Open the dashboard at:

`http://localhost:3000`

Health check:

`GET /health`

## API Endpoints

### Health Check

`GET /health`

Returns the application status.

### Simulate a Marketplace Sale

`POST /api/demo/simulate-sale`

Requires:

```env
DEMO_MODE=true
```

Generates a fictional `orders_v2` marketplace event, processes a sample order, and returns a Telegram message preview.

The simulation endpoint is rate-limited to five requests per minute per IP.

**Important:** This endpoint does not connect to Mercado Libre or send real Telegram messages.

### Create an Order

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
  "customer": "John Smith",
  "product": "Wireless Headphones",
  "total": 35000,
  "status": "paid"
}
```

Allowed statuses:

- `paid`
- `pending`
- `cancelled`

Responses:

| Status | Description |
|---|---|
| 201 | Order received and Telegram notification accepted |
| 400 | Invalid order data |
| 401 | Missing or invalid API key |
| 502 | Telegram notification failed |
| 404 | Unknown route |

Real notification delivery requires valid Telegram credentials and a working bot.

## Testing

Run automated tests:

```bash
npm test
```

TypeScript validation:

```bash
npm run typecheck
```

Build:

```bash
npm run build
```

The project currently includes nine automated tests covering Telegram service behavior, order controller responses, and marketplace event processing.

## Project Structure

```text
orderflow-telegram-sales-notifier/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   ├── app.ts
│   └── server.ts
├── test/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── tsconfig.json
```

## Current Limitations

- Real Mercado Libre webhook integration is not implemented.
- Marketplace OAuth authorization is not implemented.
- Real Telegram message delivery has not been verified end to end.
- Orders are not persisted in a database.
- Dashboard activity is maintained only during the browser session.

## Project Goal

OrderFlow is intended to become an integration that detects new marketplace sales, retrieves their order details, and automatically notifies sellers through Telegram.

This repository demonstrates the backend architecture, processing logic, API validation, automated tests, and simulated event workflow required for that goal.
