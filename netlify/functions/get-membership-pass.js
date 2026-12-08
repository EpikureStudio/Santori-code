/**
 * Netlify function: get or create a PassKit membership pass for the current member.
 * Called from the profile page to enroll/update the member in PassKit and return the pass URL.
 *
 * Env:
 *   PASSKIT_API_TOKEN   (required) Long-lived API token from PassKit → Project Settings → Pass API's
 *   PASSKIT_PROGRAM_ID  (required) Program ID for "SANTORI PRIVATE MEMBERS CLUB" (from PassKit)
 *   PASSKIT_API_BASE    (optional) https://api.pub1.passkit.io (EU) or https://api.pub2.passkit.io (US)
 *   PASSKIT_PASS_URL_TEMPLATE (optional) URL template with {{memberId}} and {{programId}} for Add to Wallet link
 *
 * Request body (JSON): { email, firstName, lastName, planId }
 * Response: { passUrl?, memberId?, error?, tierId?, displayName? }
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

/** Map Memberstack planId (e.g. pln_gold-xxx, pln_platinum-xxx) to PassKit tier ID */
function planIdToTierId(planId) {
  if (!planId || typeof planId !== "string") return null;
  const match = planId.match(/pln_([a-zA-Z]+)/);
  if (!match) return null;
  let name = match[1].toLowerCase();
  if (name === "platinium") name = "platinum";
  const map = {
    gold: "gold",
    platinum: "base",
    titanium: "titanium",
    silver: "silver",
    diamond: "diamond",
  };
  return map[name] || null;
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

const LOG = "[get-membership-pass]";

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

  const token = process.env.PASSKIT_API_TOKEN;
  const programId = process.env.PASSKIT_PROGRAM_ID;
  const apiBase = (process.env.PASSKIT_API_BASE || "https://api.pub1.passkit.io").replace(/\/$/, "");
  const passUrlTemplate = process.env.PASSKIT_PASS_URL_TEMPLATE || "";

  console.log(LOG, "env", {
    hasToken: !!token,
    hasProgramId: !!programId,
    apiBase,
    passUrlTemplateSet: !!passUrlTemplate,
    passUrlTemplatePreview: passUrlTemplate ? passUrlTemplate.slice(0, 60) : "",
  });

  if (!token || !programId) {
    console.error(LOG, "PASSKIT_API_TOKEN or PASSKIT_PROGRAM_ID not set");
    return {
      statusCode: 500,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: "Server configuration error" }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (_) {
    return {
      statusCode: 400,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: "Invalid JSON body" }),
    };
  }

  const email = (body.email || "").trim();
  const firstName = (body.firstName || body.first_name || "").trim();
  const lastName = (body.lastName || body.last_name || "").trim();
  const planId = body.planId || body.plan_id || "";

  if (!email || !email.includes("@")) {
    return {
      statusCode: 400,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: "email is required" }),
    };
  }

  const tierId = planIdToTierId(planId);
  console.log(LOG, "request", { email: email.replace(/@.*/, "@…"), tierId, planId: String(planId).slice(0, 40) });
  if (!tierId) {
    return {
      statusCode: 400,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        error: "Unsupported membership plan",
        hint: "planId must map to a PassKit tier (e.g. gold, platinum, titanium)",
      }),
    };
  }

  const displayName = [firstName, lastName].filter(Boolean).join(" ") || email;
  const externalId = email;

  const memberPayload = {
    programId,
    tierId,
    externalId,
    person: {
      displayName,
      emailAddress: email,
      forename: firstName || undefined,
      surname: lastName || undefined,
    },
    status: "ACTIVE",
  };

  const authHeader = { Authorization: `Bearer ${token}` };
  const contentType = { "Content-Type": "application/json" };
  const headers = { ...authHeader, ...contentType };

  try {
    const getUrl = `${apiBase}/members/member/externalId/${encodeURIComponent(programId)}/${encodeURIComponent(externalId)}`;
    console.log(LOG, "PassKit GET by programId + externalId (email redacted in logs)");
    const getRes = await fetch(getUrl, { method: "GET", headers });
    console.log(LOG, "PassKit GET status", getRes.status);

    if (getRes.ok) {
      const existing = await getRes.json();
      const memberId = existing.id;
      console.log(LOG, "existing member → PUT update", { memberId });
      const putUrl = `${apiBase}/members/member`;
      const putRes = await fetch(putUrl, {
        method: "PUT",
        headers,
        body: JSON.stringify({ ...existing, ...memberPayload, id: memberId, operation: "OPERATION_PATCH" }),
      });
      if (!putRes.ok) {
        const errText = await putRes.text();
        console.error("PassKit PUT member error:", putRes.status, errText);
        return {
          statusCode: 502,
          headers: withCors({ "Content-Type": "application/json" }),
          body: JSON.stringify({ error: "Failed to update pass", details: errText.slice(0, 200) }),
        };
      }
      const passUrl = passUrlTemplate
        ? passUrlTemplate.replace(/\{\{memberId\}\}/g, memberId).replace(/\{\{programId\}\}/g, programId)
        : null;
      console.log(LOG, "200 update", { memberId, hasPassUrl: !!passUrl });
      return {
        statusCode: 200,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({ memberId, passUrl, tierId, displayName }),
      };
    }

    if (getRes.status === 404) {
      console.log(LOG, "no existing member → POST create");
      const postUrl = `${apiBase}/members/member`;
      const postRes = await fetch(postUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(memberPayload),
      });
      if (!postRes.ok) {
        const errText = await postRes.text();
        console.error("PassKit POST member error:", postRes.status, errText);
        return {
          statusCode: 502,
          headers: withCors({ "Content-Type": "application/json" }),
          body: JSON.stringify({ error: "Failed to create pass", details: errText.slice(0, 200) }),
        };
      }
      const created = await postRes.json();
      const memberId = created.id;
      const passUrl = passUrlTemplate
        ? passUrlTemplate.replace(/\{\{memberId\}\}/g, memberId).replace(/\{\{programId\}\}/g, programId)
        : null;
      console.log(LOG, "200 create", { memberId, hasPassUrl: !!passUrl });
      return {
        statusCode: 200,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({ memberId, passUrl, tierId, displayName }),
      };
    }

    const errText = await getRes.text();
    console.error("PassKit GET member error:", getRes.status, errText);
    return {
      statusCode: 502,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: "PassKit request failed", details: errText.slice(0, 200) }),
    };
  } catch (err) {
    console.error("get-membership-pass error:", err.message);
    return {
      statusCode: 500,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({ error: err.message || "Internal server error" }),
    };
  }
};
