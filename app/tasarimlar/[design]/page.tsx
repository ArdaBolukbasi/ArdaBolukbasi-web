import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Portfolio } from "@/components/portfolio/Portfolio";
import { designs, profile } from "@/data/portfolio";
import { getPortfolioVideos } from "@/lib/portfolio-videos";

type PageProps = { params: Promise<{ design: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return designs.map(({ id }) => ({ design: id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { design } = await params;
    const variant = designs.find(({ id }) => id === design);
    return { title: `${variant?.name ?? "Portfolio"} · ${profile.name}`, robots: { index: false, follow: true } };
}

export default async function DesignPage({ params }: PageProps) {
    const { design } = await params;
    const variant = designs.find(({ id }) => id === design);
    if (!variant) notFound();
    return <Portfolio design={variant.id} videos={variant.id === "console" ? getPortfolioVideos() : []} />;
}
