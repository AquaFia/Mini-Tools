# Akailem World Hub — Characters, Groups & Places

## Deploy

1. In Cloudflare Worker settings, add a **text variable**:
   `NOTION_PLACES_SOURCE_ID=1e910840-20d5-815d-b254-000bc6f69f9b`
2. Keep the existing `NOTION_TOKEN`, `NOTION_CHARACTERS_SOURCE_ID`, `NOTION_GROUPS_SOURCE_ID`, and `ALLOWED_ORIGIN` variables unchanged.
3. Ensure the Notion integration has access to **Places - Database** (and linked databases for relation names).
4. Replace and deploy `worker.js` to Cloudflare.
5. Replace `index.html`, `styles.css`, and `app.js` on GitHub Pages or in your local testing folder.

The frontend still works directly via `file://` for local testing. The Worker permits `Origin: null` as in the previous version. Do not use this setup if API data must be private.

## Connected sources

- Characters: `1e910840-20d5-8161-817c-000bc7b58a2e`
- Groups: `1fd10840-20d5-807a-8f71-000ba7ee23f0`
- Places: `1e910840-20d5-815d-b254-000bc6f69f9b`

## API

- `GET /api/characters` and `GET /api/characters/:id`
- `GET /api/groups` and `GET /api/groups/:id`
- `GET /api/places` and `GET /api/places/:id`
- `GET /api/resolve/:id` — identifies connected Character, Group, and Place records.

The Locations tab has Cards, Compact, Table, search, Dimension and Region filters, and Reset All. Location profiles use Summary, Geography & Nature, and World Connections. Relation chips open the corresponding established in-Hub profile when its database is connected. Records from other databases still display “Database not connected yet”. Only explicit Open in Notion links leave the Hub.

The dashboard now shows the Locations count and a random location in Quick Explore. All three lightweight lists start loading in parallel; full profiles load only when opened. Lists and profiles use 5-minute Worker caching.

## Verification

`node --check app.js` and `node --check worker.js` passed. Live Cloudflare/Notion access and browser behavior must be checked after deployment.

## Relation visibility fix

Populated relation fields remain visible even when Notion does not return titles for some linked pages. The UI uses names from already loaded connected lists when available; otherwise it shows a clickable “Linked page (title unavailable)” chip rather than hiding the relation. Large relations (over 25 items, such as Everglaze Kingdom’s Characters) continue to use Notion property-item pagination. Place profile cache key was revised to invalidate previous cached results after deployment.


### Places relation retrieval fix
Location profile relation fields are now fetched via Notion's dedicated page-property-item endpoint even when the page response says `has_more: false`. This addresses empty `Characters` arrays on populated pages such as Everglaze Kingdom. The Places profile cache key has been versioned. Redeploy `worker.js` only; frontend files are unchanged. If the property endpoint also returns an empty list, inspect the Worker logs and Notion integration permissions.


## Temporary Characters relation diagnostic

Deploy `worker.js`, then open:
`https://akailem.aquafia1247.workers.dev/api/diagnostics/places/1e910840-20d5-81d0-b3fd-f4220395f8f0/characters`

Share the returned JSON. It reports counts, response types, and errors only (no tokens or character names). Remove the temporary diagnostic endpoint after troubleshooting.


## Everglaze relation preservation fix
The Notion page response contains 25 Characters and `has_more: true`, but the
property-item endpoint unexpectedly returns an empty list. The Worker now
preserves the initial 25 instead of overwriting them with zero. This restores
the Characters field; the 26th relation cannot be recovered until Notion's
property endpoint returns the missing item. Deploy worker.js and use
`/api/places/1e91084020d581d0b3fdf4220395f8f0?refresh=1` to verify.


### Characters relation pagination correction
Notion can return property IDs containing percent escapes, such as `w_%5Ck`. The Worker now normalizes them before encoding the property endpoint path, avoiding double encoding (`%255C`). The Worker still merges with the first 25 relation IDs so it cannot erase working results if the endpoint is empty. Redeploy `worker.js`, then test `/api/places/<Everglaze ID>?refresh=1`.


## Relation consistency patch

The Worker now deduplicates every normalized relation by page ID, avoids redundant
Places relation hydration, and falls back to the Characters data-source listing
for names that individual page lookups cannot retrieve. Existing relation IDs
are retained even if Notion's property-item endpoint returns no results.

**Known limitation:** Notion's Everglaze page response returns 25 relation IDs
with `has_more: true`, while the dedicated property endpoint returned an empty
list in the user's diagnostic. The 26th ID cannot be recovered reliably from
those responses alone; this patch does not claim to retrieve it.

Deploy only `worker.js` to Cloudflare, then request the Places profile with
`?refresh=1` to bypass the profile cache.
