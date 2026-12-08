/**
 * Netlify function: create a reservation in the Webflow CMS "reservations" collection
 * after payment success. Called from checkout page when success=1.
 *
 * Env: WEBFLOW_API_TOKEN (required)
 *      WEBFLOW_COLLECTION_RESERVATIONS (required) = Webflow collection ID for "reservations"
 *
 * All form types (properties, yacht, jet, cruise, etc.) write to this single collection.
 * Use the "reservation-type" field in CMS to filter (residences, yachts, private-jets, cruises, etc.).
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

function withCors(headers) {
  return { ...CORS_HEADERS, ...headers };
}

const FORM_TYPE_TO_SLUG = {
  "properties reservation": "residences",
  "collections reservation": "collections",
  "Yacht reservation": "yachts",
  "Private Jet reservation": "private-jets",
  "experiences reservation": "experiences",
  "cruise Form": "cruises",
  "Hotel reservation": "hotels",
};

function getReservationType(formType) {
  return (
    FORM_TYPE_TO_SLUG[formType] ||
    (formType
      ? String(formType).toLowerCase().replace(/\s+/g, "-")
      : "reservation")
  );
}

/** Parse price string like "€4,788" or "£5,472" to { amount, currency }. */
function parsePriceString(str) {
  if (!str || typeof str !== "string") return null;
  const trimmed = str.trim();
  const match = trimmed.match(/^([€£$]?\s*)([\d,]+(?:\.\d+)?)/);
  if (!match) return null;
  const amount = parseFloat(match[2].replace(/,/g, ""), 10);
  if (Number.isNaN(amount)) return null;
  const sym = (match[1] || "").trim();
  const currency = sym === "€" ? "eur" : sym === "£" ? "gbp" : sym === "$" ? "usd" : "";
  return { amount, currency, symbol: sym || (currency === "eur" ? "€" : currency === "gbp" ? "£" : "$") };
}

/** Prorate weekly price by nights (total for stay). Returns formatted string e.g. "€5,472". */
function calculatedTotalForStay(weeklyPriceStr, nightsStr, currencySymbol) {
  const parsed = parsePriceString(weeklyPriceStr);
  const nights = nightsStr ? parseInt(String(nightsStr).trim(), 10) : NaN;
  if (!parsed || parsed.amount <= 0 || !Number.isInteger(nights) || nights <= 0) return null;
  const total = Math.round((parsed.amount * nights) / 7);
  const sym = currencySymbol || parsed.symbol || "€";
  return sym + total.toLocaleString("en-GB", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

/**
 * Build Webflow fieldData for the "reservations" collection.
 * Budget and price are set to the calculated total for the stay (weekly × nights/7) when we have both.
 */
function buildFieldData(data) {
  const checkin = data.checkin || "";
  const checkout = data.checkout || "";
  const dateRange = [checkin, checkout].filter(Boolean).join(" — ");
  const slug = [
    (data.productName || "reservation").replace(/\s+/g, "-").toLowerCase(),
    checkin.replace(/-/g, ""),
    Date.now().toString(36),
  ].join("-");
  const reservationType = getReservationType(data.formType || "");

  const isTotalFromClient = data.priceIsTotal === true || data.priceIsTotal === "true";
  const calculatedTotal =
    isTotalFromClient
      ? (data.price && data.price.trim() ? data.price.trim() : null)
      : calculatedTotalForStay(data.price, data.nights, data.currency);
  const fallbackPrice = data.price && data.price.trim() ? data.price.trim() : "";
  const displayPrice = calculatedTotal || fallbackPrice;
  const displayBudget = calculatedTotal || data.price || data.budget || "";

  return {
    name: data.productName || "Reservation",
    slug: slug,
    "reservation-type": reservationType,
    "form-type": data.formType || "",
    "product-name": data.productName || "",
    "check-in": checkin,
    "check-out": checkout,
    "date-range": dateRange,
    "first-name": data.firstname || "",
    "last-name": data.lastname || "",
    email: data.email || "",
    phone: data.phone || "",
    guests: data.guests || "",
    children: data.children || "",
    nights: data.nights || "",
    price: displayPrice,
    budget: displayBudget,
    currency: data.currency || "",
    departure: data.departure || "",
    time: data.time || "",
    from: data.from || "",
    to: data.to || "",
    message: data.Message || "",
    pay: data.pay || "",
    cabins: data.cabins || "",
    length: data.length || "",
    luggages: data.luggages || "",
    "yacht-name": data.yacht || "",
    "property-name": data.property || "",
    "have-chartered-yacht-before":
      data["Have-you-chartered-a-yacht-before"] || "",
    // Main product picture (image-hover from collection item); Webflow Image field may require fileId in production
    ...(data.productImage && {
      "main-product-picture": { url: data.productImage },
    }),
  };
}

exports.handler = async function (event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: "Method Not Allowed" }),
    };
  }

  const token = process.env.WEBFLOW_API_TOKEN;
  const collectionId = process.env.WEBFLOW_COLLECTION_RESERVATIONS;

  if (!token) {
    console.error("WEBFLOW_API_TOKEN is not set");
    return {
      statusCode: 500,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: "Server configuration error" }),
    };
  }

  if (!collectionId) {
    console.error("WEBFLOW_COLLECTION_RESERVATIONS is not set");
    return {
      statusCode: 500,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        error: "WEBFLOW_COLLECTION_RESERVATIONS not set",
      }),
    };
  }

  let data;
  try {
    data = typeof event.body === "string" ? JSON.parse(event.body) : event.body;
  } catch (e) {
    return {
      statusCode: 400,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: "Invalid JSON body" }),
    };
  }

  const rawFields = buildFieldData(data);
  const fieldData = {};
  Object.keys(rawFields).forEach((k) => {
    if (rawFields[k] !== undefined && rawFields[k] !== null) {
      fieldData[k] = rawFields[k];
    }
  });

  // Use "Create Item (Live)" so the item is published immediately. This avoids 404 from
  // the separate publish endpoint when the site/collection hasn't been published in Webflow.
  const liveUrl = `https://api.webflow.com/v2/collections/${collectionId}/items/live`;
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  try {
    const createRes = await fetch(liveUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({
        isArchived: false,
        isDraft: false,
        fieldData,
      }),
    });

    const createText = await createRes.text();
    if (!createRes.ok) {
      console.error("Webflow CREATE (live) error:", createRes.status, createText, "collectionId:", collectionId);
      return {
        statusCode: createRes.status >= 500 ? 502 : 400,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          ok: false,
          error: "Webflow API error (create)",
          status: createRes.status,
          detail: createText.slice(0, 500),
        }),
      };
    }

    let createResult;
    try {
      createResult = JSON.parse(createText);
    } catch {
      createResult = createText ? { id: createText } : {};
    }

    const itemId = createResult.id;
    return {
      statusCode: 200,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        ok: true,
        id: itemId || null,
        formType: data.formType,
        reservationType: getReservationType(data.formType),
        published: true,
      }),
    };
  } catch (err) {
    console.error("create-reservation error:", err.message);
    return {
      statusCode: 500,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        error: err.message || "Failed to create reservation",
      }),
    };
  }
};
