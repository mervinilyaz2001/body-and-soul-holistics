/* ==========================================================================
   BODY AND SOUL HOLISTICS: SITE SETTINGS
   This is the only file that needs editing before launch.
   Anything left empty ("") is hidden on the site automatically, so the
   site never shows a dead button or a made-up detail.

   Details marked CONFIRM came from public directory listings
   (Golden Pages, Phonebook.ie, Dec 2026) and must be checked with the
   business before launch.
   ========================================================================== */

window.SITE = {
  name: "Body and Soul Holistics",
  shortName: "Body & Soul",

  /* The practitioner's first name, e.g. "Mary". Not public anywhere,
     so it's left empty and the site speaks as "Body and Soul" instead.
     Fill it in and the "Your therapist" line appears in the footer. */
  therapistName: "",

  /* Concept preview: shows the "not live yet" bar, and the booking sheet
     shows the message it would send instead of opening WhatsApp / text.
     Set both to false at launch. */
  previewMode: true,
  conceptBanner: true,

  /* ---- Contact (Golden Pages + Phonebook.ie, CONFIRM) ------------------ */
  phoneDisplay: "086 082 9122",
  phoneIntl: "+353860829122",
  whatsapp: "353860829122",            // CONFIRM the mobile is on WhatsApp, else set to ""
  sms: true,                            // offer "send by text" in the booking sheet
  email: "bodyandsoulholistics@hotmail.com",

  /* ---- Socials (none found publicly) ----------------------------------- */
  facebook: "",
  instagram: "",

  /* ---- Location -----------------------------------------------------------
     Only the area is shown. Directions are given when a booking is
     confirmed, which suits a treatment room at home.                     */
  area: "Knockvicar",
  town: "Boyle",
  county: "Co. Roscommon",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Knockvicar%2C%20Boyle%2C%20Co.%20Roscommon",

  /* ---- Booking -------------------------------------------------------------
     bookingUrl: if the business uses an online diary (Fresha, Setmore,
       Calendly...), paste its link here and every "Book" button goes
       straight to it instead of the booking sheet.
     formEndpoint: a free Formspree or Web3Forms endpoint. With one, the
       booking sheet sends the request directly. Without one, it opens
       WhatsApp / text / email with the request typed out.            */
  bookingUrl: "",
  formEndpoint: "",
  formAccessKey: "",

  /* Days offered in the booking sheet (0 = Sunday ... 6 = Saturday). CONFIRM */
  openDays: [1, 2, 3, 4, 5, 6],
  daysAhead: 21,

  /* Opening hours, shown in "Find us". Leave {} to hide. CONFIRM
     Example: { "Mon–Fri": "10am – 8pm", "Sat": "10am – 4pm" }            */
  hours: {},

  /* ---- Treatments -----------------------------------------------------------
     duration and price are hidden when empty. CONFIRM both before launch. */
  treatments: [
    {
      id: "reflexology",
      name: "Reflexology",
      side: "Body",
      line: "Gentle pressure on the feet. Shoes and socks off, and that's all.",
      duration: "",
      price: ""
    },
    {
      id: "reiki",
      name: "Reiki",
      side: "Soul",
      line: "A quiet, light-touch Japanese practice. You stay fully clothed.",
      duration: "",
      price: ""
    }
  ],

  /* Gift vouchers: switch on only if the business sells them.
     (The booking sheet's "It's for someone else" option works either way.) */
  vouchers: false,

  /* ---- Reviews ----------------------------------------------------------------
     None were found online. Add real ones (with permission) and the
     "Kind words" section appears:  { text: "...", name: "Aoife, Boyle" }   */
  reviews: []
};
