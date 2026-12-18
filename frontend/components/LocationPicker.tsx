"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { sightingIcon } from "@/lib/map-icons";

const DEFAULT_CENTER: [number, number] = [-20.22, -70.15];
const pinIcon = sightingIcon("ok", false, 30);

type LatLng = {lat: number, lng: number};

function ClickHandler({ onPick }: { onPick: (pos: LatLng) => void }) {
    useMapEvents({
        click(e) {
            onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
        },
    });
    return null;
}

export function LocationPicker({
    position,
    onChange,
}: {
    position: LatLng;
    onChange: (pos: LatLng) => void;
}) {
    return (
        <MapContainer center={DEFAULT_CENTER} zoom={12} scrollWheelZoom className="h-full w-full">
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[position.lat, position.lng]} icon={pinIcon} />
            <ClickHandler onPick={onChange} />
        </MapContainer>
    );
}