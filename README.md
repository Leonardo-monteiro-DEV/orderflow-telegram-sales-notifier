# OrderFlow — Marketplace Sales Notification Prototype

OrderFlow is a Node.js and TypeScript backend prototype designed to process marketplace order events and prepare sales notifications for Telegram.

It demonstrates how an online seller could receive new order events, retrieve order details, process the information, and generate a notification without manually checking their marketplace dashboard.

**Project status:** Functional backend prototype with a simulated marketplace event workflow. Real Mercado Libre integration and end-to-end Telegram message delivery have not yet been verified.

## Features

- REST API built with Express and TypeScript.
- API key authentication for order submissions.
- Request validation using Zod.
- Telegram notification service.
- Marketplace event processing through an adapter-based architecture.
- Backend-generated marketplace event simulation.
- Interactive dashboard built with HTML, CSS, and JavaScript.
- Automated tests using Vitest.
- Rate limiting for the demo endpoint.
- Modular architecture separating routes, controllers, middleware, schemas, and services.

## Demo

The dashboard demonstrates the simulated marketplace sales workflow:

1. A fictional Mercado Libre order event is generated.
2. The backend receives and processes the event.
3. A simulated adapter retrieves the order details.
4. OrderFlow validates the information and generates a Telegram notification message.
5. The dashboard displays the processed order, event activity, and notification preview.

**Important:** Simulation mode does not connect to a real Mercado Libre account or send real Telegram messages.

## Technology Stack

- Node.js
- TypeScript
- Express
- Zod
- Telegram Bot API
- HTML
- CSS
- JavaScript
- Vitest

## Requirements

- Node.js 20 or newer.
- npm.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Leonardo-monteiro-DEV/orderflow-telegram-sales-notifier.git
cd orderflow-telegram-sales-notifier
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create your local environment file:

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

**Note:** Demo mode and real notification delivery are separate configurations. The demo endpoint does not send real Telegram messages.

## Running the Application

### Development

```bash
npm run dev
```

### Production

Build the application:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

Once the server is running, open:

```text
http://localhost:3000
```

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

Generates a fictional `orders_v2` marketplace event, processes a sample order through the backend, and returns a Telegram notification preview.

The simulation endpoint is rate-limited to five requests per minute per IP address.

This endpoint does not connect to Mercado Libre or send real Telegram messages.

### Create an Order

`POST /api/orders`

Required headers:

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

Allowed order statuses:

- `paid`
- `pending`
- `cancelled`

Expected responses:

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

Run TypeScript validation:

```bash
npm run typecheck
```

Build the production application:

```bash
npm run build
```

The project currently includes nine automated tests covering:

- Telegram service behavior.
- Successful and failed notification scenarios.
- Order controller responses.
- Order validation and authentication behavior.
- Marketplace event processing.
- Unsupported event topics.
- Invalid order references.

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
├── package-lock.json
├── package.json
└── tsconfig.json
```

## Current Limitations

The following integrations and features are not yet implemented or verified:

- Real Mercado Libre webhook integration.
- Marketplace OAuth authorization.
- Public HTTPS webhook deployment.
- Real order retrieval through the Mercado Libre API.
- Webhook authenticity verification.
- End-to-end Telegram message delivery.
- Persistent order storage using a database.
- Persistent dashboard activity across sessions.
- Production deployment.

The current dashboard displays activity generated during the browser session.

## Project Goal

OrderFlow is designed to demonstrate the backend architecture behind a marketplace sales notification system.

The intended production workflow is:

1. A marketplace generates a new order event.
2. OrderFlow receives the event through a webhook.
3. The backend retrieves and validates the order details.
4. The system processes the sale.
5. A notification is delivered to the seller through Telegram.

The current prototype implements and tests the internal processing workflow using simulated marketplace events and notification previews.

It provides a foundation for future integrations with real marketplace and messaging services.
