export const PRIMARY_NAV = [
  { href: "/mosques", label: "Mosques" },
  { href: "/qibla", label: "Qibla finder" },
  { href: "/ramadan", label: "Ramadan" },
] as const;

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
      { href: "/qibla", label: "Qibla finder" },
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
      { href: "/report-api-issue", label: "Report an issue" },
      { href: "/about", label: "About" },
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
