
const fs = require("fs");
const topojson = require("topojson-client");

const RADIUS = 1.0;
const BORDER_RADIUS = 1.003; // lift borders slightly off the sphere grid

// Convert (lat, lon) in degrees -> Y-up 3D { x, y, z }
// North Pole = +Y, South Pole = -Y, Equator = XZ plane
function latLonToXYZ(latDeg, lonDeg, r = RADIUS) {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  return {
    x: r * Math.cos(lat) * Math.cos(lon),
    y: r * Math.sin(lat),
    z: r * Math.cos(lat) * Math.sin(lon),
  };
}

function buildGrid(latSegments = 18, lonSegments = 36) {
  const vs = [];
  const fs = [];

  for (let lat = 0; lat <= latSegments; lat++) {
    const phi = (lat * Math.PI) / latSegments;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let lon = 0; lon < lonSegments; lon++) {
      const theta = (lon * 2 * Math.PI) / lonSegments;
      vs.push({
        x: RADIUS * sinPhi * Math.cos(theta),
        y: RADIUS * cosPhi,
        z: RADIUS * sinPhi * Math.sin(theta),
      });
    }
  }

  for (let lat = 0; lat < latSegments; lat++) {
    for (let lon = 0; lon < lonSegments; lon++) {
      const nextLon = (lon + 1) % lonSegments;
      const a = lat * lonSegments + lon;
      const b = lat * lonSegments + nextLon;
      const c = (lat + 1) * lonSegments + nextLon;
      const d = (lat + 1) * lonSegments + lon;
      fs.push([a, b, c, d]);
    }
  }

  return { vs, fs };
}

function addRing(ring, borderVs, borderEdges) {
  const start = borderVs.length;
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i]; // GeoJSON is [lon, lat]
    borderVs.push(latLonToXYZ(lat, lon, BORDER_RADIUS));
    if (i > 0) {
      borderEdges.push([start + i - 1, start + i]);
    }
  }
}

async function generate() {
  // 1. Base sphere wireframe
  const grid = buildGrid(18, 36);

  // 2. Fetch real world country outlines (110m low-res is fast for Canvas 2D)
  const url = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch topology: ${res.status}`);
  const topology = await res.json();

  const countries = topojson.feature(topology, topology.objects.countries);

  const borderVs = [];
  const borderEdges = [];

  for (const feature of countries.features) {
    const geom = feature.geometry;
    if (!geom) continue;

    if (geom.type === "Polygon") {
      for (const ring of geom.coordinates) {
        addRing(ring, borderVs, borderEdges);
      }
    } else if (geom.type === "MultiPolygon") {
      for (const polygon of geom.coordinates) {
        for (const ring of polygon) {
          addRing(ring, borderVs, borderEdges);
        }
      }
    }
  }

  const out = {
    grid,
    borders: { vs: borderVs, edges: borderEdges },
  };

  fs.writeFileSync("earth_mesh.json", JSON.stringify(out));
  console.log("Generated earth_mesh.json");
  console.log("Grid vertices:", grid.vs.length, "faces:", grid.fs.length);
  console.log("Border vertices:", borderVs.length, "edges:", borderEdges.length);
}

generate();


