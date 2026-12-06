# MUA

MUA is a mobile-first makeup artist discovery interface for Almaty. The page lets users explore artist styles, search the available profile, save an artist, browse the booking flow, and view community information.

## Features

- Search artists and makeup styles
- Filter artists by Gyaru, Douyin, or Soft glam
- Save and remove the featured artist
- Explore, Saved, Bookings, and Profile navigation
- Artist booking and artist-application status messages
- Responsive, accessible mobile-style layout

## Run locally

This project has no build dependencies. Open `index.html` directly in a browser, or serve the directory with a local static server:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project structure

```text
.
├── index.html          # Page structure and content
├── script.js           # Search, filters, navigation, and interactions
├── styles.css          # Layout, components, and responsive styles
├── assets/             # Images and interface icons
└── README.md
```

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript

The current implementation is a frontend prototype. Authentication, booking submissions, artist profiles, and payments are represented with interface feedback and require backend integration for production use.
