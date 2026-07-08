"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  label: string;
}

interface MapViewProps {
  center: [number, number];
  markers: MapMarker[];
  selectedUserId: string | null;
  onMarkerClick: (userId: string) => void;
  onMapClick: () => void;
}

const defaultIcon = L.divIcon({
  className: "bg-transparent",
  html: `<div style="background:#6366f1;color:white;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:600;box-shadow:0 2px 8px rgba(99,102,241,0.4);border:2px solid white;cursor:pointer;">📍</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const selectedIcon = L.divIcon({
  className: "bg-transparent",
  html: `<div style="background:#6366f1;color:white;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:600;box-shadow:0 2px 12px rgba(99,102,241,0.6);border:3px solid #22c55e;cursor:pointer;">📍</div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

export default function MapView({ center, markers, selectedUserId, onMarkerClick, onMapClick }: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const onMapClickRef = useRef(onMapClick);
  const onMarkerClickRef = useRef(onMarkerClick);
  onMapClickRef.current = onMapClick;
  onMarkerClickRef.current = onMarkerClick;

  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center,
        zoom: 14,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(map);

      map.on("click", () => onMapClickRef.current());

      mapRef.current = map;
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [center]);

  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    const existing = markersRef.current;
    const currentIds = new Set(markers.map((m) => m.id));

    existing.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        marker.remove();
        existing.delete(id);
      }
    });

    markers.forEach((m) => {
      if (existing.has(m.id)) {
        existing.get(m.id)!.setLatLng([m.latitude, m.longitude]);
        existing.get(m.id)!.setIcon(m.id === selectedUserId ? selectedIcon : defaultIcon);
      } else {
        const marker = L.marker([m.latitude, m.longitude], {
          icon: m.id === selectedUserId ? selectedIcon : defaultIcon,
        }).addTo(map);
        marker.bindTooltip(m.label, { direction: "top", offset: L.point(0, -18) });
        marker.on("click", () => onMarkerClickRef.current(m.id));
        existing.set(m.id, marker);
      }
    });
  }, [markers, selectedUserId]);

  useEffect(() => {
    if (mapRef.current && center) {
      mapRef.current.setView(center, mapRef.current.getZoom());
    }
  }, [center]);

  return <div ref={mapContainerRef} className="h-full w-full" />;
}
