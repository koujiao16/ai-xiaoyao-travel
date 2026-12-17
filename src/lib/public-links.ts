import { localePath, type SiteLocale } from "./locale-paths";

export function destinationsHref(locale: SiteLocale) {
  return localePath("/", locale) + "#destinations";
}

export function proposalHref(locale: SiteLocale) {
  return localePath("/", locale) + "#request-proposal";
}

export function fleetHref(locale: SiteLocale) {
  return localePath("/about", locale) + "#about-fleet";
}
