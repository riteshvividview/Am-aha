/**
 * Site content — every item here is sourced from AM AHA's own Instagram posts
 * (research/raw/instagram-posts-*.json, analysed 2026-11-27). Image provenance: public/assets/asset-manifest.json.
 * No prices, hours or offers: none are published consistently by the brand.
 */

export type Img = { src: string; alt: string; pos?: string };

const food = (f: string, alt: string, pos?: string): Img => ({ src: `/assets/food/${f}.jpg`, alt, pos });
const gallery = (f: string, alt: string, pos?: string): Img => ({ src: `/assets/gallery/${f}.jpg`, alt, pos });
const brand = (f: string, alt: string, pos?: string): Img => ({ src: `/assets/brand/${f}.jpg`, alt, pos });

/* ───────────── Matka Pulao — the hero ───────────── */
export const matka = {
  name: "Matka Pulao",
  telugu: "మట్కా పులావ్",
  kicker: "The cult favourite",
  line: "Clay-pot flavoured rice — slow-cooked in an earthen pot, sealed, and opened at your table.",
  hero: food("matka-pulao-lid-lift", "A hand lifting the clay lid off a steaming Matka Pulao topped with a boiled egg and fried onions", "50% 40%"),
  detail: food("matka-pulao-cashew", "Matka Pulao with cashews, fried onions and herbs in a dark clay pot on a wooden slab"),
  steam: food("matka-pulao-steam", "Steam rising from an opened clay pot of pulao", "50% 70%"),
  spread: food("clay-and-stone-spread", "A table of Matka Pulaos and curries served in clay and stone pots"),
};

/* ───────────── పద్ధతి — the method ───────────── */
export const craft = [
  {
    material: "Clay",
    telugu: "మట్టి",
    title: "Matka Pulaos",
    body: "Cooked in earthen pots that lock in moisture and aroma — the reason the lid comes off in a cloud of steam.",
    img: brand("paddhathi-pots", "Clay and stone cooking pots beside a board with the Telugu letter ప", "50% 35%"),
  },
  {
    material: "Stone",
    telugu: "రాయి",
    title: "Kalchatti Curries",
    body: "Kalchatti — soapstone — holds its heat, so curries cook slowly and evenly, deep with flavour.",
    img: food("kalchatti-curry", "A rich red curry in a black soapstone kalchatti pot", "50% 88%"),
  },
];

/* ───────────── Menu (dishes named in brand posts) ───────────── */
export type Dish = { name: string; note: string; img: Img; chapter?: string };
export const menu: { id: string; title: string; telugu: string; dishes: Dish[] }[] = [
  {
    id: "pots",
    title: "Pulaos & Biryanis",
    telugu: "పులావ్ & బిర్యానీ",
    dishes: [
      { name: "Matka Pulao", note: "The signature. Clay pot, sealed, steaming.", img: matka.detail },
      { name: "Palle Natukodi Fry Piece Pulao", note: "Village-style country chicken, fried just like back home.", img: food("palle-natukodi-pulao", "Natukodi fry piece pulao in a brass handi") },
      { name: "Ulavacharu Kodi Pulao", note: "Dark, rich horse-gram broth, slow-cooked.", img: food("ulavacharu-kodi-pulao", "Ulavacharu Kodi Pulao in a brass bowl") },
      { name: "Pachimirchi Royyala Pulao", note: "Green-chilli prawn pulao that speaks in spice.", img: food("royyala-pulao", "Prawn pulao in a brass handi") },
      { name: "Ghee Roast Mutton Biryani", note: "Ghee, spice and slow-cooked mutton.", img: food("ghee-roast-mutton-biryani", "Ghee roast mutton biryani in a brass handi") },
      { name: "Shahi Gosht Biryani", note: "Dum cooked, saffron basmati, fall-apart mutton.", img: food("shahi-gosht-biryani", "Shahi Gosht Biryani on a banana leaf"), chapter: "Miyapur" },
    ],
  },
  {
    id: "grill",
    title: "Starters & Live Grill",
    telugu: "ఆకలి",
    dishes: [
      { name: "Kodi Karam Chips", note: "Every table orders it. Every table finishes it.", img: food("kodi-karam-chips", "Kodi Karam Chips on a banana leaf") },
      { name: "Kadapa Kodi Wings", note: "Kadapa doesn't do mild.", img: food("kadapa-kodi-wings", "Kadapa Kodi Wings on a brass platter") },
      { name: "Village Style Prawns Kebab", note: "The smoke is a feast for the eyes.", img: food("village-style-prawns-kebab", "Prawn kebabs smoking on a grill box") },
      { name: "Bharwani Paneer", note: "Marinated in spices, grilled to perfection.", img: food("bharwani-paneer", "Bharwani paneer squares on a grill") },
      { name: "Mokka Jonna Garelu", note: "Crisp, earthy sweet-corn garelu.", img: food("mokka-jonna-garelu", "Mokka jonna garelu on a banana leaf") },
      { name: "Karivepaku Mushroom", note: "Curry leaves doing what they do best.", img: food("karivepaku-mushroom", "Curry-leaf mushroom on a woven plate") },
      { name: "Tawa Kothimeera Chepa", note: "Fresh off the tawa, bold with coriander.", img: food("tawa-kothimeera-chepa", "Coriander tawa fish") },
    ],
  },
  {
    id: "home",
    title: "Telugu Classics",
    telugu: "ఇంటి రుచులు",
    dishes: [
      { name: "Avakaya Mudda Pappu Annam", note: "Mango pickle, dal, ghee, rice — just the way Amma makes it.", img: food("avakaya-mudda-pappu-annam", "Avakaya, mudda pappu and rice on a banana leaf") },
      { name: "Bagara Rice with Mutton Dalcha", note: "Royal Hyderabad, perfectly paired.", img: food("bagara-rice-dalcha", "Bagara rice with mutton dalcha") },
      { name: "Mutton Marag", note: "A broth from the Nizami kitchens.", img: food("mutton-marag", "Mutton Marag soup on a banana leaf") },
      { name: "Ankapur Natukodi", note: "Hearty, spicy, with steamed rice.", img: food("ankapur-natukodi", "Ankapur natukodi curry with steamed rice") },
      { name: "Yatamamsam Kura & Ragi Mudda", note: "Passed down through generations.", img: food("yatamamsam-ragi-mudda", "Mutton curry served with ragi mudda") },
      { name: "Poori with Chicken Curry", note: "A classic that never gets old.", img: food("poori-chicken-curry", "Pooris with chicken curry") },
    ],
  },
  {
    id: "sweet",
    title: "Sweet Endings",
    telugu: "తీపి",
    dishes: [
      { name: "Kalahasthi Kova Roll", note: "A bite of Kalahasthi's best.", img: food("kalahasthi-kova-roll", "Kova roll plated with chocolate Telugu lettering") },
      { name: "Tender Coconut Pudding", note: "Soft, silky, light.", img: food("tender-coconut-pudding", "Tender coconut pudding") },
      { name: "Filter Coffee Tiramisu", note: "Classic tiramisu, made with South Indian filter coffee.", img: food("filter-coffee-tiramisu", "Filter coffee tiramisu on a green plate"), chapter: "Miyapur" },
      { name: "Patha Basthi Malai Bun", note: "Heritage in every fold.", img: food("patha-basthi-malai-bun", "Malai bun with a pour of sauce") },
    ],
  },
];

/* ───────────── The Bar ───────────── */
export const drinks: { name: string; note: string; img: Img }[] = [
  { name: "Kobbari Madhuram", note: "The AM AHA signature — coconut, mango and a secret or two.", img: food("kobbari-madhuram", "Kobbari Madhuram served in a coconut shell", "50% 60%") },
  { name: "Yuvarani", note: "Pomegranate, apple, basil, lime, soda.", img: food("yuvarani", "Yuvarani mocktail held up in a jar") },
  { name: "Allam Allari", note: "Ginger, honey, cinnamon, star anise.", img: food("allam-allari", "Allam Allari in a stemmed glass") },
  { name: "Popcorn Whiskey", note: "It starts as curiosity. Ends as a favourite.", img: food("popcorn-whiskey", "Popcorn Whiskey in a tumbler") },
  { name: "Penna Paradise", note: "How 'just one drink' turns into a good evening.", img: food("penna-paradise", "Penna Paradise drinks on a banana leaf") },
  { name: "Neeli Neeli Akasham", note: "For the 'aha' kind of refreshment.", img: food("neeli-neeli-akasham", "A layered blue drink with an orange wheel") },
  { name: "Kurnool Kick", note: "A little tart, a little fire.", img: food("kurnool-kick", "Kurnool Kick in a stemmed glass with oranges") },
  { name: "Crazy Kiwi Refresher", note: "You'll wonder why you didn't order two.", img: food("crazy-kiwi-refresher", "Green kiwi refresher") },
];

/* ───────────── Chapters (outlets) ───────────── */
export type Chapter = {
  no: string;
  place: string;
  opened: string;
  title: string;
  line: string;
  phone: string;
  map: string;
  address: string;
  instagram: string;
  images: Img[];
};
export const chapters: Chapter[] = [
  {
    no: "01",
    place: "Inorbit Mall",
    opened: "Since September 2024",
    title: "Rustic heritage",
    line: "Where the walls speak Telugu and the windows welcome the world — carved doorways, lantern light, murals and Durgam Cheruvu outside.",
    phone: "+91 94265 66789",
    map: "https://maps.app.goo.gl/B6RQGkTWQ8EetNf48",
    address: "Inorbit Mall, Madhapur, Hyderabad",
    instagram: "https://www.instagram.com/am.aha.kitchenandbar/",
    images: [
      gallery("ch1-inorbit-entrance", "Carved wooden doorway beneath hanging lanterns at AM AHA Inorbit"),
      gallery("ch1-mural-samskruthi", "Mural of a Telugu couple above a board reading సం"),
      gallery("ch1-inorbit-windows", "Dining room with glass panes and wooden furniture at AM AHA Inorbit"),
    ],
  },
  {
    no: "02",
    place: "HITEC City",
    opened: "Premiered 02.02.2026",
    title: "The blockbuster",
    line: "Chapter 2 opened to a 'blockbuster' response — woven lanterns, arched windows and a brick façade on HITEC City Main Road.",
    phone: "+91 90108 36789",
    map: "https://maps.app.goo.gl/FiCrrgDJqkUKdhgWA",
    address: "HITEC City Main Road, Hyderabad",
    instagram: "https://www.instagram.com/am.aha.kitchenandbar/",
    images: [
      gallery("ch2-hitec-lanterns", "Looking up at woven lanterns and arched windows at AM AHA HITEC City"),
      gallery("ch2-hitec-private-dining", "Private dining table beneath lanterns at AM AHA HITEC City"),
      gallery("ch2-hitec-exterior", "AM AHA HITEC City brick building exterior"),
    ],
  },
  {
    no: "03",
    place: "Miyapur",
    opened: "Opened 25 June 2026",
    title: "Raagam & Ruchi",
    line: "Raagam for the ears, ruchi for the soul. A music-themed kitchen — veena, cassettes and murals — with a banquet hall next door.",
    phone: "+91 90109 26789",
    map: "https://maps.app.goo.gl/wFuomiuApZcuXjZu9",
    address: "3rd Floor, Infinity Mall, Miyapur, Hyderabad",
    instagram: "https://www.instagram.com/am.aha_miyapur/",
    images: [
      gallery("ch3-miyapur-reception", "Glowing AM AHA logo wall at the Miyapur reception"),
      brand("ch3-raagam-ruchi-veena", "Illustrated veena artwork for Chapter 3, Raagam & Ruchi", "50% 60%"),
      gallery("ch3-miyapur-dining", "Dining room at AM AHA Miyapur"),
    ],
  },
];

export const banquet = {
  seats: 300,
  place: "AM AHA Banquets · Infinity Mall, Miyapur",
  occasions: ["Weddings", "Receptions", "Engagements", "Birthdays", "Corporate events", "Family gatherings"],
  img: gallery("banquet-hall", "AM AHA banquet hall set for a celebration with rows of chairs and a decorated stage", "50% 45%"),
  phone: "+91 90109 26789",
};

export const press = [
  { outlet: "The New Indian Express", quote: "Scrumptiously Southern", href: "https://www.instagram.com/p/DWB1351D_SK/" },
  { outlet: "WOW Hyderabad", quote: "A testament to Telugu flavors", href: "https://www.instagram.com/p/DVgOzBHD6eV/" },
];

/** Instagram wall — each tile links to its original post. */
export const instagramWall: { img: Img; href: string }[] = [
  { img: matka.hero, href: "https://www.instagram.com/p/DCy3OYXyqJk/" },
  { img: chapters[1].images[0], href: "https://www.instagram.com/p/DVvsIPQCco8/" },
  { img: food("kobbari-madhuram", "Kobbari Madhuram"), href: "https://www.instagram.com/p/DYhPteWjt7F/" },
  { img: food("kalahasthi-kova-roll", "Kalahasthi Kova Roll"), href: "https://www.instagram.com/p/DGF_CvioFiR/" },
  { img: chapters[0].images[1], href: "https://www.instagram.com/p/DAI7Px5Sz7f/" },
  { img: food("palle-natukodi-pulao", "Palle Natukodi Fry Piece Pulao"), href: "https://www.instagram.com/p/DJT-p3rNKWi/" },
  { img: chapters[2].images[0], href: "https://www.instagram.com/p/DapqYr8gepO/" },
  { img: food("kodi-karam-chips", "Kodi Karam Chips"), href: "https://www.instagram.com/p/DHqaCw3Pr4B/" },
  { img: matka.spread, href: "https://www.instagram.com/p/DBBi5QSBMir/" },
  { img: food("yuvarani", "Yuvarani mocktail"), href: "https://www.instagram.com/p/DanRZRim4IO/" },
];

/**
 * Hero "orbit": real dishes and drinks floating around the 3D Matka. They part as the lid lifts.
 * x/y = position in % of the viewport, w = width (vw on desktop), d = pointer-parallax depth, m = show on mobile.
 */
export const heroOrbit: { img: Img; label: string; x: number; y: number; w: number; c: number; r: number; d: number; m?: boolean; mx?: number; my?: number }[] = [
  // x/y: top-left in % of viewport · w: width in vw · c: width cap in vh (keeps each card inside its free zone on short screens)
  // left zone: below the kicker (~17%) and above the headline (~66%); right zone: below the nav, above the bottom-right copy
  { img: food("kodi-karam-chips", "Kodi Karam Chips", "50% 55%"), label: "Kodi Karam Chips", x: 3, y: 23, w: 11, c: 26, r: -5, d: 26, m: true, mx: 3, my: 22 },
  { img: food("palle-natukodi-pulao", "Palle Natukodi Fry Piece Pulao", "50% 45%"), label: "Natukodi Pulao", x: 16.5, y: 25, w: 9, c: 21, r: -3, d: 10 },
  { img: food("kobbari-madhuram", "Kobbari Madhuram in a coconut shell", "50% 62%"), label: "Kobbari Madhuram", x: 27, y: 8, w: 8, c: 19, r: 4, d: 14 },
  { img: food("kalahasthi-kova-roll", "Kalahasthi Kova Roll", "50% 50%"), label: "Kalahasthi Kova Roll", x: 77, y: 9, w: 11, c: 25, r: 5, d: 24, m: true, mx: 70, my: 14 },
  { img: food("kadapa-kodi-wings", "Kadapa Kodi Wings", "50% 65%"), label: "Kadapa Kodi Wings", x: 68.5, y: 46, w: 9, c: 21, r: -4, d: 12 },
  { img: food("yuvarani", "Yuvarani mocktail", "50% 40%"), label: "Yuvarani", x: 86.5, y: 50, w: 9, c: 20, r: 3, d: 20, m: true, mx: 72, my: 40 },
];

/** "The AM AHA table" spread around Matka Pulao (order = grid areas a–h). pos crops away poster labels. */
export const signatureTable: { img: Img; label: string; kind: string; href: string }[] = [
  { img: food("kodi-karam-chips", "Kodi Karam Chips on a banana leaf", "50% 0%"), label: "Kodi Karam Chips", kind: "Best seller", href: "#menu" },
  { img: food("popcorn-whiskey", "Popcorn Whiskey cocktail", "50% 100%"), label: "Popcorn Whiskey", kind: "From the bar", href: "#bar" },
  { img: food("avakaya-mudda-pappu-annam", "Avakaya, mudda pappu and rice on a banana leaf", "50% 0%"), label: "Avakaya Mudda Pappu Annam", kind: "Telugu classic", href: "#menu" },
  { img: food("bagara-rice-dalcha", "Bagara rice with mutton dalcha", "50% 0%"), label: "Bagara Rice & Dalcha", kind: "Hyderabadi classic", href: "#menu" },
  { img: food("mokka-jonna-garelu", "Mokka jonna garelu on a banana leaf", "50% 100%"), label: "Mokka Jonna Garelu", kind: "Starter", href: "#menu" },
  { img: food("palle-natukodi-pulao", "Natukodi fry piece pulao in a brass handi", "50% 100%"), label: "Natukodi Fry Piece Pulao", kind: "Pulao", href: "#menu" },
  { img: food("kalahasthi-kova-roll", "Kalahasthi Kova Roll", "50% 0%"), label: "Kalahasthi Kova Roll", kind: "Dessert", href: "#menu" },
  { img: food("village-style-prawns-kebab", "Prawn kebabs on a charcoal grill box", "50% 0%"), label: "Village Prawns Kebab", kind: "Live grill", href: "#menu" },
];
