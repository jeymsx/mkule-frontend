// Shapes of the WordPress REST API responses this site reads.
// Everything the backend may omit is optional.

export interface Rendered {
  rendered: string;
}

export interface WPAuthor {
  id: number;
  name: string;
  slug: string;
  description?: string;
}

export interface WPMedia {
  id?: number;
  source_url: string;
  alt_text?: string;
  caption?: Rendered;
}

export interface WPTerm {
  id?: number;
  name: string;
  slug?: string;
}

export interface WPPost {
  id: number;
  slug: string;
  date: string;
  modified?: string;
  categories?: number[];
  /** Author user id. */
  author?: number;
  title: Rendered;
  excerpt: Rendered;
  content?: Rendered;
  acf?: {
    kicker?: string;
    /** One-sentence summary shown under the headline (the "dek"). */
    dek?: string;
    /** BCP 47 language of the article when it isn't English, e.g. "fil". */
    lang?: string;
    pdf_link?: string;
  };
  _embedded?: {
    author?: Array<Pick<WPAuthor, "name" | "slug"> & { id?: number }>;
    "wp:featuredmedia"?: WPMedia[];
    "wp:term"?: WPTerm[][];
  };
}

export interface WPCategory {
  id: number;
  slug: string;
  name: string;
}

/** A list from the API plus its page count. `ok: false` means the request failed. */
export type ListResult<T> =
  | { ok: true; items: T[]; totalPages: number }
  | { ok: false; items: []; totalPages: 0 };
