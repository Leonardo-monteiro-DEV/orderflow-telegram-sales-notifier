import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { sendTelegramMessage } from "../src/services/telegram.service.js";

describe("sendTelegramMessage", () => {
  beforeEach(() => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "test-token");
    vi.stubEnv("TELEGRAM_CHAT_ID", "123456");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: true })
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("sends a message successfully", async () => {
    await sendTelegramMessage("New order received");

    expect(fetch).toHaveBeenCalledWith(
      "https://api.telegram.org/bottest-token/sendMessage",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: "123456",
          text: "New order received"
        })
      }
    );
  });

  it("throws an error when Telegram rejects the message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          ok: false,
          description: "Chat not found"
        })
      })
    );

    await expect(
      sendTelegramMessage("Test message")
    ).rejects.toThrow("Chat not found");
  });

  it("throws an error when Telegram configuration is missing", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "");

    await expect(
      sendTelegramMessage("Test message")
    ).rejects.toThrow("Telegram configuration is missing");
  });
});