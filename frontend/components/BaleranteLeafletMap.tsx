"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocationItem } from "@/lib/coffeeData";
import {
  Layers,
  MapPin,
  Sparkles,
  Eye,
  Sliders,
  Maximize2,
  Info,
} from "lucide-react";

interface BaleranteLeafletMapProps {
  locations: LocationItem[];
  activeLoc: LocationItem | null;
  onSelectLocation: (loc: LocationItem) => void;
  onOpenDetailModal: (loc: LocationItem) => void;
}

// Color Palette based on User's thematic map
const ZONE_COLORS: Record<
  string,
  {
    fill: string;
    border: string;
    label: string;
    badgeBg: string;
    desc: string;
  }
> = {
  N: {
    fill: "#DC2626", // Red
    border: "#991B1B",
    label: "N (Tidak Sesuai)",
    badgeBg: "bg-[#DC2626]",
    desc: "Lereng atas/curam (>40%) & tanah regosol kasar. Direkomendasikan sebagai zona konservasi pelindung lereng Merapi.",
  },
  S3: {
    fill: "#EAB308", // Yellow
    border: "#A16207",
    label: "S3 (Sesuai Marginal)",
    badgeBg: "bg-[#EAB308]",
    desc: "Memiliki faktor pembatas kemiringan lereng sedang. Dapat dibudidayakan kopi dengan metode terasering & agroforestri.",
  },
  S2: {
    fill: "#16A34A", // Green
    border: "#15803D",
    label: "S2 (Cukup Sesuai)",
    badgeBg: "bg-[#16A34A]",
    desc: "Kondisi optimal untuk kebun kopi Arabika & Robusta: tanah vulkanik subur (Andosol), pH ideal, dan ketinggian sejuk.",
  },
};

export default function BaleranteLeafletMap({
  locations,
  activeLoc,
  onSelectLocation,
  onOpenDetailModal,
}: BaleranteLeafletMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const geojsonLayerRef = useRef<L.GeoJSON | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [geojsonData, setGeojsonData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [baseMapType, setBaseMapType] = useState<"satellite" | "osm">(
    "satellite"
  );
  const [opacity, setOpacity] = useState<number>(0.65);
  const [filterZone, setFilterZone] = useState<string>("ALL");
  const [showLegend, setShowLegend] = useState<boolean>(true);
  const [hoveredZone, setHoveredZone] = useState<{
    keslah: string;
    soil: string;
    texture: string;
    ph: number;
    ch: string;
    skor: number;
  } | null>(null);

  // 1. Fetch GeoJSON
  useEffect(() => {
    let isMounted = true;
    fetch("/Kesesuaian_lahan_balerante.geojson")
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat file GeoJSON");
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          setGeojsonData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("GeoJSON load error:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Centered on Desa Balerante, Kemalang, Klaten
    const map = L.map(mapContainerRef.current, {
      center: [-7.581, 110.4632],
      zoom: 13,
      minZoom: 11,
      maxZoom: 18,
      zoomControl: false,
    });

    L.control
      .zoom({
        position: "topright",
      })
      .addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 3. Handle Base Map Tiles (Satellite vs OSM)
  const baseTileRef = useRef<L.TileLayer | null>(null);
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (baseTileRef.current) {
      map.removeLayer(baseTileRef.current);
    }

    if (baseMapType === "satellite") {
      baseTileRef.current = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution:
            "Tiles &copy; Esri &mdash; Citra Satelit Lereng Merapi",
          maxZoom: 18,
        }
      ).addTo(map);
    } else {
      baseTileRef.current = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 18,
        }
      ).addTo(map);
    }
  }, [baseMapType]);

  // 4. Render GeoJSON Polygons with Thematic Colors (Red, Yellow, Green)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !geojsonData) return;

    if (geojsonLayerRef.current) {
      map.removeLayer(geojsonLayerRef.current);
      geojsonLayerRef.current = null;
    }

    const geoLayer = L.geoJSON(geojsonData, {
      filter: (feature) => {
        if (filterZone === "ALL") return true;
        return feature.properties?.KESLAH === filterZone;
      },
      style: (feature) => {
        const keslah = feature?.properties?.KESLAH || "S3";
        const theme = ZONE_COLORS[keslah] || ZONE_COLORS.S3;
        return {
          fillColor: theme.fill,
          fillOpacity: opacity,
          color: theme.border,
          weight: 1.5,
          opacity: 0.9,
        };
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties || {};
        const keslah = props.KESLAH || "S3";
        const theme = ZONE_COLORS[keslah] || ZONE_COLORS.S3;

        // Interactive hover
        layer.on({
          mouseover: (e) => {
            const target = e.target;
            target.setStyle({
              fillOpacity: Math.min(opacity + 0.25, 0.95),
              weight: 3,
              color: "#FFFFFF",
            });
            target.bringToFront();
            if (markersLayerRef.current) {
              // keep markers on top
              markersLayerRef.current.eachLayer((l: any) => {
                if (typeof l.bringToFront === "function") {
                  l.bringToFront();
                }
              });
            }
            setHoveredZone({
              keslah,
              soil: props.Soil_Name || "Andosol",
              texture: props.Texture || "Medium",
              ph: props.PH || 6.5,
              ch: props.crhhjn || "2500 - 3000 mm",
              skor: props.Total_Skor || 10,
            });
          },
          mouseout: (e) => {
            geoLayer.resetStyle(e.target);
            setHoveredZone(null);
          },
        });

        // Popup when clicking polygon
        const popupContent = `
          <div style="font-family: inherit; font-size: 12px; color: #564C3E; min-width: 200px;">
            <div style="background-color: ${theme.fill}; color: white; padding: 6px 10px; border-radius: 8px 8px 0 0; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em;">
              Zona ${theme.label}
            </div>
            <div style="padding: 10px; background-color: #F6F4EC; border: 1px solid #B4AD78; border-top: none; border-radius: 0 0 8px 8px;">
              <p style="margin: 0 0 6px 0; font-size: 11px; line-height: 1.4;">${theme.desc}</p>
              <div style="font-size: 11px; line-height: 1.6; border-top: 1px solid #D8D2C1; padding-top: 6px;">
                <div><strong>Jenis Tanah:</strong> ${props.Soil_Name || "Andosol"}</div>
                <div><strong>Tekstur:</strong> ${props.Texture || "Medium"}</div>
                <div><strong>pH Tanah:</strong> ${props.PH || 6.5}</div>
                <div><strong>Curah Hujan:</strong> ${props.crhhjn || "2500-3000 mm"}</div>
                <div><strong>Total Skor:</strong> <span style="color: ${theme.fill}; font-weight: bold;">${props.Total_Skor || "-"}</span></div>
              </div>
            </div>
          </div>
        `;
        layer.bindPopup(popupContent, {
          closeButton: true,
          className: "custom-leaflet-popup",
        });
      },
    }).addTo(map);

    geojsonLayerRef.current = geoLayer;

    // Fit map bounds to Balerante polygon on initial load
    try {
      const bounds = geoLayer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [30, 30] });
      }
    } catch (e) {
      console.warn("Could not fit bounds:", e);
    }
  }, [geojsonData, opacity, filterZone]);

  // 5. Render Coffee Plantation Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (markersLayerRef.current) {
      map.removeLayer(markersLayerRef.current);
    }

    const markersGroup = L.layerGroup();

    locations.forEach((loc) => {
      const isSelected = activeLoc?.id === loc.id;

      // Custom DivIcon with Coffee Theme
      const iconHtml = `
        <div style="
          width: ${isSelected ? "38px" : "32px"};
          height: ${isSelected ? "38px" : "32px"};
          background-color: ${isSelected ? "#8E9C57" : "#564C3E"};
          border: 3px solid ${isSelected ? "#FFFFFF" : "#B4AD78"};
          border-radius: 50%;
          box-shadow: 0 4px 12px rgba(0,0,0,0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 800;
          font-size: 14px;
          cursor: pointer;
          transform: translate(-50%, -50%);
          transition: transform 0.2s ease;
        ">
          ☕
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: "coffee-leaflet-marker",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([loc.latitude, loc.longitude], {
        icon: customIcon,
        zIndexOffset: isSelected ? 1000 : 500,
      });

      marker.on("click", () => {
        onSelectLocation(loc);
      });

      marker.bindTooltip(
        `<strong>${loc.nama_kebun}</strong><br/><span style="color:#B4AD78;">${loc.elevasi} mdpl &bull; ${loc.jenis_kopi || "Kopi"}</span>`,
        {
          direction: "top",
          offset: [0, -16],
          className: "coffee-marker-tooltip",
        }
      );

      markersGroup.addLayer(marker);
    });

    markersGroup.addTo(map);
    markersLayerRef.current = markersGroup;
  }, [locations, activeLoc, onSelectLocation]);

  // 6. Smooth Pan when Active Location changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !activeLoc) return;

    map.flyTo([activeLoc.latitude, activeLoc.longitude], 15, {
      duration: 1.2,
      easeLinearity: 0.25,
    });
  }, [activeLoc]);

  return (
    <div className="relative w-full h-[520px] sm:h-[620px] bg-[#3B342A] rounded-2xl overflow-hidden shadow-2xl border-2 border-[#B4AD78]">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 bg-[#564C3E]/85 backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-3 text-[#F6F4EC]">
          <div className="w-10 h-10 border-4 border-[#8E9C57] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold uppercase tracking-widest text-[#B4AD78]">
            Memuat Lapisan Kesesuaian Lahan Balerante...
          </p>
        </div>
      )}

      {/* Top Floating Control Bar (Minimalist & Clean) */}
      <div className="absolute top-4 left-4 right-4 sm:right-auto z-20 flex flex-wrap items-center gap-2">
        {/* Basemap Switcher */}
        <div className="bg-[#564C3E]/90 backdrop-blur-md rounded-xl p-1 border border-[#B4AD78] flex items-center shadow-lg">
          <button
            onClick={() => setBaseMapType("satellite")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
              baseMapType === "satellite"
                ? "bg-[#8E9C57] text-white"
                : "text-[#EFECE1] hover:text-[#B4AD78]"
            }`}
          >
            Satelit
          </button>
          <button
            onClick={() => setBaseMapType("osm")}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
              baseMapType === "osm"
                ? "bg-[#8E9C57] text-white"
                : "text-[#EFECE1] hover:text-[#B4AD78]"
            }`}
          >
            Peta Jalan
          </button>
        </div>

        {/* Pengatur Transparansi Warna Peta */}
        <div className="bg-[#564C3E]/90 backdrop-blur-md rounded-xl px-3.5 py-1.5 border border-[#B4AD78] flex items-center gap-2.5 shadow-lg">
          <Sliders className="w-3.5 h-3.5 text-[#B4AD78] shrink-0" />
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F6F4EC] shrink-0">
            Transparansi Warna:
          </span>
          <input
            type="range"
            min={0.1}
            max={0.95}
            step={0.05}
            value={opacity}
            onChange={(e) => setOpacity(parseFloat(e.target.value))}
            className="w-20 sm:w-28 h-1.5 accent-[#8E9C57] cursor-pointer"
            title={`Transparansi Lapisan Warna: ${Math.round(opacity * 100)}%`}
          />
          <span className="text-[11px] font-black text-[#8E9C57] min-w-[32px] text-right">
            {Math.round(opacity * 100)}%
          </span>
        </div>
      </div>

      {/* Bottom Floating Legend (Compact & Relaxed) */}
      <div className="absolute bottom-4 left-4 z-20 max-w-[260px] sm:max-w-xs bg-[#564C3E]/90 backdrop-blur-md border border-[#B4AD78] rounded-2xl p-3 shadow-xl text-[#F6F4EC]">
        <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[#B4AD78]/30">
          <span className="font-heading font-extrabold text-[10px] uppercase tracking-widest text-[#B4AD78]">
            Zonasi Lahan Balerante
          </span>
          <button
            onClick={() => setShowLegend(!showLegend)}
            className="text-[9px] text-[#B4AD78] hover:text-white underline cursor-pointer"
          >
            {showLegend ? "Sembunyikan" : "Tampilkan"}
          </button>
        </div>

        {showLegend && (
          <div className="space-y-1.5 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-md bg-[#16A34A] shrink-0" />
              <span className="text-white font-medium">S2 (Cukup Sesuai)</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-md bg-[#EAB308] shrink-0" />
              <span className="text-white font-medium">S3 (Sesuai Marginal)</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-md bg-[#DC2626] shrink-0" />
              <span className="text-white font-medium">N (Sabuk Konservasi)</span>
            </div>

            <div className="flex items-center gap-2 pt-1 border-t border-[#B4AD78]/25 text-[10px] text-[#B4AD78]">
              <span>☕</span>
              <span>Titik Kebun Kopi Mitra</span>
            </div>
          </div>
        )}
      </div>

      {/* Custom Styles for Leaflet Popups and Tooltips */}
      <style jsx global>{`
        .custom-leaflet-popup .leaflet-popup-content-wrapper {
          background: transparent !important;
          box-shadow: 0 14px 28px rgba(0, 0, 0, 0.4) !important;
          border-radius: 12px !important;
          padding: 0 !important;
        }
        .custom-leaflet-popup .leaflet-popup-content {
          margin: 0 !important;
        }
        .custom-leaflet-popup .leaflet-popup-tip {
          background: #f6f4ec !important;
        }
        .coffee-marker-tooltip {
          background-color: #564c3e !important;
          color: #f6f4ec !important;
          border: 1px solid #b4ad78 !important;
          border-radius: 8px !important;
          font-family: inherit !important;
          font-size: 11px !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3) !important;
          padding: 4px 8px !important;
        }
        .coffee-marker-tooltip::before {
          border-top-color: #564c3e !important;
        }
      `}</style>
    </div>
  );
}

