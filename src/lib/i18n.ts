import type { Lang } from "./types";

export const LANGS: Lang[] = ["fr", "en"];

export function isLang(x: string): x is Lang {
  return x === "fr" || x === "en";
}

/** Picks the French or English field of a record, e.g. pick(service, "name", "en"). */
export function pick<T extends Record<string, unknown>>(obj: T, field: string, lang: Lang): string {
  const v = obj[`${field}_${lang}`] as string | undefined;
  const fallback = obj[`${field}_${lang === "fr" ? "en" : "fr"}`] as string | undefined;
  return v || fallback || "";
}

const fr = {
  nav: { home: "Accueil", services: "Prestations", blog: "Actualités", book: "Réserver", about: "À propos" },
  hero: {
    kicker: "Analyse couleur en personne · Kehlen, Luxembourg",
    title: "Révélez vos plus belles couleurs",
    text: "Découvrez la palette qui illumine votre teint, simplifie votre garde-robe et vous donne confiance, chaque jour.",
    cta: "Réserver ma séance",
    secondary: "Voir les prestations",
  },
  what: {
    title: "Qu'est-ce que l'analyse couleur ?",
    text: "À l'aide de tissus de couleur placés près de votre visage, sous une lumière neutre, nous observons comment chaque teinte agit sur votre peau, vos yeux et vos cheveux. Le résultat : votre saison, et une palette de couleurs qui vous ressemble.",
    points: ["Un teint plus lumineux", "Des achats plus sûrs", "Un maquillage qui vous va", "Une garde-robe qui s'accorde"],
  },
  about: {
    title: "Bonjour, je suis Katerina",
    text: "Color Analyst passionnée, je vous reçois à Kehlen pour une séance en personne de deux heures. Ensemble, nous trouvons votre palette parmi 35 palettes, dans une atmosphère bienveillante et sans jugement.",
    credential: "Certifiée International Image Institute – Mastery (35 palettes)",
  },
  services: { title: "Prestations", from: "", minutes: "min", book: "Réserver" },
  blog: { title: "Actualités", latest: "Dernières actualités", read: "Lire", empty: "Bientôt de nouvelles actualités.", back: "Toutes les actualités" },
  booking: {
    title: "Réserver une séance",
    step1: "Choisissez une prestation",
    step2: "Choisissez une date et une heure",
    step3: "Vos coordonnées",
    noSlots: "Aucun créneau disponible ce jour-là.",
    loading: "Chargement…",
    firstName: "Prénom",
    lastName: "Nom",
    email: "E-mail",
    phone: "Téléphone",
    message: "Un message pour Katerina (facultatif)",
    code: "Code promo",
    apply: "Appliquer",
    codeOk: "Code appliqué",
    codeBad: "Ce code n'est pas valable.",
    subtotal: "Prix",
    discount: "Réduction",
    total: "Total à payer",
    consent: "J'accepte que mes données soient utilisées pour gérer mon rendez-vous, selon la",
    privacy: "politique de confidentialité",
    pay: "Payer et confirmer",
    confirmFree: "Confirmer",
    paying: "Redirection vers le paiement…",
    secure: "Paiement sécurisé par Stripe. Une facture vous est envoyée par e-mail.",
    change: "Modifier",
    prev: "Semaine précédente",
    next: "Semaine suivante",
    errorTaken: "Ce créneau vient d'être réservé. Merci d'en choisir un autre.",
    errorGeneric: "Une erreur est survenue. Merci de réessayer.",
    successTitle: "Merci, votre séance est réservée !",
    successText: "Vous allez recevoir une confirmation et votre facture par e-mail. À très bientôt !",
    cancelTitle: "Paiement annulé",
    cancelText: "Votre séance n'a pas été réservée. Vous pouvez recommencer quand vous le souhaitez.",
    again: "Revenir à la réservation",
  },
  review: {
    title: "Votre avis",
    intro: "Merci d'être venue ! Comment s'est passée votre séance avec Katerina ?",
    rating: "Votre note",
    comment: "Votre commentaire (facultatif)",
    publishOk: "J'accepte que mon avis (prénom et initiale du nom) soit affiché sur le site.",
    send: "Envoyer mon avis",
    thanks: "Merci beaucoup pour votre avis !",
    already: "Vous avez déjà donné votre avis. Merci !",
    invalid: "Ce lien n'est plus valable.",
    homeTitle: "Ce qu'en disent mes clientes",
    emailSubject: "Comment s'est passée votre séance ?",
    emailText: "Merci d'être venue à votre séance d'analyse couleur. Votre avis compte beaucoup pour moi : pourriez-vous prendre une minute pour noter votre séance ?",
    emailButton: "Donner mon avis",
  },
  faq: {
    title: "Questions fréquentes",
    items: [
      { q: "Qu'est-ce que l'analyse couleur ?", a: "L'analyse couleur (ou colorimétrie) consiste à trouver les couleurs qui mettent le plus en valeur votre teint, vos yeux et vos cheveux. Des tissus de couleur sont placés près de votre visage, sous une lumière neutre, pour observer l'effet de chaque teinte." },
      { q: "Comment se déroule une séance ?", a: "La séance a lieu en personne à Kehlen et dure environ deux heures. Katerina compare de nombreuses teintes sur vous, puis détermine votre palette parmi 35 palettes, une méthode plus fine que les 4 ou 12 saisons classiques." },
      { q: "Où a lieu la séance ?", a: "À Kehlen, au Luxembourg, à quelques minutes de Luxembourg-Ville. L'adresse exacte figure dans l'e-mail de confirmation." },
      { q: "Combien coûte une analyse couleur ?", a: "Le prix de chaque prestation est indiqué sur cette page. Le paiement se fait en ligne au moment de la réservation, et une facture vous est envoyée par e-mail." },
      { q: "Comment réserver ?", a: "Choisissez une date et une heure libres sur la page Réserver, remplissez vos coordonnées et payez en ligne par carte. Vous recevez aussitôt une confirmation par e-mail." },
      { q: "Pour qui est l'analyse couleur ?", a: "Pour toutes celles et ceux qui veulent un teint plus lumineux, acheter des vêtements et du maquillage qui leur vont vraiment, et une garde-robe plus simple à assortir." },
    ],
  },
  footer: { contact: "Contact", legal: "Mentions légales", privacy: "Confidentialité", rights: "Tous droits réservés." },
  invoice: { title: "Facture", number: "N°", date: "Date", to: "Facturé à", description: "Description", amount: "Montant", subtotal: "Prix", discount: "Réduction", total: "Total TTC", vat: "dont TVA", noVat: "TVA non applicable (régime de franchise)", paid: "Payée", print: "Imprimer / PDF" },
};

const en: typeof fr = {
  nav: { home: "Home", services: "Services", blog: "News", book: "Book", about: "About" },
  hero: {
    kicker: "In-person colour analysis · Kehlen, Luxembourg",
    title: "Reveal your best colours",
    text: "Discover the palette that brightens your complexion, simplifies your wardrobe and gives you confidence, every day.",
    cta: "Book my session",
    secondary: "See the services",
  },
  what: {
    title: "What is colour analysis?",
    text: "With coloured fabrics placed near your face, under neutral light, we watch how each shade works with your skin, eyes and hair. The result: your season, and a colour palette that is truly yours.",
    points: ["A brighter complexion", "Smarter shopping", "Make-up that suits you", "A wardrobe that works together"],
  },
  about: {
    title: "Hello, I'm Katerina",
    text: "A passionate Color Analyst, I welcome you in Kehlen for a two-hour in-person session. Together we find your palette among 35 palettes, in a warm and judgement-free setting.",
    credential: "International Image Institute Mastery Certified (35 palettes)",
  },
  services: { title: "Services", from: "", minutes: "min", book: "Book" },
  blog: { title: "News", latest: "Latest news", read: "Read", empty: "News coming soon.", back: "All news" },
  booking: {
    title: "Book a session",
    step1: "Choose a service",
    step2: "Choose a date and time",
    step3: "Your details",
    noSlots: "No times available on this day.",
    loading: "Loading…",
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    phone: "Phone",
    message: "A message for Katerina (optional)",
    code: "Discount code",
    apply: "Apply",
    codeOk: "Code applied",
    codeBad: "This code is not valid.",
    subtotal: "Price",
    discount: "Discount",
    total: "Total to pay",
    consent: "I agree that my data is used to manage my appointment, as described in the",
    privacy: "privacy policy",
    pay: "Pay and confirm",
    confirmFree: "Confirm",
    paying: "Taking you to payment…",
    secure: "Secure payment by Stripe. Your invoice is sent by email.",
    change: "Change",
    prev: "Previous week",
    next: "Next week",
    errorTaken: "This time has just been booked. Please choose another one.",
    errorGeneric: "Something went wrong. Please try again.",
    successTitle: "Thank you, your session is booked!",
    successText: "You will receive a confirmation and your invoice by email. See you soon!",
    cancelTitle: "Payment cancelled",
    cancelText: "Your session was not booked. You can start again whenever you like.",
    again: "Back to booking",
  },
  review: {
    title: "Your review",
    intro: "Thank you for coming! How was your session with Katerina?",
    rating: "Your rating",
    comment: "Your comment (optional)",
    publishOk: "I agree that my review (first name and initial) may be shown on the website.",
    send: "Send my review",
    thanks: "Thank you so much for your review!",
    already: "You have already left a review. Thank you!",
    invalid: "This link is no longer valid.",
    homeTitle: "What clients say",
    emailSubject: "How was your session?",
    emailText: "Thank you for coming to your colour analysis session. Your feedback means a lot to me: could you take a minute to rate your session?",
    emailButton: "Leave a review",
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      { q: "What is colour analysis?", a: "Colour analysis (also called color analysis or seasonal colour analysis) finds the colours that flatter your skin, eyes and hair the most. Coloured fabrics are placed near your face, under neutral light, to see how each shade works on you." },
      { q: "How does a session work?", a: "The session takes place in person in Kehlen and lasts about two hours. Katerina compares many shades on you, then finds your palette among 35 palettes, a finer method than the classic 4 or 12 seasons." },
      { q: "Where does the session take place?", a: "In Kehlen, Luxembourg, a few minutes from Luxembourg City. The exact address is in your confirmation email." },
      { q: "How much does a colour analysis cost?", a: "The price of each session is shown on this page. You pay online when booking, and an invoice is sent to you by email." },
      { q: "How do I book?", a: "Choose a free date and time on the Book page, fill in your details and pay online by card. You receive a confirmation email straight away." },
      { q: "Who is colour analysis for?", a: "For anyone who wants a brighter complexion, clothes and make-up that truly suit them, and a wardrobe that is easier to put together." },
    ],
  },
  footer: { contact: "Contact", legal: "Legal notice", privacy: "Privacy", rights: "All rights reserved." },
  invoice: { title: "Invoice", number: "No.", date: "Date", to: "Billed to", description: "Description", amount: "Amount", subtotal: "Price", discount: "Discount", total: "Total incl. VAT", vat: "of which VAT", noVat: "VAT not applicable (small business exemption)", paid: "Paid", print: "Print / PDF" },
};

export const dict = { fr, en };
export type Dict = typeof fr;
export const t = (lang: Lang): Dict => dict[lang];
