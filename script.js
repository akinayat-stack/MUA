const searchPanel = document.querySelector("#search-panel");
const searchInput = document.querySelector("#artist-search");
const menuPanel = document.querySelector("#menu-panel");
const menuButton = document.querySelector('[data-action="menu"]');
const artistCard = document.querySelector("#artist-card");
const emptyResults = document.querySelector("#empty-results");
const statusMessage = document.querySelector("#status-message");
const styleChips = [...document.querySelectorAll(".style-chip")];
const navItems = [...document.querySelectorAll(".nav-item")];

let selectedStyle = "";
let savedOnly = false;
let artistSaved = false;
let statusTimer;

function showStatus(message) {
  statusMessage.textContent = message;
  statusMessage.hidden = false;
  window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => {
    statusMessage.hidden = true;
  }, 2600);
}

function updateArtistVisibility() {
  const query = searchInput.value.trim().toLowerCase();
  const searchMatch =
    !query ||
    "alina bekova gyaru e-girl goth avant-garde makeup artist".includes(query);
  const styleMatch =
    !selectedStyle ||
    artistCard.dataset.styles.split(" ").includes(selectedStyle.toLowerCase());
  const savedMatch = !savedOnly || artistSaved;
  const isVisible = searchMatch && styleMatch && savedMatch;

  artistCard.hidden = !isVisible;
  emptyResults.hidden = isVisible;
  if (!isVisible) {
    emptyResults.textContent = savedOnly && !artistSaved
      ? "Your saved artists will appear here."
      : "No artists match this look yet. Try another style.";
  }
}

function setActiveNavigation(label) {
  navItems.forEach((item) => {
    const active = item.dataset.nav === label;
    item.classList.toggle("is-active", active);
    if (active) {
      item.setAttribute("aria-current", "page");
    } else {
      item.removeAttribute("aria-current");
    }
  });
}

function closeMenu() {
  menuPanel.hidden = true;
  menuButton.setAttribute("aria-expanded", "false");
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;

  switch (target.dataset.action) {
    case "search":
      searchPanel.hidden = false;
      closeMenu();
      searchInput.focus();
      break;
    case "close-search":
      searchPanel.hidden = true;
      searchInput.value = "";
      updateArtistVisibility();
      break;
    case "menu":
      menuPanel.hidden = !menuPanel.hidden;
      menuButton.setAttribute("aria-expanded", String(!menuPanel.hidden));
      searchPanel.hidden = true;
      break;
    case "close-menu":
      closeMenu();
      break;
    case "profile":
      closeMenu();
      showStatus("Sign in to manage your MUA profile.");
      break;
    case "language":
      showStatus("Language options: EN · KZ · RU.");
      break;
    case "favorite":
      artistSaved = !artistSaved;
      target.setAttribute("aria-pressed", String(artistSaved));
      target.setAttribute(
        "aria-label",
        artistSaved ? "Remove Alina Bekova from saved artists" : "Save Alina Bekova",
      );
      updateArtistVisibility();
      showStatus(artistSaved ? "Alina Bekova added to your saved artists." : "Artist removed from saved artists.");
      break;
    case "find":
      savedOnly = false;
      selectedStyle = "";
      searchInput.value = "";
      styleChips.forEach((chip) => chip.setAttribute("aria-pressed", "false"));
      setActiveNavigation("Explore");
      searchPanel.hidden = false;
      searchInput.focus();
      document.querySelector("#artists").scrollIntoView({ behavior: "smooth", block: "start" });
      break;
    case "book":
      showStatus("Booking requests will be available when you sign in.");
      break;
    case "join":
      showStatus("Artist profiles are coming soon.");
      break;
  }
});

styleChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const isSelected = chip.getAttribute("aria-pressed") === "true";
    styleChips.forEach((item) => item.setAttribute("aria-pressed", "false"));
    selectedStyle = isSelected ? "" : chip.dataset.style;
    chip.setAttribute("aria-pressed", String(!isSelected));
    savedOnly = false;
    setActiveNavigation("Explore");
    updateArtistVisibility();
  });
});

searchInput.addEventListener("input", () => {
  savedOnly = false;
  setActiveNavigation("Explore");
  updateArtistVisibility();
});

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    const label = item.dataset.nav;
    setActiveNavigation(label);
    closeMenu();
    searchPanel.hidden = true;

    if (label === "Explore") {
      savedOnly = false;
      selectedStyle = "";
      styleChips.forEach((chip) => chip.setAttribute("aria-pressed", "false"));
      searchInput.value = "";
      updateArtistVisibility();
      document.querySelector("#top").scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (label === "Saved") {
      savedOnly = true;
      selectedStyle = "";
      styleChips.forEach((chip) => chip.setAttribute("aria-pressed", "false"));
      updateArtistVisibility();
      document.querySelector("#artists").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    showStatus(label === "Bookings"
      ? "Your booking requests will appear here."
      : "Sign in to manage your MUA profile.");
  });
});

updateArtistVisibility();
