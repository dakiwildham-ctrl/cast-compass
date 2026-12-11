const API = "https://api.tvmaze.com";

const form = document.querySelector("#search-form");
const searchInput = document.querySelector("#show-search");
const searchStatus = document.querySelector("#search-status");
const searchResults = document.querySelector("#search-results");
const selectedSection = document.querySelector("#selected-section");
const discoverySection = document.querySelector("#discovery-section");
const showSummary = document.querySelector("#show-summary");
const selectedCount = document.querySelector("#selected-count");
const castList = document.querySelector("#cast-list");
const castTotal = document.querySelector("#cast-total");
const relatedStatus = document.querySelector("#related-status");
const relatedShows = document.querySelector("#related-shows");
const connectionsTitle = document.querySelector("#connections-title");
const connectionsHint = document.querySelector("#connections-hint");
const canvasEquivalent = document.querySelector("#canvas-equivalent");
const canvas = document.querySelector("#connection-canvas");
const ctx = canvas.getContext("2d");

let activeShowId = null;
let activeActorId = null;
let searchRequestNumber = 0;
let actorRequestNumber = 0;
let currentCast = [];
let currentRelatedShows = [];

const placeholder = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160"><rect width="120" height="160" fill="#303044"/><circle cx="60" cy="55" r="23" fill="#55556d"/><path d="M18 150c4-35 20-52 42-52s38 17 42 52" fill="#55556d"/><text x="60" y="145" text-anchor="middle" font-size="8" fill="#ddd">NO IMAGE</text></svg>'
);

function setStatus(element, message, type = "") {
  element.textContent = message;
  element.className = `status ${type}`.trim();
}

function safeImage(imageObject) {
  return imageObject && imageObject.medium ? imageObject.medium :
    imageObject && imageObject.original ? imageObject.original : placeholder;
}

function cleanText(html) {
  const template = document.createElement("template");
  template.innerHTML = html || "";
  return (template.content.textContent || "").trim();
}

function yearFromDate(date) {
  return date && /^\d{4}/.test(date) ? date.slice(0, 4) : "Year unknown";
}

function showMeta(show) {
  const genres = Array.isArray(show.genres) && show.genres.length ? show.genres.join(" · ") : "Genre not listed";
  return `${yearFromDate(show.premiered)} · ${show.language || "Language unknown"} · ${genres}`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    setStatus(searchStatus, "Please enter a show title before searching.", "error");
    searchInput.focus();
    return;
  }

  const requestNumber = ++searchRequestNumber;
  activeShowId = null;
  activeActorId = null;
  selectedSection.hidden = true;
  discoverySection.hidden = true;
  searchResults.replaceChildren();
  setStatus(searchStatus, "Searching TVmaze…");

  try {
    const response = await fetch(`${API}/search/shows?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error(`TVmaze returned HTTP ${response.status}`);
    const data = await response.json();
    if (requestNumber !== searchRequestNumber) return;

    if (!Array.isArray(data) || data.length === 0) {
      setStatus(searchStatus, `No shows found for “${query}”. Try another title.`, "error");
      return;
    }

    setStatus(searchStatus, `${data.length} matching result${data.length === 1 ? "" : "s"}. Select a show to load its cast.`, "success");
    data.slice(0, 12).forEach((item) => {
      if (!item.show) return;
      const show = item.show;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "show-result";
      button.setAttribute("aria-pressed", "false");

      const img = document.createElement("img");
      img.src = safeImage(show.image);
      img.alt = "";
      img.addEventListener("error", () => { img.src = placeholder; }, { once: true });

      const copy = document.createElement("span");
      copy.className = "result-copy";
      const title = document.createElement("strong");
      title.textContent = show.name || "Untitled show";
      const details = document.createElement("small");
      details.textContent = showMeta(show);
      copy.append(title, details);
      button.append(img, copy);
      button.addEventListener("click", () => selectShow(show, button));
      searchResults.append(button);
    });
  } catch (error) {
    if (requestNumber !== searchRequestNumber) return;
    setStatus(searchStatus, `Search failed: ${error.message}. Check your connection and try again.`, "error");
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "primary-button";
    retry.textContent = "Retry search";
    retry.addEventListener("click", () => form.requestSubmit());
    searchResults.append(retry);
  }
});

async function selectShow(show, selectedButton) {
  activeShowId = show.id;
  activeActorId = null;
  actorRequestNumber++;
  currentCast = [];
  currentRelatedShows = [];
  document.querySelectorAll(".show-result").forEach(button => button.setAttribute("aria-pressed", String(button === selectedButton)));
  selectedSection.hidden = false;
  discoverySection.hidden = false;
  showSummary.replaceChildren();
  castList.replaceChildren();
  relatedShows.replaceChildren();
  setStatus(selectedCount, "Loading cast…");
  setStatus(relatedStatus, "Choose a cast member after the cast loads.");
  drawMap(null, []);
  canvasEquivalent.textContent = "Text equivalent: Cast connection map will update when you select an actor.";

  const poster = document.createElement("img");
  poster.className = "poster";
  poster.src = safeImage(show.image);
  poster.alt = show.image ? `${show.name} poster` : "No poster available";
  poster.addEventListener("error", () => { poster.src = placeholder; }, { once: true });

  const details = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = show.name || "Untitled show";
  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = showMeta(show);
  const description = document.createElement("p");
  description.className = "summary-text";
  description.textContent = cleanText(show.summary) || "No show description is available.";
  details.append(heading, meta, description);
  showSummary.append(poster, details);

  // Second TVmaze request: the selected show ID is used to retrieve its cast.
  try {
    const response = await fetch(`${API}/shows/${show.id}/cast`);
    if (!response.ok) throw new Error(`TVmaze returned HTTP ${response.status}`);
    const cast = await response.json();
    if (activeShowId !== show.id) return;
    currentCast = Array.isArray(cast) ? cast : [];
    renderCast(currentCast);
  } catch (error) {
    if (activeShowId !== show.id) return;
    setStatus(selectedCount, "Cast unavailable");
    const message = document.createElement("p");
    message.className = "status error";
    message.textContent = `Could not load the cast: ${error.message}.`;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "primary-button";
    retry.textContent = "Retry cast request";
    retry.addEventListener("click", () => selectShow(show, selectedButton));
    showSummary.append(message, retry);
  }
}

function renderCast(cast) {
  castList.replaceChildren();
  castTotal.textContent = `${cast.length} cast member${cast.length === 1 ? "" : "s"}`;
  setStatus(selectedCount, `${cast.length} cast members`, "success");

  if (!cast.length) {
    const empty = document.createElement("p");
    empty.className = "status";
    empty.textContent = "TVmaze has no cast members listed for this show.";
    castList.append(empty);
    return;
  }

  cast.forEach((entry) => {
    const person = entry.person || {};
    const character = entry.character || {};
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cast-button";
    button.setAttribute("aria-pressed", "false");
    const img = document.createElement("img");
    img.src = safeImage(person.image);
    img.alt = "";
    img.addEventListener("error", () => { img.src = placeholder; }, { once: true });
    const text = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = person.name || "Unknown cast member";
    const role = document.createElement("small");
    role.textContent = `as ${character.name || "Character not listed"}`;
    text.append(name, role);
    button.append(img, text);
    button.addEventListener("click", () => selectActor(person, button));
    castList.append(button);
  });
}

async function selectActor(person, selectedButton) {
  if (!person.id || !activeShowId) return;
  activeActorId = person.id;
  const requestNumber = ++actorRequestNumber;
  document.querySelectorAll(".cast-button").forEach(button => button.setAttribute("aria-pressed", String(button === selectedButton)));
  relatedShows.replaceChildren();
  connectionsTitle.textContent = `${person.name || "This actor"}'s connections`;
  connectionsHint.textContent = "Loading television credits…";
  setStatus(relatedStatus, `Finding shows featuring ${person.name || "this actor"}…`);

  try {
    // Third endpoint: use the selected person's ID to discover their other show credits.
    const response = await fetch(`${API}/people/${person.id}/castcredits?embed=show`);
    if (!response.ok) throw new Error(`TVmaze returned HTTP ${response.status}`);
    const credits = await response.json();
    if (activeActorId !== person.id || requestNumber !== actorRequestNumber) return;

    const unique = new Map();
    (Array.isArray(credits) ? credits : []).forEach((credit) => {
      const show = credit._embedded && credit._embedded.show;
      if (show && show.id !== activeShowId && !unique.has(show.id)) unique.set(show.id, show);
    });
    currentRelatedShows = [...unique.values()];
    renderRelatedShows(person, currentRelatedShows);
  } catch (error) {
    if (activeActorId !== person.id || requestNumber !== actorRequestNumber) return;
    setStatus(relatedStatus, `Could not load this actor's credits: ${error.message}.`, "error");
    connectionsHint.textContent = "The request did not complete.";
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "primary-button";
    retry.textContent = "Retry actor credits";
    retry.addEventListener("click", () => selectActor(person, selectedButton));
    relatedShows.append(retry);
    drawMap(person, []);
    canvasEquivalent.textContent = `Text equivalent: ${person.name} selected, but their other shows could not be loaded. Use Retry actor credits to try again.`;
  }
}


function renderRelatedShows(person, shows) {
    relatedShows.innerHTML = "";

    if (!shows || shows.length === 0) {
    relatedStatus.textContent = "No other shows were found for this cast member.";

    connectionsHint.textContent = "No other television credits are available.";

    drawMap(person, []);

    canvasEquivalent.textContent =
        `Text equivalent: No other shows were found for ${person.name}.`;

    return;
}

    relatedStatus.textContent =
        `Other shows featuring ${person.name}:`;

        connectionsHint.textContent =
    `Showing ${shows.length} other television show(s) featuring ${person.name}.`;

drawMap(person, shows);

canvasEquivalent.textContent =
    `Text equivalent: ${person.name} is connected to ${shows.map(show => show.name).join(", ")}.`;

    shows.forEach(show => {
        const card = document.createElement("button");
        card.className = "show-result";
        card.type = "button";

        const image = document.createElement("img");
        image.src = show.image?.medium || "";
        image.alt = show.name
            ? `${show.name} poster`
            : "Show poster unavailable";

        if (!show.image?.medium) {
            image.style.display = "none";
        }

        const details = document.createElement("div");
        details.className = "show-result-details";

        const title = document.createElement("h3");
        title.textContent = show.name || "Untitled show";

        const year = document.createElement("p");
        year.textContent = show.premiered
            ? show.premiered.substring(0, 4)
            : "Year unavailable";

        const language = document.createElement("p");
        language.textContent = show.language || "Language unavailable";

        details.append(title, year, language);
        card.append(image, details);

        card.addEventListener("click", () => {
            selectShow(show, card);
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });

        relatedShows.appendChild(card);
    });
}

// Canvas is a visual summary; the text equivalent above communicates the same information.
function drawMap(person, shows) {
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#11111b";
  ctx.fillRect(0, 0, width, height);

  if (!person) {
    ctx.fillStyle = "#a7a6b5";
    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Select a cast member to reveal connections", width / 2, height / 2);
    return;
  }

  const center = { x: width / 2, y: height / 2 };
  const radius = 118;
  ctx.strokeStyle = "#554052";
  ctx.lineWidth = 2;
  shows.forEach((show, index) => {
    const angle = (Math.PI * 2 * index / Math.max(shows.length, 1)) - Math.PI / 2;
    const point = { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = "#ffc66e";
    ctx.arc(point.x, point.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e7e3ef";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    const label = (show.name || "Untitled").length > 19 ? `${show.name.slice(0, 17)}…` : show.name;
    ctx.fillText(label, point.x, point.y + 23);
  });

  ctx.beginPath();
  ctx.fillStyle = "#ff766c";
  ctx.arc(center.x, center.y, 35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#21131a";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  const actorLabel = (person.name || "Actor").length > 13 ? `${person.name.slice(0, 11)}…` : person.name;
  ctx.fillText(actorLabel, center.x, center.y + 4);

  if (!shows.length) {
    ctx.fillStyle = "#a7a6b5";
    ctx.font = "12px sans-serif";
    ctx.fillText("No other show credits", center.x, center.y + 62);
  }
}
