"use client";

import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet-defaulticon-compatibility";
import { useState, useEffect } from "react";
import useSWR, { mutate } from "swr";
import L from "leaflet";
import PlaceModal from "@/components/Place/PlaceModal";
import AddPlaceModal from "@/components/Place/AddPlaceModal";

interface Place {
    id: string;
    slug: string;
    name: string;
    latitude: number;
    longitude: number;
    type: string;
    shortDesc: string | null;
    meaning: string | null;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const MapController = ({
    setBounds,
    setZoom,
    isAddingPlace,
    onMapClick,
}: {
    setBounds: any;
    setZoom: any;
    isAddingPlace: boolean;
    onMapClick: (lat: number, lng: number) => void;
}) => {
    const map = useMapEvents({
        moveend: () => {
            const bounds = map.getBounds();
            setBounds({
                minLat: bounds.getSouth(),
                maxLat: bounds.getNorth(),
                minLng: bounds.getWest(),
                maxLng: bounds.getEast(),
            });
            setZoom(map.getZoom());
        },
        click: (e) => {
            if (isAddingPlace) {
                onMapClick(e.latlng.lat, e.latlng.lng);
            }
        },
    });

    useEffect(() => {
        if (isAddingPlace) {
            L.DomUtil.addClass(map.getContainer(), "crosshair-cursor");
        } else {
            L.DomUtil.removeClass(map.getContainer(), "crosshair-cursor");
        }
    }, [isAddingPlace, map]);

    return null;
};

const Map = () => {
    const [bounds, setBounds] = useState<{ minLat: number; maxLat: number; minLng: number; maxLng: number } | null>(null);
    const [zoom, setZoom] = useState(2);
    const [selectedPlaceSlug, setSelectedPlaceSlug] = useState<string | null>(null);
    const [isAddingPlace, setIsAddingPlace] = useState(false);
    const [newPlaceLocation, setNewPlaceLocation] = useState<{ lat: number; lng: number } | null>(null);

    const { data: places } = useSWR<Place[]>(
        bounds
            ? `/api/places?minLat=${bounds.minLat}&maxLat=${bounds.maxLat}&minLng=${bounds.minLng}&maxLng=${bounds.maxLng}&zoom=${zoom}`
            : null,
        fetcher
    );

    useEffect(() => {
        const handleOpenPlace = (e: any) => {
            setSelectedPlaceSlug(e.detail.slug);
        };
        window.addEventListener("open-place-modal", handleOpenPlace);
        return () => window.removeEventListener("open-place-modal", handleOpenPlace);
    }, []);

    const createCustomIcon = (place: Place) => {
        return L.divIcon({
            html: `
        <div 
          class="bg-white p-3 rounded-lg shadow-lg border border-gray-200 text-center min-w-[150px] transform -translate-x-1/2 -translate-y-1/2 hover:scale-105 transition-transform cursor-pointer group relative z-50" 
          style="pointer-events: auto;"
          onclick="window.dispatchEvent(new CustomEvent('open-place-modal', { detail: { slug: '${place.slug}' } }))"
        >
          <div class="font-serif font-bold text-lg text-gray-900 mb-1">${place.name}</div>
          ${place.meaning ? `<div class="text-sm text-gray-600 italic font-serif border-t pt-1 border-gray-100">${place.meaning}</div>` : ""}
        </div>
      `,
            className: "custom-icon bg-transparent border-none",
            iconSize: [150, 80],
            iconAnchor: [75, 40],
        });
    };

    return (
        <>
            <MapContainer
                center={[20, 0]}
                zoom={2}
                scrollWheelZoom={true}
                className="h-full w-full"
                style={{ height: "100vh", width: "100%" }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapController
                    setBounds={setBounds}
                    setZoom={setZoom}
                    isAddingPlace={isAddingPlace}
                    onMapClick={(lat, lng) => {
                        setNewPlaceLocation({ lat, lng });
                        setIsAddingPlace(false);
                    }}
                />
                {places?.map((place) => (
                    <Marker
                        key={place.id}
                        position={[place.latitude, place.longitude]}
                        icon={createCustomIcon(place)}
                    />
                ))}
            </MapContainer>

            {/* Add Place Button */}
            <div className="absolute top-4 right-4 z-[1000]">
                <button
                    onClick={() => setIsAddingPlace(!isAddingPlace)}
                    className={`px-4 py-2 rounded-full shadow-lg font-bold transition-colors ${isAddingPlace ? "bg-red-500 text-white hover:bg-red-600" : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
                >
                    {isAddingPlace ? "Cancel Adding" : "Add Missing Place"}
                </button>
            </div>

            {/* Modals */}
            <PlaceModal slug={selectedPlaceSlug} onClose={() => setSelectedPlaceSlug(null)} />
            {newPlaceLocation && (
                <AddPlaceModal
                    isOpen={!!newPlaceLocation}
                    onClose={() => setNewPlaceLocation(null)}
                    latitude={newPlaceLocation.lat}
                    longitude={newPlaceLocation.lng}
                    onSuccess={() => {
                        mutate(
                            (key: string) => typeof key === "string" && key.startsWith("/api/places")
                        );
                    }}
                />
            )}
            <style jsx global>{`
                .crosshair-cursor {
                    cursor: crosshair !important;
                }
            `}</style>
        </>
    );
};

export default Map;
