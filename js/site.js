(() => {
  const siteHeader = document.querySelector(".scroll-header");
  const menuToggle = document.querySelector(".mobile-menu-toggle");
  const siteNav = document.querySelector(".site-nav");
  const orderButton = document.querySelector(".order-button");
  const headerCartCount = document.querySelector("#header-cart-count");

  if (!siteHeader) return;

  function updateHeaderCartCount() {
    if (!orderButton || !headerCartCount) return;

    const savedCart = localStorage.getItem("theHubCart");
    const cartItems = savedCart ? JSON.parse(savedCart) : [];
    if (!Array.isArray(cartItems) || cartItems.some((item) =>
      !item || !Number.isInteger(item.quantity) || item.quantity < 1
    )) {
      throw new Error("The saved cart has an invalid format.");
    }

    const itemCount = cartItems.reduce((count, item) => count + item.quantity, 0);
    headerCartCount.textContent = itemCount;
    headerCartCount.hidden = itemCount === 0;
    orderButton.setAttribute(
      "aria-label",
      `Your Order, ${itemCount} ${itemCount === 1 ? "item" : "items"}`,
    );
  }

  updateHeaderCartCount();
  window.addEventListener("storage", (event) => {
    if (event.key === "theHubCart") updateHeaderCartCount();
  });
  window.addEventListener("cartchange", updateHeaderCartCount);
  window.addEventListener("pageshow", updateHeaderCartCount);

  let previousScrollY = window.scrollY;
  let hiddenAmount = 0;
  let animationFrame = 0;

  function renderHeaderPosition() {
    hiddenAmount = Math.min(hiddenAmount, siteHeader.offsetHeight);
    siteHeader.style.setProperty("--header-translate", `${-hiddenAmount}px`);
    document.documentElement.style.setProperty(
      "--header-visible-height",
      `${siteHeader.offsetHeight - hiddenAmount}px`,
    );
  }

  function updateScrollHeader() {
    const currentScrollY = window.scrollY;
    const delta = currentScrollY - previousScrollY;
    previousScrollY = currentScrollY;

    if (currentScrollY <= 0) {
      hiddenAmount = 0;
    } else if (!(delta > 0 && menuToggle && menuToggle.getAttribute("aria-expanded") === "true")) {
      hiddenAmount = Math.min(
        siteHeader.offsetHeight,
        Math.max(0, hiddenAmount + delta),
      );
    }

    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(() => {
        renderHeaderPosition();
        animationFrame = 0;
      });
    }
  }

  function setMenuOpen(isOpen) {
    if (!menuToggle || !siteNav) return;

    siteNav.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");

    if (isOpen) {
      hiddenAmount = 0;
      previousScrollY = window.scrollY;
    }
    renderHeaderPosition();
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    siteNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenuOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (
        menuToggle.getAttribute("aria-expanded") === "true" &&
        !siteNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  window.addEventListener("scroll", updateScrollHeader, { passive: true });
  window.addEventListener("resize", () => {
    previousScrollY = window.scrollY;
    if (window.matchMedia("(min-width: 640px)").matches) setMenuOpen(false);
    renderHeaderPosition();
  });

  renderHeaderPosition();
})();

const backToTopButton = document.querySelector("#back-to-top");
const customizationJumpButton = document.querySelector("#customization-jump");
const customizationForm = document.querySelector("#customize");

if (backToTopButton) {
  backToTopButton.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  });
}

if (customizationJumpButton) {
  customizationJumpButton.addEventListener("click", (event) => {
    event.preventDefault();
    const scrollTarget = customizationForm || document.querySelector("#bottom");
    if (!scrollTarget) {
      throw new Error("The page shortcut target could not be found.");
    }

    scrollTarget.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  });
}

const businessDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const businessHours = [
  null,
  { open: 11 * 60, close: 22 * 60 },
  { open: 11 * 60, close: 22 * 60 },
  { open: 11 * 60, close: 22 * 60 },
  { open: 11 * 60, close: 22 * 60 },
  { open: 11 * 60, close: 19 * 60 },
  null,
];
const hoursTimeZone = "America/Chicago";
const hoursTargets = document.querySelectorAll("[data-business-hours]");

function formatBusinessTime(minutes) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const period = hour < 12 ? "AM" : "PM";
  const displayHour = hour % 12 || 12;
  const displayMinute = minute ? `:${String(minute).padStart(2, "0")}` : "";
  return `${displayHour}${displayMinute} ${period}`;
}

function getNextOpening(dayIndex) {
  for (let daysAhead = 1; daysAhead <= businessDays.length; daysAhead += 1) {
    const nextDayIndex = (dayIndex + daysAhead) % businessDays.length;
    const nextHours = businessHours[nextDayIndex];
    if (nextHours) {
      return {
        dayIndex: nextDayIndex,
        daysAhead,
        open: nextHours.open,
      };
    }
  }

  throw new Error("No business opening hours are configured.");
}

function getBusinessHoursMessage() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: hoursTimeZone,
    weekday: "long",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const weekday = parts.find((part) => part.type === "weekday").value;
  const hour = Number(parts.find((part) => part.type === "hour").value);
  const minute = Number(parts.find((part) => part.type === "minute").value);
  const dayIndex = businessDays.indexOf(weekday);
  const currentMinutes = hour * 60 + minute;
  const todayHours = businessHours[dayIndex];

  if (!todayHours) {
    const nextOpening = getNextOpening(dayIndex);
    return `Closed today · Opens ${businessDays[nextOpening.dayIndex]} at ${formatBusinessTime(nextOpening.open)}`;
  }

  const todaysRange = `Today: ${formatBusinessTime(todayHours.open)}–${formatBusinessTime(todayHours.close)}`;
  if (currentMinutes < todayHours.open) {
    return `${todaysRange} · Opens at ${formatBusinessTime(todayHours.open)}`;
  }
  if (currentMinutes < todayHours.close) {
    return `${todaysRange} · Open now`;
  }

  const nextOpening = getNextOpening(dayIndex);
  const openingDay = nextOpening.daysAhead === 1
    ? "tomorrow"
    : businessDays[nextOpening.dayIndex];
  return `${todaysRange} · Closed · Opens ${openingDay} at ${formatBusinessTime(nextOpening.open)}`;
}

function updateBusinessHours() {
  const message = getBusinessHoursMessage();
  hoursTargets.forEach((target) => {
    target.textContent = message;
  });
}

updateBusinessHours();
window.setInterval(updateBusinessHours, 60_000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateBusinessHours();
});

if (window.lucide) {
  window.lucide.createIcons();
}
