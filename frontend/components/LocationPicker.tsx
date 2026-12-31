"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { sightingIcon } from "@/lib/map-icons";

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
    zoom = 12,
}: {
    position: LatLng;
    onChange: (pos: LatLng) => void;
    zoom?: number;
}) {
    return (
        <MapContainer center={[position.lat, position.lng]} zoom={zoom} scrollWheelZoom className="h-full w-full">
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[position.lat, position.lng]} icon={pinIcon} />
            <ClickHandler onPick={onChange} />
        </MapContainer>
    );
}