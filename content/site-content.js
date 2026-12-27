/*
  EDIT THIS FILE to update the website.

  - Keep the quote marks around text and the comma after each line.
  - To add a person or client, copy a whole { ... }, block, paste it below the last one and change the words.
  - To remove one, delete its whole { ... }, block.
  - Leave a value as "" if you don't have it yet.
*/
window.SITE = {

  // Where call requests go
  email: "matthewosit@ompag.com",

  // Paste a Calendly or Google booking page link here to show a "Pick a time" button
  bookingLink: "",

  // The launch line on the first screen disappears by itself on this date (year-month-day)
  launchDate: "2027-01-14",

  // CLOCKS on the first page. Daylight saving is handled for you.
  // Zone names are listed at https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
  clocks: [
    { city: "Manila", zone: "Asia/Manila" },
    { city: "Singapore", zone: "Asia/Singapore" },
    { city: "London", zone: "Europe/London" },
    { city: "Washington, DC", zone: "America/New_York" },
    { city: "Los Angeles", zone: "America/Los_Angeles" },
  ],

  // PRICING. Set best: true on the plan you want to stand out. Remove every plan to hide the section.
  pricing: [
    {
      name: "One-month pilot",
      price: "$1,500",
      per: "for 30 days",
      about: "Your own PIO at half price, so you can see the work before you commit to a retainer.",
      includes: ["Your PIO for the full working shift", "Up to two issues", "Flash alerts and end-of-day notes", "One full Meridian Brief", "Paid upfront, with no obligation to continue"],
    },
    {
      name: "Dedicated PIO",
      price: "$3,000",
      per: "a month",
      about: "A full-time policy officer on your team, without the full-time hire.",
      includes: ["Your PIO for the full working shift, in your time zone", "Call or message them anytime in those hours", "Works only for you, and joins your meetings, channels and tools like your own staff", "Flash alerts, end-of-day notes and a weekly digest", "Two full Meridian Briefs a month", "A monthly Horizon look-ahead", "Senior review of every Brief"],
      best: true,
    },
    {
      name: "Policy desk",
      price: "$4,500",
      per: "a month",
      about: "Your PIO with a team behind them, day and night.",
      includes: ["Everything in Dedicated PIO", "Overnight monitoring and a morning note", "A full Meridian Brief every week", "Reports in your own branding, ready for your clients", "An impact study or stakeholder map every month", "A monthly strategy call with our Chief Research Officer", "A briefed backup, so cover continues when your PIO is away"],
    },
  ],

  // TEAM. Put photos in the img/team folder, then write for example: photo: "img/team/matthew.jpg"
  team: [
    {
      name: "Matthew Osit",
      role: "Chief Research Officer",
      photo: "img/team/matthew.jpg",
      linkedin: "https://www.linkedin.com/in/matthew-lawrence-osit-51b021145/",
      bio: "An in-house lobbyist at one of the largest automotive manufacturers in the Philippines, and formerly of the Department of Trade and Industry, working on trade policy, industry development and business regulation. He oversees our research direction, quality and client delivery.",
    },
    {
      name: "Bianca Ysabella Jardin",
      role: "Vice President, ESG Research",
      photo: "img/team/bianca.jpg",
      linkedin: "https://www.linkedin.com/in/bianca-ysabella-jardin-566927213/",
      bio: "Leads our ESG and sustainability research. More than seven years in ESG research with global financial-sector research providers, and experience in the Office of the Vice President of the Philippines, which adds a public-sector view to her analysis.",
    },
  ],

  // CLIENTS. The clients section stays hidden until you add the first one.
  // Get each client's permission before you show their name, logo or words.
  // Copy the block below, paste it between the [ and ] and fill it in:
  //
  //   {
  //     name: "Client name",
  //     logo: "img/clients/client-logo.png",
  //     link: "https://www.example.com",
  //     quote: "What they said about working with you.",
  //     person: "Name, title",
  //   },
  //
  clients: [
  ],

};
