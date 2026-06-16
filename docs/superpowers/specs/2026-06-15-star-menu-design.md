# Star Menu Mobile Web Design

Date: 2026-06-15

## Goal

Build a phone-friendly browser web page for managing a small personal menu. The page lets the user manage dishes, assign each dish a star price, and maintain separate star balances for two owners: `mm` and `ww`.

The first version is a local-only web page. Data is stored in the browser on each phone and is not shared across devices.

## Scope

In scope:

- A single-page mobile web interface.
- Owner balance cards for `mm` and `ww`.
- Editing each owner's star balance.
- Adding, editing, and deleting dishes.
- Setting a dish's star price.
- Optional dish metadata: category and note.
- Buying a dish as either `mm` or `ww`, subtracting the dish price from that owner's balance.
- Persistence through browser `localStorage`.
- Seed example data and a reset action.
- Basic responsive behavior for narrow phone screens and desktop preview.

Out of scope for the first version:

- Shared data between phones.
- User accounts, login, or permissions.
- Backend server, cloud database, or deployment.
- WeChat or Alipay mini-program packaging.
- Image upload for dishes.
- Payment integration.

## User Experience

The page opens directly into the working menu, not a landing page.

At the top, the header shows the app title, "Star Menu" in implementation text if ASCII-only files are preferred, or "星星菜单" if the file is saved and served as UTF-8. The header also includes an add button for creating a new dish.

Below the header, two balance cards show:

- Owner name: `mm` or `ww`.
- Current star count.
- Quick decrement and increment controls.
- A direct edit control for setting an exact value.

The dish area includes a compact search field and a simple sort control. The dish list is shown as stacked cards that work well on a phone screen.

Each dish card shows:

- Dish name.
- Star price.
- Category, if provided.
- Note, if provided.
- Edit action.
- Buy as `mm` action.
- Buy as `ww` action.

Buying a dish subtracts the dish price from the selected owner's star balance and saves immediately.

## Data Model

The saved app state has this shape:

```json
{
  "owners": {
    "mm": { "stars": 120 },
    "ww": { "stars": 95 }
  },
  "dishes": [
    {
      "id": "dish-unique-id",
      "name": "Tomato Eggs",
      "price": 12,
      "category": "Home",
      "note": "Eggs and tomato"
    }
  ],
  "activity": [
    {
      "id": "activity-unique-id",
      "type": "purchase",
      "owner": "mm",
      "dishName": "Tomato Eggs",
      "price": 12,
      "createdAt": "2026-06-15T00:00:00.000Z"
    }
  ]
}
```

The activity list is for recent local feedback only. It can be capped to the latest 10 events.

## Validation And Error Handling

Dish name is required.

Dish price must be a non-negative integer. Empty or invalid price input should show an inline error and prevent saving.

Owner star balances must be non-negative integers. Invalid balance edits should show an inline error and keep the last valid value.

If a purchase would make an owner's balance negative, the app should block the purchase and show a clear message.

If `localStorage` data is missing, the app starts from seed data. If saved data is malformed, the app should fall back to seed data and allow the user to continue.

## Technical Approach

Use a static browser web page with HTML, CSS, and JavaScript. No build step is required.

If Chinese labels are used in the final interface, `index.html` must include `<meta charset="UTF-8">`.

Files:

- `index.html`: markup and app shell.
- `styles.css`: responsive mobile-first styling.
- `app.js`: state, persistence, validation, rendering, and event handling.

State changes update the in-memory state, save to `localStorage`, and re-render the affected interface.

The storage key should be versioned, for example `star-menu:v1`, so future migrations can be added without colliding with unrelated data.

## Visual Direction

The interface should feel like a compact household utility: calm, readable, and touch-friendly. Use a restrained palette with neutral backgrounds, green primary actions, blue secondary owner action, and gold star values.

Cards should use modest radius and clear spacing. Buttons and inputs should be at least comfortable for touch interaction on phones.

## Testing

Manual browser checks:

- Page loads from `index.html`.
- Mobile viewport layout fits without horizontal scrolling.
- Default seed data appears on first load.
- Owner stars can be incremented, decremented, and directly edited.
- Dish can be added with name and price.
- Dish can be edited.
- Dish can be deleted.
- Buying as `mm` subtracts stars from `mm`.
- Buying as `ww` subtracts stars from `ww`.
- Purchase is blocked when balance is insufficient.
- Refreshing the page preserves local data.
- Reset action restores seed data.

If browser automation is available, run the same workflow in a mobile-sized viewport.
