"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useJsApiLoader, Libraries } from '@react-google-maps/api';
import { Place } from './types';
import { Loader2 } from 'lucide-react';

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "AIzaSyA40UXhCkR_Y8Ku2hiHUWZYXVexsp72YU4";

const LIBRARIES: Libraries = ['places', 'geometry'];

interface MapComponentProps {
    destination: string;
    places?: Place[];
    className?: string;
    showRoute?: boolean;
    selectedPlaceId?: string | null;
}

export function MapComponent({ destination, places = [], className, showRoute = true, selectedPlaceId }: MapComponentProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<google.maps.Map | null>(null);
    const markersRef = useRef<google.maps.Marker[]>([]);
    const infoWindowsRef = useRef<google.maps.InfoWindow[]>([]);
    const polylineRef = useRef<google.maps.Polyline | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: GOOGLE_MAPS_API_KEY,
        libraries: LIBRARIES
    });

    // Initialize Map
    useEffect(() => {
        if (isLoaded && mapRef.current && !mapInstanceRef.current) {
            const defaultCenter = { lat: 20.5937, lng: 78.9629 };
            const map = new window.google.maps.Map(mapRef.current, {
                center: defaultCenter,
                zoom: 5,
                mapTypeId: 'roadmap',
                disableDefaultUI: false,
                mapTypeControl: false,
                styles: [{ featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] }]
            });

            mapInstanceRef.current = map;
        }
    }, [isLoaded]);

    // Handle Places & Route
    useEffect(() => {
        console.log("MapComponent: Received places for day", places.length, places);
        if (mapInstanceRef.current && places.length > 0) {
            const map = mapInstanceRef.current;
            const bounds = new window.google.maps.LatLngBounds();

            // 1. Clear existing
            markersRef.current.forEach(marker => marker.setMap(null));
            markersRef.current = [];
            infoWindowsRef.current = []; // Clear InfoWindow refs

            if (polylineRef.current) {
                polylineRef.current.setMap(null);
                polylineRef.current = null;
            }
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
                animationFrameRef.current = null;
            }

            const placeCoordinates: { lat: number, lng: number }[] = [];

            // 2. Create Markers & Prepare Data
            places.forEach((place, index) => {
                if (!place.lat || !place.lng) {
                    console.warn("MapComponent: Place missing coordinates", place);
                    return;
                }
                if (place.lat && place.lng) {
                    const position = { lat: place.lat, lng: place.lng };
                    placeCoordinates.push(position);
                    bounds.extend(position);

                    // Marker Styling
                    const isStart = showRoute && index === 0;
                    const isEnd = showRoute && index === places.length - 1;
                    let markerColor = '#ef4444';
                    let markerIcon = '📍';
                    if (place.type === 'food') { markerColor = '#f97316'; markerIcon = '🍔'; }
                    else if (place.type === 'transport') { markerColor = '#6366f1'; markerIcon = '🚕'; }
                    else if (place.type === 'hotel') { markerColor = '#8b5cf6'; markerIcon = '🏨'; }
                    if (isStart) { markerColor = '#16a34a'; markerIcon = '🏁'; }
                    if (isEnd) { markerColor = '#dc2626'; markerIcon = '🎯'; }

                    const marker = new window.google.maps.Marker({
                        position: position,
                        map: map,
                        title: place.name,
                        zIndex: isStart || isEnd ? 100 : 1,
                        animation: google.maps.Animation.DROP,
                        icon: {
                            url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
                                <svg width="46" height="46" viewBox="0 0 46 46" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M23 46 C9.2 46 0 33.7 0 23 C0 9.2 9.2 0 23 0 C36.8 0 46 9.2 46 23 C46 33.7 36.8 46 23 46 Z" fill="${markerColor}" stroke="white" stroke-width="3" filter="drop-shadow(0 3px 6px rgba(0,0,0,0.3))"/>
                                    <text x="23" y="29" text-anchor="middle" fill="white" font-size="22" font-weight="bold">${markerIcon}</text>
                                </svg>
                            `)}`
                        }
                    });

                    // Enhanced InfoWindow Design
                    const infoWindowContent = `
                        <div style="
                            padding: 12px; 
                            min-width: 220px; 
                            background: white; 
                            border-radius: 8px; 
                            font-family: system-ui, -apple-system, sans-serif;">
                            <div style="
                                display: flex; 
                                align-items: center; 
                                gap: 6px; 
                                margin-bottom: 6px;">
                                <span style="font-size: 16px;">${markerIcon}</span>
                                <h3 style="
                                    margin: 0; 
                                    font-size: 15px; 
                                    font-weight: 700; 
                                    color: #111827; 
                                    line-height: 1.3;">${place.name}</h3>
                            </div>
                            <p style="
                                margin: 0 0 8px 0; 
                                font-size: 12px; 
                                color: #6b7280; 
                                line-height: 1.4;">${place.description || ''}</p>
                            <div style="
                                display: flex; 
                                justify-content: space-between; 
                                align-items: center; 
                                font-size: 11px; 
                                font-weight: 600; 
                                border-top: 1px solid #f3f4f6; 
                                padding-top: 8px;">
                                <span style="
                                    background: #eff6ff; 
                                    color: #2563eb; 
                                    padding: 2px 8px; 
                                    border-radius: 99px; 
                                    text-transform: capitalize;">${place.type}</span>
                                ${place.cost > 0 ? `<span style="color: #059669;">₹${place.cost}</span>` : '<span style="color: #9ca3af;">Free</span>'}
                            </div>
                        </div>
                    `;

                    const infoWindow = new window.google.maps.InfoWindow({
                        content: infoWindowContent,
                        ariaLabel: place.name,
                        pixelOffset: new google.maps.Size(0, -40)
                    });

                    // Store ref for toggle logic
                    infoWindowsRef.current.push(infoWindow);

                    marker.addListener('click', () => {
                        // 1. Close all other info windows first
                        infoWindowsRef.current.forEach(iw => iw.close());
                        // 2. Open this one
                        infoWindow.open(map, marker);
                    });

                    markersRef.current.push(marker);
                }
            });

            if (markersRef.current.length > 0) {
                map.fitBounds(bounds);

                // 3. OSRM Routing (Free Routing Service)
                if (placeCoordinates.length > 1 && showRoute) {
                    const coordinatesString = placeCoordinates.map(p => `${p.lng},${p.lat}`).join(';');

                    fetch(`https://router.project-osrm.org/route/v1/driving/${coordinatesString}?overview=full&geometries=geojson`)
                        .then(res => res.json())
                        .then(data => {
                            if (data.routes && data.routes[0]) {
                                const routeCoordinates = data.routes[0].geometry.coordinates.map((coord: number[]) => ({
                                    lat: coord[1],
                                    lng: coord[0]
                                }));
                                animateRoute(map, routeCoordinates);
                            } else {
                                animateRoute(map, placeCoordinates); // Fallback
                            }
                        })
                        .catch(err => {
                            console.error("MapComponent: OSRM Error", err);
                            animateRoute(map, placeCoordinates); // Fallback
                        });
                }
            }
        }
    }, [places, isLoaded, showRoute]);

    // Handle Selection Highlight
    useEffect(() => {
        if (selectedPlaceId && mapInstanceRef.current && markersRef.current.length > 0) {
            const index = places.findIndex(p => p.id === selectedPlaceId);
            if (index !== -1 && markersRef.current[index]) {
                const marker = markersRef.current[index];
                const map = mapInstanceRef.current;

                map.panTo(marker.getPosition()!);
                if (map.getZoom()! < 12) map.setZoom(14);

                google.maps.event.trigger(marker, 'click');

                marker.setAnimation(google.maps.Animation.BOUNCE);
                setTimeout(() => marker.setAnimation(null), 1400);
            }
        }
    }, [selectedPlaceId, places]);

    const animateRoute = (map: google.maps.Map, coordinates: google.maps.LatLngLiteral[]) => {
        const lineSymbol = {
            path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
            scale: 4,
            strokeColor: '#2563eb',
            fillColor: '#2563eb',
            fillOpacity: 1,
            strokeWeight: 2,
        };

        const polyline = new google.maps.Polyline({
            path: [],
            geodesic: true,
            strokeColor: '#3b82f6',
            strokeOpacity: 0.8,
            strokeWeight: 6,
            icons: [{ icon: lineSymbol, offset: '100%' }],
            map: map,
        });
        polylineRef.current = polyline;

        const duration = 4000;
        const start = performance.now();

        const animate = (time: number) => {
            const elapsed = time - start;
            const progress = Math.min(elapsed / duration, 1);

            const totalPoints = coordinates.length - 1;
            const currentPointIndexFloat = totalPoints * progress;
            const currentPointIndex = Math.floor(currentPointIndexFloat);

            const currentPath = coordinates.slice(0, currentPointIndex + 1);
            polyline.setPath(currentPath);

            if (progress < 1) {
                animationFrameRef.current = requestAnimationFrame(animate);
            }
        };
        animationFrameRef.current = requestAnimationFrame(animate);
    };

    if (loadError) return <div className="text-red-500 text-center p-4">Error loading map</div>;
    if (!isLoaded) return <div className="flex justify-center p-10"><Loader2 className="animate-spin text-blue-500" /></div>;

    return <div ref={mapRef} className={`w-full h-full rounded-2xl overflow-hidden ${className}`} />;
}
