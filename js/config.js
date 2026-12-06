/* ==========================================================================
   BODY AND SOUL HOLISTICS: SITE SETTINGS
   This is the only file that needs editing before launch.
   Anything left empty ("") is hidden on the site automatically, so the
   site never shows a dead button or a made-up detail.

   Treatments, prices, the deposit, Tracy's background and the review
   come from the business's current website (Dec 2026). Details marked
   CONFIRM still need checking with the business before launch.
   ========================================================================== */

window.SITE = {
  name: "Body and Soul Holistics",
  shortName: "Body & Soul",

  /* Shown in the footer as "Your therapist: ...". Leave "" to hide. */
  therapistName: "Tracy Stenson",

  /* Concept preview: shows the "not live yet" bar, and the booking sheet
     shows the message it would send instead of opening WhatsApp / text.
     Set both to false at launch. */
  previewMode: true,
  conceptBanner: true,

  /* ---- Contact ------------------------------------------------------------
     Phone from their website footer. Their site has a "Message Tracy on
     WhatsApp" button, so WhatsApp is on (CONFIRM it's the same number).
     The email comes from Phonebook.ie only (CONFIRM).                     */
  phoneDisplay: "086 082 9122",
  phoneIntl: "+353860829122",
  whatsapp: "353860829122",
  sms: true,                            // offer "send by text" in the booking sheet
  email: "bodyandsoulholistics@hotmail.com",

  /* ---- Socials: their site links Instagram and Facebook. Paste the full
     profile links here and the buttons appear in the footer.             */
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

  /* Opening hours, shown in "Find us". Their site says "Appointments by
     arrangement only", so this stays empty and that line shows instead.
     Example: { "Mon–Fri": "10am – 8pm", "Sat": "10am – 4pm" }            */
  hours: {},

  /* Deposit: their site asks for a €20 deposit through Revolut once the
     time is agreed. Paste the Revolut payment link in depositUrl and a
     "Pay deposit" button appears in the booking confirmation.          */
  deposit: "€20",
  depositUrl: "",

  /* ---- Treatments -----------------------------------------------------------
     Prices from their website. duration is hidden when empty: only the
     combined session's length (90 minutes) is on their site. CONFIRM the
     others. dot is the letter in the booking sheet's circle.             */
  treatments: [
    {
      id: "reflexology",
      name: "Reflexology",
      side: "Body",
      line: "Gentle pressure on the feet. Shoes and socks off, and that's all.",
      duration: "",
      price: "€55"
    },
    {
      id: "reiki",
      name: "Reiki",
      side: "Soul",
      line: "A quiet, light-touch Japanese practice. You stay fully clothed.",
      duration: "",
      price: "€55"
    },
    {
      id: "combined",
      name: "Reiki & Reflexology",
      side: "Both",
      dot: "&",
      line: "The two together, in one deeply relaxing session.",
      duration: "90 min",
      price: "€80"
    },
    {
      id: "ear-candling",
      name: "Ear Candling",
      side: "Calm",
      line: "A gentle, soothing treatment to switch off.",
      duration: "",
      price: "€30"
    }
  ],

  /* Gift vouchers: their site offers them for every treatment. */
  vouchers: true,

  /* ---- Reviews ----------------------------------------------------------------
     From their website. Add more (with permission) as { text, name }.     */
  reviews: [
    {
      text: "I left my session feeling completely calm, balanced, and refreshed. It is the absolute best time you can give yourself.",
      name: "Sarah O'Connor"
    }
  ]
};
