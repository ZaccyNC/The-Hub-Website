# The Hub Website

A responsive, multi-page website for **The Hub** dining location. This class project presents the restaurant, menu, cart, checkout demonstration, and contact information as a polished static web experience.

## Pages

- **Home (`index.html`)** - Introduces The Hub, highlights featured menu items, and shows a rotating photo of the dining and snack areas.
- **Menu / Order (`menu.html`)** - Provides category filtering, text search, item customization, quantity selection, and an editable shopping cart.
- **Checkout (`checkout.html`)** - Reviews the order and displays a demo confirmation workflow for a simulated pickup.
- **Contact (`contact.html`)** - Lists the location, regular hours, phone and email links, an embedded map, and a general inquiry form.

## Menu features

The menu supports 13 items across three categories:

- Entrées
- Sides
- Sandwiches

Visitors can:

- Filter items by category
- Search dish names and descriptions
- Choose item-specific customizations
- Add special instructions
- Change quantities
- Add or remove cart items
- Review subtotal, 8.5% demo tax, and total

The cart is stored in the browser with `localStorage`, so it remains available when moving between pages. The order confirmation is stored temporarily in `sessionStorage`. No order or payment is sent to a server.

## Running the website

The project has no build step or package installation requirement.

Open `index.html` directly in a browser, or serve the folder locally for the most consistent results:

```powershell
cd "C:\Users\zaccy\Downloads\Trevecca\Fall 2026 ITI-2170 Foundations of Web DesignDevelopment\Web Design VSCODE\Final Website"
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Technologies

- Semantic HTML5
- CSS3 and responsive layouts
- JavaScript for menu filtering, cart behavior, checkout, navigation, and business-hour status
- Tailwind CSS browser CDN for utility classes
- Lucide CDN for interface icons
- Google Maps embed for the location

## Project structure

```text
Final Website/
├── index.html
├── menu.html
├── checkout.html
├── contact.html
├── css/
│   ├── styles.css
│   ├── home.css
│   └── menu.css
├── js/
│   ├── site.js
│   ├── home.js
│   ├── menu.js
│   └── checkout.js
└── images/
```

## Important project notes

- This is a **front-end demonstration**, not a production ordering system.
- Checkout and contact forms are intentionally client-side demos and do not submit to a real backend.
- Card fields and checkout values are demonstration content. Do not enter real payment or personal information.
- The default cart tax rate is 8.5%; confirm and update the rate before using this project in a real commercial application.
- Business hours are configured for Monday-Friday with Saturday and Sunday closed.
- Regular hours and menu descriptions should be verified against current The Hub service information before publication.
- The project loads Tailwind and Lucide from public CDNs and the map from Google; an internet connection is needed for those external resources.
- Menu and location photos are stored locally in `images/`.

## Image assets

The `images/` directory contains:

- Dining-area and snack-section photos
- Entrée and sandwich photography
- Side-item photography
- A fallback `placeholder.svg`

Keep asset names unchanged because they are referenced directly by the HTML pages.

## Accessibility

The interface includes:

- Semantic page structure
- Labels for form controls
- Keyboard-accessible navigation and controls
- ARIA labels for icon actions
- Visible focus styles
- Reduced-motion support for the home-page image transition
- Alt text for menu and gallery images

## Browser storage

The application uses two browser storage keys:

| Key | Purpose |
| --- | --- |
| `theHubCart` | Stores cart items, quantities, customizations, notes, and prices |
| `theHubPendingMenuItem` | Temporarily carries a featured menu selection to the menu page |
| `theHubLastOrder` | Stores the most recent demo confirmation |
| `theHubDailyOrderSequence` | Generates the demo daily order-number sequence |

Clearing browser storage removes the saved cart and demo order history.
