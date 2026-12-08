/**
 * Netlify function: list reservations for a member by email (for profile history).
 * GET ?email=user@example.com
 *
 * Env: WEBFLOW_API_TOKEN (required)
 *      WEBFLOW_COLLECTION_RESERVATIONS (required) = Webflow collection ID for "reservations"
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

function withCors(headers) {
  return { ...CORS_HEADERS, ...headers };
}

/** Format YYYY-MM-DD to MM/DD/YYYY for display */
function formatDisplayDate(str) {
  if (!str || typeof str !== "string") return str || "";
  const parts = str.trim().split("-");
  if (parts.length !== 3) return str;
  return parts[1] + "/" + parts[2] + "/" + parts[0];
}

exports.handler = async function (event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS, body: "" };
  }
  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: "Method Not Allowed" }),
    };
  }

  const token = process.env.WEBFLOW_API_TOKEN;
  const collectionId = process.env.WEBFLOW_COLLECTION_RESERVATIONS;
  const email = (event.queryStringParameters && event.queryStringParameters.email) || "";

  if (!token || !collectionId) {
    console.error("WEBFLOW_API_TOKEN or WEBFLOW_COLLECTION_RESERVATIONS not set");
    return {
      statusCode: 500,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: "Server configuration error" }),
    };
  }

  if (!email || !email.includes("@")) {
    return {
      statusCode: 400,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: "Query parameter 'email' is required" }),
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const allItems = [];
  const limit = 100;
  let offset = 0;
  let hasMore = true;

  try {
    while (hasMore) {
      const url = `https://api.webflow.com/v2/collections/${collectionId}/items?limit=${limit}&offset=${offset}&sort_by=createdOn&sort_order=desc`;
      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const text = await res.text();
      if (!res.ok) {
        console.error("Webflow list error:", res.status, text);
        return {
          statusCode: res.status >= 500 ? 502 : 400,
          headers: withCors({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            error: "Failed to load reservations",
            detail: text.slice(0, 300),
          }),
        };
      }

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        return {
          statusCode: 500,
          headers: withCors({ "Content-Type": "application/json" }),
          body: JSON.stringify({ error: "Invalid response from CMS" }),
        };
      }

      const items = data.items || [];
      allItems.push(...items);

      if (items.length < limit) {
        hasMore = false;
      } else {
        offset += limit;
        if (offset >= 500) break; // cap total fetch
      }
    }

    const forMember = allItems.filter((item) => {
      const itemEmail = (item.fieldData && item.fieldData.email) || "";
      return itemEmail.trim().toLowerCase() === normalizedEmail;
    });

    const reservations = forMember.map((item) => {
      const fd = item.fieldData || {};
      const checkin = fd["check-in"] || "";
      const checkout = fd["check-out"] || "";
      const rawPrice = fd.price != null && String(fd.price).trim() !== "" ? String(fd.price).trim() : "";
      const rawBudget = fd.budget != null && String(fd.budget).trim() !== "" ? String(fd.budget).trim() : "";
      const currency = fd.currency != null && String(fd.currency).trim() !== "" ? String(fd.currency).trim() : "";
      const rawValue = rawPrice || rawBudget;
      let priceDisplay = "—";
      if (rawValue) {
        priceDisplay = currency && !/^[£$€]/.test(rawValue) ? currency + (rawValue.indexOf(" ") === -1 ? " " : "") + rawValue : rawValue;
      } else if (currency) {
        priceDisplay = currency + " —";
      }
      const mainPic = fd["main-product-picture"];
      const imageUrl =
        mainPic == null
          ? null
          : typeof mainPic === "string"
            ? mainPic
            : mainPic.url || null;
      return {
        type: fd["reservation-type"] || fd["form-type"] || "Reservation",
        name: fd["product-name"] || fd.name || "—",
        guests: fd.guests != null && String(fd.guests).trim() !== "" ? String(fd.guests).trim() : "—",
        checkin: formatDisplayDate(checkin),
        checkout: formatDisplayDate(checkout),
        price: priceDisplay,
        imageUrl: imageUrl || null,
      };
    });

    return {
      statusCode: 200,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ reservations }),
    };
  } catch (err) {
    console.error("get-reservations error:", err.message);
    return {
      statusCode: 500,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: err.message || "Failed to load reservations" }),
    };
  }
};
