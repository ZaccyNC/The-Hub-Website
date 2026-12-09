document.querySelectorAll(".featured-grid [data-menu-item]").forEach((link) => {
  link.addEventListener("click", () => {
    const itemName = link.dataset.menuItem;
    if (!itemName) throw new Error("Featured order link is missing its menu item.");

    sessionStorage.setItem("theHubPendingMenuItem", itemName);
  });
});
