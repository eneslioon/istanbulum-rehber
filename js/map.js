// Profesyonel İstanbul Harita Modülü (Katman Seçici + Mesafe + Canlı Liste)

(function () {
  let map = null;
  let tileLayer = null;
  let plainMarkersLayer = null;
  let districtsLayer = null;
  let routeLayer = null;
  let userLocationLayer = null;
  let showRegions = true;
  let currentBasemap = "osm";
  let userCoords = null;
  let markersById = {};
  let activeRoute = null;
  let openPopupId = null;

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
      attr: "&copy; Esri",
      maxNativeZoom: 16
    },
    sat: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      attr: "&copy; Esri World Imagery"
    }
  };

  const ISTANBUL_BOUNDS = [
    [40.72, 27.85],
    [41.62, 30.05]
  ];

  const t = (key, vars) => window.AppI18n.t(key, vars);
  const esc = (text) => window.AppUI.escapeHtml(text);
  const jsArg = (value) => window.AppUI.jsArg(value);
  // Sistemde "hareketi azalt" açıksa harita animasyonsuz geçiş yapar
  const animate = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function progressText(prog) {
    return `${t("mapDiscovery")} ${prog.count}/${prog.total} (${window.AppI18n.pct(prog.pct)})`;
  }

  function addBasemap(key) {
    const base = BASEMAPS[key];
    if (tileLayer) tileLayer.remove();
    tileLayer = L.tileLayer(base.url, { attribution: base.attr, maxZoom: 19, maxNativeZoom: base.maxNativeZoom || 19 }).addTo(map);
    map.getContainer().classList.toggle("basemap-sat", key === "sat");
  }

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
      const msg = t("mapNoPlaces");
      listEl.innerHTML = `<p style="font-size:0.82rem;color:var(--text-muted);padding:0.75rem;">${msg}</p>`;
      return;
    }

    listEl.innerHTML = sorted
      .slice(0, 80)
      .map((rawP) => {
        const p = window.AppI18n.tPlace(rawP);
        const isVis = visitedSet.has(p.id);
        const icon = CAT_ICONS[rawP.category] || "📍";
        const distBadge = userCoords
          ? `<span style="color:var(--bosphorus);font-weight:700;">• ${formatDist(
              haversineKm(userCoords[0], userCoords[1], p.coords[0], p.coords[1])
            )}</span>`
          : "";
        return `
          <div class="map-place-item ${isVis ? "visited" : ""}" onclick="window.IstanbulMap.focusPlace(${jsArg(p.id)})">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
              <button type="button" class="link-btn" style="font-size:0.84rem;font-weight:700;text-decoration:none;" data-fk="map-place:${esc(p.id)}">${icon} ${esc(p.name)}</button>
              <button class="btn btn-sm ${isVis ? "btn-emerald" : "btn-emerald-outline"}" style="padding:2px 7px;font-size:0.7rem;" data-fk="map-visit:${esc(p.id)}" aria-pressed="${isVis}" aria-label="${t("markVisitedBtn")}: ${esc(p.name)}" onclick="event.stopPropagation(); window.AppUI.toggleVisited(${jsArg(p.id)})">
                ${isVis ? t("mapStatusVisited") : t("markVisitedBtn")}
              </button>
            </div>
            <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px;">
              ${esc(p.district)} • ⭐ ${p.googleRating} • ${p.isFree ? t("freeLabel") : p.muzekartValid ? t("muzekartLabel") : t("paidLabel")} ${distBadge}
            </div>
          </div>
        `;
      })
      .join("");
  }

  window.IstanbulMap = {
    filters: mapFilters,

    init: function () {
      if (map) return;
      const el = document.getElementById("istanbulMap");
      if (!el) return;
      if (typeof L === "undefined") {
        el.innerHTML = `<p class="map-unavailable">${t("mapUnavailable")}</p>`;
        return;
      }

      map = L.map("istanbulMap", {
        center: [41.035, 28.985],
        zoom: 12,
        minZoom: 10,
        maxZoom: 19,
        maxBounds: ISTANBUL_BOUNDS,
        maxBoundsViscosity: 0.8,
        zoomControl: true
      });

      addBasemap(currentBasemap);

      districtsLayer = L.layerGroup().addTo(map);
      routeLayer = L.layerGroup().addTo(map);
      userLocationLayer = L.layerGroup().addTo(map);
      plainMarkersLayer = L.layerGroup().addTo(map);

      map.on("popupclose", () => {
        openPopupId = null;
      });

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
      if (!BASEMAPS[key]) return;
      currentBasemap = key;
      if (map) addBasemap(key);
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
      map.flyTo([41.035, 28.985], 11, { animate: animate(), duration: 0.75 });
    },

    toggleRegions: function () {
      showRegions = !showRegions;
      this.refresh();
      return showRegions;
    },

    locateUser: function () {
      if (!map || !navigator.geolocation) {
        window.AppUI.showToast("⚠️ " + t("errNoGeolocation"));
        return;
      }
      window.AppUI.showToast(t("toastLocating"));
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
          me.bindPopup(`<strong>${t("mapYouAreHere")}</strong><br/><small>${t("mapSortedByDistance")}</small>`).openPopup();
          map.flyTo([latitude, longitude], 14, { animate: animate(), duration: 0.8 });
          this.refresh();
        },
        () => {
          window.AppUI.showToast("⚠️ " + t("errLocation"));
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
          map.fitBounds(b.pad(0.08), { maxZoom: 15, animate: animate(), duration: 0.75 });
          return;
        }
      }
      const dPlaces = window.ISTANBUL_PLACES.filter((p) => p.district === districtId);
      if (dPlaces.length >= 2) {
        const bounds = L.latLngBounds(dPlaces.map((p) => p.coords));
        map.fitBounds(bounds.pad(0.25), { maxZoom: 15, animate: animate(), duration: 0.75 });
      } else {
        const d = window.ISTANBUL_DISTRICTS.find((x) => x.id === districtId);
        if (d) {
          map.flyTo(d.center, Math.max(13, d.zoom), { animate: animate(), duration: 0.75 });
        }
      }
    },

    focusPlace: function (placeId) {
      if (!map) return;
      const marker = markersById[placeId];
      const place = window.ISTANBUL_PLACES.find((p) => p.id === placeId);
      if (!place) return;

      map.flyTo(place.coords, 16, { animate: animate(), duration: 0.5 });
      if (marker) marker.openPopup();
    },

    showRoute: function (route) {
      this.init();
      if (!map || !routeLayer) return;
      routeLayer.clearLayers();
      const coords = route.placeIds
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
        map.fitBounds(line.getBounds(), { padding: [60, 60], animate: animate() });

        activeRoute = route;
        this.updateRouteBanner();
      }
    },

    updateRouteBanner: function () {
      document.getElementById("mapRouteBanner").classList.toggle("hidden", !activeRoute);
      if (!activeRoute) return;
      document.getElementById("mapRouteTitle").textContent = t("mapRouteBanner", {
        name: window.AppI18n.tRoute(activeRoute).title,
        count: activeRoute.placeIds.length
      });
    },

    clearRoute: function () {
      if (routeLayer) routeLayer.clearLayers();
      activeRoute = null;
      this.updateRouteBanner();
    },

    refresh: function () {
      if (!map) return;
      const reopenId = openPopupId; // yeniden çizim açık balonu kapatmasın
      districtsLayer.clearLayers();
      plainMarkersLayer.clearLayers();
      markersById = {};
      this.updateRouteBanner();

      const districtFilter = document.getElementById("mapDistrictFilter")?.value || "all";
      const categoryFilter = document.getElementById("mapCategoryFilter")?.value || "all";
      const searchQ = window.AppI18n.normalize((document.getElementById("mapSearchInput")?.value || "").trim());
      const visitedSet = new Set(window.AppStore.getVisitedIds());

      // Sayısız, göze hoş gelen görünüm: uzaklaşınca sade noktalar, yakınlaşınca veya ilçe seçince kategori ikonları
      const isSingleDistrict = districtFilter !== "all";
      const compactMode = !isSingleDistrict && map.getZoom() < 13;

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
              `📍 <strong>${esc(d.name)}</strong> (${window.AppI18n.tSide(d.side)})<br/>${progressText(prog)}`,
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
            `🗺️ <strong>${esc(d.name)}</strong> (${window.AppI18n.tSide(d.side)})<br/>${progressText(prog)}`,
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
            `🌿 <strong>${esc(d.name)}</strong> (${window.AppI18n.tSide(d.side)})<br/>${progressText(prog)}`,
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

        if (searchQ && !window.AppI18n.placeSearchText(place).includes(searchQ)) return;

        filteredPlaces.push(place);

        const marker = L.marker(place.coords, {
          icon: createMarkerIcon(place, isVisited, compactMode)
        });
        const tPlace = window.AppI18n.tPlace(place);
        marker.bindTooltip(`${esc(tPlace.name)} (${esc(tPlace.district)})`, { direction: "top", offset: [0, -6] });
        const tCat = window.AppI18n.tCategory(place.category);
        const statusText = isVisited
          ? `<span style="color:#046c4e;font-weight:700;">${t("mapStatusVisited")}</span>`
          : `<span style="color:#845d06;font-weight:700;">${t("mapStatusUnvisited")}</span>`;

        const imgBlock = `<div class="popup-cover">${window.AppUI.placeImageHtml({ ...tPlace, category: place.category })}</div>`;

        const detailBtnTxt = t("mapDetailPhotoBtn");
        const visBtnTxt = t(isVisited ? "visitedBtn" : "markVisitedBtn");
        const pricePill = place.isFree
          ? `🎟️ ${t("freeLabel")}`
          : `💳 ${t("paidLabel")}`;

        const gmapsQuery = encodeURIComponent(`${place.name.split("&")[0].trim()}, ${place.district.split("&")[0].trim()}, İstanbul`);
        const popupHtml = `
          <div style="min-width:230px;max-width:260px;font-family:'Plus Jakarta Sans',sans-serif;">
            ${imgBlock}
            <div style="font-size:11px;opacity:0.75;margin-bottom:2px;">${esc(tPlace.district)} • ${esc(tCat)}</div>
            <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${esc(tPlace.name)}</div>
            <div style="font-size:12px;margin-bottom:6px;">${statusText} • ⭐ ${place.googleRating} • ${pricePill}</div>
            <div style="font-size:11px;margin-bottom:8px;opacity:0.85;">🚇 ${esc(tPlace.transport)}</div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <button type="button" data-fk="pop-detail:${esc(place.id)}" onclick="window.AppUI.openPlaceModal(${jsArg(place.id)})" style="
                flex:1;padding:6px 8px;border:none;border-radius:8px;
                background:#0c3b5e;color:#fff;font-weight:700;font-size:11px;cursor:pointer;">
                ${detailBtnTxt}
              </button>
              <button type="button" aria-pressed="${isVisited}" onclick="window.AppUI.toggleVisited(${jsArg(place.id)})" style="
                padding:6px 8px;border:none;border-radius:8px;
                background:${isVisited ? '#046c4e' : '#047857'};color:#fff;font-weight:700;font-size:11px;cursor:pointer;">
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
        marker.on("popupopen", () => {
          openPopupId = place.id;
        });
        markersById[place.id] = marker;
        plainMarkersLayer.addLayer(marker);
        marker.getElement()?.setAttribute("aria-label", `${tPlace.name} (${tPlace.district})`);
      });

      markersById[reopenId]?.openPopup();
      renderSidebarPlacesList(filteredPlaces, visitedSet);
    }
  };
})();
