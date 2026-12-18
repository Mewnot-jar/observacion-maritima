"use client";

import dynamic from "next/dynamic";
import type { Observation } from "@/lib/api";

const ObservationsMap = dynamic(
    () => import("./ObservationsMap").then((mod) => mod.ObservationMap),
    {
        ssr: false,
        loading: () => (
            <div className="flex h-full items-center justify-center bg-surface-alt text-sm text-muted">
                Cargando mapa…
            </div>
        ),
    }
);

export function MapLoader({
    observations,
    preview = false,
}: {
    observations: Observation[];
    preview?: boolean;
}){
    return <ObservationsMap observations={observations} preview={preview} />;
}