export type PortfolioVideo = {
    src: string;
    title: { en: string; tr: string };
    poster?: string;
};

export type ManagedVideo = PortfolioVideo & { id: string; order?: number };
