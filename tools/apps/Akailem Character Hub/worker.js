const NOTION_VERSION = "2026-03-11";

// The main character list is intentionally tiny. These fields are enough for
// dashboard basics (birthdays/recent updates) without resolving any relations.
const LIST_FIELDS = new Set([
  "Name", "Birthdate", "Gender", "Pronouns", "MBTI", "Moral Alignment",
  "Temperament", "Zodiac Sign", "Hogwarts House", "Aura Colour",
  "Handedness", "Animal", "Plant", "Season", "Scent"
]);

// Only these relations are resolved when a single profile is opened.
const PROFILE_RELATION_FIELDS = new Set([
  "Race",
  "Birth Place",
  "Residence",
  "Nature",
  "Domain",
  "Groups",
  "Group/Organization",
  "Relationship Map",
  "Chapter Appearances",
  "Chapter Mentions",
  "Events",
  "Spells & Items",
  "Gallery",
  "Members", "Locations", "Characters", "Fauna & Flora", "Chapters Featured", "Resonant's Nature"
]);

const LIST_CACHE_SECONDS = 300;          // 5 minutes
const PROFILE_CACHE_SECONDS = 300;       // 5 minutes
const RELATION_CACHE_SECONDS = 86400;    // 24 hours
const RELATION_CONCURRENCY = 2;
const MAX_RETRIES = 7;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const allowedOrigin = env.ALLOWED_ORIGIN || "https://aquafia.github.io";
    const cors = corsHeaders(request, allowedOrigin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method !== "GET") {
      return json({ error: "Method not allowed" }, 405, cors);
    }

    if (url.pathname === "/" || url.pathname === "/health") {
      return json({
        name: "Akailem API",
        status: "online",
        endpoints: {
          characters: "/api/characters",
          character: "/api/characters/:id",
          groups: "/api/groups",
          group: "/api/groups/:id",
          places: "/api/places",
          place: "/api/places/:id",
          resolve: "/api/resolve/:id"
        }
      }, 200, cors);
    }

    try {
      requireEnv(env);

      if (url.pathname === "/api/characters") {
        return await listCharacters(url, env, ctx, cors);
      }

      if (url.pathname === "/api/groups") {
        return await listGroups(url, env, ctx, cors);
      }
      const groupMatch = url.pathname.match(/^\/api\/groups\/([0-9a-fA-F-]{32,36})$/);
      if (groupMatch) return await getGroupProfile(groupMatch[1], url, env, ctx, cors);

      // Temporary read-only diagnostics; remove after resolving the relation issue.
      const diagnosticMatch = url.pathname.match(/^\/api\/diagnostics\/places\/([0-9a-fA-F-]{32,36})\/characters$/);
      if (diagnosticMatch) return await diagnosePlaceCharacters(diagnosticMatch[1], env, cors);

      if (url.pathname === "/api/places") return await listPlaces(url, env, ctx, cors);
      const placeMatch = url.pathname.match(/^\/api\/places\/([0-9a-fA-F-]{32,36})$/);
      if (placeMatch) return await getPlaceProfile(placeMatch[1], url, env, ctx, cors);

      const resolveMatch = url.pathname.match(/^\/api\/resolve\/([0-9a-fA-F-]{32,36})$/);
      if (resolveMatch) {
        const id = normalizeId(resolveMatch[1]);
        const key = new Request(`${url.origin}/api/resolve/${id}`);
        const cached = await caches.default.match(key);
        if (cached) return withCors(cached, cors);
        const page = await notionFetch(`https://api.notion.com/v1/pages/${id}`, env.NOTION_TOKEN);
        const source = normalizeId(page.parent?.data_source_id || "");
        const kind = source && source === normalizeId(env.NOTION_CHARACTERS_SOURCE_ID) ? "character"
          : source && source === normalizeId(env.NOTION_GROUPS_SOURCE_ID) ? "group"
          : source && source === normalizeId(env.NOTION_PLACES_SOURCE_ID) ? "place" : "unconnected";
        const response = json({ kind }, 200, { ...cors, "Cache-Control": "public, max-age=300" });
        ctx.waitUntil(caches.default.put(key, cacheNeutralCopy(response, 300)));
        return response;
      }

      const match = url.pathname.match(/^\/api\/characters\/([0-9a-fA-F-]{32,36})$/);
      if (match) {
        return await getCharacterProfile(match[1], url, env, ctx, cors);
      }

      return json({ error: "Not found" }, 404, cors);
    } catch (error) {
      console.error("Akailem API error:", error);
      return json({
        error: "Unable to load Notion data.",
        details: error.message
      }, 500, cors);
    }
  }
};

function requireEnv(env) {
  if (!env.NOTION_TOKEN) throw new Error("NOTION_TOKEN is missing.");
  if (!env.NOTION_CHARACTERS_SOURCE_ID) {
    throw new Error("NOTION_CHARACTERS_SOURCE_ID is missing.");
  }
}

async function listCharacters(url, env, ctx, cors) {
  const forceRefresh = url.searchParams.get("refresh") === "1";
  const cache = caches.default;
  const cacheKey = new Request(`${url.origin}/api/characters`);

  if (!forceRefresh) {
    const cached = await cache.match(cacheKey);
    if (cached) return withCors(cached, cors);
  }

  const pages = await queryAll(env.NOTION_CHARACTERS_SOURCE_ID, env.NOTION_TOKEN);
  const characters = pages.map(normalizeListPage);

  const response = json({
    count: characters.length,
    characters,
    meta: { mode: "lightweight", cachedForSeconds: LIST_CACHE_SECONDS }
  }, 200, {
    ...cors,
    "Cache-Control": `public, max-age=${LIST_CACHE_SECONDS}`
  });

  ctx.waitUntil(cache.put(cacheKey, cacheNeutralCopy(response, LIST_CACHE_SECONDS)));
  return response;
}

async function getCharacterProfile(id, url, env, ctx, cors) {
  const forceRefresh = url.searchParams.get("refresh") === "1";
  const cleanId = normalizeId(id);
  const cache = caches.default;
  const cacheKey = new Request(`${url.origin}/api/characters/${cleanId}`);

  if (!forceRefresh) {
    const cached = await cache.match(cacheKey);
    if (cached) return withCors(cached, cors);
  }

  // Retrieve only the clicked character instead of resolving every character.
  const page = await notionFetch(
    `https://api.notion.com/v1/pages/${cleanId}`,
    env.NOTION_TOKEN
  );

  await hydrateLargeRelations(page, env.NOTION_TOKEN);
  const relationNames = await resolveRelationsForPage(page, env.NOTION_TOKEN, ctx);
  const character = normalizeFullPage(page, relationNames);

  const response = json({ character }, 200, {
    ...cors,
    "Cache-Control": `public, max-age=${PROFILE_CACHE_SECONDS}`
  });

  ctx.waitUntil(cache.put(cacheKey, cacheNeutralCopy(response, PROFILE_CACHE_SECONDS)));
  return response;
}


async function listGroups(url, env, ctx, cors) {
  if (!env.NOTION_GROUPS_SOURCE_ID) throw new Error("NOTION_GROUPS_SOURCE_ID is missing.");
  const force = url.searchParams.get("refresh") === "1";
  const key = new Request(`${url.origin}/api/groups`);
  if (!force) { const cached = await caches.default.match(key); if (cached) return withCors(cached, cors); }
  const pages = await queryAll(env.NOTION_GROUPS_SOURCE_ID, env.NOTION_TOKEN, "Nom");
  const groups = pages.map(page => {
    const properties = {};
    for (const name of ["Nom", "Summary", "Type", "Creation Date"]) {
      if (page.properties?.[name]) properties[name] = normalizeProperty(page.properties[name], new Map());
    }
    return { id: page.id, name: properties.Nom || "Unnamed Group", url: page.url,
      createdTime: page.created_time, lastEditedTime: page.last_edited_time, properties };
  });
  const response = json({ count: groups.length, groups }, 200, { ...cors,
    "Cache-Control": `public, max-age=${LIST_CACHE_SECONDS}` });
  ctx.waitUntil(caches.default.put(key, cacheNeutralCopy(response, LIST_CACHE_SECONDS)));
  return response;
}

async function getGroupProfile(id, url, env, ctx, cors) {
  if (!env.NOTION_GROUPS_SOURCE_ID) throw new Error("NOTION_GROUPS_SOURCE_ID is missing.");
  const cleanId = normalizeId(id);
  const key = new Request(`${url.origin}/api/groups/${cleanId}`);
  if (url.searchParams.get("refresh") !== "1") {
    const cached = await caches.default.match(key);
    if (cached) return withCors(cached, cors);
  }
  const page = await notionFetch(`https://api.notion.com/v1/pages/${cleanId}`, env.NOTION_TOKEN);
  if (page.parent?.data_source_id && normalizeId(page.parent.data_source_id) !== normalizeId(env.NOTION_GROUPS_SOURCE_ID)) {
    return json({ error: "This page is not a group." }, 404, cors);
  }
  await hydrateLargeRelations(page, env.NOTION_TOKEN);
  const relations = await resolveRelationsForPage(page, env.NOTION_TOKEN, ctx);
  const group = normalizeFullPage(page, relations);
  group.name = group.properties.Nom || pageTitle(page) || "Unnamed Group";
  const response = json({ group }, 200, { ...cors,
    "Cache-Control": `public, max-age=${PROFILE_CACHE_SECONDS}` });
  ctx.waitUntil(caches.default.put(key, cacheNeutralCopy(response, PROFILE_CACHE_SECONDS)));
  return response;
}

async function diagnosePlaceCharacters(id, env, cors) {
  const pageId = normalizeId(id);
  const output = { pageId, notionVersion: NOTION_VERSION };
  try {
    const page = await notionFetch(`https://api.notion.com/v1/pages/${pageId}`, env.NOTION_TOKEN);
    const prop = page.properties?.Characters;
    output.page = {
      charactersPresent: Boolean(prop),
      propertyType: prop?.type || null,
      propertyId: prop?.id || null,
      initialCount: prop?.relation?.length ?? null,
      hasMore: prop?.has_more ?? null,
      propertyNames: Object.keys(page.properties || {})
    };
    if (prop?.id) {
      const endpoint = new URL(`https://api.notion.com/v1/pages/${pageId}/properties/${encodeNotionPropertyId(prop.id)}`);
      endpoint.searchParams.set("page_size", "100");
      const pages = [];
      let cursor;
      for (let i = 0; i < 5; i++) {
        if (cursor) endpoint.searchParams.set("start_cursor", cursor);
        let payload;
        try { payload = await notionFetch(endpoint.toString(), env.NOTION_TOKEN); }
        catch (error) { pages.push({ error: String(error.message || error) }); break; }
        pages.push({ object: payload?.object || null, type: payload?.type || null,
          resultCount: payload?.results?.length ?? null,
          relationCount: (payload?.results || []).filter(x => x?.relation?.id).length,
          itemTypes: [...new Set((payload?.results || []).map(x => x?.type || "unknown"))],
          hasMore: payload?.has_more ?? null, nextCursorPresent: Boolean(payload?.next_cursor) });
        cursor = payload?.has_more ? payload?.next_cursor : null;
        if (!cursor) break;
      }
      output.propertyEndpoint = pages;
    }
  } catch (error) { output.pageError = String(error.message || error); }
  return json(output, 200, {...cors, "Cache-Control":"no-store"});
}

async function listPlaces(url, env, ctx, cors) {
  if (!env.NOTION_PLACES_SOURCE_ID) throw new Error("NOTION_PLACES_SOURCE_ID is missing.");
  const force = url.searchParams.get("refresh") === "1";
  const key = new Request(`${url.origin}/api/places`);
  if (!force) { const cached = await caches.default.match(key); if (cached) return withCors(cached, cors); }
  const pages = await queryAll(env.NOTION_PLACES_SOURCE_ID, env.NOTION_TOKEN, "Name");
  const places = pages.map(page => {
    const properties = {};
    for (const name of ["Name","Summary","Dimension","Region"]) {
      if (page.properties?.[name]) properties[name] = normalizeProperty(page.properties[name], new Map());
    }
    return {id:page.id,name:properties.Name || "Unnamed Location",url:page.url,
      createdTime:page.created_time,lastEditedTime:page.last_edited_time,properties};
  });
  const response = json({count:places.length,places},200,{...cors,"Cache-Control":`public, max-age=${LIST_CACHE_SECONDS}`});
  ctx.waitUntil(caches.default.put(key,cacheNeutralCopy(response,LIST_CACHE_SECONDS)));
  return response;
}
async function getPlaceProfile(id, url, env, ctx, cors) {
  if (!env.NOTION_PLACES_SOURCE_ID) throw new Error("NOTION_PLACES_SOURCE_ID is missing.");
  const cleanId = normalizeId(id);
  const key = new Request(`${url.origin}/api/places/${cleanId}?relation_fetch=6`);
  if (url.searchParams.get("refresh") !== "1") {
    const cached = await caches.default.match(key);
    if (cached) return withCors(cached,cors);
  }
  const page = await notionFetch(`https://api.notion.com/v1/pages/${cleanId}`,env.NOTION_TOKEN);
  if (page.parent?.data_source_id && normalizeId(page.parent.data_source_id) !== normalizeId(env.NOTION_PLACES_SOURCE_ID)) {
    return json({error:"This page is not a location."},404,cors);
  }
  // Fetch once per relation. hydrateLargeRelations + hydratePlaceRelations
  // previously repeated requests and could create duplicate entries.
  await hydratePlaceRelations(page, env.NOTION_TOKEN);
  const relations = await resolveRelationsForPage(page,env.NOTION_TOKEN,ctx);
  await recoverCharacterTitles(page, relations, env);
  const place = normalizeFullPage(page,relations);
  place.name = place.properties.Name || pageTitle(page) || "Unnamed Location";
  const response = json({place},200,{...cors,"Cache-Control":`public, max-age=${PROFILE_CACHE_SECONDS}`});
  ctx.waitUntil(caches.default.put(key,cacheNeutralCopy(response,PROFILE_CACHE_SECONDS)));
  return response;
}

async function queryAll(sourceId, token, sortProperty = "Name") {
  const results = [];
  let cursor;

  do {
    const body = {
      page_size: 100,
      sorts: [{ property: sortProperty, direction: "ascending" }]
    };
    if (cursor) body.start_cursor = cursor;

    const response = await notionFetch(
      `https://api.notion.com/v1/data_sources/${sourceId}/query`,
      token,
      { method: "POST", body: JSON.stringify(body) }
    );

    results.push(...(response.results || []));
    cursor = response.has_more ? response.next_cursor : undefined;
  } while (cursor);

  return results;
}

function normalizeListPage(page) {
  const properties = {};
  for (const [name, value] of Object.entries(page.properties || {})) {
    if (LIST_FIELDS.has(name)) properties[name] = normalizeProperty(value, new Map());
  }

  return {
    id: page.id,
    url: page.url,
    name: properties.Name || "Unnamed Character",
    createdTime: page.created_time,
    lastEditedTime: page.last_edited_time,
    properties
  };
}

function normalizeFullPage(page, relationNames) {
  const properties = Object.fromEntries(
    Object.entries(page.properties || {}).map(([name, value]) => [
      name,
      normalizeProperty(value, relationNames)
    ])
  );

  return {
    id: page.id,
    url: page.url,
    name: properties.Name || "Unnamed Character",
    createdTime: page.created_time,
    lastEditedTime: page.last_edited_time,
    properties
  };
}


async function hydrateLargeRelations(page, token) {
  const jobs = [];

  for (const [name, property] of Object.entries(page.properties || {})) {
    if (property?.type !== "relation" || !PROFILE_RELATION_FIELDS.has(name)) continue;
    if (!property.has_more) continue;
    jobs.push(loadCompleteRelation(page.id, property.id, token).then(ids => {
      // Notion can return an empty property-item list even when the page
      // response contains 25 valid relation IDs. Never discard those IDs.
      const existing = (property.relation || []).map(item => item.id).filter(Boolean);
      const merged = [...new Set([...existing, ...ids])];
      property.relation = merged.map(id => ({ id }));
      property.has_more = ids.length > 0 ? false : property.has_more;
    }).catch(error => {
      console.error(`Could not hydrate relation ${name} for ${page.id}:`, error);
    }));
  }

  // A character usually has no oversized relations. If it does, fetch only
  // those properties and keep the concurrency low.
  for (let i = 0; i < jobs.length; i += RELATION_CONCURRENCY) {
    await Promise.all(jobs.slice(i, i + RELATION_CONCURRENCY));
  }
}

async function hydratePlaceRelations(page, token) {
  const names = ["Characters", "Groups", "Events", "Fauna & Flora", "Chapters Featured", "Resonant's Nature"];
  // Fetch relation IDs from the dedicated property endpoint regardless of
  // page.properties[name].has_more, which is not a reliable completeness test.
  for (const name of names) {
    const prop = page.properties?.[name];
    if (!prop || prop.type !== "relation") continue;
    try {
      const ids = await loadCompleteRelation(page.id, prop.id, token);
      const existing = (prop.relation || []).map(item => item.id).filter(Boolean);
      const merged = [...new Set([...existing, ...ids])];
      prop.relation = merged.map(id => ({id}));
      if (ids.length) prop.has_more = false;
    } catch (error) {
      // Preserve the original page response rather than losing existing IDs.
      console.error(`Could not load ${name} relations for ${page.id}:`, error);
    }
  }
}

// If individual page title lookups are unavailable, use the lightweight
// Characters data source listing to resolve IDs already present on the page.
// This does not fabricate a 26th relation when Notion returns only 25 IDs.
async function recoverCharacterTitles(page, relationNames, env) {
  const entries = page.properties?.Characters?.relation || [];
  const unresolved = new Set(entries.map(item => normalizeId(item.id)).filter(id => !relationNames.get(id)?.name));
  if (!unresolved.size || !env.NOTION_CHARACTERS_SOURCE_ID) return;
  try {
    const characters = await queryAll(env.NOTION_CHARACTERS_SOURCE_ID, env.NOTION_TOKEN);
    for (const character of characters) {
      const id = normalizeId(character.id);
      if (!unresolved.has(id)) continue;
      const name = pageTitle(character);
      if (name) relationNames.set(id, { id, name, url: character.url || null });
    }
  } catch (error) {
    console.error(`Could not recover character titles for ${page.id}:`, error);
  }
}

// Notion property IDs may already contain percent-encoded characters (e.g. w_%5Ck).
// Encoding the percent sign a second time changes the property ID and can
// yield an empty property-item list even though the page contains relations.
function encodeNotionPropertyId(id) {
  let decoded = String(id);
  try { decoded = decodeURIComponent(decoded); } catch (_) { /* raw ID */ }
  return encodeURIComponent(decoded);
}

async function loadCompleteRelation(pageId, propertyId, token) {
  const ids = [];
  let cursor;

  do {
    const endpoint = new URL(`https://api.notion.com/v1/pages/${normalizeId(pageId)}/properties/${encodeNotionPropertyId(propertyId)}`);
    endpoint.searchParams.set("page_size", "100");
    if (cursor) endpoint.searchParams.set("start_cursor", cursor);

    const payload = await notionFetch(endpoint.toString(), token);
    for (const item of payload.results || []) {
      const id = item?.relation?.id;
      if (id) ids.push(normalizeId(id));
    }
    cursor = payload.has_more ? payload.next_cursor : undefined;
  } while (cursor);

  return [...new Set(ids)];
}

async function resolveRelationsForPage(page, token, ctx) {
  const ids = new Set();

  for (const [name, property] of Object.entries(page.properties || {})) {
    if (property?.type !== "relation" || !PROFILE_RELATION_FIELDS.has(name)) continue;
    for (const item of property.relation || []) {
      if (item?.id) ids.add(normalizeId(item.id));
    }
  }

  const uniqueIds = [...ids];
  const map = new Map();
  let cursor = 0;

  async function worker() {
    while (cursor < uniqueIds.length) {
      const id = uniqueIds[cursor++];
      try {
        map.set(id, await getRelationTitle(id, token, ctx));
      } catch (error) {
        // Preserve the relation ID. The frontend shows a clear fallback chip
        // if Notion does not allow the linked page title to be retrieved.
        console.error(`Relation lookup failed for ${id}:`, error);
        map.set(id, { id, name: null, unavailable: true });
      }
    }
  }

  const count = Math.min(RELATION_CONCURRENCY, uniqueIds.length);
  await Promise.all(Array.from({ length: count }, worker));
  return map;
}

async function getRelationTitle(id, token, ctx) {
  const cache = caches.default;
  const cacheKey = new Request(`https://akailem-cache.local/relation/${normalizeId(id)}`);
  const cached = await cache.match(cacheKey);
  if (cached) return cached.json();

  const page = await notionFetch(
    `https://api.notion.com/v1/pages/${normalizeId(id)}`,
    token
  );

  const result = {
    id: normalizeId(id),
    name: pageTitle(page) || null,
    url: page.url || null
  };

  // Cache only successful, titled lookups. Failures are not cached, so a
  // temporary Notion error can recover naturally on the next profile open.
  if (result.name) {
    const cachedResponse = new Response(JSON.stringify(result), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": `public, max-age=${RELATION_CACHE_SECONDS}`
      }
    });
    ctx.waitUntil(cache.put(cacheKey, cachedResponse));
  }

  return result;
}

function pageTitle(page) {
  for (const property of Object.values(page.properties || {})) {
    if (property?.type === "title") {
      const value = text(property.title).trim();
      if (value) return value;
    }
  }
  return null;
}

function normalizeProperty(property, relationNames) {
  if (!property) return null;

  switch (property.type) {
    case "title": return text(property.title);
    case "rich_text": return text(property.rich_text);
    case "number": return property.number;
    case "checkbox": return property.checkbox;
    case "url": return property.url;
    case "email": return property.email;
    case "phone_number": return property.phone_number;
    case "select": return property.select?.name ?? null;
    case "status": return property.status?.name ?? null;
    case "multi_select": return (property.multi_select || []).map(item => item.name);
    case "date":
      return property.date ? {
        start: property.date.start,
        end: property.date.end,
        timeZone: property.date.time_zone
      } : null;
    case "people":
      return (property.people || []).map(person => ({ id: person.id, name: person.name || null }));
    case "relation": {
      const seen = new Set();
      return (property.relation || []).flatMap(item => {
        const id = normalizeId(item?.id);
        if (!id || seen.has(id)) return [];
        seen.add(id);
        return [relationNames.get(id) || { id, name: null, unavailable: true }];
      });
    }
    case "formula": return normalizeFormula(property.formula);
    case "rollup": return normalizeRollup(property.rollup, relationNames);
    case "files":
      return (property.files || []).map(file => ({
        name: file.name,
        url: file.type === "external" ? file.external?.url : file.file?.url
      }));
    default: return null;
  }
}

function normalizeFormula(formula) {
  if (!formula) return null;
  if (formula.type === "date") return formula.date;
  return formula[formula.type] ?? null;
}

function normalizeRollup(rollup, relationNames) {
  if (!rollup) return null;
  if (rollup.type === "array") {
    return (rollup.array || []).map(item => normalizeProperty(item, relationNames));
  }
  return rollup[rollup.type] ?? null;
}

async function notionFetch(url, token, init = {}, retriesRemaining = MAX_RETRIES) {
  let response;

  try {
    response = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
        ...(init.headers || {})
      }
    });
  } catch (error) {
    if (retriesRemaining <= 0) throw error;
    await sleep(backoffMs(MAX_RETRIES - retriesRemaining));
    return notionFetch(url, token, init, retriesRemaining - 1);
  }

  let payload = null;
  try { payload = await response.json(); } catch {}
  if (response.ok) return payload;

  const retryable = response.status === 408 || response.status === 409 || response.status === 429 || response.status >= 500;
  if (retryable && retriesRemaining > 0) {
    const retryAfter = Number(response.headers.get("Retry-After"));
    const delay = Number.isFinite(retryAfter) && retryAfter > 0
      ? Math.max(500, retryAfter * 1000)
      : backoffMs(MAX_RETRIES - retriesRemaining);
    await sleep(delay);
    return notionFetch(url, token, init, retriesRemaining - 1);
  }

  throw new Error(`${payload?.message || `Notion returned HTTP ${response.status}.`} (${response.status})`);
}

function backoffMs(attempt) {
  const base = Math.min(12000, 600 * (2 ** attempt));
  return base + Math.floor(Math.random() * 350);
}

function normalizeId(id) {
  return String(id || "").replace(/-/g, "").toLowerCase();
}

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
function text(items = []) { return items.map(item => item.plain_text || "").join(""); }

function corsHeaders(request, allowedOrigin) {
  // "null" is the Origin sent by browsers for file:// pages.
  // Only the production site and local files are allowed.
  const origin = request.headers.get("Origin");
  const allowedOrigins = new Set([allowedOrigin, "null"]);
  const selectedOrigin = allowedOrigins.has(origin) ? origin : allowedOrigin;
  return {
    "Access-Control-Allow-Origin": selectedOrigin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function withCors(response, cors) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(cors)) headers.set(key, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function cacheNeutralCopy(response, seconds) {
  return new Response(response.clone().body, {
    status: response.status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": `public, max-age=${seconds}`
    }
  });
}

function json(data, status, headers = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}
