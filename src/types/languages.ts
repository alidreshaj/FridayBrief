/** Languages a report can be written in. */
export const LANGUAGES = [
  { code: "en", name: "English", ownName: "English", sample: "We fixed the problem where payments were interrupted." },
  { code: "de", name: "German", ownName: "Deutsch", sample: "Wir haben das Problem behoben, durch das Zahlungen unterbrochen wurden." },
  { code: "fr", name: "French", ownName: "Français", sample: "Nous avons corrigé le problème qui interrompait les paiements." },
  { code: "it", name: "Italian", ownName: "Italiano", sample: "Abbiamo risolto il problema che interrompeva i pagamenti." },
  { code: "sq", name: "Albanian", ownName: "Shqip", sample: "E rregulluam problemin që ndërpriste pagesat." },
];

export function findLanguage(code: string) {
  return LANGUAGES.find((language) => language.code === code);
}
