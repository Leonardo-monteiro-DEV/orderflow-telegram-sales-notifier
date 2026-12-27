
const simulateButton = document.querySelector("#simulate-button");

const resultBox = document.querySelector("#result-box");
const resultIcon = document.querySelector("#result-icon");
const resultTitle = document.querySelector("#result-title");
const resultMessage = document.querySelector("#result-message");

const activityList = document.querySelector("#activity-list");
const emptyState = document.querySelector("#empty-state");
const telegramMessage = document.querySelector("#telegram-message");

const eventsCount = document.querySelector("#events-count");
const ordersCount = document.querySelector("#orders-count");
const previewsCount = document.querySelector("#previews-count");
const activityTotal = document.querySelector("#activity-total");

const sessionOrders = [];

function showResult(type, title, message) {
  resultBox.className = `result-box ${type}`;
  resultIcon.textContent = type === "success" ? "✓" : "!";
  resultTitle.textContent = title;
  resultMessage.textContent = message;
  resultBox.classList.remove("hidden");
}

function setTraceStep(id, state, detail, statusText) {
  const step = document.querySelector(`#trace-${id}`);
  step.classList.remove("completed", "failed");

  if (state === "completed") {
    step.classList.add("completed");
  } else if (state === "failed") {
    step.classList.add("failed");
  }

  step.querySelector(".trace-marker").textContent =
    state === "completed" ? "✓" : state === "failed" ? "!" :
    id === "webhook" ? "1" : id === "order" ? "2" : "3";

  step.querySelector("small").textContent = detail;
  step.querySelector(".trace-status").textContent = statusText;
}

function resetTrace() {
  setTraceStep("webhook", "waiting", "Waiting for simulated event", "Waiting");
  setTraceStep("order", "waiting", "Waiting for event processing", "Waiting");
  setTraceStep("notification", "waiting", "Preview not generated", "Waiting");

  document.querySelector("#event-topic").textContent = "—";
  document.querySelector("#event-resource").textContent = "Waiting for event";
  document.querySelector("#event-time").textContent = "—";
}

function renderActivity(order) {
  const item = document.createElement("div");
  item.className = "activity-item";

  const details = document.createElement("div");
  const name = document.createElement("strong");
  const product = document.createElement("small");
  const status = document.createElement("span");

  name.textContent = `#${order.id} · ${order.buyer.nickname || "Customer"}`;

  product.textContent = order.order_items
    .map(entry => entry.item.title)
    .join(", ");

  status.className = "activity-status success";
  status.textContent = "Processed";

  details.append(name, product);
  item.append(details, status);

  activityList.prepend(item);
  emptyState.classList.add("hidden");

  activityTotal.textContent = `${sessionOrders.length} events`;
}

function renderTelegramPreview(message) {
  telegramMessage.replaceChildren();

  const bubble = document.createElement("div");
  bubble.className = "telegram-bubble";

  const header = document.createElement("div");
  header.className = "telegram-message-top";

  const sender = document.createElement("strong");
  sender.textContent = "OrderFlow Demo Bot";

  const label = document.createElement("span");
  label.className = "telegram-message-time";
  label.textContent = "Preview";

  header.append(sender, label);

  const messageBody = document.createElement("pre");
  messageBody.className = "telegram-message-body";
  messageBody.textContent = message;

  const watermark = document.createElement("p");
  watermark.className = "telegram-message-watermark";
  watermark.textContent = "SIMULATED MESSAGE · NOT SENT";

  bubble.append(header, messageBody, watermark);
  telegramMessage.append(bubble);
}

function showEventDetails(event) {
  document.querySelector("#event-topic").textContent = event.topic;
  document.querySelector("#event-resource").textContent = event.resource;

  document.querySelector("#event-time").textContent =
    new Date(event.received).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
}

simulateButton.addEventListener("click", async () => {
  simulateButton.disabled = true;
  simulateButton.querySelector("span:first-child").textContent =
    "Processing event...";

  resultBox.classList.add("hidden");
  resetTrace();

  setTraceStep(
    "webhook",
    "completed",
    "Sending a fictional webhook event to the backend",
    "Triggered"
  );

  try {
    const response = await fetch("/api/demo/simulate-sale", {
      method: "POST"
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.success || data.simulation !== true) {
      throw new Error(
        data?.message || `The backend returned HTTP ${response.status}`
      );
    }

    showEventDetails(data.event);

    setTraceStep(
      "order",
      "completed",
      `Order #${data.order.id} retrieved by the demo adapter`,
      "Retrieved"
    );

    setTraceStep(
      "notification",
      "completed",
      "Telegram message generated. No external message sent.",
      "Prepared"
    );

    renderTelegramPreview(data.telegramPreview);

    sessionOrders.push(data.order);

    eventsCount.textContent = String(sessionOrders.length);
    ordersCount.textContent = String(sessionOrders.length);
    previewsCount.textContent = String(sessionOrders.length);

    renderActivity(data.order);

    showResult(
      "success",
      "Simulation completed",
      "The backend processed the fictional marketplace event and prepared a Telegram message. Nothing was sent externally."
    );
  } catch (error) {
    setTraceStep(
      "webhook",
      "failed",
      "The backend could not process the simulated event",
      "Failed"
    );

    showResult(
      "error",
      "Simulation failed",
      error instanceof Error ? error.message : "Unexpected error"
    );
  } finally {
    simulateButton.disabled = false;
    simulateButton.querySelector("span:first-child").textContent =
      "Simulate incoming sale";
  }
});
