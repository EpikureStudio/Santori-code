const Stripe = require("stripe");

exports.handler = async function (event, context) {
  // Only allow GET (redirect from browser) or POST
  if (event.httpMethod !== "GET" && event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const params = event.httpMethod === "GET" ? event.queryStringParameters || {} : JSON.parse(event.body || "{}");
  const name = params.name || "Booking";
  const firstName = params.firstName || "";
  const lastName = params.lastName || "";
  const checkin = (params.checkin || "").trim();
  const checkout = (params.checkout || "").trim();
  const email = (params.email || "").trim();
  const amount = parseFloat(params.amount, 10);
  const currency = (params.currency || "eur").toLowerCase();
  const payInFull = params.payInFull === "1" || params.payInFull === "true";

  const descriptionParts = [];
  if (checkin && checkout) descriptionParts.push("from " + checkin + " to " + checkout);
  if (firstName || lastName) descriptionParts.push([firstName, lastName].filter(Boolean).join(" "));
  descriptionParts.push(payInFull ? "Full payment" : "Pre-authorization (30%)");
  const lineItemDescription = descriptionParts.join(" ");

  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Invalid amount" }),
    };
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    console.error("STRIPE_SECRET_KEY is not set");
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Server configuration error" }),
    };
  }

  const stripe = new Stripe(secretKey);

  // Stripe expects amount in smallest unit (cents for eur, usd, gbp)
  const amountInCents = Math.round(amount * 100);

  const returnUrl = (params.return_url || "").trim();
  const baseUrl = process.env.URL || event.headers.origin || "";
  const defaultSuccess = baseUrl ? `${baseUrl.replace(/\/$/, "")}/checkout?success=1` : "/checkout?success=1";
  const defaultCancel = baseUrl ? `${baseUrl.replace(/\/$/, "")}/checkout?canceled=1` : "/checkout?canceled=1";
  const successUrl = process.env.STRIPE_SUCCESS_URL || (returnUrl ? `${returnUrl}${returnUrl.indexOf("?") >= 0 ? "&" : "?"}success=1` : defaultSuccess);
  const cancelUrl = process.env.STRIPE_CANCEL_URL || (returnUrl ? `${returnUrl}${returnUrl.indexOf("?") >= 0 ? "&" : "?"}canceled=1` : defaultCancel);

  try {
    const sessionConfig = {
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: currency,
            unit_amount: amountInCents,
            product_data: {
              name: name,
              description: lineItemDescription,
              images: [],
            },
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        product_name: name,
        first_name: firstName,
        last_name: lastName,
        checkin: checkin,
        checkout: checkout,
        pay_in_full: payInFull ? "yes" : "no",
      },
    };
    if (email) {
      sessionConfig.customer_email = email;
    }
    const session = await stripe.checkout.sessions.create(sessionConfig);

    return {
      statusCode: 302,
      headers: {
        Location: session.url,
      },
    };
  } catch (err) {
    console.error("Stripe error:", err.message);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: err.message || "Payment setup failed" }),
    };
  }
};
