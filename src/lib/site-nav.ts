export const PRIMARY_NAV = [
  { href: "/prayer-times", label: "Prayer times" },
  { href: "/mosques", label: "Mosques" },
  { href: "/qibla", label: "Qibla finder" },
  { href: "/ramadan", label: "Ramadan" },
  { href: "/faq", label: "FAQs" },
] as const;

export const FOOTER_NAV = [
  {
    title: "Prayer times",
    links: [
      { href: "/prayer-times", label: "Prayer times today" },
      { href: "/mosques", label: "Find a mosque" },
      { href: "/timetable", label: "Monthly timetables" },
      { href: "/compare", label: "Compare mosques" },
      { href: "/ramadan", label: "Ramadan timetables" },
      { href: "/qibla", label: "Qibla finder" },
    ],
  },
  {
    title: "Cities",
    links: [
      { href: "/cities/gb/sheffield", label: "Sheffield prayer times" },
      { href: "/cities/gb/london", label: "London prayer times" },
      { href: "/cities/gb/birmingham", label: "Birmingham prayer times" },
      { href: "/cities/gb/manchester", label: "Manchester prayer times" },
      { href: "/cities/gb/bradford", label: "Bradford prayer times" },
      { href: "/cities/ca/toronto", label: "Toronto prayer times" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/contact", label: "Support" },
      { href: "/faq", label: "FAQs" },
      { href: "/about", label: "About" },
    ],
  },
] as const;

export const LEGAL_NAV = [
  { href: "/masjidly/privacy", label: "App privacy" },
  { href: "/masjidly/terms", label: "App terms" },
  { href: "/privacy", label: "Website privacy" },
  { href: "/terms", label: "Website terms" },
] as const;
