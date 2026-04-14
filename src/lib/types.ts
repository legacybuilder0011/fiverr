// Shared TypeScript types for the Fiverr Gig Optimizer app.

export interface RawGig {
  gigId: string;
  title: string;
  sellerName: string;
  sellerLevel: string;
  rating: number | null;
  reviewCount: number;
  price: number;
  currency: string;
  tags?: string[];
  description?: string;
  thumbnailUrl?: string;
  url: string;
}

export interface GigPatterns {
  sampleSize: number;
  titleNgrams: { ngram: string; count: number; n: 1 | 2 | 3 | 4 }[];
  commonTags: { tag: string; count: number }[];
  descriptionPhrases: { phrase: string; count: number }[];
  powerWords: { word: string; count: number }[];
  priceStats: {
    min: number;
    max: number;
    median: number;
    p25: number;
    p75: number;
    currency: string;
  };
  sampleThumbnails: string[];
  summary: string;
}

export interface GeneratedGig {
  title: string;
  tags: string[];
  description: string;
  faqs: { question: string; answer: string }[];
  thumbnailConcept: string;
  profileBio: string;
}

export interface GeneratedGigRow extends GeneratedGig {
  id: string;
  searchId: string;
  keyword: string;
  createdAt: string;
}

export interface HistoryItem {
  id: string;
  keyword: string;
  createdAt: string;
  gigId: string | null;
  title: string | null;
}
