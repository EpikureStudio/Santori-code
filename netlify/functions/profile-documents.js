/**
 * Profile KYC documents: read/write Webflow CMS "Profiles" File fields (passport-id, proof-of-address).
 * Memberstack has no file fields; each member maps to one CMS item whose slug = sanitized Memberstack member id.
 *
 * Env:
 *   WEBFLOW_API_TOKEN (required)
 *   WEBFLOW_SITE_ID (required) — Site ID for asset uploads
 *   WEBFLOW_COLLECTION_PROFILES (required) — Profiles collection ID
 *
 * GET  ?memberId=usr_xxx  — returns { passportId: {url,fileId}|null, proofOfAddress: {url,fileId}|null }
 * POST JSON { memberId, documentField, fileBase64, fileName, contentType? }
 *   documentField: "passport-id" | "proof-of-address"
 *   Max decoded file size 4MB (Netlify body limit). Webflow docs/images 4MB, documents up to 10MB — keep uploads reasonable.
 */

const crypto = require("crypto");

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

const MAX_FILE_BYTES = 4 * 1024 * 1024;

const ALLOWED_DOC_FIELDS = {
  "passport-id": "passport-id",
  "proof-of-address": "proof-of-address",
};

function withCors(headers) {
  return { ...CORS_HEADERS, ...headers };
}

function memberIdToSlug(memberId) {
  if (!memberId || typeof memberId !== "string") return "";
  return memberId
    .trim()
    .toLowerCase()
    .replace(/_/g, "-")
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeFileField(val) {
  if (val == null) return null;
  if (typeof val === "string") return { url: val, fileId: null };
  if (typeof val === "object" && val.url) return { url: val.url, fileId: val.fileId || null };
  return null;
}

function pickUploadDetail(details, ...keys) {
  if (!details || typeof details !== "object") return "";
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (details[k] != null && details[k] !== "") return String(details[k]);
  }
  return "";
}

/**
 * Append S3 POST fields in a stable order, then the file (must be last per AWS policy).
 */
async function postFileToS3(uploadUrl, uploadDetails, buffer, fileName, fallbackContentType) {
  const d = uploadDetails;
  const contentType =
    pickUploadDetail(d, "content-type", "contentType", "Content-Type") ||
    fallbackContentType ||
    "application/octet-stream";

  const fd = new FormData();
  const pairs = [
    ["acl", pickUploadDetail(d, "acl")],
    ["bucket", pickUploadDetail(d, "bucket")],
    ["X-Amz-Algorithm", pickUploadDetail(d, "X-Amz-Algorithm", "x-amz-algorithm", "XAmzAlgorithm")],
    ["X-Amz-Credential", pickUploadDetail(d, "X-Amz-Credential", "x-amz-credential", "XAmzCredential")],
    ["X-Amz-Date", pickUploadDetail(d, "X-Amz-Date", "x-amz-date", "XAmzDate")],
    ["key", pickUploadDetail(d, "key")],
    ["Policy", pickUploadDetail(d, "Policy", "policy")],
    ["X-Amz-Signature", pickUploadDetail(d, "X-Amz-Signature", "x-amz-signature", "XAmzSignature")],
    [
      "success_action_status",
      pickUploadDetail(d, "success_action_status", "successActionStatus") || "201",
    ],
    ["Content-Type", contentType],
    ["Cache-Control", pickUploadDetail(d, "Cache-Control", "cacheControl", "cache-control")],
  ];
  for (let i = 0; i < pairs.length; i++) {
    const name = pairs[i][0];
    const value = pairs[i][1];
    if (value !== "") fd.append(name, value);
  }

  const blob = new Blob([buffer], { type: contentType });
  fd.append("file", blob, fileName);

  const res = await fetch(uploadUrl, { method: "POST", body: fd });
  if (res.status !== 201 && res.status !== 200 && res.status !== 204) {
    const text = await res.text().catch(() => "");
    throw new Error(`S3 upload failed: ${res.status} ${text.slice(0, 200)}`);
  }
}

async function webflowCreateAsset(siteId, token, buffer, fileName) {
  const fileHash = crypto.createHash("md5").update(buffer).digest("hex");
  const createRes = await fetch(`https://api.webflow.com/v2/sites/${siteId}/assets`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fileName, fileHash }),
  });
  const text = await createRes.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch (_) {
    json = {};
  }
  if (!createRes.ok) {
    throw new Error(json.message || text.slice(0, 200) || "Webflow asset create failed");
  }
  return json;
}

async function uploadBytesAsWebflowAsset(siteId, token, buffer, fileName, contentType) {
  const created = await webflowCreateAsset(siteId, token, buffer, fileName);
  const uploadUrl = created.uploadUrl;
  const uploadDetails = created.uploadDetails;
  const hostedUrl = created.hostedUrl;
  if (!uploadUrl || !uploadDetails) {
    throw new Error("Webflow asset response missing uploadUrl or uploadDetails");
  }
  await postFileToS3(uploadUrl, uploadDetails, buffer, fileName, contentType);
  return hostedUrl || created.assetUrl || null;
}

async function getLiveItemBySlug(collectionId, token, slug) {
  const url = `https://api.webflow.com/v2/collections/${collectionId}/items/live?slug=${encodeURIComponent(slug)}&limit=1`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: data.message || "list items failed", items: [] };
  const items = data.items || [];
  return { items };
}

async function patchLiveItem(collectionId, token, itemId, fieldData) {
  const url = `https://api.webflow.com/v2/collections/${collectionId}/items/${itemId}/live`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fieldData }),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch (_) {
    json = {};
  }
  if (!res.ok) {
    throw new Error(json.message || text.slice(0, 300) || "Webflow patch failed");
  }
  return json;
}

async function createLiveProfileItem(collectionId, token, name, slug, fieldData) {
  const url = `https://api.webflow.com/v2/collections/${collectionId}/items/live`;
  const fd = {
    name: name || "Member",
    slug,
    ...fieldData,
  };
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      isArchived: false,
      isDraft: false,
      fieldData: fd,
    }),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch (_) {
    json = {};
  }
  if (!res.ok) {
    throw new Error(json.message || text.slice(0, 300) || "Webflow create profile failed");
  }
  return json;
}

exports.handler = async function (event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS, body: "" };
  }

  const token = process.env.WEBFLOW_API_TOKEN;
  const siteId = process.env.WEBFLOW_SITE_ID;
  const collectionId = process.env.WEBFLOW_COLLECTION_PROFILES;

  const missing = [];
  if (!token) missing.push("WEBFLOW_API_TOKEN");
  if (!siteId) missing.push("WEBFLOW_SITE_ID");
  if (!collectionId) missing.push("WEBFLOW_COLLECTION_PROFILES");
  if (missing.length) {
    console.error("profile-documents: missing env:", missing.join(", "));
    return {
      statusCode: 500,
      headers: withCors({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        error:
          "Netlify env not configured for profile-documents. Set: " +
          missing.join(", ") +
          ". Token also needs CMS + assets:write scopes.",
      }),
    };
  }

  if (event.httpMethod === "GET") {
    const memberId = (event.queryStringParameters && event.queryStringParameters.memberId) || "";
    const slug = memberIdToSlug(memberId);
    if (!slug) {
      return {
        statusCode: 400,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({ error: "Query parameter memberId is required" }),
      };
    }
    try {
      const { items, error } = await getLiveItemBySlug(collectionId, token, slug);
      if (error) {
        return {
          statusCode: 502,
          headers: withCors({ "Content-Type": "application/json" }),
          body: JSON.stringify({ error }),
        };
      }
      if (!items.length) {
        return {
          statusCode: 200,
          headers: withCors({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            slug,
            passportId: null,
            proofOfAddress: null,
          }),
        };
      }
      const fd = items[0].fieldData || {};
      return {
        statusCode: 200,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          slug,
          itemId: items[0].id,
          passportId: normalizeFileField(fd["passport-id"]),
          proofOfAddress: normalizeFileField(fd["proof-of-address"]),
        }),
      };
    } catch (err) {
      console.error("profile-documents GET:", err.message);
      return {
        statusCode: 500,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({ error: err.message || "Failed to load documents" }),
      };
    }
  }

  if (event.httpMethod === "POST") {
    let body;
    try {
      body = typeof event.body === "string" ? JSON.parse(event.body || "{}") : event.body || {};
    } catch (_) {
      return {
        statusCode: 400,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({ error: "Invalid JSON body" }),
      };
    }

    const memberId = (body.memberId || "").trim();
    const documentField = ALLOWED_DOC_FIELDS[body.documentField];
    const fileBase64 = body.fileBase64;
    const fileNameRaw = (body.fileName || "upload").trim() || "upload";
    const contentType = (body.contentType || "application/octet-stream").trim();

    const slug = memberIdToSlug(memberId);
    if (!slug || !documentField) {
      return {
        statusCode: 400,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          error: "memberId and documentField (passport-id | proof-of-address) are required",
        }),
      };
    }
    if (!fileBase64 || typeof fileBase64 !== "string") {
      return {
        statusCode: 400,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({ error: "fileBase64 is required" }),
      };
    }

    let buffer;
    try {
      buffer = Buffer.from(fileBase64, "base64");
    } catch (_) {
      return {
        statusCode: 400,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({ error: "Invalid base64 file data" }),
      };
    }
    if (!buffer.length || buffer.length > MAX_FILE_BYTES) {
      return {
        statusCode: 400,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          error: `File must be non-empty and at most ${MAX_FILE_BYTES} bytes`,
        }),
      };
    }

    const safeName = fileNameRaw.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 90);
    if (!safeName.includes(".")) {
      return {
        statusCode: 400,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({ error: "fileName must include an extension (e.g. .pdf, .jpg)" }),
      };
    }

    try {
      const hostedUrl = await uploadBytesAsWebflowAsset(siteId, token, buffer, safeName, contentType);
      if (!hostedUrl) {
        throw new Error("Upload succeeded but no asset URL returned");
      }

      const { items } = await getLiveItemBySlug(collectionId, token, slug);
      const fileValue = { url: hostedUrl };

      if (items.length) {
        const itemId = items[0].id;
        await patchLiveItem(collectionId, token, itemId, { [documentField]: fileValue });
      } else {
        const displayName = (body.memberName && String(body.memberName).trim()) || "Member";
        await createLiveProfileItem(collectionId, token, displayName, slug, {
          [documentField]: fileValue,
        });
      }

      return {
        statusCode: 200,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          ok: true,
          documentField,
          url: hostedUrl,
        }),
      };
    } catch (err) {
      console.error("profile-documents POST:", err.message);
      return {
        statusCode: 502,
        headers: withCors({ "Content-Type": "application/json" }),
        body: JSON.stringify({ error: err.message || "Upload failed" }),
      };
    }
  }

  return {
    statusCode: 405,
    headers: withCors({ "Content-Type": "application/json" }),
    body: JSON.stringify({ error: "Method Not Allowed" }),
  };
};
