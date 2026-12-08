# Netlify function: Stripe Checkout

The `create-checkout` function creates a Stripe Checkout Session and redirects the user to Stripe’s payment page.

## Deploy

1. **Connect this repo to Netlify** (or deploy the folder that contains `netlify/functions` and `package.json`).

2. **Install dependencies**  
   Netlify runs `npm install` if it finds a `package.json`. Ensure `package.json` is at the repo root (same level as `netlify/`).

3. **Environment variable**  
   In Netlify: **Site settings → Environment variables** add:
   - **Key:** `STRIPE_SECRET_KEY`  
   - **Value:** your Stripe secret key (starts with `sk_live_` or `sk_test_`)

4. **Optional**
   - `STRIPE_SUCCESS_URL` – full URL after successful payment (default: `{URL}/checkout?success=1`)
   - `STRIPE_CANCEL_URL` – full URL when user cancels (default: `{URL}/checkout?canceled=1`)

## If the checkout page is on Webflow

The function must run on a Netlify site. Use that site’s URL for the function:

- In Webflow, on the “Pre-authorization payment” link (`#stripe`), set:
  **Custom attribute:** `data-stripe-base-url` = `https://YOUR-NETLIFY-SITE.netlify.app/.netlify/functions/create-checkout`

Replace `YOUR-NETLIFY-SITE` with your Netlify site name. Then `checkout.js` will send users to the function, which will redirect to Stripe.
