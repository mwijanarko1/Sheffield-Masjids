/** The "About" dropdown, first in the bar. */
export const ABOUT_NAV = [
  { href: "/about", label: "About Masjidly" },
  { href: "/whats-new", label: "What's new" },
] as const;

/** Sits between the "About" and "Resources" dropdowns. */
export const PRIMARY_NAV = [
  { href: "/mosques", label: "Mosques" },
  { href: "/compare", label: "Compare" },
  { href: "/ramadan", label: "Ramadan" },
] as const;

/** Sits after the "Resources" dropdown. */
export const TRAILING_NAV = [{ href: "/contact", label: "Contact" }] as const;

/** The "Resources" dropdown. */
export const RESOURCES_NAV = [
  { href: "/blog", label: "Blog" },
  { href: "/how-to", label: "How-to guides" },
  { href: "/faq", label: "FAQs" },
] as const;

export const FOOTER_NAV = [
  {
    title: "Prayer times",
    links: [
      { href: "/mosques", label: "Find a mosque" },
      { href: "/compare", label: "Compare mosques" },
      { href: "/ramadan", label: "Ramadan" },
      { href: "/ramadan/timetables", label: "Ramadan timetables" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/blog", label: "Blog" },
      { href: "/how-to", label: "How-to guides" },
      { href: "/faq", label: "FAQs" },
    ],
  },
  {
    title: "Masjidly",
    links: [
      { href: "/about", label: "About" },
      { href: "/whats-new", label: "What's new" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/masjidly/privacy", label: "App privacy" },
      { href: "/masjidly/terms", label: "App terms" },
      { href: "/privacy", label: "Website privacy" },
      { href: "/terms", label: "Website terms" },
    ],
  },
] as const;
