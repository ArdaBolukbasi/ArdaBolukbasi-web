"use client";

import { useEffect, useState } from "react";
import { initialBlogs, type BlogPost } from "@/types/blog";
import { initialCertificates, type Certificate } from "@/types/certificate";
import { initialProjects, type Project } from "@/types/project";
import type { ManagedVideo } from "@/types/video";
import { type CVDocument, type CVDocuments, type PortfolioSettings } from "@/lib/portfolio-settings";
import { watchPortfolioPreview, type PortfolioPreview } from "@/lib/portfolio-preview";

export function usePortfolioContent({ enabled = true, includePreview = true }: { enabled?: boolean; includePreview?: boolean } = {}) {
    const [projects, setProjects] = useState(initialProjects);
    const [posts, setPosts] = useState(initialBlogs);
    const [videos, setVideos] = useState<ManagedVideo[]>([]);
    const [certificates, setCertificates] = useState(initialCertificates);
    const [settings, setSettings] = useState<PortfolioSettings>({});
    const [cvDocuments, setCvDocuments] = useState<CVDocuments>({});
    const [preview, setPreview] = useState<PortfolioPreview>({});
    useEffect(() => includePreview ? watchPortfolioPreview(setPreview) : undefined, [includePreview]);

    useEffect(() => {
        if (!enabled) return;
        let active = true;
        const subscriptions: (() => void)[] = [];

        Promise.all([import("firebase/firestore"), import("@/lib/firebase")])
            .then(([{ collection, doc, onSnapshot }, { db }]) => {
                if (!active) return;

                // Keep the last confirmed content, or use bundled content if the service is unavailable.
                const keepExistingContent = () => {};
                function watch<T extends { id: string; order?: number }>(name: string, setItems: (items: T[]) => void) {
                    subscriptions.push(onSnapshot(collection(db, name), (snapshot) => {
                        if (snapshot.metadata.fromCache && snapshot.empty) return;
                        setItems(snapshot.docs
                            .map((document) => ({ ...document.data(), id: document.id }) as T)
                            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
                    }, keepExistingContent));
                }

                watch<Project>("projects", setProjects);
                watch<BlogPost>("blogs", setPosts);
                watch<Certificate>("certificates", setCertificates);
                watch<ManagedVideo>("videos", setVideos);
                subscriptions.push(onSnapshot(doc(db, "settings", "profile"), (snapshot) => {
                    if (snapshot.exists() || !snapshot.metadata.fromCache) setSettings(snapshot.data() ?? {});
                }, keepExistingContent));
                for (const language of ["en", "tr"] as const) {
                    subscriptions.push(onSnapshot(doc(db, "settings", `cv-${language}`), (snapshot) => {
                        if (snapshot.exists() || !snapshot.metadata.fromCache) {
                            setCvDocuments((current) => ({ ...current, [language]: snapshot.data() as CVDocument | undefined }));
                        }
                    }, keepExistingContent));
                }
            })
            .catch(() => {
                // The bundled content also covers a failed SDK load.
            });

        return () => {
            active = false;
            subscriptions.forEach((unsubscribe) => unsubscribe());
        };
    }, [enabled]);

    const local = includePreview ? preview : {};
    return {
        projects: local.projects ?? projects,
        posts: local.posts ?? posts,
        videos: local.videos ?? videos,
        certificates: local.certificates ?? certificates,
        settings: { ...settings, ...local.settings },
        cvDocuments: { ...cvDocuments, ...local.cvDocuments },
    };
}
