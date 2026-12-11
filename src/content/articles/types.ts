import type { ReactNode } from "react";

export type Article = {
  slug: string;
  title: string;
  description: string;
  /** `YYYY-MM-DD` */
  published: string;
  /** Listed on /ramadan as well. */
  ramadan?: boolean;
  /** Where the religious claims come from. */
  sources?: { label: string; href: string }[];
  body: ReactNode;
};

/** A cover photo, with what its licence asks us to show. */
export type ArticleImage = {
  src: string;
  alt: string;
  creator: string;
  license: string;
  sourceUrl: string;
  width: number;
  height: number;
};
