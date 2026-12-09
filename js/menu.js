const menuSearch = document.querySelector("#q");
const menuFilters = document.querySelectorAll('input[name="filter-type"]');
const menuItems = document.querySelectorAll("#menu-grid article");
const menuCount = document.querySelector("#menu-count");
const noResults = document.querySelector("#no-menu-results");
const searchForm = document.querySelector("#menu-search-form");
const clearSearchButton = document.querySelector("#clear-menu-search");
const customizationOptions = document.querySelector("#customization-options");
const customizationName = document.querySelector("#customize h2");
const customizationPrice = document.querySelector("#customize > div:first-child > p");
const quantityInput = document.querySelector("#qty");
const noteInput = document.querySelector("#note");
const addToOrderButton = document.querySelector("#add-to-order");
const customizeForm = document.querySelector("#customize");
const cartItem = document.querySelector("#cart-item");
const cartCount = document.querySelector("#cart-count");
const cartSubtotalTax = document.querySelector("#cart-subtotal-tax");
const cartTotal = document.querySelector("#cart-total");
const orderButton = document.querySelector("#order-button");
const headerCartCount = document.querySelector("#header-cart-count");

let selectedItem = null;
const savedCart = localStorage.getItem("theHubCart");
let cartItems = savedCart ? JSON.parse(savedCart) : [];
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

function filterMenu() {
  const query = menuSearch.value.trim().toLowerCase();
  const selectedFilter = document.querySelector('input[name="filter-type"]:checked').value;
  let visibleCount = 0;

  menuItems.forEach((item) => {
    const matchesSearch = item.textContent.toLowerCase().includes(query);
    const matchesCategory = selectedFilter === "All" || item.dataset.category === selectedFilter;
    const isVisible = matchesSearch && matchesCategory;
    item.hidden = !isVisible;
    if (isVisible) visibleCount += 1;
  });

  menuCount.textContent = `${visibleCount} ${visibleCount === 1 ? "item" : "items"} · V vegetarian / VG vegan`;
  noResults.classList.toggle("hidden", visibleCount !== 0);
}

function updateClearSearchButton() {
  clearSearchButton.hidden = menuSearch.value.length === 0;
}

function checkboxOptions(title, options) {
  const inputs = options.map((option) => `<label class="flex items-center gap-2"><input type="checkbox" name="${title.toLowerCase().replaceAll(" ", "-")}" value="${option}"> ${option}</label>`).join("");
  return `<fieldset class="flex flex-col gap-3"><legend class="mb-2 font-bold">${title} · Choose multiple</legend>${inputs}</fieldset>`;
}

function getOptions(name, category) {
  if (name === "The Hub Burger") {
    return [checkboxOptions("Cheese", ["Cheddar", "American"]), checkboxOptions("Toppings", ["Lettuce", "Tomato", "Onion", "Pickles", "Bacon"])];
  }
  if (name.includes("Chicken Sandwich")) {
    return [checkboxOptions("Toppings", ["Lettuce", "Tomato", "Onion", "Pickles"]), checkboxOptions("Sauces", ["House Ranch", "Hub Sauce", "Marinara"])];
  }
  if (name === "Grilled Cheese") {
    return [checkboxOptions("Cheese", ["American", "Cheddar"]), checkboxOptions("Extras", ["Tomato", "Bacon"])];
  }
  if (name === "Fried Chicken Tenders") {
    return [checkboxOptions("Sauce", ["House Ranch", "Hub Sauce", "Marinara"]), checkboxOptions("Preparation", ["Extra crispy", "No salt"])];
  }
  if (name === "Chicken Quesadilla") {
    return [checkboxOptions("Cheese", ["Monterey Jack", "Cheddar"]), checkboxOptions("Extras", ["Onion", "Peppers", "Salsa", "Sour cream"])];
  }
  if (name === "The Hub Salad") {
    return [checkboxOptions("Vegetables", ["Tomato", "Cucumber", "Onion", "Peppers"]), checkboxOptions("Dressing", ["House Ranch", "Light ranch", "Dressing on the side"])];
  }
  if (category === "side") {
    return [checkboxOptions("Dipping sauce", ["House Ranch", "Hub Sauce", "Marinara"]), checkboxOptions("Preparation", ["Extra crispy", "Light salt", "No salt"])];
  }
  return [checkboxOptions("Preparation", ["Regular", "Extra crispy"]), checkboxOptions("Extras", ["Sauce on the side"])];
}

function selectMenuItem(article) {
  const name = article.querySelector("h3").textContent.trim();
  const priceText = article.querySelector("h3").nextElementSibling.textContent;
  const price = Number.parseFloat(priceText.replace("$", ""));

  selectedItem = { name, price };
  customizationName.textContent = name;
  customizationPrice.textContent = `$${price.toFixed(2)} each`;
  quantityInput.value = 1;
  quantityInput.disabled = false;
  noteInput.value = "";
  noteInput.disabled = false;
  addToOrderButton.disabled = false;
  addToOrderButton.textContent = `Add to order · $${price.toFixed(2)}`;
  customizationOptions.innerHTML = getOptions(name, article.dataset.category).join("");
  customizeForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderCart() {
  const itemCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.085 * 100) / 100;
  const total = subtotal + tax;

  cartCount.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  headerCartCount.textContent = itemCount;
  headerCartCount.hidden = itemCount === 0;
  orderButton.setAttribute("aria-label", `Your Order, ${itemCount} ${itemCount === 1 ? "item" : "items"}`);
  cartItem.replaceChildren();

  if (cartItems.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "text-sm";
    emptyMessage.textContent = "Your order is empty.";
    cartItem.append(emptyMessage);
  }

  cartItems.forEach((item, index) => {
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

    const actions = document.createElement("p");
    actions.className = "m-0 text-xs";
    const removeButton = document.createElement("button");
    removeButton.className = "text-link border-0 bg-transparent p-0 cursor-pointer";
    removeButton.dataset.removeIndex = index;
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    actions.append(removeButton);

    lineItem.append(itemRow, details, actions);
    cartItem.append(lineItem);
  });

  cartSubtotalTax.innerHTML = `<span>Subtotal / Tax</span><span>$${subtotal.toFixed(2)} / $${tax.toFixed(2)}</span>`;
  cartTotal.innerHTML = `<span>Total</span><span>$${total.toFixed(2)}</span>`;
}

function addToCart() {
  if (!selectedItem) {
    throw new Error("Choose a menu item before adding it to your order.");
  }

  const quantity = Math.max(1, Number.parseInt(quantityInput.value, 10) || 1);
  const customizations = [...customizationOptions.querySelectorAll("input:checked")]
    .map((input) => input.value);
  const note = noteInput.value.trim();

  cartItems.push({
    name: selectedItem.name,
    price: selectedItem.price,
    quantity,
    customizations,
    note,
  });
  localStorage.setItem("theHubCart", JSON.stringify(cartItems));
  renderCart();
}

menuSearch.addEventListener("input", () => {
  filterMenu();
  updateClearSearchButton();
});
clearSearchButton.addEventListener("click", () => {
  menuSearch.value = "";
  filterMenu();
  updateClearSearchButton();
  menuSearch.focus();
});
menuFilters.forEach((filter) => filter.addEventListener("change", filterMenu));
cartItem.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-index]");
  if (!removeButton) return;

  cartItems.splice(Number(removeButton.dataset.removeIndex), 1);
  localStorage.setItem("theHubCart", JSON.stringify(cartItems));
  renderCart();
});
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  filterMenu();
});

document.querySelectorAll("#menu-grid article .button").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    selectMenuItem(button.closest("article"));
  });
});

quantityInput.addEventListener("input", () => {
  if (!selectedItem) {
    throw new Error("Choose a menu item before changing its quantity.");
  }

  const quantity = Math.max(1, Number.parseInt(quantityInput.value, 10) || 1);
  addToOrderButton.textContent = `Add to order · $${(selectedItem.price * quantity).toFixed(2)}`;
});

customizeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addToCart();
  document.querySelector("#cart").scrollIntoView({ behavior: "smooth", block: "center" });
});

renderCart();

const initialSearch = new URLSearchParams(window.location.search).get("q");
if (initialSearch) {
  menuSearch.value = initialSearch;
  filterMenu();
}
updateClearSearchButton();

const pendingMenuItem = sessionStorage.getItem("theHubPendingMenuItem");
if (pendingMenuItem !== null) {
  sessionStorage.removeItem("theHubPendingMenuItem");
  const matchingItem = [...menuItems].find(
    (item) => item.querySelector("h3").textContent.trim() === pendingMenuItem,
  );
  if (!matchingItem) {
    throw new Error(`Unknown pending menu item: ${pendingMenuItem}`);
  }
  selectMenuItem(matchingItem);
}
