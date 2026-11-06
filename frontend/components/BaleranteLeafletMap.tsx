"use client";

import { useEffect, useRef, useState, useMemo } from "react";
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
  Flame,
  Ruler,
  Square,
  RotateCcw,
  X,
  AlertTriangle,
  Compass,
} from "lucide-react";

import {
  MERAPI_SUMMIT,
  getDistanceToMerapi,
  calculatePolylineDistance,
  calculateSphericalPolygonArea,
} from "@/lib/geospatialUtils";

interface BaleranteLeafletMapProps {
  locations: LocationItem[];
  activeLoc: LocationItem | null;
  onSelectLocation: (loc: LocationItem) => void;
  onOpenDetailModal: (loc: LocationItem) => void;
}

// Warna Zonasi Kesesuaian Lahan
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
  const krbLayerRef = useRef<L.LayerGroup | null>(null);
  const measureLayerRef = useRef<L.LayerGroup | null>(null);

  const [geojsonData, setGeojsonData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [baseMapType, setBaseMapType] = useState<"satellite" | "osm">(
    "satellite"
  );
  const [opacity, setOpacity] = useState<number>(0.65);
  const [filterZone, setFilterZone] = useState<string>("ALL");
  const [showLegend, setShowLegend] = useState<boolean>(true);

  // Fitur 1: Layer Buffer Kawasan Rawan Bencana (KRB) Merapi
  const [showKrb, setShowKrb] = useState<boolean>(false);

  // Fitur 2: Alat Ukur Spasial Digital (Measurement Tool)
  const [measureMode, setMeasureMode] = useState<"none" | "distance" | "area">(
    "none"
  );
  const [measurePoints, setMeasurePoints] = useState<[number, number][]>([]);
  const measureModeRef = useRef<"none" | "distance" | "area">("none");

  useEffect(() => {
    measureModeRef.current = measureMode;
    if (measureMode !== "none") {
      mapInstanceRef.current?.closePopup();
    }
  }, [measureMode]);

  // 1. Fetch GeoJSON Kesesuaian Lahan Balerante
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

  // 2. Inisialisasi Peta Leaflet
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Centered di Desa Balerante, Kemalang, Klaten
    const map = L.map(mapContainerRef.current, {
      center: [-7.581, 110.4632],
      zoom: 13,
      minZoom: 10,
      maxZoom: 18,
      zoomControl: false,
    });

    L.control
      .zoom({
        position: "topright",
      })
      .addTo(map);

    // Map Click Listener untuk Fitur Ukur Spasial
    map.on("click", (e: L.LeafletMouseEvent) => {
      if (measureModeRef.current !== "none") {
        const newPoint: [number, number] = [e.latlng.lat, e.latlng.lng];
        setMeasurePoints((prev) => [...prev, newPoint]);
      }
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 3. Tile Peta Dasar (Satelit Esri vs Peta Jalan OSM)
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
          attribution: "Tiles &copy; Esri &mdash; Citra Satelit Lereng Merapi",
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

  // 4. Render Poligon Kesesuaian Lahan (Thematic GeoJSON)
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
        layer.on({
          click: (e: L.LeafletMouseEvent) => {
            // Jika mode ukur aktif, masukkan titik ke alat ukur
            if (measureModeRef.current !== "none") {
              L.DomEvent.stopPropagation(e);
              setMeasurePoints((prev) => [...prev, [e.latlng.lat, e.latlng.lng]]);
              return;
            }
            // Mode biasa: tidak memunculkan popup agar tidak menghalangi pandangan dan penggunaan peta
          },
        });
      },
    }).addTo(map);

    geojsonLayerRef.current = geoLayer;

    if (!showKrb) {
      try {
        const bounds = geoLayer.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [30, 30] });
        }
      } catch (e) {
        // ignore bounds fit error
      }
    }
  }, [geojsonData, opacity, filterZone]);

  // 5. FITUR 1: Render Layer Buffer Kawasan Rawan Bencana (KRB) Merapi
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (krbLayerRef.current) {
      map.removeLayer(krbLayerRef.current);
      krbLayerRef.current = null;
    }

    if (!showKrb) return;

    const krbGroup = L.layerGroup();

    // KRB I: Radius 10.000 meter (Kuning Waspada)
    const circleKrb1 = L.circle([MERAPI_SUMMIT.lat, MERAPI_SUMMIT.lng], {
      radius: 10000,
      color: "#CA8A04",
      fillColor: "#FACC15",
      fillOpacity: 0.1,
      weight: 2,
      dashArray: "6, 6",
      interactive: false,
    });
    krbGroup.addLayer(circleKrb1);

    // KRB II: Radius 7.000 meter (Jingga Rawan Sedang)
    const circleKrb2 = L.circle([MERAPI_SUMMIT.lat, MERAPI_SUMMIT.lng], {
      radius: 7000,
      color: "#EA580C",
      fillColor: "#EA580C",
      fillOpacity: 0.16,
      weight: 2.5,
      dashArray: "6, 6",
      interactive: false,
    });
    krbGroup.addLayer(circleKrb2);

    // KRB III: Radius 5.000 meter (Merah Sangat Rawan)
    const circleKrb3 = L.circle([MERAPI_SUMMIT.lat, MERAPI_SUMMIT.lng], {
      radius: 5000,
      color: "#DC2626",
      fillColor: "#DC2626",
      fillOpacity: 0.22,
      weight: 3,
      dashArray: "4, 4",
      interactive: false,
    });
    krbGroup.addLayer(circleKrb3);

    // Marker Puncak Kawah Merapi
    const merapiIcon = L.divIcon({
      html: `
        <div style="
          background-color: #991B1B;
          color: white;
          padding: 5px 10px;
          border-radius: 9999px;
          border: 2px solid #FFFFFF;
          box-shadow: 0 4px 16px rgba(0,0,0,0.6);
          font-weight: 900;
          font-size: 11px;
          display: flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
          cursor: pointer;
          transform: translate(-50%, -50%);
        ">
          <span style="font-size: 14px;">🌋</span> Puncak Merapi (2.968 mdpl)
        </div>
      `,
      className: "merapi-summit-marker",
      iconSize: [160, 30],
      iconAnchor: [80, 15],
    });

    const merapiMarker = L.marker([MERAPI_SUMMIT.lat, MERAPI_SUMMIT.lng], {
      icon: merapiIcon,
      zIndexOffset: 2000,
    });

    merapiMarker.on("click", (e: L.LeafletMouseEvent) => {
      if (measureModeRef.current !== "none") {
        L.DomEvent.stopPropagation(e);
        setMeasurePoints((prev) => [
          ...prev,
          [MERAPI_SUMMIT.lat, MERAPI_SUMMIT.lng],
        ]);
      }
    });

    krbGroup.addLayer(merapiMarker);
    krbGroup.addTo(map);
    krbLayerRef.current = krbGroup;

    // Perluas batas pandang peta agar menampilkan Merapi + Balerante sekaligus
    map.fitBounds(
      [
        [-7.53, 110.43],
        [-7.6, 110.485],
      ],
      { padding: [30, 30] }
    );
  }, [showKrb]);

  // 6. FITUR 2: Render Lapisan Alat Ukur Spasial Digital (Measurement Tool)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (measureLayerRef.current) {
      map.removeLayer(measureLayerRef.current);
      measureLayerRef.current = null;
    }

    // Ubah kursor peta saat mode pengukuran aktif
    const container = map.getContainer();
    if (measureMode !== "none") {
      container.style.cursor = "crosshair";
    } else {
      container.style.cursor = "";
    }

    if (measurePoints.length === 0 || measureMode === "none") return;

    const measureGroup = L.layerGroup();

    // Gambar marker titik simpul pengukuran
    measurePoints.forEach((pt, idx) => {
      const vertexIcon = L.divIcon({
        html: `
          <div style="
            width: 22px;
            height: 22px;
            background: ${measureMode === "distance" ? "#EAB308" : "#0284C7"};
            color: white;
            border: 2px solid white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            font-weight: 800;
            box-shadow: 0 2px 6px rgba(0,0,0,0.5);
            transform: translate(-50%, -50%);
          ">
            ${idx + 1}
          </div>
        `,
        className: "measure-vertex-marker",
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      const marker = L.marker(pt, { icon: vertexIcon, zIndexOffset: 3000 });
      measureGroup.addLayer(marker);
    });

    if (measureMode === "distance") {
      // Garis pengukur jarak (Polyline)
      const polyline = L.polyline(measurePoints, {
        color: "#FACC15",
        weight: 3.5,
        opacity: 0.95,
        dashArray: "6, 6",
      });
      measureGroup.addLayer(polyline);
    } else if (measureMode === "area") {
      if (measurePoints.length >= 2) {
        // Poligon pengukur luas
        const polygon = L.polygon(measurePoints, {
          color: "#0284C7",
          weight: 2.5,
          fillColor: "#38BDF8",
          fillOpacity: 0.35,
          dashArray: "5, 5",
        });
        measureGroup.addLayer(polygon);
      }
    }

    measureGroup.addTo(map);
    measureLayerRef.current = measureGroup;
  }, [measurePoints, measureMode]);

  // Hitung Nilai Hasil Pengukuran Spasial
  const measurementResult = useMemo(() => {
    if (measurePoints.length === 0) return null;
    if (measureMode === "distance") {
      const meters = calculatePolylineDistance(measurePoints);
      if (meters < 1000) {
        return `${Math.round(meters)} meter`;
      } else {
        return `${(meters / 1000).toFixed(2)} km (${Math.round(meters)} m)`;
      }
    } else if (measureMode === "area") {
      if (measurePoints.length < 3) {
        return "Klik minimal 3 titik di peta untuk menghitung luas area.";
      }
      const sqm = calculateSphericalPolygonArea(measurePoints);
      const hectare = sqm / 10000;
      return `${hectare.toFixed(2)} Hektar (${Math.round(sqm).toLocaleString(
        "id-ID"
      )} m²)`;
    }
    return null;
  }, [measurePoints, measureMode]);

  // 7. Render Marker Titik Kebun Kopi Mitra
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (markersLayerRef.current) {
      map.removeLayer(markersLayerRef.current);
    }

    const markersGroup = L.layerGroup();

    locations.forEach((loc) => {
      const isSelected = activeLoc?.id === loc.id;
      const krb = getDistanceToMerapi(loc.latitude, loc.longitude);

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

      marker.on("click", (e: L.LeafletMouseEvent) => {
        if (measureModeRef.current !== "none") {
          L.DomEvent.stopPropagation(e);
          setMeasurePoints((prev) => [...prev, [loc.latitude, loc.longitude]]);
          return;
        }
        onSelectLocation(loc);
      });

      marker.bindTooltip(
        `<strong>${loc.nama_kebun}</strong><br/>
         <span style="color:#B4AD78;">${loc.elevasi} mdpl &bull; ${
          loc.jenis_kopi || "Kopi"
        }</span><br/>
         <span style="color:${
           krb.color
         }; font-size: 10px; font-weight: bold;">🌋 ${
          krb.distanceKm
        } km ke Kawah (${krb.krbZone.split(" ")[0]} ${
          krb.krbZone.split(" ")[1]
        })</span>`,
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

  // 8. Animasi Pan Halus saat Titik Aktif Dipilih
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !activeLoc || showKrb) return;

    map.flyTo([activeLoc.latitude, activeLoc.longitude], 15, {
      duration: 1.2,
      easeLinearity: 0.25,
    });
  }, [activeLoc, showKrb]);

  return (
    <div className="relative w-full h-[520px] sm:h-[640px] bg-[#3B342A] rounded-2xl overflow-hidden shadow-2xl border-2 border-[#B4AD78]">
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

        {/* FITUR 1: Tombol Toggle Buffer KRB Merapi */}
        <button
          onClick={() => setShowKrb(!showKrb)}
          className={`px-3 py-2 rounded-xl text-[11px] font-extrabold uppercase tracking-wider border transition shadow-lg flex items-center gap-1.5 cursor-pointer ${
            showKrb
              ? "bg-[#DC2626] text-white border-white animate-pulse"
              : "bg-[#564C3E]/90 text-[#F6F4EC] border-[#B4AD78] hover:bg-[#564C3E]"
          }`}
          title="Tampilkan Buffer Kawasan Rawan Bencana (KRB) Merapi Radius 5 km, 7 km, 10 km"
        >
          <Flame className="w-3.5 h-3.5" />
          {showKrb ? "KRB Merapi Aktif" : "Buffer KRB Merapi"}
        </button>

        {/* FITUR 2: Tombol Alat Ukur Spasial Digital (Distance & Area) */}
        <div className="bg-[#564C3E]/90 backdrop-blur-md rounded-xl p-1 border border-[#B4AD78] flex items-center shadow-lg gap-1">
          <button
            onClick={() => {
              if (measureMode === "distance") {
                setMeasureMode("none");
                setMeasurePoints([]);
              } else {
                setMeasureMode("distance");
                setMeasurePoints([]);
              }
            }}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1 transition cursor-pointer ${
              measureMode === "distance"
                ? "bg-[#EAB308] text-[#564C3E]"
                : "text-[#F6F4EC] hover:text-[#B4AD78]"
            }`}
            title="Ukur Jarak Antar Titik di Peta"
          >
            <Ruler className="w-3.5 h-3.5" />
            Ukur Jarak
          </button>
          <button
            onClick={() => {
              if (measureMode === "area") {
                setMeasureMode("none");
                setMeasurePoints([]);
              } else {
                setMeasureMode("area");
                setMeasurePoints([]);
              }
            }}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1 transition cursor-pointer ${
              measureMode === "area"
                ? "bg-[#0284C7] text-white"
                : "text-[#F6F4EC] hover:text-[#B4AD78]"
            }`}
            title="Ukur Luas Area Poligon Lahan di Peta"
          >
            <Square className="w-3.5 h-3.5" />
            Ukur Luas
          </button>
        </div>

        {/* Pengatur Transparansi Warna Peta */}
        <div className="hidden lg:flex bg-[#564C3E]/90 backdrop-blur-md rounded-xl px-3.5 py-1.5 border border-[#B4AD78] items-center gap-2.5 shadow-lg">
          <Sliders className="w-3.5 h-3.5 text-[#B4AD78] shrink-0" />
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F6F4EC] shrink-0">
            Transparansi:
          </span>
          <input
            type="range"
            min={0.1}
            max={0.95}
            step={0.05}
            value={opacity}
            onChange={(e) => setOpacity(parseFloat(e.target.value))}
            className="w-20 h-1.5 accent-[#8E9C57] cursor-pointer"
            title={`Transparansi Lapisan Warna: ${Math.round(opacity * 100)}%`}
          />
          <span className="text-[11px] font-black text-[#8E9C57] min-w-[32px] text-right">
            {Math.round(opacity * 100)}%
          </span>
        </div>
      </div>

      {/* Floating HUD: Hasil Pengukuran Spasial (Ketika Mode Ukur Aktif) */}
      {measureMode !== "none" && (
        <div className="absolute top-18 left-4 right-4 sm:right-auto z-20 bg-[#564C3E]/95 backdrop-blur-md border-2 border-[#8E9C57] rounded-2xl p-3.5 shadow-2xl text-[#F6F4EC] max-w-sm animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between pb-2 border-b border-[#B4AD78]/40 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#8E9C57]">
              {measureMode === "distance" ? (
                <>
                  <Ruler className="w-4 h-4 text-[#EAB308]" />
                  Mode Ukur Jarak Spasial
                </>
              ) : (
                <>
                  <Square className="w-4 h-4 text-[#38BDF8]" />
                  Mode Ukur Luas Area Lahan
                </>
              )}
            </span>
            <button
              onClick={() => {
                setMeasureMode("none");
                setMeasurePoints([]);
              }}
              className="p-1 text-[#B4AD78] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <p className="text-[11px] text-[#EFECE1]/80">
              {measurePoints.length === 0
                ? "👉 Klik titik pertama di peta untuk mulai mengukur."
                : `Titik tersimpan: ${measurePoints.length} titik. Klik titik selanjutnya di peta.`}
            </p>

            {measurementResult && (
              <div className="p-2.5 rounded-xl bg-black/40 border border-[#B4AD78]/50">
                <span className="text-[10px] uppercase font-bold text-[#B4AD78] block">
                  {measureMode === "distance"
                    ? "Total Jarak Terukur:"
                    : "Estimasi Luas Area:"}
                </span>
                <span className="font-heading font-black text-sm sm:text-base text-white">
                  {measurementResult}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={measurePoints.length === 0}
                onClick={() => setMeasurePoints((prev) => prev.slice(0, -1))}
                className="flex-1 py-1.5 px-2.5 rounded-lg bg-black/30 border border-[#B4AD78]/40 text-[10px] font-extrabold uppercase disabled:opacity-40 cursor-pointer text-center"
              >
                Hapus Titik Terakhir
              </button>
              <button
                type="button"
                onClick={() => setMeasurePoints([])}
                className="py-1.5 px-3 rounded-lg bg-red-950/60 border border-red-700/50 text-red-200 text-[10px] font-extrabold uppercase cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Floating Legend (Compact & Relaxed) */}
      <div className="absolute bottom-4 left-4 z-20 max-w-[280px] sm:max-w-xs bg-[#564C3E]/90 backdrop-blur-md border border-[#B4AD78] rounded-2xl p-3 shadow-xl text-[#F6F4EC]">
        <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[#B4AD78]/30">
          <span className="font-heading font-extrabold text-[10px] uppercase tracking-widest text-[#B4AD78]">
            {showKrb ? "Zonasi Lahan & KRB Merapi" : "Zonasi Lahan Balerante"}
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
              <span className="text-white font-medium">
                S3 (Sesuai Marginal)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-md bg-[#DC2626] shrink-0" />
              <span className="text-white font-medium">
                N (Sabuk Konservasi)
              </span>
            </div>

            {/* Tambahan Legenda saat KRB Merapi aktif */}
            {showKrb && (
              <div className="pt-1.5 mt-1 border-t border-[#B4AD78]/30 space-y-1 text-[10px]">
                <div className="flex items-center gap-2 text-[#F87171]">
                  <span className="w-3 h-3 rounded-full border border-red-500 bg-red-950/60 shrink-0" />
                  <span>KRB III (Radius 0 - 5 km)</span>
                </div>
                <div className="flex items-center gap-2 text-[#FB923C]">
                  <span className="w-3 h-3 rounded-full border border-orange-500 bg-orange-950/60 shrink-0" />
                  <span>KRB II (Radius 5 - 7 km)</span>
                </div>
                <div className="flex items-center gap-2 text-[#FDE047]">
                  <span className="w-3 h-3 rounded-full border border-yellow-500 bg-yellow-950/60 shrink-0" />
                  <span>KRB I (Radius 7 - 10 km)</span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1 border-t border-[#B4AD78]/25 text-[10px] text-[#B4AD78]">
              <span>☕</span>
              <span>11 Titik Lahan Kopi Petani</span>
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
