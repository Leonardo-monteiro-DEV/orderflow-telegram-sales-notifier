
export interface MarketplaceWebhookEvent {
  topic: string;
  resource: string;
  user_id: number;
  application_id: number;
  attempts: number;
  sent: string;
  received: string;
}

export interface MarketplaceOrder {
  id: string | number;
  status: string;
  total_amount: number;
  currency_id: string;
  buyer: {
    nickname?: string;
  };
  order_items: Array<{
    item: {
      title: string;
    };
    quantity: number;
  }>;
}

interface MarketplaceAdapters {
  getOrder(resource: string): Promise<MarketplaceOrder>;
  sendNotification(message: string): Promise<void>;
}

export async function processMarketplaceNotification(
  event: MarketplaceWebhookEvent,
  adapters: MarketplaceAdapters
): Promise<{ order: MarketplaceOrder; message: string }> {
  if (event.topic !== "orders_v2") {
    throw new Error("Unsupported marketplace event topic");
  }

  const resourceMatch = event.resource.match(/^\/orders\/(\d+)$/);

  if (!resourceMatch) {
    throw new Error("Invalid marketplace order resource");
  }

  const order = await adapters.getOrder(event.resource);

  if (String(order.id) !== resourceMatch[1]) {
    throw new Error("Marketplace order ID does not match the event");
  }

  const currency = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: order.currency_id
  }).format(order.total_amount);

  const itemLines = order.order_items.map(
    (entry) => `• ${entry.item.title} (x${entry.quantity})`
  );

  const message = [
    "🛒 NUEVA VENTA",
    "",
    `Pedido: #${order.id}`,
    `Cliente: ${order.buyer.nickname ?? "No informado"}`,
    "",
    ...itemLines,
    "",
    `Total: ${currency}`,
    `Estado: ${order.status}`,
    "Origen: Mercado Libre"
  ].join("\n");

  await adapters.sendNotification(message);

  return { order, message };
}
