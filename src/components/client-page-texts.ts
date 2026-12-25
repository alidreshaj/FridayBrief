// The client page is entirely in the client's language, so its own texts are
// translated here. The report itself is already written in that language.

type ClientPageTexts = {
  locale: string;
  title: (client: string) => string;
  regards: string;
  savePdf: string;
  validUntil: (date: string) => string;
  expiredTitle: string;
  expiredBody: (date: string, author: string) => string;
};

const english: ClientPageTexts = {
  locale: "en-GB",
  title: (client) => `Weekly report for ${client}`,
  regards: "Kind regards",
  savePdf: "Save as PDF",
  validUntil: (date) => `This link is valid until ${date}.`,
  expiredTitle: "This report is no longer available.",
  expiredBody: (date, author) =>
    `Report links are valid for 30 days. This one expired on ${date}. Ask ${author} for a new link.`,
};

const texts: Record<string, ClientPageTexts> = {
  en: english,
  de: {
    locale: "de-DE",
    title: (client) => `Wochenbericht für ${client}`,
    regards: "Freundliche Grüße",
    savePdf: "Als PDF speichern",
    validUntil: (date) => `Dieser Link ist bis zum ${date} gültig.`,
    expiredTitle: "Dieser Bericht ist nicht mehr verfügbar.",
    expiredBody: (date, author) =>
      `Links zu Berichten sind 30 Tage gültig. Dieser ist am ${date} abgelaufen. Bitten Sie ${author} um einen neuen Link.`,
  },
  fr: {
    locale: "fr-FR",
    title: (client) => `Rapport hebdomadaire pour ${client}`,
    regards: "Cordialement",
    savePdf: "Enregistrer en PDF",
    validUntil: (date) => `Ce lien est valable jusqu’au ${date}.`,
    expiredTitle: "Ce rapport n’est plus disponible.",
    expiredBody: (date, author) =>
      `Les liens vers les rapports sont valables 30 jours. Celui-ci a expiré le ${date}. Demandez un nouveau lien à ${author}.`,
  },
  it: {
    locale: "it-IT",
    title: (client) => `Resoconto settimanale per ${client}`,
    regards: "Cordiali saluti",
    savePdf: "Salva come PDF",
    validUntil: (date) => `Questo link è valido fino al ${date}.`,
    expiredTitle: "Questo resoconto non è più disponibile.",
    expiredBody: (date, author) =>
      `I link ai resoconti sono validi per 30 giorni. Questo è scaduto il ${date}. Chiedete un nuovo link a ${author}.`,
  },
  sq: {
    locale: "sq-AL",
    title: (client) => `Raporti javor për ${client}`,
    regards: "Me respekt",
    savePdf: "Ruaje si PDF",
    validUntil: (date) => `Ky link vlen deri më ${date}.`,
    expiredTitle: "Ky raport nuk është më i disponueshëm.",
    expiredBody: (date, author) =>
      `Linqet e raporteve vlejnë 30 ditë. Ky skadoi më ${date}. Për një link të ri, kontaktoni me ${author}.`,
  },
};

export function getClientPageTexts(language: string): ClientPageTexts {
  return texts[language] ?? english;
}
