// Project portfolio entries and case study content.
// `device: "phone"` renders media inside phone frames instead of wide browser shots.
export const projects = [
  {
    slug: "streetsouk",
    title: "Street Souk",
    kind: "Mobile",
    year: "2026",
    role: "Mobile app development",
    client: "Street Souk",
    status: "Live",
    featured: true,
    device: "phone",
    accent: "#3dff2a",
    blurb:
      "The mobile home of Africa's streetwear scene: shop independent brands, watch the culture, and get into the convention.",
    stack: ["React Native", "Expo"],
    links: { live: "https://streetsouk.com/pages/ss-app", github: "" },
    hue: 112,
    caseStudy: true,
    overview:
      "Street Souk is an African streetwear community and discovery platform. I build its mobile app, which brings the shop, the stories, SS TV and the Street Souk Convention together in one place.",
    challenge:
      "Street Souk is more than a store. People come for drops from independent labels, for films and interviews, and for a convention in Lagos. The app had to hold all of that without feeling like a menu of unrelated features, and it had to look as loud as the brand does.",
    solution:
      "I built a five-tab app (Home, Shop, Search, Events and Profile) on one bold visual system: a black canvas, acid green, condensed type and hard-edged cards. Shopping covers featured brands, new arrivals, stock states and naira pricing down to size selection. Events carry tickets for the convention, SS TV plays episodes, and every member gets a Street Souk ID with a wishlist and an SS Passport for collecting brand stamps on the convention floor.",
    highlights: [
      "One app for shopping, watching and attending, behind a five-tab navigation",
      "Clear stock states (sold out, low stock) and size availability on every product",
      "SS Passport: digital brand stamps collected around the convention",
    ],
    media: [
      { type: "image", src: "/assets/streetsouk/home.webp", alt: "Street Souk home feed with a convention tickets banner", caption: "Home", note: "For You, top stories, the convention and the shop in one feed." },
      { type: "image", src: "/assets/streetsouk/shop.webp", alt: "Street Souk shop with a featured brand and latest products", caption: "Shop", note: "Featured brands, new arrivals and stock states at a glance." },
      { type: "image", src: "/assets/streetsouk/product.webp", alt: "Street Souk product page for a sold-out polo", caption: "Product", note: "Sizes, naira pricing and honest sold-out states." },
      { type: "image", src: "/assets/streetsouk/search.webp", alt: "Street Souk search screen listing brands, events, SS TV, shop and convention map", caption: "Search", note: "One search for products, brands, events and SS TV." },
      { type: "image", src: "/assets/streetsouk/events.webp", alt: "Street Souk events screen with the Street Souk Convention", caption: "Events", note: "Upcoming and past events, with convention tickets up front." },
      { type: "image", src: "/assets/streetsouk/sstv.webp", alt: "SS TV episode list featuring Inside Life", caption: "SS TV", note: "Films and interviews from the culture." },
      { type: "image", src: "/assets/streetsouk/profile.webp", alt: "Street Souk profile with Street Souk ID, My Souk and SS Passport", caption: "Profile", note: "Your Street Souk ID, wishlist and SS Passport stamps." },
    ],
  },
  {
    slug: "sabiplex",
    title: "Sabiplex",
    kind: "Web",
    year: "2026",
    role: "Design & development",
    status: "Live",
    blurb: "Learn from people who know the journey.",
    stack: ["React", "Next.js", "Motion"],
    links: {
      live: "https://edu-web-umber.vercel.app/",
      github: "https://github.com/Manuelthegoat/sabiplex-next",
    },
    hue: 258,
    caseStudy: true,
    overview:
      "Discover peer-led courses, build practical knowledge, and connect with a community that understands the student experience.",
    media: [
      {
        type: "image",
        src: "/assets/sabiplex.png",
        alt: "Sabiplex project preview",
      },
      {
        type: "image",
        src: "/assets/sabidash.PNG",
        alt: "Sabiplex dashboard",
      },
      {
        type: "image",
        src: "/assets/sabi.PNG",
        alt: "Sabiplex interface",
      },
      {
        type: "image",
        src: "/assets/sab.PNG",
        alt: "Sabiplex interface",
      },
    ],
  },
  {
    slug: "danisveryown",
    title: "Dani's Very Own",
    kind: "Web",
    year: "2026",
    role: "Frontend development",
    client: "daniafterdark",
    status: "Live",
    blurb: "A storefront and archive for the Dani's Very Own label: a shop for each drop and a gallery of illustrated pieces.",
    stack: ["React", "Supabase"],
    links: { live: "https://www.danisveryown.com", github: "" },
    hue: 40,
    caseStudy: true,
    overview:
      "The site opens on an \"Accessing Archive_\" boot screen, then a single full-bleed image of a knight kneeling in a fog-filled forest. The shop leads with a campaign photo and lists the Chrome Pilgrim Sleeves in red, white and black, with naira prices and sold-out states. The gallery collects the label's illustrated archives: The Helmet, The Human, The Animal and The Child. A custom wordmark, a helmet mark and typewriter type tie it all together.",
    media: [
      { type: "image", src: "/assets/dvo/home.webp", alt: "Dani's Very Own home page: a knight kneeling in a foggy forest under the brand wordmark" },
      { type: "image", src: "/assets/dvo/shop.webp", alt: "Shop page opening on a campaign photo of the Chrome Pilgrim Sleeves" },
      { type: "image", src: "/assets/dvo/products.webp", alt: "The Chrome Pilgrim Sleeves in red, white and black, each marked sold out" },
      { type: "image", src: "/assets/dvo/gallery.webp", alt: "The gallery: illustrated archives The Helmet, The Human, The Animal and The Child" },
      { type: "image", src: "/assets/dvo/loader.webp", alt: "The Accessing Archive boot screen with a text progress bar" },
    ],
  },
];
