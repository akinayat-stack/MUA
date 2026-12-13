(() => {
  const ASSETS = "prototype-assets/";
  const artists = [
    { id: "alina", name: "Alina Bekova", style: "Gyaru · E-girl · Goth", fullStyle: "Gyaru · E-girl · Goth · Avant-garde", rating: "4.9", reviews: 24, price: 15000, photo: "alina.png", level: "Advanced" },
    { id: "dana", name: "Dana Kim", style: "Gyaru · Douyin · Soft glam", fullStyle: "Gyaru · Douyin · Soft glam", rating: "4.8", reviews: 18, price: 18000, photo: "dana.png", level: "Advanced" }
  ];

  const screens = [
    ["home", "01 · Home", "Client"],
    ["sign-in", "02 · Sign in", "Account"],
    ["create-account", "03 · Create account", "Account"],
    ["password-recovery", "04 · Password recovery", "Account"],
    ["styles", "05 · Makeup styles", "Client"],
    ["artists", "06 · Find artists", "Client"],
    ["filters", "07 · Filters", "Client"],
    ["no-results", "08 · No results", "Client"],
    ["artist-portfolio", "09 · Artist portfolio", "Client"],
    ["artist-services", "10 · Artist services", "Client"],
    ["artist-reviews", "11 · Artist reviews", "Client"],
    ["booking-style", "12 · Booking — Style", "Booking"],
    ["booking-artist", "13 · Booking — Artist", "Booking"],
    ["booking-date", "14 · Booking — Date and time", "Booking"],
    ["booking-details", "15 · Booking — Details", "Booking"],
    ["booking-confirm", "16 · Booking — Confirm", "Booking"],
    ["booking-requested", "17 · Booking requested", "Booking"],
    ["bookings", "18 · My bookings", "Client"],
    ["booking-detail", "19 · Booking details", "Booking"],
    ["reschedule", "20 · Reschedule booking", "Booking"],
    ["cancel-booking", "21 · Cancel booking", "Booking"],
    ["write-review", "22 · Write a review", "Booking"],
    ["saved", "23 · Saved artists", "Client"],
    ["profile", "24 · My profile", "Client"],
    ["settings", "25 · Settings", "Account"],
    ["notifications", "26 · Notifications", "Account"],
    ["menu", "27 · Menu and language", "Client"],
    ["sign-in-error", "28 · Sign in error", "Account"],
    ["slot-unavailable", "29 · Booking slot unavailable", "Booking"],
    ["empty-bookings", "30 · Empty bookings", "Client"],
    ["connection-error", "31 · Connection error", "Client"],
    ["artist-dashboard", "32 · Artist overview", "Artist"],
    ["artist-bookings", "33 · Artist bookings", "Artist"],
    ["artist-schedule", "34 · Artist schedule", "Artist"],
    ["artist-workspace-services", "35 · Artist services", "Artist"],
    ["portfolio-editor", "36 · Artist portfolio editor", "Artist"],
    ["artist-onboarding", "37 · Artist onboarding", "Artist"],
    ["admin-overview", "38 · Admin overview", "Admin"],
    ["admin-users", "39 · Admin user management", "Admin"],
    ["verification", "40 · Artist verification", "Admin"],
    ["moderation", "41 · Content moderation", "Admin"],
    ["new-password", "42 · Set new password", "Account"],
    ["booking-cancelled", "43 · Booking cancelled", "Booking"],
    ["artist-search-loading", "44 · Artist search loading", "Client"],
    ["application-review", "45 · Artist application in review", "Artist"],
    ["artists-alt", "46 · Makeup artists (alt)", "Client"],
    ["favorites-alt", "47 · Favorite artists (alt)", "Client"]
  ].map(([id, label, group]) => ({ id, label, group }));

  const defaults = {
    route: "home",
    favorites: [],
    bookings: [],
    selectedStyle: "Gyaru",
    selectedArtist: "alina",
    selectedDate: 12,
    selectedTime: "10:00",
    bookingForm: { name: "", phone: "", email: "", note: "" },
    account: { name: "", email: "" },
    signedIn: false,
    lang: "EN",
    customerTab: "Upcoming",
    artistTab: "All bookings",
    artistName: "Alina Bekova",
    artistStatus: "Pending",
    moderationStatus: "Pending",
    userFilter: "All members",
    query: "Gyaru in Almaty",
    filterStyle: "Gyaru",
    blockedSlots: [],
    applicationSubmitted: false
  };

  const root = document.getElementById("app-root");
  const status = document.getElementById("status-message");
  const directory = document.getElementById("screen-directory");
  const directoryList = document.getElementById("directory-list");
  let state = loadState();
  let toastTimer;
  let authMessage = "";
  let activeService = "Gyaru signature";
  let activeProfileTab = "Portfolio";
  let slotConflict = false;

  function loadState() {
    const saved = localStorage.getItem("mua-prototype-state");
    if (!saved) return { ...defaults };
    try {
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new TypeError("Saved prototype data is not an object.");
      }
      const clean = { ...defaults, ...parsed };
      clean.favorites = Array.isArray(clean.favorites) ? clean.favorites.filter((id) => artists.some((artist) => artist.id === id)) : [];
      clean.bookings = Array.isArray(clean.bookings) ? clean.bookings : [];
      clean.bookingForm = { ...defaults.bookingForm, ...(clean.bookingForm || {}) };
      clean.account = { ...defaults.account, ...(clean.account || {}) };
      clean.route = screens.some((screen) => screen.id === clean.route) ? clean.route : "home";
      clean.lang = ["KZ", "RU", "EN"].includes(clean.lang) ? clean.lang : "EN";
      return clean;
    } catch (error) {
      console.error("Could not read the saved MUA prototype state.", error);
      setTimeout(() => notify("Saved demo data could not be read. The prototype was reset."), 0);
      return { ...defaults };
    }
  }

  function persist() {
    try {
      localStorage.setItem("mua-prototype-state", JSON.stringify(state));
    } catch (error) {
      console.error("Could not save the MUA prototype state.", error);
      notify("Changes could not be saved in this browser.");
    }
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function notify(message) {
    status.textContent = message;
    status.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      status.hidden = true;
    }, 3200);
  }

  function go(route, replace = false) {
    if (!screens.some((screen) => screen.id === route)) {
      notify("That screen is not available in this prototype.");
      return;
    }
    state.route = route;
    persist();
    const url = `#${route}`;
    if (replace) history.replaceState({ route }, "", url);
    else if (location.hash !== url) history.pushState({ route }, "", url);
    render();
  }

  function artistById(id = state.selectedArtist) {
    return artists.find((artist) => artist.id === id) || artists[0];
  }

  function image(name, alt, className = "") {
    return `<img class="${className}" src="${ASSETS}${name}" alt="${escapeHtml(alt)}">`;
  }

  function button(label, action, className = "button", extra = "") {
    return `<button class="${className}" type="button" data-action="${action}" ${extra}>${label}</button>`;
  }

  function linkButton(label, route, className = "button") {
    return `<button class="${className}" type="button" data-go="${route}">${label}</button>`;
  }

  function field(label, name, value = "", options = {}) {
    const type = options.type || "text";
    const help = options.help ? `<small>${options.help}</small>` : "";
    const required = options.required ? "required" : "";
    const placeholder = options.placeholder ? `placeholder="${escapeHtml(options.placeholder)}"` : "";
    if (type === "textarea") {
      return `<label class="field"><span class="field-label">${label}</span><textarea name="${name}" ${required} ${placeholder}>${escapeHtml(value)}</textarea>${help}</label>`;
    }
    return `<label class="field"><span class="field-label">${label}</span><input name="${name}" type="${type}" value="${escapeHtml(value)}" ${required} ${placeholder} ${options.autocomplete ? `autocomplete="${options.autocomplete}"` : ""}>${help}</label>`;
  }

  function page(eyebrow, title, copy = "", body = "", className = "") {
    return `<section class="page-content screen-content ${className}">
      ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ""}
      ${title ? `<h2>${title}</h2>` : ""}
      ${copy ? `<p class="muted">${copy}</p>` : ""}
      ${body}
    </section>`;
  }

  function artistCard(artist, compact = true) {
    const favorite = state.favorites.includes(artist.id);
    if (!compact) {
      return `<article class="artist-card featured">
        <div class="artist-media">${image(artist.photo, `${artist.name}'s makeup portfolio`)}
          <button class="icon-button favorite-action" type="button" aria-label="${favorite ? "Remove" : "Save"} ${artist.name}" aria-pressed="${favorite}" data-action="favorite" data-artist="${artist.id}">${image("heart.svg", "")}</button>
        </div>
        <div class="artist-details">
          <div class="artist-name-row"><h3>${artist.name}</h3><span class="artist-level">${artist.level}</span></div>
          <p class="artist-styles">${artist.fullStyle}</p>
          <div class="artist-meta">${image("star.svg", "")}<strong>${artist.rating}</strong><span>(${artist.reviews} reviews)</span><strong>${price(artist.price)}</strong></div>
          <div class="card-actions">${linkButton("View portfolio", "artist-portfolio", "button full")}${button("Book this artist", "book-artist", "button primary full", `data-artist="${artist.id}"`)}</div>
        </div>
      </article>`;
    }
    return `<article class="artist-card compact">
      ${image(artist.photo, `${artist.name}'s makeup work`)}
      <div class="artist-copy">
        <h3><button class="text-action" type="button" data-action="open-artist" data-artist="${artist.id}">${artist.name}</button></h3>
        <p>${artist.style}</p>
        <p>★ ${artist.rating} (${artist.reviews} reviews)</p>
        <strong>${price(artist.price)}</strong>
      </div>
      <div class="card-actions">
        <button class="icon-button" type="button" aria-label="${favorite ? "Remove" : "Save"} ${artist.name}" aria-pressed="${favorite}" data-action="favorite" data-artist="${artist.id}">${image("heart.svg", "")}</button>
        ${button("Book this artist", "book-artist", "button full", `data-artist="${artist.id}"`)}
      </div>
    </article>`;
  }

  function price(amount) {
    return `from ${Number(amount).toLocaleString("en-US").replace(/,/g, " ")} ₸`;
  }

  function renderHome() {
    const cards = artists.map((artist) => artistCard(artist, false)).join("");
    return `<section class="page-content home-content">
      <p class="eyebrow">Makeup artists · Almaty</p>
      <h1>Your face,<br>your rules.</h1>
      <p class="intro-copy">Find your style. Own your look.<br>Meet the artist who gets you.</p>
      ${image("alina.png", "Makeup look with vivid pink eyeliner and a magenta blazer", "editorial-image")}
      <h3 class="tagline">Style first. Always you.</h3>
      <div class="style-row" aria-label="Filter by makeup style">${["Gyaru", "Douyin", "Soft glam"].map((style) => `<button class="chip ${state.selectedStyle === style ? "selected" : ""}" type="button" aria-pressed="${state.selectedStyle === style}" data-action="style-chip" data-style="${style}">${style}</button>`).join("")}</div>
      <aside class="promise-card">${image("check-circle.svg", "")}<p>Real portfolios. Verified artists.<br>A look for every kind of you.</p></aside>
      <h3>Your next favorite artist</h3>
      <div class="artist-list">${cards}</div>
      <section class="surface-card"><h3>A new look in 3 moves</h3><p>01 · Find your style</p><p>02 · Meet your artist</p><p>03 · Choose a time and send a booking request.</p></section>
      <section class="surface-card"><h3>Your artistry. Your community.</h3><p>Show your work and connect with clients who love your style.</p>${linkButton("Join as an artist", "artist-onboarding", "button full")}</section>
    </section>`;
  }

  function renderSearch(alternate = false) {
    const query = state.query || "";
    const filtered = artists.filter((artist) => {
      const text = `${artist.name} ${artist.style} ${artist.fullStyle}`.toLowerCase();
      const matchesQuery = !query || query.toLowerCase().split(/\s+/).some((term) => term.length > 2 && text.includes(term));
      const matchesStyle = !state.filterStyle || text.includes(state.filterStyle.toLowerCase()) || state.filterStyle === "All styles";
      return matchesQuery && matchesStyle;
    });
    const results = filtered.length ? filtered.map((artist) => artistCard(artist, true)).join("") : `<div class="empty-state"><h3>No artists found</h3><p>Try a different name or style.</p>${linkButton("Adjust filters", "filters", "button primary full")}</div>`;
    return `<section class="page-content">
      <h2>${alternate ? "Makeup artists" : "Find artists"}</h2>
      <label class="field"><span class="field-label">Search artists</span><input id="artist-query" type="search" value="${escapeHtml(query)}" placeholder="Name or makeup style" autocomplete="off"></label>
      <small class="muted">Search by name or makeup style</small>
      <div class="chip-row">${["Gyaru", "Douyin", "Goth", "Soft glam"].map((style) => `<button class="chip ${state.filterStyle === style ? "selected" : ""}" type="button" data-action="search-style" data-style="${style}" aria-pressed="${state.filterStyle === style}">${state.filterStyle === style ? "✓ " : ""}${style}</button>`).join("")}</div>
      <div class="action-row">${linkButton("Filters", "filters", "button full")}${linkButton("Browse all styles", "styles", "button quiet full")}</div>
      <div class="artist-list">${results}</div>
      ${button("Demo: simulate connection failure", "connection-error", "button quiet full")}
    </section>`;
  }

  function renderFilters() {
    return page("Find artists", "Filters", "Narrow your search by makeup style and availability.", `
      <div class="surface-card">
        <h3>Makeup category</h3>
        <div class="chip-row">${["All styles", "Gyaru", "Douyin", "Soft glam", "Goth"].map((style) => `<button class="chip ${state.filterStyle === style ? "selected" : ""}" type="button" data-action="filter-style" data-style="${style}">${style}</button>`).join("")}</div>
      </div>
      <div class="surface-card form-stack">
        ${field("Artist or style", "query", state.query, { placeholder: "Try Gyaru" })}
        <label class="field"><span class="field-label">Price range</span><select name="price"><option>Any price</option><option>Under 20 000 ₸</option><option>20 000 ₸ and above</option></select></label>
        <label class="check-line"><input type="checkbox" name="verified" checked> Verified artists only</label>
      </div>
      <div class="action-row">${button("Show matching artists", "apply-filters", "button primary full")}${button("Clear filters", "clear-filters", "button full")}</div>
    `);
  }

  function renderStyles() {
    const styles = [
      ["Gyaru", "Doll eyes, lashes and attitude."],
      ["Douyin", "Dreamy shimmer and blurred lips."],
      ["Soft glam", "Soft definition, luminous skin."],
      ["Creative full look", "Custom color story · duration varies by service."],
      ["Goth", "Expressive eyes, fearless color."],
      ["E-girl", "Graphic liner and playful color."]
    ];
    return page("Discover your look", "Makeup styles", "Explore a look that feels like you.", `
      <div class="chip-row">${["All styles", "Asian", "Classical", "Alternative", "Creative"].map((style) => `<button class="chip ${state.filterStyle === style ? "selected" : ""}" data-action="filter-style" data-style="${style}">${style}</button>`).join("")}</div>
      ${styles.map(([name, description]) => `<button class="selection-card ${state.selectedStyle === name ? "selected" : ""}" type="button" data-action="style-choice" data-style="${name}"><strong>${name}</strong><span class="muted">${description}</span></button>`).join("")}
      ${linkButton("Find artists", "artists", "button primary full")}
    `);
  }

  function renderArtistProfile(tab = "Portfolio") {
    const artist = artistById();
    activeProfileTab = tab;
    let extra = "";
    if (tab === "Services") {
      extra = `<div class="list-card"><h3>Gyaru signature</h3><p class="muted">90 min · lashes included</p><strong>15 000 ₸</strong>${button("Book this service", "book-artist", "button primary full", `data-artist="${artist.id}"`)}</div>
        <div class="list-card"><h3>Creative full look</h3><p class="muted">120 min · custom color story</p><strong>22 000 ₸</strong>${button("Book this service", "book-artist", "button full", `data-artist="${artist.id}"`)}</div>`;
    } else if (tab === "Reviews") {
      extra = `<h3>${artist.rating} / 5 · ${artist.reviews} reviews</h3><p class="muted">From clients with completed appointments.</p>
        ${["Aruzhan · Gyaru appointment", "Mira · Creative color look"].map((review) => `<blockquote class="surface-card"><strong>★★★★★</strong><p>“Finally, an artist who understood the look I had in mind.”</p><cite>${review}</cite></blockquote>`).join("")}`;
    } else {
      extra = `<h3>A little inspiration</h3>${image("gyaru.png", "Gyaru doll-eyes makeup portfolio", "portfolio-image")}<h3>Studio in Almaty</h3><p class="muted">Abay Avenue 52 · near Baykonur metro<br>Step-free entrance · Private studio</p>`;
    }
    return `<section class="page-content">
      <p class="eyebrow">Artists / ${artist.name}</p>
      ${image(artist.photo, `${artist.name}'s featured makeup work`, "artist-hero")}
      <h2>${artist.name}</h2>
      <p class="verified">Verified artist · ${artist.level}</p>
      <p class="muted">${artist.rating} ★ · ${artist.reviews} reviews · Almaty center</p>
      <div class="chip-row"><span class="chip">Gyaru</span><span class="chip">E-girl</span><span class="chip">Goth</span></div>
      <p>Expressive eyes, fearless color, and a look that feels entirely like you. KZ · RU · EN</p>
      ${button(`Book ${artist.name} · ${price(artist.price)}`, "book-artist", "button primary full", `data-artist="${artist.id}"`)}
      ${button(state.favorites.includes(artist.id) ? "Remove saved artist" : "Save artist", "favorite", "button full", `data-artist="${artist.id}" aria-pressed="${state.favorites.includes(artist.id)}"`)}
      <div class="tab-row" role="tablist">${["Portfolio", "Services", "Reviews"].map((name) => `<button class="tab ${tab === name ? "active" : ""}" type="button" role="tab" aria-selected="${tab === name}" data-action="profile-tab" data-tab="${name}">${name}</button>`).join("")}</div>
      ${extra}
    </section>`;
  }

  function progress(step) {
    const labels = ["Style", "Artist", "Date & time", "Details", "Confirm"];
    const routes = ["booking-style", "booking-artist", "booking-date", "booking-details", "booking-confirm"];
    return `<div class="progress">${labels.map((label, index) => {
      const number = index + 1;
      const className = number < step ? "done" : number === step ? "current" : "";
      return `<button class="progress-step ${className}" type="button" data-go="${routes[index]}" ${number > step ? "disabled" : ""}><span class="number">${number < step ? "✓" : number}</span><span>${label}</span></button>`;
    }).join("")}</div>`;
  }

  function bookingActions(primary, action, backRoute) {
    return `<div class="booking-actions">${button(primary, action, "button primary full")}${backRoute ? linkButton("Back", backRoute, "button quiet full") : ""}</div>`;
  }

  function renderBooking(route) {
    const artist = artistById();
    const step = { "booking-style": 1, "booking-artist": 2, "booking-date": 3, "booking-details": 4, "booking-confirm": 5 }[route];
    if (!step) return "";
    let body = "";
    let title = "";
    let copy = "";
    let actionText = "";
    let action = "";
    let back = "";

    if (step === 1) {
      title = "Choose a style";
      copy = "Choose a service, then select a compatible artist.";
      body = [["Gyaru", "Doll eyes, lashes and attitude."], ["Douyin", "Dreamy shimmer and blurred lips."], ["Soft glam", "Soft definition, luminous skin."], ["Creative full look", "Custom color story · duration varies by service."]]
        .map(([name, description]) => `<button class="selection-card ${state.selectedStyle === name ? "selected" : ""}" type="button" data-action="booking-style-choice" data-style="${name}"><span class="radio-line"><span class="radio-mark">${state.selectedStyle === name ? "●" : "○"}</span><strong>${name}</strong></span><span class="muted">${description}</span></button>`).join("");
      actionText = "Continue to artists";
      action = "continue-booking";
      back = "home";
    } else if (step === 2) {
      title = "Choose an artist";
      copy = `Showing ${state.selectedStyle} artists in Almaty.`;
      body = artists.map((entry) => `<article class="selection-card ${entry.id === state.selectedArtist ? "selected" : ""}">
        <button class="radio-line selection-radio" type="button" role="radio" aria-checked="${entry.id === state.selectedArtist}" data-action="select-artist" data-artist="${entry.id}"><span class="radio-mark">${entry.id === state.selectedArtist ? "●" : "○"}</span><strong>${entry.name}</strong></button>
        <span>Verified · ${entry.level}</span><span>${price(entry.price)} · ${entry.rating} (${entry.reviews} reviews)</span>
        <span class="muted">${state.selectedStyle} signature · 90 minutes</span>
        ${button("View portfolio", "open-artist", "button quiet full", `data-artist="${entry.id}"`)}</article>`).join("");
      actionText = "Continue to date & time";
      action = "continue-booking";
      back = "booking-style";
    } else if (step === 3) {
      title = "Date and time";
      copy = `${artist.name} · ${state.selectedStyle} signature · 90 min`;
      const weekdays = ["M", "T", "W", "T", "F", "S", "S"].map((day) => `<span class="weekday">${day}</span>`).join("");
      const days = Array.from({ length: 42 }, (_, index) => {
        const day = index < 1 ? "" : index > 31 ? "" : String(index);
        return day ? `<button class="${Number(day) === Number(state.selectedDate) ? "selected" : ""}" type="button" data-action="select-date" data-date="${day}" aria-pressed="${Number(day) === Number(state.selectedDate)}">${day}</button>` : "<span></span>";
      }).join("");
      body = `<div class="calendar"><h3>December 2026</h3><div class="calendar-grid">${weekdays}${days}</div></div>
        <h3>Saturday, ${state.selectedDate} December 2026</h3>
        <div class="time-options">${["10:00", "12:00", "14:00", "16:00"].map((time) => `<button class="button ${state.selectedTime === time ? "selected" : ""}" type="button" data-action="select-time" data-time="${time}" aria-pressed="${state.selectedTime === time}">${time}</button>`).join("")}</div>
        ${button("Demo: simulate slot conflict at 16:00", "slot-conflict", "button quiet full")}`;
      actionText = "Continue to details";
      action = "continue-booking";
      back = "booking-artist";
    } else if (step === 4) {
      title = "Booking details";
      copy = "Check your contact details. Add an optional sample reference.";
      body = `<form class="form-stack" data-form="booking-details">
        ${field("Full name", "name", state.bookingForm.name, { required: true, autocomplete: "name", placeholder: "Alex Morgan" })}
        ${field("Phone number", "phone", state.bookingForm.phone, { required: true, type: "tel", autocomplete: "tel", placeholder: "+7 700 000 00 00", help: "Your artist will contact you about this booking." })}
        ${field("Email", "email", state.bookingForm.email || state.account.email, { required: true, type: "email", autocomplete: "email", placeholder: "client@example.com", help: "Booking updates will be sent here." })}
        ${field("Skin sensitivities or requests", "note", state.bookingForm.note, { type: "textarea", placeholder: "No special requests" })}
      </form>`;
      actionText = "Review booking";
      action = "continue-booking";
      back = "booking-date";
    } else {
      title = "Confirm booking";
      copy = "Review your details before sending your request.";
      body = `<div class="surface-card form-stack">
        <h3>${escapeHtml(state.selectedStyle)} signature</h3>
        <p>with ${artist.name}</p>
        <p class="muted">Saturday, ${state.selectedDate} December 2026<br>${state.selectedTime}–${state.selectedTime === "10:00" ? "11:30" : state.selectedTime === "12:00" ? "13:30" : "15:30"} · 90 minutes<br>Abay Avenue 52, Almaty</p>
        <strong>${price(artist.price)} · Pay at appointment</strong>
      </div>
      <button class="button quiet full" type="button" data-go="booking-details">Edit appointment</button>
      <div class="surface-card"><strong>${escapeHtml(state.bookingForm.name || "Alex Morgan")}</strong><p>${escapeHtml(state.bookingForm.phone || "+7 700 000 00 00")}<br>${escapeHtml(state.bookingForm.email || state.account.email || "client@example.com")}</p>${escapeHtml(state.bookingForm.note || "No special requests")}</div>
      <aside class="info-card"><strong>This is a booking request</strong><p>Your artist will confirm availability. No payment is collected on MUA.</p></aside>
      <label class="check-line"><input type="checkbox" name="booking-terms" data-action="agreement" ${state.bookingTerms ? "checked" : ""}> I agree to the booking terms</label>`;
      actionText = "Send booking request";
      action = "confirm-booking";
      back = "booking-details";
    }
    return `<section class="page-content booking-content">${progress(step)}<p class="eyebrow">Book a look / ${step} of 5</p><h2>${title}</h2><p class="muted">${copy}</p>${body}</section>`;
  }

  function renderBookingList() {
    const allBookings = state.bookings;
    const visible = allBookings.filter((booking) => {
      if (state.customerTab === "Cancelled") return booking.status === "Cancelled";
      if (state.customerTab === "Past") return booking.status === "Completed";
      return booking.status !== "Cancelled" && booking.status !== "Completed";
    });
    const items = visible.length ? visible.map((booking) => `<article class="list-card">
      <div class="between"><h3>${escapeHtml(booking.artistName)}</h3><span class="status-pill">${escapeHtml(booking.status)}</span></div>
      <p>${escapeHtml(booking.service)} · ${escapeHtml(booking.date)} at ${escapeHtml(booking.time)}</p>
      <div class="card-actions">${button("View details", "open-booking", "button full", `data-booking="${booking.id}"`)}${booking.status === "Requested" ? button("Cancel request", "cancel-booking", "button quiet full", `data-booking="${booking.id}"`) : ""}</div>
    </article>`).join("") : `<div class="empty-state"><h3>No ${state.customerTab.toLowerCase()} bookings</h3><p>Find an artist and send your first booking request.</p>${linkButton("Explore artists", "artists", "button primary full")}</div>`;
    return page("Your beauty plans", "My bookings", "Manage your requests and appointments.", `<div class="tab-row">${["Upcoming", "Past", "Cancelled"].map((tab) => `<button class="tab ${state.customerTab === tab ? "active" : ""}" type="button" data-action="customer-tab" data-tab="${tab}">${tab}</button>`).join("")}</div>${items}`);
  }

  function renderSaved() {
    const list = state.favorites.map((id) => artists.find((artist) => artist.id === id)).filter(Boolean);
    const contents = list.length
      ? `<p>${list.length} saved artist${list.length === 1 ? "" : "s"}.</p><div class="artist-list">${list.map((artist) => artistCard(artist, true)).join("")}</div>`
      : `<p>0 saved artists. Tap a heart to start your shortlist.</p><p class="muted">Tap the heart on any artist to add them here.</p>${linkButton("Explore artists", "artists", "button primary full")}`;
    return page("Your shortlist", "Good taste.<br>Great artists.", "", contents);
  }

  function renderProfile() {
    if (!state.signedIn) {
      return page("Your account", "My profile", "Manage your account details.", `<div class="surface-card form-stack"><h3>Welcome to MUA</h3><p class="muted">Sign in or create an account to view and manage your profile.</p>${linkButton("Sign in", "sign-in", "button primary full")}${linkButton("Create account", "create-account", "button full")}</div>`);
    }
    return page("Your account", "My profile", "Manage your account details.", `<div class="surface-card form-stack"><h3>${escapeHtml(state.account.name || "Alex Morgan")}</h3><p>${escapeHtml(state.account.email)}</p>${linkButton("My bookings", "bookings", "button full")}${linkButton("Settings", "settings", "button full")}${linkButton("Notifications", "notifications", "button full")}${button("Sign out", "sign-out", "button full")}</div>`);
  }

  function renderAccount(route) {
    if (route === "sign-in-error") {
      return page("Welcome back", "Sign in", "Check your email and password, then try again.", `<div class="form-error" role="alert">We couldn't sign you in with those details.</div>${linkButton("Try again", "sign-in", "button primary full")}${linkButton("Create an account", "create-account", "button full")}`);
    }
    if (route === "password-recovery") {
      return page("Account help", "Reset your password", "Enter your email and we’ll show a demo reset link.", `<form class="form-stack" data-form="recover">${field("Email", "email", state.account.email, { type: "email", required: true, autocomplete: "email", placeholder: "client@example.com" })}<button class="button primary full" type="submit">Send reset link</button></form>
        <div class="surface-card" id="recovery-sent" ${state.recoverySent ? "" : "hidden"}><h3>Check your inbox</h3><p class="muted">For this demo, use the button below to open the reset form.</p>${button("Open demo reset link", "new-password", "button full")}</div>
        ${linkButton("Back to sign in", "sign-in", "button quiet full")}`);
    }
    if (route === "new-password") {
      return page("Account help", "Set a new password", "Choose a new password for your demo account.", `<form class="form-stack" data-form="new-password">${field("New password", "password", "", { type: "password", required: true, placeholder: "At least 8 characters" })}${field("Confirm password", "confirm", "", { type: "password", required: true, placeholder: "Repeat password" })}<button class="button primary full" type="submit">Save new password</button></form>${linkButton("Back to sign in", "sign-in", "button quiet full")}`);
    }
    const create = route === "create-account";
    const title = create ? "Create your account" : "Your next look<br>starts here.";
    const eyebrow = create ? "Join MUA" : "Welcome back";
    const form = `<form class="form-stack" data-form="${create ? "create-account" : "sign-in"}">
      ${create ? field("Full name", "name", "", { required: true, autocomplete: "name", placeholder: "Alex Morgan" }) : ""}
      ${field("Email", "email", state.account.email, { type: "email", required: true, autocomplete: "email", placeholder: "client@example.com" })}
      ${field("Password", "password", "", { type: "password", required: true, autocomplete: create ? "new-password" : "current-password", placeholder: "At least 8 characters", help: "Use at least 8 characters." })}
      ${authMessage ? `<div class="form-error" role="alert">${escapeHtml(authMessage)}</div>` : ""}
      <button class="button primary full" type="submit">${create ? "Create account" : "Sign in"}</button>
    </form>`;
    return page(eyebrow, title, create ? "Save artists and keep all your appointments in one place." : "Sign in to save artists and manage your bookings.", `${form}
      ${create ? linkButton("Already a member? Sign in", "sign-in", "button full") : `<div class="action-row">${linkButton("Forgot password?", "password-recovery", "button quiet full")}${linkButton("Create an account", "create-account", "button full")}</div><p class="muted">Here for your artistry? ${linkButton("Open artist workspace", "artist-dashboard", "button quiet small")}</p>`}`);
  }

  function renderMenu() {
    const routes = [
      ["Makeup styles", "styles"], ["Find artists", "artists"], ["My bookings", "bookings"],
      ["Saved artists", "saved"], ["Notifications", "notifications"], ["My profile", "profile"],
      ["For artists", "artist-onboarding"], ["Artist workspace", "artist-dashboard"],
      ["Administration demo", "admin-overview"], ["Help and support", "connection-error"]
    ];
    return page("Explore MUA", "Menu", "", `<div class="form-stack">${routes.map(([label, route]) => linkButton(label, route, "button quiet full")).join("")}
      <h3>Choose your language</h3>
      <div class="chip-row">${["KZ", "RU", "EN"].map((language) => `<button class="chip ${state.lang === language ? "selected" : ""}" type="button" data-action="language" data-lang="${language}" aria-pressed="${state.lang === language}">${language}</button>`).join("")}</div>
      <p class="muted">${state.lang} selected. You can switch anytime.</p>
      ${button("Open all 47 demo screens", "open-directory", "button full")}
      ${state.signedIn ? button("Sign out", "sign-out", "button full") : linkButton("Sign in", "sign-in", "button full")}
    </div>`);
  }

  function renderSettings() {
    const content = state.route === "notifications"
      ? `<div class="surface-card form-stack">${["Booking updates", "Artist replies", "Saved artist availability"].map((item) => `<label class="check-line"><input type="checkbox" checked data-action="setting-toggle">${item}</label>`).join("")}<p class="muted">Notification preferences are stored in this browser only.</p></div>`
      : `<div class="surface-card form-stack">${field("Full name", "profile-name", state.account.name || "Alex Morgan")}${field("Email", "profile-email", state.account.email || "client@example.com", { type: "email" })}${button("Save changes", "profile-save", "button primary full")}${linkButton("Notifications", "notifications", "button full")}${linkButton("My profile", "profile", "button quiet full")}</div>`;
    return page("Your account", state.route === "notifications" ? "Notifications" : "Settings", "Your demo preferences stay on this device.", content);
  }

  function renderBookingResult(route) {
    if (route === "booking-requested") {
      return page("Request sent", "Your booking is on its way.", "Alina will confirm availability. No payment has been collected.", `<div class="surface-card"><h3>${escapeHtml(state.selectedStyle)} signature</h3><p>${artistById().name} · ${state.selectedDate} December 2026 at ${state.selectedTime}</p><span class="status-pill">Requested</span></div>${linkButton("View my bookings", "bookings", "button primary full")}${linkButton("Explore more artists", "artists", "button full")}`);
    }
    if (route === "booking-cancelled") {
      return page("Booking update", "Booking cancelled", "The demo booking has been cancelled.", `${linkButton("My bookings", "bookings", "button primary full")}${linkButton("Find another artist", "artists", "button full")}`);
    }
    if (route === "slot-unavailable") {
      return page("Try another time", "That time is no longer available.", "Choose another slot to continue your booking.", `${linkButton("Choose another time", "booking-date", "button primary full")}${linkButton("Back to artists", "booking-artist", "button full")}`);
    }
    if (route === "empty-bookings") {
      return page("Your beauty plans", "No bookings yet", "Your confirmed requests will appear here.", `${linkButton("Explore artists", "artists", "button primary full")}${linkButton("My bookings", "bookings", "button full")}`);
    }
    if (route === "connection-error") {
      return page("Connection issue", "We couldn't load this just now.", "Your saved demo data is still here. Try again or keep exploring.", `${button("Try again", "retry", "button primary full")}${linkButton("Explore artists", "artists", "button full")}${linkButton("Back home", "home", "button quiet full")}`);
    }
    return page("Finding your look", "Looking for artists…", "Searching the Almaty artist directory.", `<div class="surface-card" aria-label="Loading artists">Loading verified artists…</div>${button("Show results", "retry-search", "button primary full")}`);
  }

  function renderBookingDetail(route) {
    const booking = state.bookings.find((item) => item.id === state.activeBooking) || state.bookings[0];
    if (route === "write-review") {
      return page("Your experience", "Write a review", "Share a helpful note about your appointment.", `<form class="form-stack" data-form="review"><label class="field"><span class="field-label">Rating</span><select name="rating" required><option value="5">★★★★★ · 5</option><option value="4">★★★★ · 4</option><option value="3">★★★ · 3</option></select></label>${field("Your review", "review", "", { type: "textarea", required: true, placeholder: "What did you love about the look?" })}<button class="button primary full" type="submit">Submit review</button></form>`);
    }
    if (route === "cancel-booking") {
      return page("Booking update", "Cancel this booking?", "Your artist will be notified that you can no longer attend.", `<div class="surface-card"><h3>${escapeHtml(booking?.artistName || artistById().name)}</h3><p>${escapeHtml(booking?.date || "12 December 2026")} · ${escapeHtml(booking?.time || state.selectedTime)}</p></div>${button("Confirm cancellation", "confirm-cancel", "button primary full")}${linkButton("Keep booking", "booking-detail", "button full")}`);
    }
    if (route === "reschedule") {
      return page("Booking update", "Request a new time", "Choose a preferred time and send it to your artist.", `<label class="field"><span class="field-label">Preferred time</span><select id="reschedule-time"><option>10:00</option><option>12:00</option><option>14:00</option></select></label>${button("Send time request", "reschedule-submit", "button primary full")}${linkButton("Back to booking", "booking-detail", "button full")}`);
    }
    return page("Your booking", "Booking details", "", `<div class="surface-card form-stack"><h3>${escapeHtml(booking?.service || `${state.selectedStyle} signature`)}</h3><p>with ${escapeHtml(booking?.artistName || artistById().name)}</p><p class="muted">${escapeHtml(booking?.date || "12 December 2026")} · ${escapeHtml(booking?.time || state.selectedTime)}</p><span class="status-pill">${escapeHtml(booking?.status || "Requested")}</span></div>
      ${button("Request a new time", "reschedule", "button full", `data-booking="${booking?.id || ""}"`)}
      ${button("Cancel booking", "cancel-booking", "button full", `data-booking="${booking?.id || ""}"`)}
      ${button("Write a review", "write-review", "button primary full", `data-booking="${booking?.id || ""}"`)}
      ${linkButton("Back to bookings", "bookings", "button quiet full")}`);
  }

  function workspaceLinks(role) {
    const artistLinks = [
      ["Overview", "artist-dashboard", "palette.svg"], ["Bookings", "artist-bookings", "calendar.svg"],
      ["Availability", "artist-schedule", "clock.svg"], ["Services", "artist-workspace-services", "sparkle.svg"],
      ["Portfolio", "portfolio-editor", "image.svg"], ["My application", "application-review", "check-circle.svg"]
    ];
    const adminLinks = [
      ["Overview", "admin-overview", "palette.svg"], ["Users", "admin-users", "user.svg"],
      ["Verification", "verification", "check-circle.svg"], ["Moderation", "moderation", "alert-triangle.svg"]
    ];
    const links = role === "artist" ? artistLinks : adminLinks;
    return `<nav class="workspace-nav ${role === "admin" ? "admin" : ""}" aria-label="${role} workspace">${links.map(([label, route, icon]) => `<a class="workspace-link ${state.route === route ? "active" : ""}" href="#${route}" data-go="${route}">${image(icon, "")}<span>${label}</span></a>`).join("")}</nav>`;
  }

  function renderArtistWorkspace(route) {
    const artist = state.artistName || "Alina Bekova";
    if (route === "artist-dashboard") {
      return page("Saturday, 12 December 2026", "Artist overview", "", `<div class="surface-card form-stack"><h3>Demonstration artist workspace</h3><h3>${escapeHtml(artist)}</h3>
        <div class="chip-row">${button("Alina Bekova", "artist-identity", "button small")}${button("Dana Kim", "artist-identity", "button small", 'data-name="Dana Kim"')}</div>
        <span class="muted">Current shared record count</span><strong>0</strong><span class="muted">Record value (not revenue)</span><strong>0 KZT</strong><p class="muted">No appointment for this artist.</p>
        ${linkButton("View bookings", "artist-bookings", "button primary full")}${linkButton("Review requests", "artist-bookings", "button full")}${linkButton("Return to client experience", "home", "button quiet full")}
      </div><aside class="info-card"><strong>Your art, your rules.</strong><p>Need a hand? Visit the artist help center.</p></aside>`);
    }
    if (route === "artist-bookings") {
      const tabs = ["All bookings", "Requests", "Upcoming", "Completed", "Cancelled"];
      const empty = state.artistTab === "Requests" ? "No booking requests right now." : "No matching bookings in this tab.";
      return page("Artist workspace / bookings", "Bookings", "Accept requests, manage appointments and keep every client in the loop.", `<strong>${escapeHtml(artist)}</strong>
        <div class="tab-row">${tabs.map((tab) => `<button class="tab ${state.artistTab === tab ? "active" : ""}" type="button" data-action="artist-tab" data-tab="${tab}">${tab}</button>`).join("")}</div>
        <div class="empty-state"><p>${empty}</p><p class="muted">Demo requests use fictional client details only.</p>${button("Simulate new request", "simulate-request", "button full")}</div>
        <div class="action-row">${button("Return to client experience", "home", "button full")}</div>`);
    }
    if (route === "artist-schedule") {
      const slots = [["12 Dec", "10:00"], ["12 Dec", "12:00"], ["13 Dec", "10:00"], ["13 Dec", "12:00"]];
      return page("Artist workspace / availability", "Availability", "", `${button("Save availability", "save-schedule", "button primary")}
        <div class="surface-card form-stack"><strong>${escapeHtml(artist)}</strong><p class="muted">12–13 December 2026 · fixed demonstration schedule</p><p class="muted">Tap a time to add or remove a block. Booked times cannot be edited.</p>
        ${["12 Dec", "13 Dec"].map((date) => `<h3>December ${date.split(" ")[0]}</h3><div class="metric-list">${slots.filter(([day]) => day === date).map(([day, time]) => { const key = `${day} ${time}`; const blocked = state.blockedSlots.includes(key); return `<button class="selection-card ${blocked ? "selected" : ""}" type="button" data-action="toggle-slot" data-slot="${key}"><strong>${time}</strong><span>${blocked ? "Unavailable" : "Available"}</span></button>`; }).join("")}</div>`).join("")}
        <p class="muted">Tap a slot to block or reopen it, then save.</p>${button("Cancel changes", "cancel-schedule", "button full")}</div>`);
    }
    if (route === "artist-workspace-services") {
      const services = [["Gyaru signature", "15 000 ₸", "90 minutes"], ["Creative full look", "22 000 ₸", "120 minutes"], ["Soft glam", "18 000 ₸", "90 minutes"]];
      return page("Artist workspace / services", "Services", "", `${button("Add a service", "add-service", "button primary")}
        <strong>${escapeHtml(artist)}</strong><p class="muted">Edit prices, durations, descriptions and publication for six supported services.</p>
        ${services.map(([name, cost, duration]) => `<article class="list-card"><h3>${name}</h3><p>${cost}</p><p>${duration}</p><span class="status-pill">Published</span><div class="card-actions">${button("Edit service", "edit-service", "button full", `data-service="${name}"`)}</div></article>`).join("")}`);
    }
    if (route === "portfolio-editor") {
      return page("Artist workspace / portfolio", "Portfolio", "", `${button("Add photos", "upload-demo", "button primary")}
        <div class="surface-card form-stack"><strong>${escapeHtml(artist)}</strong><p class="muted">One established photo per artist. One separate moderation submission.</p>
        <div class="tab-row">${["All", "Published", "In review"].map((tab) => `<button class="tab ${state.portfolioTab === tab ? "active" : ""}" data-action="portfolio-tab" data-tab="${tab}">${tab}</button>`).join("")}</div>
        <p>Choose a photo or add a demo image.</p>
        ${image("gyaru.png", "Gyaru portfolio example", "portfolio-image")}<strong>Gyaru · Published</strong><p class="muted">Graphic eyeliner with defined lashes.</p>
        ${button("Edit details", "edit-portfolio", "button full")}${button("Choose photos", "upload-demo", "button full")}${button("Submit photo for moderation", "submit-portfolio", "button primary full")}
        </div>`);
    }
    if (route === "artist-onboarding") {
      return page("For artists / application", "Artist application", "Create your public profile. Your application stays private until it is approved.", `<div class="surface-card form-stack"><strong>Mira’s application · single form</strong><p class="muted">Fictional applicant. All evidence is simulated.</p>
        <form class="form-stack" data-form="application">
          ${field("Public artist name", "artist-name", "Mira Sadykova", { required: true })}
          ${field("Contact email", "contact-email", "", { type: "email", required: true })}
          ${field("Studio address", "studio", "", { required: true })}
          <label class="field"><span class="field-label">Experience level</span><select name="level"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
          ${field("Short artist introduction", "intro", "", { type: "textarea", required: true })}
          <div class="chip-row">${["Gyaru", "Goth", "E-girl"].map((style) => `<button class="chip" type="button" data-action="application-style" data-style="${style}">${style}</button>`).join("")}</div>
          <p class="muted" id="application-styles">None selected</p>
          <strong>Evidence: three sample photos and one certificate required</strong>
          <div class="action-row">${button("Add portfolio and certificate", "upload-demo", "button full")}</div>
          <label class="check-line"><input name="original" type="checkbox" required> Original work declaration</label>
          <button class="button primary full" type="submit">Submit application</button>
        </form></div>${linkButton("Return to MUA home", "home", "button full")}`);
    }
    return page("Application update", "Application in review", "Your artist application is being reviewed. Your profile remains private until approved.", `<span class="status-pill">${escapeHtml(state.artistStatus)}</span>${linkButton("View artist workspace", "artist-dashboard", "button primary full")}${linkButton("Return to MUA home", "home", "button full")}`);
  }

  function renderAdmin(route) {
    if (route === "admin-overview") {
      const metrics = [["Supported demo accounts", "4"], ["Verified artists", "2"], ["Saved appointments", String(state.bookings.length)], ["Pending artist applications", state.artistStatus === "Pending" ? "1" : "0"], ["Pending moderation items", state.moderationStatus === "Pending" ? "1" : "0"]];
      return page("", "Admin overview", "", `<button class="button primary" type="button" data-go="verification">Open verification queue</button>
        <div class="surface-card form-stack"><h3>Simulated administration</h3><p class="muted">Bounded fictional dataset · no real administrative privileges or production analytics.</p>
        ${metrics.map(([label, value]) => `<div class="metric-row"><span>${label}</span><strong>${value}</strong></div>`).join("")}
        ${linkButton("User management", "admin-users", "button full")}${linkButton("Artist verification queue", "verification", "button full")}${linkButton("Content moderation queue", "moderation", "button full")}${linkButton("Return to MUA Home", "home", "button full")}${button("Refresh demo counts", "refresh-admin", "button quiet full")}
        </div><div class="surface-card"><strong>Recent administrative activity</strong><p class="muted">No administrative activity yet.</p></div>`);
    }
    if (route === "admin-users") {
      const members = [
        ["Alex Morgan", "U-001 · Client", "Active"],
        ["Alina Bekova", "A-001 · Artist", "Verified"],
        ["Dana Kim", "A-002 · Artist", "Verified"],
        ["Sam Taylor", "U-004 · Client", state.samSuspended ? "Suspended" : "Active"]
      ].filter((member) => state.userFilter === "All members" || member.join(" ").toLowerCase().includes(state.userFilter.toLowerCase()));
      return page("Administration / users", "User management", "", `<div class="surface-card form-stack"><h3>Simulated member management</h3><p class="muted">Only Sam Taylor is used for suspension and restoration. All other accounts are read-only.</p>
        ${field("Search members", "member-search", "", { placeholder: "Search by name or ID" })}
        <label class="field"><span class="field-label">Role filter</span><select id="role-filter"><option>All members</option><option>Client</option><option>Artist</option></select></label>
        <label class="field"><span class="field-label">Status filter</span><select id="status-filter"><option>All statuses</option><option>Active</option><option>Suspended</option><option>Verified</option></select></label>
        ${button("Reset filters", "reset-users", "button full")}</div>
        ${members.map(([name, info, statusText]) => `<article class="list-card"><strong>${name}</strong><span class="muted">${info}</span><span class="status-pill">${statusText}</span>${name === "Sam Taylor" ? button(state.samSuspended ? "Restore account" : "Suspend account", "toggle-sam", "button full") : button("Manage", "readonly-user", "button full")}</article>`).join("")}
        ${linkButton("Return to MUA Home", "admin-overview", "button full")}`);
    }
    if (route === "verification") {
      return page("Administration / artist verification", "Artist verification", "", `<div class="surface-card form-stack"><h3>Demonstration verification</h3><p class="muted">One supported application. Evidence and decisions are simulated.</p>
        <div class="chip-row">${["Pending", "Changes requested", "Approved", "Declined"].map((status) => button(`${state.artistStatus === status ? "✓ " : ""}${status}`, "artist-status", `button small ${state.artistStatus === status ? "selected" : ""}`, `data-status="${status}"`)).join("")}</div>
        <p>Choose a status, then review if an application is present.</p>
        <p class="muted">${state.artistStatus === "Pending" ? "Mira Sadykova · application pending review." : `No application matches status “${escapeHtml(state.artistStatus)}”.`}</p>
        ${button("Review application", "review-application", "button primary full")}
        ${button("Approve application", "approve-artist", "button full")}${button("Request changes", "request-changes", "button full")}${button("Decline application", "decline-artist", "button full")}
        ${linkButton("Back to overview", "admin-overview", "button quiet full")}</div>`);
    }
    return page("Administration / moderation", "Content moderation", "", `<div class="surface-card form-stack"><strong>Simulated content moderation</strong><p class="muted">One review and one portfolio submission. No external moderation or file verification.</p>
        <div class="chip-row">${["Pending", "Approved", "Rejected"].map((status) => button(`${state.moderationStatus === status ? "✓ " : ""}${status}`, "moderation-status", `button small ${state.moderationStatus === status ? "selected" : ""}`, `data-status="${status}"`)).join("")}</div>
        <strong>Matching records</strong><strong>${state.moderationStatus === "Pending" ? "1" : "0"}</strong>
        <p class="muted">${state.moderationStatus === "Pending" ? "Alina Bekova · portfolio submission" : "No content matches this status."}</p>
        ${button("Review client review", "review-content", "button full")}${button("Review portfolio submission", "review-content", "button full")}
        ${button("Approve selected content", "approve-content", "button primary full")}${button("Reject selected content", "reject-content", "button full")}
        ${linkButton("Back to overview", "admin-overview", "button quiet full")}</div>`);
  }

  function renderOther(route) {
    switch (route) {
      case "no-results":
        return page("Find artists", "No artists found for that look.", "Try a nearby style or clear one filter.", `<div class="surface-card"><h3>Try a little flexibility</h3><p class="muted">Artists often work across several styles.</p>${button("Show all artists", "clear-filters", "button primary full")}</div>${linkButton("Alternative styles", "styles", "button full")}`);
      case "artists-alt":
        return renderSearch(true);
      case "favorites-alt":
        return renderSaved();
      case "artist-portfolio":
        return renderArtistProfile("Portfolio");
      case "artist-services":
        return renderArtistProfile("Services");
      case "artist-reviews":
        return renderArtistProfile("Reviews");
      case "booking-style":
      case "booking-artist":
      case "booking-date":
      case "booking-details":
      case "booking-confirm":
        return renderBooking(route);
      case "bookings":
        return renderBookingList();
      case "saved":
        return renderSaved();
      case "profile":
        return renderProfile();
      case "menu":
        return renderMenu();
      case "settings":
      case "notifications":
        return renderSettings();
      case "sign-in":
      case "create-account":
      case "password-recovery":
      case "sign-in-error":
      case "new-password":
        return renderAccount(route);
      case "booking-requested":
      case "booking-cancelled":
      case "slot-unavailable":
      case "empty-bookings":
      case "connection-error":
      case "artist-search-loading":
        return renderBookingResult(route);
      case "booking-detail":
      case "reschedule":
      case "cancel-booking":
      case "write-review":
        return renderBookingDetail(route);
      case "artist-dashboard":
      case "artist-bookings":
      case "artist-schedule":
      case "artist-workspace-services":
      case "portfolio-editor":
      case "artist-onboarding":
      case "application-review":
        return renderArtistWorkspace(route);
      case "admin-overview":
      case "admin-users":
      case "verification":
      case "moderation":
        return renderAdmin(route);
      default:
        return page("MUA", "Page not found", "Choose another screen from the demo menu.", linkButton("Back home", "home", "button primary full"));
    }
  }

  function currentScreen() {
    return screens.find((screen) => screen.id === state.route) || screens[0];
  }

  function header() {
    const role = currentScreen().group;
    const showActions = role !== "Artist" && role !== "Admin";
    return `<header class="topbar"><a class="brand" href="#home" data-go="home" aria-label="MUA home">MUA</a>
      ${showActions ? `<div class="header-actions">
        <button class="icon-button" type="button" aria-label="Search artists" data-action="search">${image("header-search.svg", "")}</button>
        <button class="icon-button" type="button" aria-label="Profile" data-go="profile">${image("header-user.svg", "")}</button>
        <button class="icon-button" type="button" aria-label="Open menu" aria-haspopup="dialog" data-action="menu">${image("menu.svg", "")}</button>
      </div>` : ""}
    </header>`;
  }

  function bottomNav() {
    const route = state.route;
    const visibleRoutes = ["home", "styles", "artists", "filters", "no-results", "artist-portfolio", "artist-services", "artist-reviews", "bookings", "empty-bookings", "saved", "profile", "settings", "notifications", "menu", "connection-error", "artist-search-loading", "artists-alt", "favorites-alt"];
    if (!visibleRoutes.includes(route)) return "";
    const active = ["home", "styles", "artists", "filters", "no-results", "artist-search-loading", "artists-alt"].includes(route) ? "home"
      : ["saved", "favorites-alt"].includes(route) ? "saved"
      : ["bookings", "empty-bookings"].includes(route) ? "bookings"
      : ["profile", "settings", "notifications", "menu"].includes(route) ? "profile" : "";
    const items = [
      ["home", "Explore", "search.svg"],
      ["saved", "Saved", "heart.svg"],
      ["bookings", "Bookings", "calendar.svg"],
      ["profile", "Profile", "user.svg"]
    ];
    return `<nav class="bottom-nav" aria-label="Main navigation">${items.map(([destination, label, icon]) => `<button class="nav-item ${active === destination ? "active" : ""}" type="button" data-go="${destination}" ${active === destination ? 'aria-current="page"' : ""}>${image(icon, "")}<span>${label}</span></button>`).join("")}</nav>`;
  }

  function dock() {
    if (state.route === "home") return `<div class="bottom-controls"><div class="booking-actions">${button("Find my artist", "find-artists", "button primary full")}</div>${bottomNav()}</div>`;
    if (["booking-style", "booking-artist", "booking-date", "booking-details", "booking-confirm"].includes(state.route)) {
      const next = {
        "booking-style": ["Continue to artists", "continue-booking", "home"],
        "booking-artist": ["Continue to date & time", "continue-booking", "booking-style"],
        "booking-date": ["Continue to details", "continue-booking", "booking-artist"],
        "booking-details": ["Review booking", "continue-booking", "booking-date"],
        "booking-confirm": ["Send booking request", "confirm-booking", "booking-details"]
      }[state.route];
      return `<div class="bottom-controls">${bookingActions(next[0], next[1], next[2])}</div>`;
    }
    const nav = bottomNav();
    return nav ? `<div class="bottom-controls">${nav}</div>` : "";
  }

  function render() {
    const role = currentScreen().group.toLowerCase();
    const route = state.route;
    let content = route === "home" ? renderHome() : renderOther(route);
    if (role === "artist") content = workspaceLinks("artist") + `<main class="scroll-area">${content}</main>`;
    else if (role === "admin") content = workspaceLinks("admin") + `<main class="scroll-area">${content}</main>`;
    else content = `<main class="scroll-area" id="screen-main">${content}</main>`;
    root.innerHTML = `<div class="app-shell" data-route="${route}">${header()}${content}${dock()}</div>`;
    document.documentElement.lang = state.lang.toLowerCase();
    if (route === "booking-requested" && state.bookings.length === 0) {
      setTimeout(() => {
        const main = document.querySelector(".scroll-area");
        if (main) main.scrollTop = 0;
      }, 0);
    }
  }

  function renderDirectory(filter = "") {
    const needle = filter.trim().toLowerCase();
    directoryList.innerHTML = screens.filter((screen) => !needle || `${screen.label} ${screen.group}`.toLowerCase().includes(needle))
      .map((screen) => `<button class="directory-link" type="button" data-go="${screen.id}"><strong>${screen.label}</strong><span class="muted"> · ${screen.group}</span></button>`).join("");
  }

  function toggleFavorite(id) {
    if (!artists.some((artist) => artist.id === id)) return;
    state.favorites = state.favorites.includes(id) ? state.favorites.filter((savedId) => savedId !== id) : [...state.favorites, id];
    persist();
    render();
    notify(state.favorites.includes(id) ? "Artist saved to your shortlist." : "Artist removed from your shortlist.");
  }

  function bookArtist(id) {
    if (artists.some((artist) => artist.id === id)) state.selectedArtist = id;
    state.route = "booking-style";
    state.bookingTerms = false;
    persist();
    go("booking-style");
  }

  function nextBookingStep() {
    if (state.route === "booking-style") go("booking-artist");
    else if (state.route === "booking-artist") go("booking-date");
    else if (state.route === "booking-date") {
      if (slotConflict) {
        slotConflict = false;
        go("slot-unavailable");
      } else go("booking-details");
    } else if (state.route === "booking-details") {
      const form = document.querySelector('form[data-form="booking-details"]');
      if (form && !form.reportValidity()) return;
      const data = form ? new FormData(form) : new FormData();
      state.bookingForm = {
        name: data.get("name") || "",
        phone: data.get("phone") || "",
        email: data.get("email") || "",
        note: data.get("note") || ""
      };
      persist();
      go("booking-confirm");
    }
  }

  function submitBooking() {
    if (!state.bookingTerms) {
      notify("Please agree to the booking terms before sending your request.");
      return;
    }
    const artist = artistById();
    const booking = {
      id: `booking-${Date.now()}`,
      artistId: artist.id,
      artistName: artist.name,
      service: `${state.selectedStyle} signature`,
      date: `${state.selectedDate} December 2026`,
      time: state.selectedTime,
      status: "Requested",
      price: artist.price
    };
    state.bookings = [booking, ...state.bookings];
    state.activeBooking = booking.id;
    persist();
    go("booking-requested");
  }

  function openDirectory() {
    renderDirectory(document.getElementById("screen-filter")?.value || "");
    if (!directory.open) directory.showModal();
  }

  root.addEventListener("click", (event) => {
    const routeLink = event.target.closest("[data-go]");
    if (routeLink) {
      event.preventDefault();
      if (directory.open) directory.close();
      go(routeLink.dataset.go);
      return;
    }
    const control = event.target.closest("[data-action]");
    if (!control) return;
    const action = control.dataset.action;
    const artistId = control.dataset.artist || state.selectedArtist;
    switch (action) {
      case "search":
        state.query = state.query || "";
        go("artists");
        setTimeout(() => document.getElementById("artist-query")?.focus(), 0);
        break;
      case "menu":
        go("menu");
        break;
      case "find-artists":
      case "retry-search":
      case "browse-styles":
        go("artists");
        break;
      case "favorite":
        toggleFavorite(control.dataset.artist);
        break;
      case "book-artist":
        bookArtist(control.dataset.artist);
        break;
      case "open-artist":
        if (artists.some((artist) => artist.id === artistId)) state.selectedArtist = artistId;
        persist();
        go("artist-portfolio");
        break;
      case "style-chip":
      case "style-choice":
      case "booking-style-choice":
        state.selectedStyle = control.dataset.style;
        persist();
        render();
        break;
      case "search-style":
        state.filterStyle = state.filterStyle === control.dataset.style ? "" : control.dataset.style;
        persist();
        render();
        break;
      case "filter-style":
        state.filterStyle = control.dataset.style;
        persist();
        render();
        break;
      case "apply-filters": {
        const query = document.querySelector('[name="query"]')?.value;
        if (query !== undefined) state.query = query;
        persist();
        go("artists");
        break;
      }
      case "clear-filters":
        state.filterStyle = "";
        state.query = "";
        persist();
        go("artists");
        break;
      case "profile-tab":
        go(control.dataset.tab === "Services" ? "artist-services" : control.dataset.tab === "Reviews" ? "artist-reviews" : "artist-portfolio");
        break;
      case "continue-booking":
        nextBookingStep();
        break;
      case "select-artist":
        state.selectedArtist = control.dataset.artist;
        if (event.target.closest(".button")) {
          persist();
          go("artist-portfolio");
        } else {
          persist();
          render();
        }
        break;
      case "select-date":
        state.selectedDate = Number(control.dataset.date);
        persist();
        render();
        break;
      case "select-time":
        state.selectedTime = control.dataset.time;
        persist();
        render();
        break;
      case "slot-conflict":
        slotConflict = true;
        state.selectedTime = "16:00";
        persist();
        notify("Demo conflict enabled for the next continue action.");
        break;
      case "agreement":
        state.bookingTerms = control.checked;
        persist();
        break;
      case "confirm-booking":
        submitBooking();
        break;
      case "customer-tab":
        state.customerTab = control.dataset.tab;
        persist();
        render();
        break;
      case "artist-tab":
        state.artistTab = control.dataset.tab;
        persist();
        render();
        break;
      case "portfolio-tab":
        state.portfolioTab = control.dataset.tab;
        persist();
        render();
        break;
      case "open-booking":
        state.activeBooking = control.dataset.booking;
        persist();
        go("booking-detail");
        break;
      case "cancel-booking":
        state.activeBooking = control.dataset.booking || state.activeBooking;
        persist();
        go("cancel-booking");
        break;
      case "confirm-cancel": {
        const booking = state.bookings.find((item) => item.id === state.activeBooking);
        if (booking) booking.status = "Cancelled";
        persist();
        go("booking-cancelled");
        break;
      }
      case "reschedule":
        state.activeBooking = control.dataset.booking || state.activeBooking;
        persist();
        go("reschedule");
        break;
      case "reschedule-submit": {
        const booking = state.bookings.find((item) => item.id === state.activeBooking);
        const time = document.getElementById("reschedule-time")?.value || "12:00";
        if (booking) booking.time = time;
        persist();
        notify("Your time-change request has been saved in this demo.");
        go("booking-detail");
        break;
      }
      case "write-review":
        state.activeBooking = control.dataset.booking || state.activeBooking;
        persist();
        go("write-review");
        break;
      case "language":
        state.lang = control.dataset.lang;
        persist();
        render();
        notify(`${state.lang} selected.`);
        break;
      case "open-directory":
        openDirectory();
        break;
      case "close-directory":
        directory.close();
        break;
      case "sign-out":
        state.signedIn = false;
        state.account = { name: "", email: "" };
        persist();
        go("profile");
        break;
      case "new-password":
        state.recoverySent = true;
        persist();
        go("new-password");
        break;
      case "profile-save": {
        const name = document.querySelector('[name="profile-name"]')?.value;
        const email = document.querySelector('[name="profile-email"]')?.value;
        state.account = { name: name || state.account.name, email: email || state.account.email };
        persist();
        notify("Profile changes saved.");
        go("profile");
        break;
      }
      case "setting-toggle":
        notify(`Preference ${control.checked ? "enabled" : "disabled"}.`);
        break;
      case "retry":
        go("artists");
        break;
      case "connection-error":
        go("connection-error");
        break;
      case "artist-identity":
        state.artistName = control.dataset.name || "Alina Bekova";
        persist();
        render();
        notify(`Showing ${state.artistName}'s demo workspace.`);
        break;
      case "simulate-request":
        notify("No live client data is connected. Demo request created.");
        break;
      case "toggle-slot": {
        const slot = control.dataset.slot;
        state.blockedSlots = state.blockedSlots.includes(slot) ? state.blockedSlots.filter((item) => item !== slot) : [...state.blockedSlots, slot];
        persist();
        render();
        break;
      }
      case "save-schedule":
        persist();
        notify("Availability saved in this browser.");
        break;
      case "cancel-schedule":
        state.blockedSlots = [];
        persist();
        render();
        notify("Schedule changes cleared.");
        break;
      case "add-service":
      case "edit-service":
        activeService = control.dataset.service || "New service";
        notify(`${activeService} is ready to edit in this demo.`);
        break;
      case "upload-demo":
        notify("Demo evidence attached. No files are uploaded to a server.");
        break;
      case "edit-portfolio":
        notify("Portfolio details are editable in the demo form.");
        break;
      case "submit-portfolio":
        state.portfolioSubmitted = true;
        persist();
        notify("Portfolio photo submitted for simulated moderation.");
        break;
      case "application-style":
        state.applicationStyles = state.applicationStyles || [];
        state.applicationStyles = state.applicationStyles.includes(control.dataset.style)
          ? state.applicationStyles.filter((style) => style !== control.dataset.style)
          : [...state.applicationStyles, control.dataset.style];
        persist();
        render();
        break;
      case "artist-status":
        state.artistStatus = control.dataset.status;
        persist();
        render();
        break;
      case "review-application":
        notify("Demo application opened for review.");
        break;
      case "approve-artist":
        state.artistStatus = "Approved";
        persist();
        render();
        notify("Demo application approved.");
        break;
      case "request-changes":
        state.artistStatus = "Changes requested";
        persist();
        render();
        notify("Changes requested on the demo application.");
        break;
      case "decline-artist":
        state.artistStatus = "Declined";
        persist();
        render();
        notify("Demo application declined.");
        break;
      case "moderation-status":
        state.moderationStatus = control.dataset.status;
        persist();
        render();
        break;
      case "review-content":
        notify("Demo content record opened.");
        break;
      case "approve-content":
        state.moderationStatus = "Approved";
        persist();
        render();
        notify("Demo content approved.");
        break;
      case "reject-content":
        state.moderationStatus = "Rejected";
        persist();
        render();
        notify("Demo content rejected.");
        break;
      case "refresh-admin":
        render();
        notify("Demo counts refreshed.");
        break;
      case "toggle-sam":
        state.samSuspended = !state.samSuspended;
        persist();
        render();
        notify(state.samSuspended ? "Sam Taylor is suspended in the demo." : "Sam Taylor's demo account was restored.");
        break;
      case "readonly-user":
        notify("This fictional demo account is read-only.");
        break;
      case "reset-users":
        state.userFilter = "All members";
        persist();
        render();
        break;
      default:
        notify("This demo control is ready.");
    }
  });

  root.addEventListener("input", (event) => {
    if (event.target.id === "artist-query") {
      state.query = event.target.value;
      persist();
      const position = event.target.selectionStart;
      render();
      const input = document.getElementById("artist-query");
      if (input) {
        input.focus();
        input.setSelectionRange(position, position);
      }
    }
    if (event.target.id === "screen-filter") renderDirectory(event.target.value);
  });

  root.addEventListener("change", (event) => {
    if (event.target.id === "role-filter" || event.target.id === "status-filter") {
      state.userFilter = event.target.value;
      persist();
      render();
    }
  });

  root.addEventListener("submit", (event) => {
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    event.preventDefault();
    const formData = new FormData(form);
    const kind = form.dataset.form;
    if (kind === "booking-details") {
      state.bookingForm = Object.fromEntries(formData.entries());
      persist();
      go("booking-confirm");
    } else if (kind === "sign-in" || kind === "create-account") {
      const email = String(formData.get("email") || "").trim();
      const password = String(formData.get("password") || "");
      if (password.length < 8) {
        authMessage = "Use a password with at least 8 characters.";
        render();
        return;
      }
      state.account = { name: String(formData.get("name") || "Alex Morgan"), email };
      state.signedIn = true;
      authMessage = "";
      persist();
      notify(kind === "create-account" ? "Demo account created." : "Signed in to the local demo.");
      go("profile");
    } else if (kind === "recover") {
      state.account.email = String(formData.get("email") || "");
      state.recoverySent = true;
      persist();
      render();
      notify("Demo reset link ready.");
    } else if (kind === "new-password") {
      const password = String(formData.get("password") || "");
      const confirm = String(formData.get("confirm") || "");
      if (password.length < 8 || password !== confirm) {
        notify(password !== confirm ? "Passwords do not match." : "Use at least 8 characters.");
        return;
      }
      notify("Demo password updated.");
      go("sign-in");
    } else if (kind === "review") {
      if (state.activeBooking) {
        const booking = state.bookings.find((item) => item.id === state.activeBooking);
        if (booking) booking.status = "Completed";
      }
      persist();
      notify("Thank you. Your demo review was saved.");
      go("bookings");
    } else if (kind === "application") {
      if (!form.reportValidity()) return;
      state.applicationSubmitted = true;
      state.artistStatus = "Pending";
      persist();
      notify("Your simulated application was sent for review.");
      go("application-review");
    }
  });

  document.addEventListener("input", (event) => {
    if (event.target.id === "screen-filter") renderDirectory(event.target.value);
  });

  window.addEventListener("popstate", () => {
    const route = location.hash.slice(1);
    state.route = screens.some((screen) => screen.id === route) ? route : "home";
    persist();
    render();
  });

  const initialRoute = location.hash.slice(1);
  if (screens.some((screen) => screen.id === initialRoute)) state.route = initialRoute;
  history.replaceState({ route: state.route }, "", `#${state.route}`);
  render();
})();
