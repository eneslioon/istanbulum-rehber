// Profesyonel İstanbul Harita Modülü (Katman Seçici + Kümeleme + Mesafe + Canlı Liste)

(function () {
  let map = null;
  let tileLayer = null;
  let clusterLayer = null;
  let plainMarkersLayer = null;
  let districtsLayer = null;
  let routeLayer = null;
  let userLocationLayer = null;
  let showRegions = true;
  let currentBasemap = "osm";
  let userCoords = null;
  let markersById = {};
  let activeMarkersGroup = null;

  const mapFilters = {
    onlyFree: false,
    onlyMuzekart: false,
    onlyVisited: false
  };

  const BASEMAPS = {
    osm: {
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attr: "&copy; OpenStreetMap contributors"
    },
    clean: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      attr: "&copy; Esri"
    },
    sat: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      attr: "&copy; Esri World Imagery"
    }
  };

  const ISTANBUL_BOUNDS = L.latLngBounds([40.72, 27.85], [41.62, 30.05]);

  const CAT_ICONS = {
    "Müze & Saray": "🏛️",
    "Cami & Tarihi Yapı": "🕌",
    "Doğa & Park": "🌿",
    "Kütüphane": "📚",
    "Cadde & Sokak": "🏘️",
    "Meşhur Lezzet": "🍽️"
  };

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function formatDist(km) {
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${km.toFixed(1)} km`;
  }

  function createMarkerIcon(place, isVisited, compactMode) {
    if (compactMode) {
      const bg = isVisited ? "#10b981" : "#0c3b5e";
      const border = isVisited ? "#ffffff" : "#f4c44e";
      const shadow = isVisited ? "0 0 8px rgba(16,185,129,0.85)" : "0 1px 4px rgba(0,0,0,0.35)";
      const size = isVisited ? 13 : 10;
      return L.divIcon({
        className: "custom-istanbul-dot",
        html: `<div style="
          width: ${size}px;
          height: ${size}px;
          border-radius: 50%;
          background: ${bg};
          border: 2px solid ${border};
          box-shadow: ${shadow};
        "></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
      });
    }

    const emoji = CAT_ICONS[place.category] || "📍";
    const bg = isVisited ? "#10b981" : "#0c3b5e";
    const border = isVisited ? "#ffffff" : "#f4c44e";
    const glow = isVisited ? "0 0 12px rgba(16,185,129,0.9)" : "0 3px 8px rgba(0,0,0,0.35)";
    const checkBadge = isVisited
      ? `<span style="position:absolute;top:-4px;right:-4px;width:14px;height:14px;border-radius:50%;background:#059669;border:1.5px solid #fff;color:#fff;font-size:9px;font-weight:900;display:flex;align-items:center;justify-content:center;">✓</span>`
      : "";

    return L.divIcon({
      className: "custom-istanbul-pin",
      html: `<div style="
        position: relative;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: ${bg};
        border: 2px solid ${border};
        box-shadow: ${glow};
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
      ">${emoji}${checkBadge}</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
  }

  function createClusterGroup() {
    return L.layerGroup();
  }

  function renderSidebarPlacesList(filteredPlaces, visitedSet) {
    const listEl = document.getElementById("mapPlacesList");
    const countEl = document.getElementById("mapPlacesCount");
    if (countEl) countEl.textContent = filteredPlaces.length;
    if (!listEl) return;

    const sorted = [...filteredPlaces];
    if (userCoords) {
      sorted.sort(
        (a, b) =>
          haversineKm(userCoords[0], userCoords[1], a.coords[0], a.coords[1]) -
          haversineKm(userCoords[0], userCoords[1], b.coords[0], b.coords[1])
      );
    }

    if (!sorted.length) {
      const msg = window.AppI18n ? window.AppI18n.t("mapNoPlaces") : "Bu filtreye uygun mekan bulunamadı.";
      listEl.innerHTML = `<p style="font-size:0.82rem;color:var(--text-muted);padding:0.75rem;">${msg}</p>`;
      return;
    }

    listEl.innerHTML = sorted
      .slice(0, 80)
      .map((rawP) => {
        const p = window.AppI18n ? window.AppI18n.tPlace(rawP) : rawP;
        const isVis = visitedSet.has(p.id);
        const icon = CAT_ICONS[rawP.category] || "📍";
        const distBadge = userCoords
          ? `<span style="color:var(--bosphorus);font-weight:700;">• ${formatDist(
              haversineKm(userCoords[0], userCoords[1], p.coords[0], p.coords[1])
            )}</span>`
          : "";
        const freeLbl = window.AppI18n ? window.AppI18n.t("freeLabel") : "Ücretsiz";
        const muzeLbl = window.AppI18n ? window.AppI18n.t("muzekartLabel") : "Müzekart";
        const paidLbl = window.AppI18n ? window.AppI18n.t("paidLabel") : "Ücretli";
        const visTxt = window.AppI18n ? window.AppI18n.t("mapStatusVisited") : "✓ Gezildi";
        const markTxt = window.AppI18n ? window.AppI18n.t("markVisitedBtn") : "Gezdim";
        return `
          <div class="map-place-item ${isVis ? "visited" : ""}" onclick="window.IstanbulMap.focusPlace('${p.id}')">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
              <strong style="font-size:0.84rem;">${icon} ${p.name}</strong>
              <button class="btn btn-sm ${isVis ? "btn-emerald" : "btn-emerald-outline"}" style="padding:2px 7px;font-size:0.7rem;" onclick="event.stopPropagation(); window.AppUI.toggleVisited('${p.id}')">
                ${isVis ? visTxt : markTxt}
              </button>
            </div>
            <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px;">
              ${p.district} • ⭐ ${p.googleRating} • ${p.isFree ? freeLbl : p.muzekartValid ? muzeLbl : paidLbl} ${distBadge}
            </div>
          </div>
        `;
      })
      .join("");
  }

  window.IstanbulMap = {
    filters: mapFilters,

    init: function () {
      if (map || typeof L === "undefined") return;
      const el = document.getElementById("istanbulMap");
      if (!el) return;

      map = L.map("istanbulMap", {
        center: [41.035, 28.985],
        zoom: 12,
        minZoom: 10,
        maxZoom: 19,
        maxBounds: ISTANBUL_BOUNDS,
        maxBoundsViscosity: 0.8,
        zoomControl: true
      });

      tileLayer = L.tileLayer(BASEMAPS[currentBasemap].url, {
        attribution: BASEMAPS[currentBasemap].attr,
        maxZoom: 19
      }).addTo(map);

      districtsLayer = L.layerGroup().addTo(map);
      routeLayer = L.layerGroup().addTo(map);
      userLocationLayer = L.layerGroup().addTo(map);
      clusterLayer = createClusterGroup().addTo(map);
      plainMarkersLayer = L.layerGroup().addTo(map);
      activeMarkersGroup = plainMarkersLayer;

      let lastCompact = map.getZoom() < 13;
      map.on("zoomend", () => {
        const nowCompact = map.getZoom() < 13;
        if (nowCompact !== lastCompact) {
          lastCompact = nowCompact;
          this.refresh();
        }
      });

      this.refresh();
    },

    setBasemap: function (key) {
      if (!BASEMAPS[key] || !map || !tileLayer) return;
      currentBasemap = key;
      tileLayer.setUrl(BASEMAPS[key].url);
    },

    updateTheme: function () {},

    invalidateSize: function () {
      if (map) {
        setTimeout(() => map.invalidateSize(), 120);
      }
    },

    resetView: function () {
      if (!map) return;
      const sel = document.getElementById("mapDistrictFilter");
      if (sel && sel.value !== "all") {
        sel.value = "all";
        this.refresh();
      }
      map.flyTo([41.035, 28.985], 11, { duration: 0.75 });
    },

    toggleRegions: function () {
      showRegions = !showRegions;
      this.refresh();
      return showRegions;
    },

    locateUser: function () {
      if (!map || !navigator.geolocation) {
        window.AppUI.showToast("⚠️ Tarayıcın konum servisini desteklemiyor.");
        return;
      }
      window.AppUI.showToast("📍 Konumun aranıyor...");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          userCoords = [latitude, longitude];
          userLocationLayer.clearLayers();
          const me = L.circleMarker([latitude, longitude], {
            radius: 10,
            color: "#ffffff",
            weight: 3,
            fillColor: "#2563eb",
            fillOpacity: 1
          }).addTo(userLocationLayer);
          me.bindPopup("<strong>📍 Şu An Buradasın</strong><br/><small>Mekanlar mesafeye göre sıralandı.</small>").openPopup();
          map.flyTo([latitude, longitude], 14, { duration: 0.8 });
          this.refresh();
        },
        () => {
          window.AppUI.showToast("⚠️ Konum izni verilmedi veya konum alınamadı.");
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    },

    focusDistrict: function (districtId) {
      if (!map) return;
      const sel = document.getElementById("mapDistrictFilter");
      if (sel && sel.value !== districtId) {
        sel.value = districtId;
        this.refresh();
      }
      const geom = window.ISTANBUL_DISTRICT_BOUNDARIES && window.ISTANBUL_DISTRICT_BOUNDARIES[districtId];
      if (geom) {
        const polyLayer = L.geoJSON(geom);
        const b = polyLayer.getBounds();
        if (b && b.isValid()) {
          map.fitBounds(b.pad(0.08), { maxZoom: 15, animate: true, duration: 0.75 });
          return;
        }
      }
      const dPlaces = window.ISTANBUL_PLACES.filter((p) => p.district === districtId);
      if (dPlaces.length >= 2) {
        const bounds = L.latLngBounds(dPlaces.map((p) => p.coords));
        map.fitBounds(bounds.pad(0.25), { maxZoom: 15, animate: true, duration: 0.75 });
      } else {
        const d = window.ISTANBUL_DISTRICTS.find((x) => x.id === districtId);
        if (d) {
          map.flyTo(d.center, Math.max(13, d.zoom), { duration: 0.75 });
        }
      }
    },

    focusPlace: function (placeId) {
      if (!map) return;
      const marker = markersById[placeId];
      const place = window.ISTANBUL_PLACES.find((p) => p.id === placeId);
      if (!place) return;

      if (marker && activeMarkersGroup === clusterLayer && typeof clusterLayer.zoomToShowLayer === "function") {
        clusterLayer.zoomToShowLayer(marker, () => {
          map.flyTo(place.coords, 16, { duration: 0.5 });
          marker.openPopup();
        });
      } else {
        map.flyTo(place.coords, 16, { duration: 0.5 });
        if (marker) marker.openPopup();
      }
    },

    showRoute: function (placeIds, routeTitle) {
      this.init();
      if (!map || !routeLayer) return;
      routeLayer.clearLayers();
      const coords = placeIds
        .map((id) => window.ISTANBUL_PLACES.find((p) => p.id === id))
        .filter(Boolean)
        .map((p) => p.coords);

      if (coords.length >= 2) {
        const line = L.polyline(coords, {
          color: "#f4c44e",
          weight: 5,
          dashArray: "10, 8",
          opacity: 0.95
        }).addTo(routeLayer);
        map.fitBounds(line.getBounds(), { padding: [60, 60] });

        const banner = document.getElementById("mapRouteBanner");
        const titleEl = document.getElementById("mapRouteTitle");
        if (banner && titleEl) {
          titleEl.textContent = `🗺️ ${routeTitle || "Aktif Rota"} (${coords.length} durak)`;
          banner.classList.remove("hidden");
        }
      }
    },

    clearRoute: function () {
      if (routeLayer) routeLayer.clearLayers();
      const banner = document.getElementById("mapRouteBanner");
      if (banner) banner.classList.add("hidden");
    },

    refresh: function () {
      if (!map) return;
      districtsLayer.clearLayers();
      clusterLayer.clearLayers();
      plainMarkersLayer.clearLayers();
      markersById = {};

      const districtFilter = document.getElementById("mapDistrictFilter")?.value || "all";
      const categoryFilter = document.getElementById("mapCategoryFilter")?.value || "all";
      const searchQ = (document.getElementById("mapSearchInput")?.value || "").trim().toLowerCase();
      const visitedSet = new Set(window.AppStore.getVisitedIds());

      // Sayısız, göze hoş gelen görünüm: uzaklaşınca sade noktalar, yakınlaşınca veya ilçe seçince kategori ikonları
      const isSingleDistrict = districtFilter !== "all";
      const compactMode = !isSingleDistrict && map.getZoom() < 13;
      activeMarkersGroup = plainMarkersLayer;

      // Global ilerleme barını güncelle
      const total = window.ISTANBUL_PLACES.length;
      const visCount = visitedSet.size;
      const badge = document.getElementById("mapGlobalBadge");
      const fill = document.getElementById("mapGlobalFill");
      if (badge) badge.textContent = `${visCount}/${total}`;
      if (fill) fill.style.width = `${total ? Math.round((visCount / total) * 100) : 0}%`;

      // 1. Gerçek Fiziksel İlçe Sınırları (OpenStreetMap GeoJSON)
      const boundaries = window.ISTANBUL_DISTRICT_BOUNDARIES || {};
      window.ISTANBUL_DISTRICTS.forEach((d) => {
        if (isSingleDistrict && d.id !== districtFilter) return;
        const prog = window.AppStore.getDistrictProgress(d.id);
        const geom = boundaries[d.id];

        if (isSingleDistrict) {
          if (geom) {
            const poly = L.geoJSON(geom, {
              style: {
                color: "#059669",
                weight: 3,
                fillColor: "#10b981",
                fillOpacity: 0.1 + (prog.pct / 100) * 0.22
              }
            }).addTo(districtsLayer);
            poly.bindTooltip(
              `📍 <strong>${d.name} İlçesi</strong> (${d.side})<br/>Keşif: ${prog.count}/${prog.total} (%${prog.pct})`,
              { direction: "top", sticky: true }
            );
          } else {
            L.circle(d.center, {
              radius: 2200,
              color: "#059669",
              weight: 2.5,
              fillColor: "#10b981",
              fillOpacity: 0.12
            }).addTo(districtsLayer);
          }
          return;
        }

        if (!showRegions) return;

        if (geom) {
          const hasVisited = prog.count > 0;
          const poly = L.geoJSON(geom, {
            style: {
              color: hasVisited ? "#059669" : "#0c3b5e",
              weight: hasVisited ? 1.8 : 1,
              opacity: hasVisited ? 0.85 : 0.35,
              fillColor: hasVisited ? "#10b981" : "#0c3b5e",
              fillOpacity: hasVisited ? 0.15 + (prog.pct / 100) * 0.35 : 0.03
            }
          }).addTo(districtsLayer);

          poly.on("click", () => {
            window.IstanbulMap.focusDistrict(d.id);
          });

          poly.bindTooltip(
            `🗺️ <strong>${d.name}</strong> (${d.side})<br/>Keşif: ${prog.count}/${prog.total} (%${prog.pct})`,
            { direction: "top", sticky: true }
          );
        } else if (prog.count > 0) {
          const halo = L.circle(d.center, {
            radius: 1700,
            color: "#10b981",
            weight: prog.pct === 100 ? 2 : 0,
            fillColor: "#10b981",
            fillOpacity: 0.14 + (prog.pct / 100) * 0.25
          }).addTo(districtsLayer);
          halo.bindTooltip(
            `🌿 <strong>${d.name}</strong> (${d.side})<br/>Keşif: ${prog.count}/${prog.total} (%${prog.pct})`,
            { direction: "top", sticky: true }
          );
        }
      });

      // 2. Mekanları Filtrele ve Pinleri Oluştur
      const filteredPlaces = [];
      window.ISTANBUL_PLACES.forEach((place) => {
        const isVisited = visitedSet.has(place.id);
        if (districtFilter !== "all" && place.district !== districtFilter) return;
        if (categoryFilter !== "all" && place.category !== categoryFilter) return;
        if (mapFilters.onlyFree && !place.isFree) return;
        if (mapFilters.onlyMuzekart && !place.muzekartValid) return;
        if (mapFilters.onlyVisited && !isVisited) return;

        if (searchQ) {
          const hay = `${place.name} ${place.district} ${place.category} ${place.nearbyFood} ${place.transport}`.toLowerCase();
          if (!hay.includes(searchQ)) return;
        }

        filteredPlaces.push(place);

        const marker = L.marker(place.coords, {
          icon: createMarkerIcon(place, isVisited, compactMode)
        });
        marker.bindTooltip(`${place.name} (${place.district})`, { direction: "top", offset: [0, -6] });

        const tPlace = window.AppI18n ? window.AppI18n.tPlace(place) : place;
        const tCat = window.AppI18n ? window.AppI18n.tCategory(place.category) : place.category;
        const statusText = isVisited
          ? `<span style="color:#10b981;font-weight:700;">${window.AppI18n ? window.AppI18n.t("mapStatusVisited") : "✓ Gezildi"}</span>`
          : `<span style="color:#c99a2e;font-weight:700;">${window.AppI18n ? window.AppI18n.t("mapStatusUnvisited") : "○ Keşfedilmedi"}</span>`;

        const imgBlock = place.image
          ? `<img src="${place.image}" alt="${tPlace.name}" style="width:100%;height:110px;object-fit:cover;border-radius:8px;margin-bottom:6px;display:block;" onerror="if(!this.dataset.fb&&this.src.indexOf('assets/places/')!==-1){this.dataset.fb='1';this.src=this.src.replace('assets/places/','');}else{this.style.display='none';}"/>`
          : "";

        const detailBtnTxt = window.AppI18n ? window.AppI18n.t("mapDetailPhotoBtn") : "Detay & Fotoğraf";
        const visBtnTxt = isVisited
          ? (window.AppI18n ? window.AppI18n.t("visitedBtn") : "Gezildi ✓")
          : (window.AppI18n ? window.AppI18n.t("markVisitedBtn") : "Gezdim");
        const pricePill = place.isFree
          ? `🎟️ ${window.AppI18n ? window.AppI18n.t("freeLabel") : "Ücretsiz"}`
          : `💳 ${window.AppI18n ? window.AppI18n.t("paidLabel") : "Biletli"}`;

        const gmapsQuery = encodeURIComponent(`${place.name.split("&")[0].trim()}, ${place.district.split("&")[0].trim()}, İstanbul`);
        const popupHtml = `
          <div style="min-width:230px;max-width:260px;font-family:'Plus Jakarta Sans',sans-serif;">
            ${imgBlock}
            <div style="font-size:11px;opacity:0.75;margin-bottom:2px;">${tPlace.district} • ${tCat}</div>
            <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${tPlace.name}</div>
            <div style="font-size:12px;margin-bottom:6px;">${statusText} • ⭐ ${place.googleRating} • ${pricePill}</div>
            <div style="font-size:11px;margin-bottom:8px;opacity:0.85;">🚇 ${tPlace.transport}</div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <button onclick="window.AppUI.openPlaceModal('${place.id}')" style="
                flex:1;padding:6px 8px;border:none;border-radius:8px;
                background:#0c3b5e;color:#fff;font-weight:700;font-size:11px;cursor:pointer;">
                ${detailBtnTxt}
              </button>
              <button onclick="window.AppUI.toggleVisited('${place.id}')" style="
                padding:6px 8px;border:none;border-radius:8px;
                background:${isVisited ? '#059669' : '#10b981'};color:#fff;font-weight:700;font-size:11px;cursor:pointer;">
                ${visBtnTxt}
              </button>
              <a href="https://www.google.com/maps/search/?api=1&query=${gmapsQuery}" target="_blank" rel="noopener" style="
                padding:6px 8px;border-radius:8px;text-decoration:none;
                background:#f4c44e;color:#0e2235;font-weight:700;font-size:11px;">
                Maps
              </a>
            </div>
          </div>
        `;
        marker.bindPopup(popupHtml, { autoPanPaddingTopLeft: [20, 105] });
        markersById[place.id] = marker;
        activeMarkersGroup.addLayer(marker);
      });

      renderSidebarPlacesList(filteredPlaces, visitedSet);
    }
  };
})();
