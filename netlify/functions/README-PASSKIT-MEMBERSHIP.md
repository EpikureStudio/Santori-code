# PassKit membership pass (get-membership-pass)

The profile page calls this function to **enroll or update** the logged-in member in PassKit (SANTORI PRIVATE MEMBERS CLUB) and get a link to add the membership card to Apple Wallet or Google Wallet.

## Flow

1. Profile page gets current member from Memberstack (`email`, `first-name`, `last-name`, `planId`).
2. Frontend POSTs to `/.netlify/functions/get-membership-pass` with that data.
3. Function looks up member in PassKit by `externalId` (email). If found, updates; if not, creates.
4. Response includes `memberId` and optionally `passUrl` (Add to Wallet link).

## Request

- **Method:** POST
- **Body (JSON):** `{ email, firstName, lastName, planId }`
  - `planId`: Memberstack plan ID (e.g. `pln_gold-xxx`, `pln_platinum-xxx`, `pln_titanium-xxx`).

## Response

- **200:** `{ memberId, passUrl?, tierId, displayName }`
  - `passUrl`: Set only if `PASSKIT_PASS_URL_TEMPLATE` is configured. Open this URL to add the pass to Apple/Google Wallet.
- **4xx/5xx:** `{ error, details? }`

## Memberstack → PassKit tier mapping

| Memberstack plan (from planId) | PassKit tier ID |
|--------------------------------|-----------------|
| gold                           | gold            |
| platinum / platinium           | base            |
| titanium                       | titanium        |
| silver                         | silver          |
| diamond                        | diamond         |

Ensure your PassKit project "SANTORI PRIVATE MEMBERS CLUB" has tiers with these IDs (e.g. Platinum tier ID is `base` in your Tiers and Designs).

## Netlify env vars

Set these in Netlify → Site → Environment variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `PASSKIT_API_TOKEN` | Yes | Long-lived API token. PassKit → Project (SANTORI PRIVATE MEMBERS CLUB) → Settings → Pass API's → Generate API Token. |
| `PASSKIT_PROGRAM_ID` | Yes | Program ID for "SANTORI PRIVATE MEMBERS CLUB". Find it in PassKit (e.g. URL or project settings). |
| `PASSKIT_API_BASE` | No | Default `https://api.pub1.passkit.io` (EU). Use `https://api.pub2.passkit.io` for US. |
| `PASSKIT_PASS_URL_TEMPLATE` | No | Optional. URL template for "Add to Wallet". Use `{{memberId}}` and `{{programId}}`. Example: `https://pub1.pskt.io/m/{{programId}}/{{memberId}}`. Get the exact format from PassKit (Members → member → Other Actions → Pass URL) or Distribution API docs. |

## Pass URL for Add to Wallet

If you leave `PASSKIT_PASS_URL_TEMPLATE` empty, the function still creates/updates the member and returns `memberId`. You can:

1. Get the pass URL format from PassKit: in the PassKit dashboard, open **Members**, select a member, **Other Actions** → **Pass URL**, and copy the URL pattern (replace the member ID with `{{memberId}}` and program with `{{programId}}`).
2. Or use PassKit’s **Distribution** / **SmartPass** docs to build the link and set `PASSKIT_PASS_URL_TEMPLATE` accordingly.

Once set, the profile "Add to Apple Wallet" button will open that URL; on iOS Safari it will prompt to add the pass to Wallet.
