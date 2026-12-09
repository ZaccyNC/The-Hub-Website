const checkoutForm = document.querySelector("#checkout-form");
const confirmationOverlay = document.querySelector("#confirmation");
const checkoutItemCount = document.querySelector("#checkout-item-count");
const checkoutCartItems = document.querySelector("#checkout-cart-items");
const checkoutSubtotalTax = document.querySelector("#checkout-subtotal-tax");
const checkoutTotal = document.querySelector("#checkout-total");
const placeOrderButton = document.querySelector("#place-order-button");
const confirmationOrderTotal = document.querySelector("#confirmation-order-total");
const confirmationEmail = document.querySelector("#confirmation-email");
const confirmationOrderNumber = document.querySelector("#confirmation-order-number");
const confirmationPickupTime = document.querySelector("#confirmation-pickup-time");
const checkoutEmail = document.querySelector("#c-email");
const pickupTimeInput = document.querySelector("#c-time");
const orderSequenceStorageKey = "theHubDailyOrderSequence";
const lastOrderStorageKey = "theHubLastOrder";
const orderTimeZone = "America/Chicago";
const savedCart = localStorage.getItem("theHubCart");
const cartItems = savedCart ? JSON.parse(savedCart) : [];

if (!Array.isArray(cartItems) || cartItems.some((item) =>
  !item ||
  typeof item.name !== "string" ||
  !Number.isFinite(item.price) ||
  !Number.isInteger(item.quantity) ||
  item.quantity < 1 ||
  !Array.isArray(item.customizations) ||
  !item.customizations.every((customization) => typeof customization === "string") ||
  typeof item.note !== "string"
)) {
  throw new Error("The saved cart has an invalid format.");
}

const itemCount = cartItems.reduce((count, item) => count + item.quantity, 0);
const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
const tax = Math.round(subtotal * 0.085 * 100) / 100;
const total = subtotal + tax;

function renderOrderReview() {
  checkoutItemCount.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  checkoutCartItems.replaceChildren();

  if (cartItems.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "text-sm";
    emptyMessage.textContent = "Your order is empty.";
    checkoutCartItems.append(emptyMessage);
  }

  cartItems.forEach((item) => {
    const lineItem = document.createElement("div");
    lineItem.className = "cart-line-item";
    const itemRow = document.createElement("div");
    itemRow.className = "flex justify-between gap-3";
    const itemName = document.createElement("strong");
    itemName.textContent = `${item.quantity} × ${item.name}`;
    const itemPrice = document.createElement("span");
    itemPrice.textContent = `$${(item.price * item.quantity).toFixed(2)}`;
    itemRow.append(itemName, itemPrice);

    const details = document.createElement("p");
    details.className = "m-0 text-xs";
    const customizations = item.customizations.length
      ? item.customizations.join(", ")
      : "No customizations";
    details.textContent = `$${item.price.toFixed(2)} each · ${customizations}`;
    if (item.note) details.textContent += ` · Note: ${item.note}`;
    lineItem.append(itemRow, details);
    checkoutCartItems.append(lineItem);
  });

  checkoutSubtotalTax.lastElementChild.textContent = `$${subtotal.toFixed(2)} / $${tax.toFixed(2)}`;
  checkoutTotal.lastElementChild.textContent = `$${total.toFixed(2)}`;
  placeOrderButton.disabled = cartItems.length === 0;
  placeOrderButton.textContent = `Place order · $${total.toFixed(2)} →`;
  confirmationOrderTotal.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"} · $${total.toFixed(2)}`;
}

function getOrderDateKey(date) {
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: orderTimeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = dateParts.find((part) => part.type === "year").value;
  const month = dateParts.find((part) => part.type === "month").value;
  const day = dateParts.find((part) => part.type === "day").value;
  return `${year}${month}${day}`;
}

function createOrderNumber(placedAt) {
  const dateKey = getOrderDateKey(placedAt);
  const savedSequence = localStorage.getItem(orderSequenceStorageKey);
  let sequence = 1;

  if (savedSequence !== null) {
    const sequenceRecord = JSON.parse(savedSequence);
    if (
      !sequenceRecord ||
      typeof sequenceRecord.dateKey !== "string" ||
      !Number.isSafeInteger(sequenceRecord.sequence) ||
      sequenceRecord.sequence < 1
    ) {
      throw new Error("The saved order-number sequence has an invalid format.");
    }
    if (sequenceRecord.dateKey === dateKey) sequence = sequenceRecord.sequence + 1;
  }

  if (!Number.isSafeInteger(sequence)) {
    throw new Error("The order-number sequence has exceeded its supported range.");
  }

  localStorage.setItem(orderSequenceStorageKey, JSON.stringify({ dateKey, sequence }));
  return `HUB-${dateKey}-${String(sequence).padStart(4, "0")}`;
}

function getPickupTimeLabel(value, placedAt) {
  if (value === "asap") return "As soon as possible";

  const minutesUntilPickup = { "30": 30, "60": 60 }[value];
  if (!minutesUntilPickup) {
    throw new Error(`Unsupported pickup-time option: ${value}`);
  }

  const pickupAt = new Date(placedAt.getTime() + minutesUntilPickup * 60_000);
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: orderTimeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(pickupAt);

  return getOrderDateKey(pickupAt) === getOrderDateKey(placedAt)
    ? time
    : `Tomorrow at ${time}`;
}

function showConfirmation(order) {
  confirmationEmail.textContent = order.email;
  confirmationOrderNumber.textContent = order.orderNumber;
  confirmationPickupTime.textContent = order.pickupTime;
  confirmationOrderTotal.textContent = `${order.itemCount} ${order.itemCount === 1 ? "item" : "items"} · $${order.total.toFixed(2)}`;
  confirmationOverlay.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  confirmationOverlay.querySelector("#confirmation-title").focus?.();
}

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (cartItems.length === 0) {
    throw new Error("Cannot place an order because the cart is empty.");
  }
  if (!checkoutEmail.validity.valid || !checkoutEmail.value.trim()) {
    throw new Error("Enter a valid email address before placing the order.");
  }

  const placedAt = new Date();
  const order = {
    email: checkoutEmail.value.trim(),
    orderNumber: createOrderNumber(placedAt),
    pickupTime: getPickupTimeLabel(pickupTimeInput.value, placedAt),
    itemCount,
    total,
  };

  sessionStorage.setItem(lastOrderStorageKey, JSON.stringify(order));
  localStorage.removeItem("theHubCart");
  window.dispatchEvent(new Event("cartchange"));
  showConfirmation(order);
  window.location.hash = "confirmation";
});

if (window.location.hash === "#confirmation") {
  const savedOrder = sessionStorage.getItem(lastOrderStorageKey);
  if (savedOrder !== null) {
    const order = JSON.parse(savedOrder);
    if (
      !order ||
      typeof order.email !== "string" ||
      typeof order.orderNumber !== "string" ||
      typeof order.pickupTime !== "string" ||
      !Number.isInteger(order.itemCount) ||
      order.itemCount < 1 ||
      !Number.isFinite(order.total) ||
      order.total < 0
    ) {
      throw new Error("The saved order confirmation has an invalid format.");
    }
    showConfirmation(order);
  }
}

renderOrderReview();
