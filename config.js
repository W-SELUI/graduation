/* =========================================================
   EVENT SETTINGS — the only file you need to edit.
   To reuse this for another event: copy the whole folder,
   change the values below, and set up a new Google Sheet.
   ========================================================= */
window.EVENT = {
  // Short unique name for this event (letters/numbers/dashes only).
  // Used to keep each guest's saved ticket separate per event.
  slug: "veisinia-grad-2026",

  // Paste your Google Apps Script web app URL here (see SETUP.md).
  // Leave it empty ("") to run in DEMO MODE: everything works,
  // but data is only saved in this browser. Demo staff PIN is 1234.
  apiUrl: "https://script.google.com/macros/s/AKfycbxFnturd6zOHnTdkuknUyRhMXzVXNpqCTSPiEo_glpjf6ow3WS_b5VoiJ1aeQosyzJ0/exec",

  // ---------- Who and what ----------
  eventType: "Graduation Celebration",
  honoree: {
    firstName: "Veisinia",
    fullName: "Veisinia Chrysolite Selui",
    initials: "VCS",
  },
  achievement: "Bachelor of Medicine and Bachelor of Surgery",
  institution: "Fiji National University",

  // Photo: put a file called photo.jpg next to index.html.
  // Leave as "" to show the initials instead.
  photo: "graduation.jpg",

  // ---------- When and where ----------
  // Use the local time of the venue + its UTC offset (Tonga is +13:00).
  start: "2026-12-19T15:00:00+13:00",
  end: "2026-12-19T19:00:00+13:00",
  dateLabel: "Saturday, 19 December 2026",
  timeLabel: "3:00 PM",
  venue: {
    name: "Hala Hihifo Restaurant",
    address: "Kolofoʻou, Nukuʻalofa",
    mapsQuery: "Hala Hihifo Restaurant, Kolofo'ou, Nuku'alofa, Tonga",
  },

  // ---------- Program ----------
  mc: "Setaleki Jr",
    program: [
    { title: "Lotu Kamata", by: "Fr. Mateo Kīvalu" },
    { title: "Lea Talitali", by: "Fane Lino" },
    { title: "Ouau ʻo e keke", by: "" },
    { title: "Tapuaki ʻo e meʻakai", by: "" },
    { title: "Tauʻolunga", by: "Veisinia" },
    { title: "Lea māfana pe tauʻolunga", by: "" },
    { title: "Lea Fakamālō", by: "Soane Selui" },
    { title: "Kelesi", by: "" },
  ],
  
  // ---------- RSVP ----------
  rsvpBy: "14 December 2026", // shown on the page; "" to hide
  maxPartySize: 3,

  // ---------- Look ----------
  colors: {
    primary: "#0B2545", // FNU dark blue
    accent: "#B08D57", // soft gold
    background: "#F7F5F0", // warm off-white
  },
};
