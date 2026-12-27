interface TelegramResponse {
  ok: boolean;
  description?: string;
}

export async function sendTelegramMessage(
  message: string
): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    throw new Error("Telegram configuration is missing");
  }

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: message
    })
  });

  const data = await response.json() as TelegramResponse;

  if (!response.ok || !data.ok) {
    throw new Error(
      data.description ?? "Failed to send Telegram message"
    );
  }
}