import { createContext, useContext, type ReactNode } from "react";
import { defaultContact, defaultProfile, getContactCopy, getPublicProfile, type PortfolioSettings } from "@/lib/portfolio-settings";

const PortfolioIdentity = createContext({ profile: defaultProfile, contact: defaultContact });

export function PortfolioIdentityProvider({ settings, children }: { settings: PortfolioSettings; children: ReactNode }) {
    return <PortfolioIdentity.Provider value={{ profile: getPublicProfile(settings), contact: getContactCopy(settings) }}>
        {children}
    </PortfolioIdentity.Provider>;
}

export function usePortfolioIdentity() {
    return useContext(PortfolioIdentity);
}

export function profileInitials(name: string) {
    return name.trim().split(/\s+/).map((part) => part[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}
