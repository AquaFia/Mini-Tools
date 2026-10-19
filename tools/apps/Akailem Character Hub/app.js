const API_URL = "https://akailem.aquafia1247.workers.dev/api/characters";
const GROUPS_API_URL = "https://akailem.aquafia1247.workers.dev/api/groups";
const PLACES_API_URL = "https://akailem.aquafia1247.workers.dev/api/places";
const RESOLVE_API_URL = "https://akailem.aquafia1247.workers.dev/api/resolve";
const canonicalId = id => String(id || "").replace(/-/g, "").toLowerCase();

const state = {
  characters: [],
  groups: [],
  groupProfiles: new Map(),
  places: [],
  placeProfiles: new Map(),
  placesLoaded: false,
  placesPromise: null,
  placeLoadError: null,
  placeQuery: "",
  placeDimension: "",
  placeRegion: "",
  placeView: localStorage.getItem("akailem-place-view") || "cards",
  groupsLoaded: false,
  groupsPromise: null,
  groupLoadError: null,
  groupQuery: "",
  groupType: "",
  groupView: localStorage.getItem("akailem-group-view") || "cards",
  profiles: new Map(),
  query: "",
  filters: {},
  view: localStorage.getItem("akailem-view") || "cards",
  tab: "dashboard",
  spotlightId: null
};

const FILTERS = [
  ["Gender", "Gender"], ["Pronouns", "Pronouns"], ["MBTI", "MBTI"],
  ["Moral Alignment", "Moral Alignment"], ["Temperament", "Temperament"],
  ["Zodiac Sign", "Zodiac Sign"], ["Hogwarts House", "Hogwarts House"],
  ["Season", "Season"]
];


const PROFILE_SECTIONS = [
  {
    key: "identity",
    icon: "🪪",
    title: "Identity / Core Information",
    subtitle: "Who is this character within the world?",
    fields: [
      ["Name", "Name"],
      ["Gender", "Gender"],
      ["Pronouns", "Pronouns"],
      ["Birthdate", "Birthdate"],
      ["Race", "Race", "relation"],
      ["Birth Place", "Birth Place", "relation"],
      ["Residence", "Residence", "relation"],
      ["Aura Colour", "Aura Colour"],
      ["Handedness", "Handedness"],
      ["Nature", "Nature", "relation"],
      ["Domain", "Domain", "relation"]
    ]
  },
  {
    key: "personality",
    icon: "🧠",
    title: "Personality / Symbolism",
    subtitle: "What are they like, and what symbolic motifs represent them?",
    fields: [
      ["MBTI", "MBTI"],
      ["Moral Alignment", "Moral Alignment"],
      ["Temperament", "Temperament"],
      ["Zodiac Sign", "Zodiac Sign"],
      ["Hogwarts House", "Hogwarts House"],
      ["Animal", "Animal"],
      ["Plant", "Plant"],
      ["Season", "Season"],
      ["Scent", "Scent"]
    ]
  },
  {
    key: "connections",
    icon: "🔗",
    title: "Story Connections",
    subtitle: "Where do they fit into the story and who are they connected to?",
    fields: [
      [["Groups", "Group/Organization"], "Groups", "relation"],
      ["Relationship Map", "Relationship Map", "relation"],
      ["Chapter Appearances", "Chapter Appearances", "relation"],
      ["Chapter Mentions", "Chapter Mentions", "relation"],
      ["Events", "Events", "relation"]
    ]
  }
];

function propertyAny(character, names) {
  const list = Array.isArray(names) ? names : [names];
  for (const name of list) {
    const value = property(character, name);
    if (value !== null && value !== undefined && value !== "" && (!Array.isArray(value) || value.length)) return value;
  }
  return null;
}

function hasDisplayValue(value) {
  if (value === null || value === undefined || value === "") return false;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

function formatProfileValue(value, type) {
  if (!hasDisplayValue(value)) return "";
  if (type === "relation") {
    const items = (Array.isArray(value) ? value : [value])
      .map(item => ({
        item,
        label: typeof item === "object" ? item.name || item.title || (item.id ? (state.characters.find(c => canonicalId(c.id) === canonicalId(item.id))?.name || state.groups.find(g => canonicalId(g.id) === canonicalId(item.id))?.name || state.places.find(p => canonicalId(p.id) === canonicalId(item.id))?.name || "Linked page (title unavailable)") : "") : item
      }))
      .filter(entry => entry.label);
    if (!items.length) return "";
    return `<div class="profile-tags">${items.map(({ item, label }) => {
      const id = typeof item === "object" ? item.id : null;
      return id && /^[0-9a-f-]{32,36}$/i.test(id)
        ? `<button type="button" class="profile-tag internal-relation" data-related-profile="${escapeHtml(id)}">${escapeHtml(label)}</button>`
        : `<span class="profile-tag">${escapeHtml(label)}</span>`;
    }).join("")}</div>`;
  }
  if (type === "long") return `<div class="profile-longtext">${escapeHtml(relationLabels(value) || plain(value)).replace(/\n/g, "<br>")}</div>`;
  if (typeof value === "object" && value?.start) return escapeHtml(formatDate(value, { year: "numeric", month: "long", day: "numeric" }));
  return escapeHtml(relationLabels(value) || plain(value));
}

function renderStandaloneProfileBlock(character, source, title, icon, type = "long") {
  const value = propertyAny(character, source);
  if (!hasDisplayValue(value)) return "";
  const formatted = formatProfileValue(value, type);
  if (!formatted) return "";
  return `<section class="profile-standalone profile-standalone-${String(title).toLowerCase().replace(/[^a-z0-9]+/g, "-")}">
    <div class="profile-standalone-head"><span aria-hidden="true">${icon}</span><h3>${escapeHtml(title)}</h3></div>
    <div class="profile-standalone-body">${formatted}</div>
  </section>`;
}

function renderProfileSection(character, section) {
  const rows = section.fields.map(([source, label, type]) => {
    const value = source === "Name" ? character.name : propertyAny(character, source);
    if (!hasDisplayValue(value)) return "";
    const formatted = formatProfileValue(value, type);
    if (!formatted) return "";
    const wide = type === "long" ? " profile-field-wide" : "";
    return `<div class="profile-field${wide}"><small>${escapeHtml(label)}</small><div>${formatted}</div></div>`;
  }).filter(Boolean).join("");
  if (!rows) return "";
  return `<section class="profile-section profile-section-${section.key}">
    <div class="profile-section-head"><div class="profile-section-icon" aria-hidden="true">${section.icon}</div><div><h3>${escapeHtml(section.title)}</h3><p>${escapeHtml(section.subtitle)}</p></div></div>
    <div class="profile-section-grid">${rows}</div>
  </section>`;
}

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const escapeHtml = value => String(value ?? "").replace(/[&<>'"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[char]);
const plain = value => Array.isArray(value) ? value.join(", ") : value && typeof value === "object" ? value.start || JSON.stringify(value) : value ?? "";
const initials = name => String(name || "?").split(/\s+/).map(word => word[0]).slice(0,2).join("").toUpperCase();
const property = (character, name) => character.properties?.[name] ?? null;

function relationLabels(value) {
  if (!Array.isArray(value)) return plain(value);
  return value.map(item => typeof item === "object" ? item.name || item.title || item.id : item).filter(Boolean).join(", ");
}

function normalizeResponse(payload) {
  const rows = Array.isArray(payload) ? payload : payload.characters || [];
  return rows.map(row => ({
    ...row,
    name: row.name || property(row, "Name") || "Unnamed Character",
    lastEditedTime: row.lastEditedTime || row.last_edited_time || null
  }));
}

async function loadCharacters(force = false) {
  setStatus("Loading characters from Notion…");
  const url = force ? `${API_URL}?refresh=1` : API_URL;
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.details || payload.error || `Worker returned ${response.status}`);
  state.characters = normalizeResponse(payload);
  setStatus("");
  renderAll();
}

function setStatus(message, error = false) {
  const box = $("#status");
  box.hidden = !message;
  box.className = error ? "status error" : "status";
  box.textContent = message;
}

function upcomingBirthday(character) {
  const raw = property(character, "Birthdate");
  const dateText = typeof raw === "object" ? raw?.start : raw;
  if (!dateText) return Infinity;
  const birth = new Date(`${dateText}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return Infinity;
  const now = new Date();
  let next = new Date(now.getFullYear(), birth.getUTCMonth(), birth.getUTCDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (next < today) next.setFullYear(next.getFullYear() + 1);
  return Math.ceil((next - today) / 86400000);
}

function renderStats() {
  const stats = [
    ["👥", "Characters", state.characters.length, "characters"],
    ["🏛️", "Groups", state.groupsLoaded ? state.groups.length : "—", "groups"],
    ["📅", "Events", "—", "events"],
    ["📍", "Locations", state.placesLoaded ? state.places.length : "—", "locations"],
    ["✨", "Lore Records", "—", "lore"]
  ];
  $("#stats").innerHTML = stats.map(([icon,label,value,tab]) =>
    `<button class="card stat stat-link" type="button" data-tab-jump="${tab}"><div class="stat-icon" aria-hidden="true">${icon}</div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></button>`
  ).join("");
}
function renderSpotlight(forceNew = false) {
  const root = $("#spotlight");
  if (!state.characters.length) { root.innerHTML = '<div class="empty">No characters found.</div>'; return; }
  if (forceNew || !state.spotlightId || !state.characters.some(c => c.id === state.spotlightId)) {
    const pool = state.characters.filter(c => c.id !== state.spotlightId);
    const character = (pool.length ? pool : state.characters)[Math.floor(Math.random() * (pool.length ? pool.length : state.characters.length))];
    state.spotlightId = character.id;
  }
  const character = state.characters.find(c => c.id === state.spotlightId) || state.characters[0];
  root.innerHTML = `
    <div class="spotlight-portrait"><strong style="font-size:52px">${initials(character.name)}</strong></div>
    <div class="spotlight-body">
      <h3>${escapeHtml(character.name)}</h3>
      <p>Discover a character from the Akailem cast.</p>
      <button class="primary" type="button" data-profile="${escapeHtml(character.id)}">👁️ View Character</button>
    </div>`;
}
function formatDate(value, options = {month:"short",day:"numeric"}) {
  if (!value) return "—";
  const dateText = typeof value === "object" ? value.start : value;
  const date = new Date(dateText);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en-CA", options).format(date);
}

function renderLists() {
  const recent = [...state.characters].filter(c => c.lastEditedTime).sort((a,b) => new Date(b.lastEditedTime)-new Date(a.lastEditedTime)).slice(0,6);
  $("#recent").innerHTML = recent.length ? recent.map(character => `<button class="list-row list-row-button" type="button" data-profile="${escapeHtml(character.id)}"><span><span class="row-icon" aria-hidden="true">👤</span>${escapeHtml(character.name)}</span><small>${formatDate(character.lastEditedTime)}</small></button>`).join("") : '<div class="empty">No edit dates available.</div>';
  const birthdays = [...state.characters].filter(c => upcomingBirthday(c) !== Infinity).sort((a,b) => upcomingBirthday(a)-upcomingBirthday(b)).slice(0,6);
  $("#birthdays").innerHTML = birthdays.length ? birthdays.map(character => `<button class="list-row list-row-button" type="button" data-profile="${escapeHtml(character.id)}"><span><span class="row-icon" aria-hidden="true">🎁</span>${escapeHtml(character.name)}</span><small>${formatDate(property(character,"Birthdate"))}</small></button>`).join("") : '<div class="empty">No birthdates available.</div>';
}

function renderQuickExplore() {
  const root = $("#quickExplore");
  if (!root) return;
  if (!state.characters.length) { root.innerHTML = '<div class="empty">Nothing to explore yet.</div>'; return; }
  const character = state.characters[Math.floor(Math.random() * state.characters.length)];
  root.innerHTML = `
    <button class="quick-row" type="button" data-profile="${escapeHtml(character.id)}"><span>👤</span><div><small>Meet a Character</small><strong>${escapeHtml(character.name)}</strong></div><b>→</b></button>
    ${state.groups.length ? (() => { const group = state.groups[Math.floor(Math.random() * state.groups.length)]; return `<button class="quick-row" type="button" data-group-profile="${escapeHtml(group.id)}"><span>🏛️</span><div><small>Meet a Group</small><strong>${escapeHtml(group.name)}</strong></div><b>→</b></button>`; })() : `<button class="quick-row muted-row" type="button" data-tab-jump="groups"><span>🏛️</span><div><small>Explore</small><strong>Groups</strong></div><b>→</b></button>`}
    ${state.places.length ? (() => { const place = state.places[Math.floor(Math.random() * state.places.length)]; return `<button class="quick-row" type="button" data-place-profile="${escapeHtml(place.id)}"><span>📍</span><div><small>Explore a Location</small><strong>${escapeHtml(place.name)}</strong></div><b>→</b></button>`; })() : `<button class="quick-row muted-row" type="button" data-tab-jump="locations"><span>📍</span><div><small>Explore</small><strong>Locations</strong></div><b>→</b></button>`}
    <button class="quick-row muted-row" type="button" data-tab-jump="events"><span>📅</span><div><small>Explore</small><strong>Events</strong></div><b>→</b></button>`;
}

function renderStoryGlance() {
  const root = $("#storyGlance");
  if (!root) return;
  root.innerHTML = `
    <button type="button" data-tab-jump="characters"><span>👥 Characters</span><strong>${state.characters.length}</strong></button>
    <button type="button" data-tab-jump="groups"><span>🏛️ Groups</span><strong>${state.groupsLoaded ? state.groups.length : "—"}</strong></button>
    <button type="button" data-tab-jump="events"><span>📅 Events</span><strong>—</strong></button>
    <button type="button" data-tab-jump="locations"><span>📍 Locations</span><strong>${state.placesLoaded ? state.places.length : "—"}</strong></button>`;
}
function filterValue(character, name) {
  const value = property(character, name);
  return Array.isArray(value) ? value.map(relationLabels).filter(Boolean) : [plain(value)].filter(Boolean);
}

function renderFilters() {
  $("#filters").innerHTML = `<div class="filters-heading"><strong>🔎 Filters</strong><button id="resetFilters" type="button" class="reset-filters">↺ Reset all</button></div>` + FILTERS.map(([name,label]) => {
    const values = [...new Set(state.characters.flatMap(character => filterValue(character,name)))].sort((a,b) => String(a).localeCompare(String(b)));
    if (!values.length) return "";
    return `<div class="filter-group"><label><span aria-hidden="true">🔹</span> ${escapeHtml(label)}</label><select data-filter="${escapeHtml(name)}"><option value="">All</option>${values.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("")}</select></div>`;
  }).join("");
}

function visibleCharacters() {
  const query = state.query.trim().toLowerCase();
  return state.characters.filter(character => {
    const searchable = [character.name, ...Object.values(character.properties || {}).flatMap(value => Array.isArray(value) ? value.map(relationLabels) : [plain(value)])].join(" ").toLowerCase();
    if (query && !searchable.includes(query)) return false;
    return Object.entries(state.filters).every(([name,wanted]) => !wanted || filterValue(character,name).includes(wanted));
  });
}

function renderExplorer() {
  const characters = visibleCharacters();
  $("#resultCount").textContent = `${characters.length} character${characters.length === 1 ? "" : "s"}`;
  const root = $("#characterResults");
  if (!characters.length) { root.innerHTML = '<div class="card empty">No characters match the current search and filters.</div>'; return; }

  if (state.view === "compact") {
    root.innerHTML = `<div class="compact-list">${characters.map(character => `<div class="card compact-row compact-row-simple" data-profile="${escapeHtml(character.id)}"><strong>${escapeHtml(character.name)}</strong></div>`).join("")}</div>`;
    return;
  }

  if (state.view === "table") {
    root.innerHTML = `<div class="card table-wrap"><table class="character-table"><thead><tr><th>Name</th><th>Last Updated</th></tr></thead><tbody>${characters.map(character => `<tr data-profile="${escapeHtml(character.id)}"><td>${escapeHtml(character.name)}</td><td>${escapeHtml(formatDate(character.lastEditedTime, {year:"numeric",month:"short",day:"numeric"}))}</td></tr>`).join("")}</tbody></table></div>`;
    return;
  }

  root.innerHTML = `<div class="character-grid">${characters.map(character => `
    <article class="card character-card character-card-simple" data-profile="${escapeHtml(character.id)}">
      <div class="portrait"><strong>${initials(character.name)}</strong></div>
      <div class="character-info"><h3>${escapeHtml(character.name)}</h3></div>
    </article>`).join("")}</div>`;
}

async function openProfile(id) {
  const preview = state.characters.find(item => canonicalId(item.id) === canonicalId(id)) || { id, name: "Character" };

  $("#profileContent").innerHTML = `<div class="profile-hero"><div><span class="kicker">Character Profile</span><h2 class="profile-title">${escapeHtml(preview.name)}</h2><p class="profile-subtitle">Loading profile from Notion…</p></div></div><div class="profile-layout"><div class="empty">⏳ Loading detailed information…</div></div>`;
  if (!$("#profileDialog").open) $("#profileDialog").showModal();

  try {
    let character = state.profiles.get(id);
    if (!character) {
      const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, { headers: { Accept: "application/json" } });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.details || payload.error || `Worker returned ${response.status}`);
      character = payload.character;
      state.profiles.set(id, character);
    }

    const summary = renderStandaloneProfileBlock(character, "Summary", "Summary", "📖", "long");
    const sections = PROFILE_SECTIONS.map(section => renderProfileSection(character, section)).filter(Boolean).join("");
    const spells = renderStandaloneProfileBlock(character, "Spells & Items", "Spells & Items", "✨", "relation");
    const gallery = renderStandaloneProfileBlock(character, "Gallery", "Gallery", "🖼️", "relation");
    const content = [summary, sections, spells, gallery].filter(Boolean).join("");

    $("#profileContent").innerHTML = `<div class="profile-hero">
      <div><span class="kicker">Character Profile</span><h2 class="profile-title">${escapeHtml(character.name)}</h2><p class="profile-subtitle">Akailem character database</p></div>
      ${character.url ? `<a class="primary" href="${escapeHtml(character.url)}" target="_blank" rel="noopener">↗️ Open in Notion</a>` : ""}
    </div>
    <div class="profile-layout">${content || '<div class="empty">No profile information is available for this character yet.</div>'}</div>`;
  } catch (error) {
    $("#profileContent").innerHTML = `<div class="profile-hero"><div><span class="kicker">Character Profile</span><h2 class="profile-title">${escapeHtml(preview.name)}</h2></div></div><div class="profile-layout"><div class="empty">⚠️ ${escapeHtml(error.message)}</div></div>`;
  }
}

function renderAll() {
  renderStats(); renderSpotlight(); renderLists(); renderQuickExplore(); renderStoryGlance(); renderFilters(); renderExplorer();
  $("#updatedDate").textContent = new Intl.DateTimeFormat("en-CA", {dateStyle:"long"}).format(new Date());
  $("#apiMode").textContent = "Notion live";
}

const TAB_META = {
  groups: ["Groups", "Browse organizations, factions, families, teams, and other character groups.", "🏛️"],
  relationships: ["Relationships", "Explore the connections between characters.", "🕸️"],
  events: ["Events", "Browse important events across Akailem's stories and history.", "📅"],
  locations: ["Locations", "Explore places, regions, kingdoms, and other locations.", "📍"],
  lore: ["Lore", "A home for races, natures, domains, spells, items, and other worldbuilding records.", "✨"],
  settings: ["Settings", "Hub preferences and configuration will live here.", "⚙️"]
};

function switchTab(tab) {
  state.tab = tab;
  $$(".nav-btn[data-tab]").forEach(btn => btn.classList.toggle("active", btn.dataset.tab === tab));
  $("#dashboardView").classList.toggle("active", tab === "dashboard");
  $("#charactersView").classList.toggle("active", tab === "characters");
  $("#groupsView").classList.toggle("active", tab === "groups");
  $("#locationsView").classList.toggle("active", tab === "locations");
  if (tab === "locations" && !state.placesLoaded) loadPlaces().catch(error => { state.placeLoadError = error.message; renderPlaces(); });
  if (tab === "groups" && !state.groupsLoaded) loadGroups().catch(error => { state.groupLoadError = error.message; renderGroups(); });
  const placeholder = !["dashboard","characters","groups","locations"].includes(tab);
  $("#placeholderView").classList.toggle("active", placeholder);
  if (placeholder) {
    const [title, text, icon] = TAB_META[tab] || ["Coming Soon", "This section is ready for a database connection.", "✨"];
    $("#placeholderTitle").textContent = title;
    $("#placeholderText").textContent = text;
    $("#placeholderIcon").textContent = icon;
  }
  $("#globalSearch").value = tab === "groups" ? state.groupQuery : tab === "locations" ? state.placeQuery : state.query;
  $("#globalSearch").placeholder = tab === "characters" ? "🔍 Search characters…" : tab === "groups" ? "🔍 Search groups…" : tab === "locations" ? "🔍 Search locations…" : "🔍 Search Akailem…";
  window.scrollTo({top:0, behavior:"smooth"});
}

document.addEventListener("click", event => {
  const nav = event.target.closest(".nav-btn[data-tab]");
  const jump = event.target.closest("[data-tab-jump]");
  if (nav) switchTab(nav.dataset.tab);
  if (jump) switchTab(jump.dataset.tabJump);
});

$("#globalSearch").addEventListener("input", event => {
  if (state.tab === "groups") { state.groupQuery = event.target.value; renderGroups(); return; }
  if (state.tab === "locations") { state.placeQuery = event.target.value; renderPlaces(); return; }
  state.query = event.target.value;
  if (state.query.trim() && state.tab === "dashboard") switchTab("characters");
  renderExplorer();
});
$("#filters").addEventListener("click", event => {
  if (!event.target.closest("#resetFilters")) return;
  state.filters = {};
  state.query = "";
  $("#globalSearch").value = "";
  $("#filters").querySelectorAll("select[data-filter]").forEach(select => { select.value = ""; });
  renderExplorer();
});
$("#filters").addEventListener("change", event => { if (event.target.matches("select[data-filter]")) { state.filters[event.target.dataset.filter] = event.target.value; renderExplorer(); } });
$("#randomize").addEventListener("click", () => renderSpotlight(true));
$("#refresh").addEventListener("click", () => loadCharacters(true).catch(error => setStatus(error.message, true)));
$("#theme").addEventListener("click", () => { document.body.classList.toggle("light"); const light = document.body.classList.contains("light"); $("#theme").textContent = light ? "☀️" : "🌙"; localStorage.setItem("akailem-theme", light ? "light" : "dark"); });
$("#closeDialog").addEventListener("click", () => $("#profileDialog").close());
$("#profileDialog").addEventListener("click", event => { if (event.target === $("#profileDialog")) $("#profileDialog").close(); });
document.addEventListener("click", event => { const target = event.target.closest("[data-profile]"); if (target) openProfile(target.dataset.profile); });
$$('.view-btn[data-view]').forEach(button => button.addEventListener("click", () => { state.view = button.dataset.view; localStorage.setItem("akailem-view", state.view); $$('.view-btn[data-view]').forEach(item => item.classList.toggle("active", item === button)); renderExplorer(); }));


async function loadGroups(force = false) {
  state.groupLoadError = null;
  if (state.groupsPromise && !force) return state.groupsPromise;
  const task = (async () => {
  const response = await fetch(`${GROUPS_API_URL}${force ? "?refresh=1" : ""}`, { headers: { Accept: "application/json" } });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.details || payload.error || `Worker returned ${response.status}`);
  state.groups = payload.groups || [];
  state.groupsLoaded = true;
  const types = [...new Set(state.groups.map(g => property(g, "Type")).filter(Boolean))].sort();
  $("#groupType").innerHTML = `<option value="">All types</option>${types.map(type => `<option value="${escapeHtml(type)}">${escapeHtml(type)}</option>`).join("")}`;
  $("#groupType").value = state.groupType;
  renderGroups(); renderStats(); renderStoryGlance(); renderQuickExplore();
  })();
  state.groupsPromise = task;
  try { return await task; } finally { if (state.groupsPromise === task) state.groupsPromise = null; }
}
function renderGroups() {
  const root = $("#groupResults");
  if (state.groupLoadError) { root.innerHTML = `<div class="card empty">⚠️ ${escapeHtml(state.groupLoadError)}<p>Check NOTION_GROUPS_SOURCE_ID and share the Groups database with your Notion integration.</p><button type="button" id="retryGroups">Retry</button></div>`; return; }
  if (!state.groupsLoaded) { root.innerHTML = '<div class="card empty">Loading groups…</div>'; return; }
  const q = state.groupQuery.trim().toLowerCase();
  const groups = state.groups.filter(g => (!state.groupType || property(g,"Type") === state.groupType) &&
    (!q || [g.name,property(g,"Type"),property(g,"Summary")].join(" ").toLowerCase().includes(q)));
  $("#groupCount").textContent = `${groups.length} group${groups.length === 1 ? "" : "s"}`;
  $$(".group-view-btn").forEach(b => b.classList.toggle("active", b.dataset.groupView === state.groupView));
  if (!groups.length) { root.innerHTML = '<div class="card empty">No groups match your search and filters.</div>'; return; }
  if (state.groupView === "compact") {
    root.innerHTML = `<div class="compact-list">${groups.map(g => `<div class="card compact-row compact-row-simple" data-group-profile="${escapeHtml(g.id)}"><strong>${escapeHtml(g.name)}</strong><span>${escapeHtml(property(g,"Type") || "")}</span></div>`).join("")}</div>`;
  } else if (state.groupView === "table") {
    root.innerHTML = `<div class="card table-wrap"><table class="character-table"><thead><tr><th>Group</th><th>Type</th><th>Creation Date</th></tr></thead><tbody>${groups.map(g => `<tr data-group-profile="${escapeHtml(g.id)}"><td>${escapeHtml(g.name)}</td><td>${escapeHtml(property(g,"Type") || "—")}</td><td>${escapeHtml(formatProfileValue(property(g,"Creation Date")) || "—")}</td></tr>`).join("")}</tbody></table></div>`;
  } else {
    root.innerHTML = `<div class="character-grid">${groups.map(g => `<article class="card character-card character-card-simple group-card" data-group-profile="${escapeHtml(g.id)}"><div class="portrait"><strong>🏛️</strong></div><div class="character-info"><h3>${escapeHtml(g.name)}</h3><small>${escapeHtml(property(g,"Type") || "Group")}</small><p>${escapeHtml(String(property(g,"Summary") || "").slice(0,160))}</p></div></article>`).join("")}</div>`;
  }
}
async function openGroupProfile(id) {
  const preview = state.groups.find(g => canonicalId(g.id) === canonicalId(id)) || { id, name: "Group" };
  $("#profileContent").innerHTML = `<div class="profile-hero"><h2 class="profile-title">${escapeHtml(preview.name)}</h2></div><div class="empty">⏳ Loading group profile…</div>`;
  if (!$("#profileDialog").open) $("#profileDialog").showModal();
  try {
    let group = state.groupProfiles.get(id);
    if (!group) {
      const response = await fetch(`${GROUPS_API_URL}/${encodeURIComponent(id)}`, {headers:{Accept:"application/json"}});
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.details || payload.error || `Worker returned ${response.status}`);
      group = payload.group; state.groupProfiles.set(id,group);
    }
    const sections = [
      renderStandaloneProfileBlock(group,"Summary","Summary","📖","long"),
      renderProfileSection(group,{key:"group-info",icon:"🏛️",title:"Group Information",subtitle:"Identity and origin",fields:[["Nom","Name"],["Type","Type"],["Creation Date","Creation Date"]]}),
      renderProfileSection(group,{key:"group-links",icon:"🔗",title:"Connections",subtitle:"Members, places and events",fields:[["Members","Members","relation"],["Locations","Locations","relation"],["Events","Events","relation"]]})
    ].filter(Boolean).join("");
    $("#profileContent").innerHTML = `<div class="profile-hero"><div><span class="kicker">Group Profile</span><h2 class="profile-title">${escapeHtml(group.name)}</h2><p class="profile-subtitle">Akailem groups database</p></div>${group.url ? `<a class="primary" href="${escapeHtml(group.url)}" target="_blank" rel="noopener">↗️ Open in Notion</a>` : ""}</div><div class="profile-layout">${sections || '<div class="empty">No group details yet.</div>'}</div>`;
  } catch (error) { $("#profileContent").innerHTML = `<div class="empty">⚠️ ${escapeHtml(error.message)}</div>`; }
}
async function openRelatedProfile(id) {
  const key = canonicalId(id);
  if (state.characters.some(c => canonicalId(c.id) === key)) return openProfile(id);
  if (state.groups.some(g => canonicalId(g.id) === key)) return openGroupProfile(id);
  if (state.places.some(p => canonicalId(p.id) === key)) return openPlaceProfile(id);

  $("#profileContent").innerHTML = '<div class="profile-hero"><div><span class="kicker">Linked record</span><h2 class="profile-title">Opening profile…</h2></div></div>';
  if (!$("#profileDialog").open) $("#profileDialog").showModal();
  try {
    // Identify the record by its actual Notion parent, not by whether a list
    // has finished loading or happens to contain this ID.
    const response = await fetch(`${RESOLVE_API_URL}/${encodeURIComponent(id)}`);
    const result = await response.json();
    if (!response.ok) throw new Error(result.details || result.error || `HTTP ${response.status}`);
    if (result.kind === "character") return openProfile(id);
    if (result.kind === "group") return openGroupProfile(id);
    if (result.kind === "place") return openPlaceProfile(id);
    $("#profileContent").innerHTML = '<div class="profile-hero"><div><span class="kicker">Not connected</span><h2 class="profile-title">Database not connected yet</h2><p class="profile-subtitle">This record belongs to a database without a World Hub profile layout.</p></div></div>';
  } catch (error) {
    $("#profileContent").innerHTML = `<div class="empty">⚠️ Unable to identify linked profile: ${escapeHtml(error.message)}</div>`;
  }
}
// Relation buttons always navigate within the World Hub. Notion opens only via the explicit button.
document.addEventListener("click", event => {
  const link = event.target.closest("[data-related-profile]");
  if (!link) return;
  event.preventDefault();
  event.stopPropagation();
  openRelatedProfile(link.dataset.relatedProfile);
});
$("#groupType").addEventListener("change", e => { state.groupType = e.target.value; renderGroups(); });
$("#resetGroupFilters").addEventListener("click", () => { state.groupType = ""; state.groupQuery = ""; $("#groupType").value = ""; $("#globalSearch").value = ""; renderGroups(); });
$$(".group-view-btn").forEach(b => b.addEventListener("click", () => { state.groupView = b.dataset.groupView; localStorage.setItem("akailem-group-view",state.groupView); renderGroups(); }));
document.addEventListener("click", e => { const target = e.target.closest("[data-group-profile]"); if (target) openGroupProfile(target.dataset.groupProfile); if (e.target.closest("#retryGroups")) loadGroups().catch(error => {state.groupLoadError = error.message;renderGroups();}); });


async function loadPlaces(force = false) {
  if (state.placesPromise) return state.placesPromise;
  state.placeLoadError = null;
  const task = (async () => {
    const response = await fetch(`${PLACES_API_URL}${force ? "?refresh=1" : ""}`, {headers:{Accept:"application/json"}});
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.details || payload.error || `Worker returned ${response.status}`);
    state.places = payload.places || [];
    state.placesLoaded = true;
    for (const [field, selector, current] of [["Dimension","#placeDimension",state.placeDimension],["Region","#placeRegion",state.placeRegion]]) {
      const values = [...new Set(state.places.map(p => property(p,field)).filter(Boolean))].sort();
      $(selector).innerHTML = `<option value="">All ${field.toLowerCase()}s</option>` + values.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("");
      $(selector).value = current;
    }
    renderPlaces(); renderStats(); renderStoryGlance(); renderQuickExplore();
  })();
  state.placesPromise = task;
  try { return await task; } finally { if (state.placesPromise === task) state.placesPromise = null; }
}
function renderPlaces() {
  const root = $("#placeResults");
  if (state.placeLoadError) {
    root.innerHTML = `<div class="card empty">⚠️ ${escapeHtml(state.placeLoadError)}<p>Check NOTION_PLACES_SOURCE_ID and share Places with the Notion integration.</p><button type="button" id="retryPlaces">Retry</button></div>`;
    return;
  }
  if (!state.placesLoaded) { root.innerHTML = '<div class="card empty">Loading locations…</div>'; return; }
  const q = state.placeQuery.trim().toLowerCase();
  const places = state.places.filter(p =>
    (!state.placeDimension || property(p,"Dimension") === state.placeDimension) &&
    (!state.placeRegion || property(p,"Region") === state.placeRegion) &&
    (!q || [p.name,property(p,"Dimension"),property(p,"Region"),property(p,"Summary")].join(" ").toLowerCase().includes(q)));
  $("#placeCount").textContent = `${places.length} location${places.length === 1 ? "" : "s"}`;
  $$(".place-view-btn").forEach(b => b.classList.toggle("active", b.dataset.placeView === state.placeView));
  if (!places.length) { root.innerHTML = '<div class="card empty">No locations match your search and filters.</div>'; return; }
  if (state.placeView === "compact") {
    root.innerHTML = `<div class="compact-list">${places.map(p => `<div class="card compact-row compact-row-simple" data-place-profile="${escapeHtml(p.id)}"><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml([property(p,"Dimension"),property(p,"Region")].filter(Boolean).join(" · "))}</span></div>`).join("")}</div>`;
  } else if (state.placeView === "table") {
    root.innerHTML = `<div class="card table-wrap"><table class="character-table"><thead><tr><th>Location</th><th>Dimension</th><th>Region</th></tr></thead><tbody>${places.map(p => `<tr data-place-profile="${escapeHtml(p.id)}"><td>${escapeHtml(p.name)}</td><td>${escapeHtml(property(p,"Dimension") || "—")}</td><td>${escapeHtml(property(p,"Region") || "—")}</td></tr>`).join("")}</tbody></table></div>`;
  } else {
    root.innerHTML = `<div class="character-grid">${places.map(p => `<article class="card character-card character-card-simple group-card" data-place-profile="${escapeHtml(p.id)}"><div class="portrait"><strong>📍</strong></div><div class="character-info"><h3>${escapeHtml(p.name)}</h3><small>${escapeHtml([property(p,"Dimension"),property(p,"Region")].filter(Boolean).join(" · ") || "Location")}</small><p>${escapeHtml(String(property(p,"Summary") || "").slice(0,160))}</p></div></article>`).join("")}</div>`;
  }
}
async function openPlaceProfile(id) {
  const preview = state.places.find(p => canonicalId(p.id) === canonicalId(id)) || {id,name:"Location"};
  $("#profileContent").innerHTML = `<div class="profile-hero"><h2 class="profile-title">${escapeHtml(preview.name)}</h2></div><div class="empty">⏳ Loading location profile…</div>`;
  if (!$("#profileDialog").open) $("#profileDialog").showModal();
  try {
    let place = state.placeProfiles.get(canonicalId(id));
    if (!place) {
      const response = await fetch(`${PLACES_API_URL}/${encodeURIComponent(id)}`, {headers:{Accept:"application/json"}});
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.details || payload.error || `Worker returned ${response.status}`);
      place = payload.place;
      state.placeProfiles.set(canonicalId(id),place);
    }
    const sections = [
      renderStandaloneProfileBlock(place,"Summary","Summary","📖","long"),
      renderProfileSection(place,{key:"place-geography",icon:"🌍",title:"Geography & Nature",subtitle:"Where this location belongs",fields:[["Dimension","Dimension"],["Region","Region"],["Resonant's Nature","Resonant's Nature","relation"]]}),
      renderProfileSection(place,{key:"place-links",icon:"🔗",title:"World Connections",subtitle:"People, groups, events and stories",fields:[["Characters","Characters","relation"],["Groups","Groups","relation"],["Events","Events","relation"],["Fauna & Flora","Fauna & Flora","relation"],["Chapters Featured","Chapters Featured","relation"]]})
    ].filter(Boolean).join("");
    const context = [property(place,"Dimension"),property(place,"Region")].filter(Boolean).join(" · ");
    $("#profileContent").innerHTML = `<div class="profile-hero"><div><span class="kicker">Location Profile</span><h2 class="profile-title">${escapeHtml(place.name)}</h2><p class="profile-subtitle">${escapeHtml(context || "Akailem places database")}</p></div>${place.url ? `<a class="primary" href="${escapeHtml(place.url)}" target="_blank" rel="noopener">↗️ Open in Notion</a>` : ""}</div><div class="profile-layout">${sections || '<div class="empty">No location details yet.</div>'}</div>`;
  } catch (error) { $("#profileContent").innerHTML = `<div class="empty">⚠️ ${escapeHtml(error.message)}</div>`; }
}
$("#placeDimension").addEventListener("change", e => { state.placeDimension = e.target.value; renderPlaces(); });
$("#placeRegion").addEventListener("change", e => { state.placeRegion = e.target.value; renderPlaces(); });
$("#resetPlaceFilters").addEventListener("click", () => {
  state.placeDimension = ""; state.placeRegion = ""; state.placeQuery = "";
  $("#placeDimension").value = ""; $("#placeRegion").value = ""; $("#globalSearch").value = "";
  renderPlaces();
});
$$(".place-view-btn").forEach(b => b.addEventListener("click", () => {
  state.placeView = b.dataset.placeView;
  localStorage.setItem("akailem-place-view",state.placeView);
  renderPlaces();
}));
document.addEventListener("click", e => {
  const target = e.target.closest("[data-place-profile]");
  if (target) openPlaceProfile(target.dataset.placeProfile);
  if (e.target.closest("#retryPlaces")) loadPlaces().catch(error => {state.placeLoadError = error.message;renderPlaces();});
});

if (localStorage.getItem("akailem-theme") === "light") { document.body.classList.add("light"); $("#theme").textContent = "☀️"; }
$$('.view-btn[data-view]').forEach(button => button.classList.toggle("active", button.dataset.view === state.view));
loadCharacters().catch(error => { setStatus(`Could not load characters: ${error.message}`, true); $("#apiMode").textContent = "Connection error"; });
// Load the lightweight Groups list in parallel, so the dashboard count and
// random group appear without requiring a visit to the Groups tab.
loadGroups().catch(error => { state.groupLoadError = error.message; renderGroups(); });

loadPlaces().catch(error => { state.placeLoadError = error.message; renderPlaces(); });
