import { useEffect, useRef, useState } from 'react';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import XYZ from 'ol/source/XYZ';
import { fromLonLat } from 'ol/proj';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import LineString from 'ol/geom/LineString';
import { Style, Circle as CircleStyle, Fill, Stroke, Text } from 'ol/style';
import { Layers, ZoomIn, ZoomOut, Crosshair } from 'lucide-react';
import 'ol/ol.css';

interface OpenLayersMapViewProps {
  venueLat: number;
  venueLon: number;
  venueName: string;
  venueCity: string;
  crewLat: number;
  crewLon: number;
  crewName: string;
  crewHeading?: number;
  crewSpeed?: number;
  status?: 'active' | 'nearby' | 'arrived' | 'delayed' | 'cancelled' | 'completed' | 'paused' | string;
  isNearby: boolean;
}

export function OpenLayersMapView({
  venueLat,
  venueLon,
  venueName,
  venueCity,
  crewLat,
  crewLon,
  crewName,
  crewSpeed = 0,
  status = 'active',
  isNearby,
}: OpenLayersMapViewProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const vectorSourceRef = useRef<VectorSource | null>(null);
  const [mapStyle, setMapStyle] = useState<'osm' | 'cartoDark' | 'voyager'>('osm');

  // Base tile layers
  const baseLayers = useRef<{
    cartoDark: TileLayer<XYZ>;
    osm: TileLayer<OSM>;
    voyager: TileLayer<XYZ>;
  } | null>(null);

  // Initialize Map Once
  useEffect(() => {
    if (!mapElement.current) return;

    // Carto Dark Matter (Luxury Midnight theme matching Makije Studio)
    const cartoDark = new TileLayer({
      source: new XYZ({
        url: 'https://{a-d}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        attributions: '© OpenStreetMap contributors, © CARTO',
      }),
      visible: mapStyle === 'cartoDark',
    });

    // Standard OpenStreetMap
    const osm = new TileLayer({
      source: new OSM(),
      visible: mapStyle === 'osm',
    });

    // Carto Voyager (Clean street map for daylight)
    const voyager = new TileLayer({
      source: new XYZ({
        url: 'https://{a-d}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        attributions: '© OpenStreetMap contributors, © CARTO',
      }),
      visible: mapStyle === 'voyager',
    });

    baseLayers.current = { cartoDark, osm, voyager };

    const vectorSource = new VectorSource();
    vectorSourceRef.current = vectorSource;

    const vectorLayer = new VectorLayer({
      source: vectorSource,
      zIndex: 10,
    });

    const venueCoords = fromLonLat([venueLon, venueLat]);
    const initialView = new View({
      center: venueCoords,
      zoom: 14,
      maxZoom: 19,
      minZoom: 6,
    });

    const map = new Map({
      target: mapElement.current,
      layers: [cartoDark, osm, voyager, vectorLayer],
      view: initialView,
      controls: [], // We use our own customized buttons
    });

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.updateSize();
    });
    resizeObserver.observe(mapElement.current);

    return () => {
      resizeObserver.disconnect();
      map.setTarget(undefined);
      mapRef.current = null;
    };
  }, []);

  // Switch Layer Visibility when mapStyle changes
  useEffect(() => {
    if (!baseLayers.current) return;
    baseLayers.current.cartoDark.setVisible(mapStyle === 'cartoDark');
    baseLayers.current.osm.setVisible(mapStyle === 'osm');
    baseLayers.current.voyager.setVisible(mapStyle === 'voyager');
  }, [mapStyle]);

  // Update Features (Markers, Geofence, Route Line)
  useEffect(() => {
    const source = vectorSourceRef.current;
    if (!source || !mapRef.current) return;

    source.clear();

    const venueCoords = fromLonLat([venueLon, venueLat]);
    const crewCoords = fromLonLat([crewLon, crewLat]);

    // 1. Route Polyline
    const routeLine = new LineString([crewCoords, venueCoords]);
    const routeFeature = new Feature({
      geometry: routeLine,
    });
    routeFeature.setStyle(
      new Style({
        stroke: new Stroke({
          color: isNearby ? '#10B981' : '#15803D',
          width: 3.5,
          lineDash: [6, 6],
        }),
      })
    );
    source.addFeature(routeFeature);

    // 2. 500m Geofence around Venue (Visualised as Circle geometry)
    const geofenceFeature = new Feature({
      geometry: new Point(venueCoords),
    });
    geofenceFeature.setStyle(
      new Style({
        image: new CircleStyle({
          radius: 50,
          fill: new Fill({ color: 'rgba(16, 185, 129, 0.15)' }),
          stroke: new Stroke({
            color: '#10B981',
            width: 1.8,
            lineDash: [4, 4],
          }),
        }),
      })
    );
    source.addFeature(geofenceFeature);

    // 3. Venue Pin Feature
    const venueFeature = new Feature({
      geometry: new Point(venueCoords),
      name: venueName,
    });
    venueFeature.setStyle(
      new Style({
        image: new CircleStyle({
          radius: 12,
          fill: new Fill({ color: '#10B981' }),
          stroke: new Stroke({ color: '#FFFFFF', width: 2.5 }),
        }),
        text: new Text({
          text: `🎯 ${venueName.slice(0, 24)}`,
          font: 'bold 11px Plus Jakarta Sans, sans-serif',
          offsetY: -20,
          fill: new Fill({ color: '#FFFFFF' }),
          backgroundFill: new Fill({ color: 'rgba(15, 23, 42, 0.85)' }),
          padding: [3, 6, 3, 6],
        }),
      })
    );
    source.addFeature(venueFeature);

    // 4. Crew Vehicle Feature
    const crewFeature = new Feature({
      geometry: new Point(crewCoords),
      name: crewName,
    });
    crewFeature.setStyle(
      new Style({
        image: new CircleStyle({
          radius: 13,
          fill: new Fill({ color: '#15803D' }),
          stroke: new Stroke({ color: '#FFFFFF', width: 2.5 }),
        }),
        text: new Text({
          text: `🚗 ${crewName} (${crewSpeed} km/h)`,
          font: 'bold 11px Plus Jakarta Sans, sans-serif',
          offsetY: 22,
          fill: new Fill({ color: '#FFFFFF' }),
          backgroundFill: new Fill({ color: 'rgba(255, 91, 55, 0.95)' }),
          padding: [3, 6, 3, 6],
        }),
      })
    );
    source.addFeature(crewFeature);

    // Fit view to show both crew and venue with comfortable padding
    const view = mapRef.current.getView();
    const extent = source.getExtent();
    if (extent && extent.every(Number.isFinite)) {
      view.fit(extent, {
        padding: [80, 80, 80, 80],
        maxZoom: 15,
        duration: 600,
      });
    }
  }, [venueLat, venueLon, venueName, crewLat, crewLon, crewName, crewSpeed, isNearby]);

  return (
    <div className="relative w-full h-full rounded-3xl overflow-hidden bg-[#0B0F19]">
      {/* OpenLayers Map Canvas Container */}
      <div ref={mapElement} className="w-full h-full" />

      {/* Floating Header Info */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none">
        <div className="pointer-events-auto bg-slate-900/90 backdrop-blur-md border border-white/15 px-3.5 py-2 rounded-2xl shadow-xl flex items-center gap-2.5 text-white">
          <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-ping" />
          <span className="text-xs font-bold">{venueName}</span>
          <span className="text-[10px] text-slate-400 font-mono">({venueCity})</span>
          <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 uppercase tracking-wider">
            {status} • OSM Active
          </span>
        </div>
      </div>

      {/* Floating Tactical Controls */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md border border-white/15 p-1 rounded-2xl shadow-xl text-white">
        <button
          onClick={() => {
            const view = mapRef.current?.getView();
            if (view) view.animate({ zoom: (view.getZoom() || 14) + 1, duration: 250 });
          }}
          className="p-1.5 hover:bg-white/15 rounded-xl transition-colors cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            const view = mapRef.current?.getView();
            if (view) view.animate({ zoom: (view.getZoom() || 14) - 1, duration: 250 });
          }}
          className="p-1.5 hover:bg-white/15 rounded-xl transition-colors cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            const view = mapRef.current?.getView();
            const extent = vectorSourceRef.current?.getExtent();
            if (view && extent && extent.every(Number.isFinite)) {
              view.fit(extent, { padding: [80, 80, 80, 80], maxZoom: 15, duration: 500 });
            }
          }}
          className="p-1.5 hover:bg-white/15 rounded-xl transition-colors cursor-pointer"
          title="Fit Crew & Venue"
        >
          <Crosshair className="w-4 h-4" />
        </button>
        <div className="w-px h-4 bg-white/20 mx-0.5" />
        <button
          onClick={() => {
            setMapStyle((prev) => {
              if (prev === 'cartoDark') return 'osm';
              if (prev === 'osm') return 'voyager';
              return 'cartoDark';
            });
          }}
          className="p-1.5 hover:bg-white/15 rounded-xl transition-colors text-xs font-bold px-2.5 flex items-center gap-1.5 cursor-pointer"
          title="Switch Map Theme (Dark, OpenStreetMap, Voyager)"
        >
          <Layers className="w-3.5 h-3.5 text-[#15803D]" />
          <span>
            {mapStyle === 'cartoDark'
              ? 'Midnight'
              : mapStyle === 'osm'
              ? 'OpenStreetMap'
              : 'Voyager'}
          </span>
        </button>
      </div>

      {/* Bottom Legal Attribution pill */}
      <div className="absolute bottom-2 right-3 z-10 text-[9px] text-slate-400/80 bg-slate-950/70 px-2 py-0.5 rounded-md pointer-events-none">
        OpenLayers • OpenStreetMap Contributors • CARTO
      </div>
    </div>
  );
}

