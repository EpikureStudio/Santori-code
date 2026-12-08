# Reservations → Webflow CMS (single collection)

When a customer completes payment and is redirected to checkout with `?success=1`, the frontend calls the `create-reservation` Netlify function. **Profile history** uses the `get-reservations` function (GET by member email) and is rendered by `profile.js` on the Memberstack profile page. It creates **one new item** in your Webflow CMS collection named **reservations** using Webflow’s **Create Item (Live)** API (`POST .../items/live`), so the item is published to the live site immediately without a separate publish step (and without requiring the site/collection to be published first in Webflow).

All form types (properties, yacht, private jet, cruise, etc.) write to this same collection. Use the **reservation-type** field to filter in the CMS (residences, yachts, private-jets, cruises, etc.).

---

## Webflow MCP (Cursor)

Use Webflow’s MCP in Cursor to work with your site and the **reservations** collection (list collections, inspect field slugs, create items from the IDE, etc.).

### 1. Enable Webflow MCP in Cursor

- **Settings → Cursor Settings → MCP & Integrations** (or **MCP**).
- Add a new MCP server with this config (or add the `webflow` block to existing `mcp.json`):

**Project-level** (recommended): create or edit `.cursor/mcp.json` in this repo:

```json
{
  "mcpServers": {
    "webflow": {
      "url": "https://mcp.webflow.com/mcp"
    }
  }
}
```

- Save and (if prompted) **Connect** / authorize Webflow so Cursor can access your sites.
- In Webflow Designer, open the **Webflow MCP Bridge App** (Apps panel, `E`) for real-time sync when needed.

### 2. Use MCP for the reservations collection

Once connected, you can ask in Cursor things like:

- “List my Webflow collections and show the **reservations** collection field structure.”
- “What are the field slugs for the reservations collection?”

Then align the `buildFieldData` keys in `netlify/functions/create-reservation.js` with those slugs (e.g. `reservation-type`, `check-in`, `product-name`), or add fields in Webflow to match the function.

---

## get-reservations (profile history)

- **Path:** `GET /.netlify/functions/get-reservations?email=member@example.com`
- **Use:** Called by `profile.js` on the Memberstack profile page to list reservations for the logged-in member. Uses the same env vars as `create-reservation`. Returns `{ reservations: [{ type, name, checkin, checkout, price }, ...] }` with dates formatted as MM/DD/YYYY.

---

## Netlify env vars (runtime)

For the Netlify function that runs **after payment** (not MCP), set in Netlify:

| Variable | Description |
|----------|-------------|
| `WEBFLOW_API_TOKEN` | Required. Webflow → Site settings → Integrations → API access. |
| `WEBFLOW_COLLECTION_RESERVATIONS` | Required. The **Collection ID** of your **reservations** CMS collection. **Santori site:** `6994eda2666ea3062f20012d` |

---

## reservation-type values (form → CMS)

| Form (data-name) | reservation-type in CMS |
|------------------|--------------------------|
| properties reservation | residences |
| collections reservation | collections |
| Yacht reservation | yachts |
| Private Jet reservation | private-jets |
| experiences reservation | experiences |
| cruise Form | cruises |

---

## Webflow “reservations” collection fields

Ensure your **reservations** collection has at least:

- **name** (required)
- **slug** (required)
- **reservation-type** (e.g. text or dropdown: residences, yachts, private-jets, cruises, etc.)

Then add fields that match the keys in `buildFieldData` in `create-reservation.js` (e.g. `product-name`, `check-in`, `check-out`, `first-name`, `last-name`, `email`, `phone`, `guests`, `nights`, `price`, `currency`, etc.). Use **Webflow MCP** in Cursor to list the collection’s field slugs and align them with the function if needed.
