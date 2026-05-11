import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { useEffect, useRef } from "react";

const containerStyle = {
  width: "100%",
  height: "100%"
};

function MapView({
  places = [],
  center,
  userLocation,
  selectedPlaceId,
  onMarkerClick
}) {

  const mapRef = useRef(null);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: "AIzaSyBMSO7wHoJWjn1VFT_lxiqP69g2rpdEsLs"
  });

  // Fit map to markers
  useEffect(() => {

    if (!mapRef.current || places.length === 0) return;

    const bounds = new window.google.maps.LatLngBounds();

    places.forEach((place) => {
      const lat = place?.snapshot?.location?.lat;
      const lng = place?.snapshot?.location?.lng;

      if (typeof lat === "number" && typeof lng === "number") {
        bounds.extend({ lat, lng });
      }
    });

    if (
      userLocation &&
      typeof userLocation.lat === "number" &&
      typeof userLocation.lng === "number"
    ) {
      bounds.extend(userLocation);
    }

    mapRef.current.fitBounds(bounds);
  }, [places, userLocation]);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400">
        Loading map...
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={13}
      onLoad={(map) => (mapRef.current = map)}
      options={{
        streetViewControl: false,
        mapTypeControl: true,
        fullscreenControl: false
      }}
    >

      {places.map((place) => {
        const lat = place?.snapshot?.location?.lat;
        const lng = place?.snapshot?.location?.lng;
        if (typeof lat !== "number" || typeof lng !== "number") return null;

        const isSelected = selectedPlaceId === place.placeId;

        return (
          <Marker
            key={place.placeId}
            position={{ lat, lng }}
            onClick={() => onMarkerClick?.(place.placeId)}
            zIndex={isSelected ? 999 : 1}
            animation={
              isSelected
                ? window.google.maps.Animation.BOUNCE
                : undefined
            }
          />
        );
      })}

      {userLocation &&
        typeof userLocation.lat === "number" &&
        typeof userLocation.lng === "number" && (
          <Marker
            position={userLocation}
            title="Your current location"
            icon={{
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: "#22c55e",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2
            }}
            zIndex={1000}
          />
        )}

    </GoogleMap>
  );
}

export default MapView;