// İstanbul Keşif Rehberi — Arayüz & Etkileşim Modülü

(function () {
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function resizeImageFile(file, maxWidth = 900) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Dosya okunamadı."));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error("Geçersiz görsel dosyası."));
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  const filterState = {
    search: "",
    district: "all",
    category: "all",
    onlyFree: false,
    onlyMuzekart: false,
    onlyUnvisited: false,
    sort: "featured",
    eventFilter: "all",
    albumFilter: "mine"
  };

  let currentModalPlaceId = null;
  let selectedRating = 5;

  window.AppUI = {
    filterState,
    showToast,

    syncThemeUI: function () {
      const theme = window.AppStore.getTheme();
      document.documentElement.setAttribute("data-theme", theme);
      const icon = document.getElementById("themeIcon");
      if (icon) icon.textContent = theme === "dark" ? "☀️" : "🌙";
      window.IstanbulMap.updateTheme();
    },

    syncHeaderUser: function () {
      const t = (k, v) => window.AppI18n.t(k, v);
      const user = window.AppStore.getCurrentUser();
      const avatarEl = document.getElementById("headerAvatar");
      const nameEl = document.getElementById("headerUserName");
      if (user) {
        avatarEl.textContent = user.avatar;
        nameEl.textContent = user.name;
      } else {
        avatarEl.textContent = "👤";
        nameEl.textContent = t("signIn");
      }

      const visited = window.AppStore.getVisitedIds().length;
      const total = window.ISTANBUL_PLACES.length;
      const pill = document.getElementById("headerProgressText");
      if (pill) pill.textContent = t("visitedProgress", { visited, total });
    },

    renderHeroStats: function () {
      const t = (k, v) => window.AppI18n.t(k, v);
      const visited = window.AppStore.getVisitedIds().length;
      const total = window.ISTANBUL_PLACES.length;
      const districtCount = window.ISTANBUL_DISTRICTS.length;
      const photos = window.AppStore.getAllUserPhotosCount();
      const el = document.getElementById("heroStats");
      if (el) {
        el.innerHTML = `
          <div class="hero-stat"><strong>${total}</strong><span>${t("statPlaces")}</span></div>
          <div class="hero-stat"><strong>${districtCount}</strong><span>${t("statDistricts")}</span></div>
          <div class="hero-stat"><strong>${visited}/${total}</strong><span>${t("statProgress")}</span></div>
          <div class="hero-stat"><strong>${photos}</strong><span>${t("statPhotos")}</span></div>
        `;
      }

      // Günün önerisi
      const dayIndex = new Date().getDate() % window.ISTANBUL_PLACES.length;
      const rawPick = window.ISTANBUL_PLACES[dayIndex];
      const pick = rawPick ? window.AppI18n.tPlace(rawPick) : null;
      if (pick) {
        document.getElementById("dailyPickDistrict").textContent = pick.district;
        document.getElementById("dailyPickTitle").textContent = pick.name;
        document.getElementById("dailyPickDesc").textContent = pick.summary;
        document.getElementById("dailyPickBtn").onclick = () => this.openPlaceModal(pick.id);
      }
    },

    renderFilterBars: function () {
      const t = (k, v) => window.AppI18n.t(k, v);
      const dBar = document.getElementById("districtFilterBar");
      const mapDSel = document.getElementById("mapDistrictFilter");
      if (dBar) {
        const chips = [`<button class="chip ${filterState.district === "all" ? "active" : ""}" data-district="all">${t("allDistrictsChip", { count: window.ISTANBUL_DISTRICTS.length })}</button>`];
        window.ISTANBUL_DISTRICTS.forEach((d) => {
          chips.push(`<button class="chip ${filterState.district === d.id ? "active" : ""}" data-district="${escapeHtml(d.id)}">${escapeHtml(d.id)}</button>`);
        });
        dBar.innerHTML = chips.join("");
        dBar.querySelectorAll(".chip").forEach((btn) => {
          btn.onclick = () => {
            filterState.district = btn.dataset.district;
            this.renderFilterBars();
            this.renderPlaces();
          };
        });
      }

      if (mapDSel && mapDSel.options.length <= 1) {
        window.ISTANBUL_DISTRICTS.forEach((d) => {
          const opt = document.createElement("option");
          opt.value = d.id;
          opt.textContent = d.id;
          mapDSel.appendChild(opt);
        });
      }

      const cBar = document.getElementById("categoryFilterBar");
      const mapCSel = document.getElementById("mapCategoryFilter");
      if (cBar) {
        const chips = [`<button class="chip ${filterState.category === "all" ? "active" : ""}" data-cat="all">${t("allChip")}</button>`];
        window.ISTANBUL_CATEGORIES.forEach((c) => {
          const cLabel = window.AppI18n.tCategory(c.id);
          chips.push(`<button class="chip ${filterState.category === c.id ? "active" : ""}" data-cat="${escapeHtml(c.id)}">${c.icon} ${escapeHtml(cLabel)}</button>`);
        });
        cBar.innerHTML = chips.join("");
        cBar.querySelectorAll(".chip").forEach((btn) => {
          btn.onclick = () => {
            filterState.category = btn.dataset.cat;
            this.renderFilterBars();
            this.renderPlaces();
          };
        });
      }

      if (mapCSel) {
        const prevCat = mapCSel.value || "all";
        mapCSel.innerHTML = `<option value="all">${t("mapAllCategories")}</option>`;
        window.ISTANBUL_CATEGORIES.forEach((c) => {
          const opt = document.createElement("option");
          opt.value = c.id;
          opt.textContent = `${c.icon} ${window.AppI18n.tCategory(c.id)}`;
          mapCSel.appendChild(opt);
        });
        mapCSel.value = prevCat;
      }
    },

    getFilteredPlaces: function () {
      const visitedSet = new Set(window.AppStore.getVisitedIds());
      const q = filterState.search.trim().toLowerCase();

      let list = window.ISTANBUL_PLACES.filter((p) => {
        if (filterState.district !== "all" && p.district !== filterState.district) return false;
        if (filterState.category !== "all" && p.category !== filterState.category) return false;
        if (filterState.onlyFree && !p.isFree) return false;
        if (filterState.onlyMuzekart && !p.muzekartValid) return false;
        if (filterState.onlyUnvisited && visitedSet.has(p.id)) return false;

        if (q) {
          const tp = window.AppI18n ? window.AppI18n.tPlace(p) : p;
          const catEn = window.AppI18n ? window.AppI18n.tCategory(p.category) : p.category;
          const hay = `${p.name} ${tp.name} ${p.district} ${p.category} ${catEn} ${p.summary} ${tp.summary} ${p.transport} ${tp.transport} ${p.nearbyFood} ${tp.nearbyFood} ${p.tags.join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (filterState.sort === "rating") {
        list.sort((a, b) => b.googleRating - a.googleRating);
      } else if (filterState.sort === "community") {
        list.sort((a, b) => {
          const ra = parseFloat(window.AppStore.getPlaceCommunityRating(a.id) || a.googleRating);
          const rb = parseFloat(window.AppStore.getPlaceCommunityRating(b.id) || b.googleRating);
          return rb - ra;
        });
      } else if (filterState.sort === "unvisited") {
        list.sort((a, b) => Number(visitedSet.has(a.id)) - Number(visitedSet.has(b.id)));
      }

      return list;
    },

    renderPlaces: function () {
      const t = (k, v) => window.AppI18n.t(k, v);
      const grid = document.getElementById("placesGrid");
      const countEl = document.getElementById("resultsCount");
      if (!grid) return;

      const list = this.getFilteredPlaces();
      const visitedSet = new Set(window.AppStore.getVisitedIds());
      countEl.textContent = t("placesListed", { count: list.length });

      if (!list.length) {
        grid.innerHTML = `<div class="kit-card" style="grid-column:1/-1;text-align:center;padding:2.5rem;">
          <h3>${t("noPlaceFoundTitle")}</h3>
          <p style="margin-top:0.5rem;">${t("noPlaceFoundDesc")}</p>
        </div>`;
        return;
      }

      grid.innerHTML = list.map((rawP) => {
        const p = window.AppI18n.tPlace(rawP);
        const isVisited = visitedSet.has(p.id);
        const reviewsCount = window.AppStore.getReviews(p.id).length;
        const photosCount = window.AppStore.getPhotos(p.id).length;

        const coverHtml = p.image
          ? `<div class="place-card-cover"><img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="if(!this.dataset.fb&&this.src.indexOf('assets/places/')!==-1){this.dataset.fb='1';this.src=this.src.replace('assets/places/','');}else{this.parentElement.style.display='none';}" /></div>`
          : "";

        return `
          <article class="place-card ${isVisited ? "is-visited" : ""}" onclick="window.AppUI.openPlaceModal('${p.id}')">
            ${coverHtml}
            <div class="place-card-banner">
              <div class="place-badges">
                <span class="badge badge-district">${escapeHtml(p.district)}</span>
                <span class="badge badge-cat">${escapeHtml(window.AppI18n.tCategory(rawP.category))}</span>
                <span class="badge ${p.isFree ? "badge-free" : "badge-paid"}">
                  ${p.isFree ? t("freeLabel") : (p.muzekartValid ? t("muzekartLabel") : t("paidLabel"))}
                </span>
              </div>
              <span class="rating-box" title="Google Rating">⭐ ${p.googleRating}</span>
            </div>

            <div class="place-card-body">
              <h3 class="place-title">${escapeHtml(p.name)}</h3>
              <p class="place-summary">${escapeHtml(p.summary)}</p>
              <div class="place-meta-line"><span>🚇</span><span>${escapeHtml(p.transport)}</span></div>
              <div class="place-meta-line"><span>🍽️</span><span><strong>${t("nearbyLabel")}</strong> ${escapeHtml(p.nearbyFood)}</span></div>
            </div>

            <div class="place-card-footer">
              <div class="community-mini">
                <span>💬 ${reviewsCount}</span>
                <span>📷 ${photosCount}</span>
              </div>
              <div class="card-actions">
                <button class="btn btn-sm ${isVisited ? "btn-emerald" : "btn-emerald-outline"}" onclick="event.stopPropagation(); window.AppUI.toggleVisited('${p.id}')">
                  ${isVisited ? t("visitedBtn") : t("markVisitedBtn")}
                </button>
                <button class="btn btn-sm btn-ghost" onclick="event.stopPropagation(); window.AppUI.openPlaceModal('${p.id}')">${t("detailBtn")}</button>
              </div>
            </div>
          </article>
        `;
      }).join("");
    },

    renderDistrictProgressSidebar: function () {
      const el = document.getElementById("districtProgressList");
      if (!el) return;
      const q = (document.getElementById("mapDistrictSearch")?.value || "").trim().toLowerCase();
      const filtered = window.ISTANBUL_DISTRICTS.filter((d) => !q || d.name.toLowerCase().includes(q));
      el.innerHTML = filtered.map((d) => {
        const prog = window.AppStore.getDistrictProgress(d.id);
        return `
          <div class="dp-item" onclick="window.IstanbulMap.focusDistrict('${d.id}')">
            <div class="dp-top">
              <span>${escapeHtml(d.id)}</span>
              <span>${prog.count}/${prog.total} (%${prog.pct})</span>
            </div>
            <div class="dp-bar">
              <div class="dp-fill" style="width:${prog.pct}%"></div>
            </div>
          </div>
        `;
      }).join("");
    },

    renderEvents: function () {
      const t = (k, v) => window.AppI18n.t(k, v);
      const grid = document.getElementById("eventsGrid");
      if (!grid) return;
      const savedSet = new Set(window.AppStore.getSavedEvents());

      const filtered = window.ISTANBUL_EVENTS.filter((ev) => {
        if (filterState.eventFilter === "all") return true;
        if (filterState.eventFilter === "free") return ev.isFree;
        return ev.category === filterState.eventFilter;
      });

      grid.innerHTML = filtered.map((rawEv) => {
        const ev = window.AppI18n.tEvent(rawEv);
        const isSaved = savedSet.has(ev.id);
        const catMap = {
          "Sergi": t("evExhibition").replace(/^🖼️\s*/, ""),
          "Konser & Sahne": t("evConcert").replace(/^🎶\s*/, ""),
          "Festival": t("evFestival").replace(/^🎉\s*/, ""),
          "Gece & Tur": t("evNight").replace(/^🌙\s*/, "")
        };
        return `
          <article class="event-card">
            <div class="event-date-pill">📅 ${escapeHtml(ev.dateRange)}</div>
            <div class="place-badges">
              <span class="badge badge-district">${escapeHtml(ev.district)}</span>
              <span class="badge badge-cat">${escapeHtml(catMap[rawEv.category] || rawEv.category)}</span>
              <span class="badge ${ev.isFree ? "badge-free" : "badge-paid"}">${ev.isFree ? t("freeLabel") : t("paidLabel")}</span>
            </div>
            <h3>${escapeHtml(ev.title)}</h3>
            <p class="place-summary" style="-webkit-line-clamp:3;">${escapeHtml(ev.description)}</p>
            <div class="place-meta-line"><span>🎟️</span><span>${escapeHtml(ev.priceNote)}</span></div>
            <div class="place-meta-line"><span>🚇</span><span>${escapeHtml(ev.transport)}</span></div>
            <div class="card-actions" style="margin-top:auto;padding-top:0.5rem;">
              <button class="btn btn-sm ${isSaved ? "btn-emerald" : "btn-primary"}" onclick="window.AppUI.toggleEvent('${ev.id}')">
                ${isSaved ? t("addedToPlan") : t("addToPlan")}
              </button>
              ${ev.placeId ? `<button class="btn btn-sm btn-ghost" onclick="window.AppUI.openPlaceModal('${ev.placeId}')">${t("seePlace")}</button>` : ""}
            </div>
          </article>
        `;
      }).join("");
    },

    renderRoutes: function () {
      const t = (k, v) => window.AppI18n.t(k, v);
      const grid = document.getElementById("routesGrid");
      if (!grid) return;
      const visitedSet = new Set(window.AppStore.getVisitedIds());

      grid.innerHTML = window.ISTANBUL_ROUTES.map((rawR) => {
        const r = window.AppI18n.tRoute(rawR);
        let doneCount = 0;
        const stopsHtml = r.placeIds.map((pid, idx) => {
          const rawP = window.ISTANBUL_PLACES.find((x) => x.id === pid);
          if (!rawP) return "";
          const p = window.AppI18n.tPlace(rawP);
          const done = visitedSet.has(p.id);
          if (done) doneCount++;
          return `
            <li>
              <span class="stop-num" style="${done ? "background:#10b981;" : ""}">${done ? "✓" : idx + 1}</span>
              <span style="cursor:pointer;text-decoration:underline dotted;" onclick="window.AppUI.openPlaceModal('${p.id}')">
                ${escapeHtml(p.name)} <small style="opacity:0.7;">(${escapeHtml(p.district)})</small>
              </span>
            </li>
          `;
        }).join("");
        const totalStops = r.placeIds.length;
        const pct = totalStops ? Math.round((doneCount / totalStops) * 100) : 0;

        return `
          <article class="route-card">
            <div class="place-badges">
              <span class="badge badge-cat">${escapeHtml(r.badge)}</span>
              <span class="badge badge-district">⏱️ ${escapeHtml(r.duration)}</span>
              ${r.difficulty ? `<span class="badge badge-paid">🔥 ${escapeHtml(r.difficulty)}</span>` : ""}
              ${r.distanceKm ? `<span class="badge badge-free">🥾 ${escapeHtml(r.distanceKm)}</span>` : ""}
            </div>
            <h3>${escapeHtml(r.title)}</h3>
            <p class="place-summary" style="-webkit-line-clamp:3;">${escapeHtml(r.description)}</p>
            <div class="place-meta-line"><span>🚇</span><span>${escapeHtml(r.transportSummary)}</span></div>
            <div style="margin:0.35rem 0 0.25rem;">
              <div style="display:flex;justify-content:space-between;font-size:0.75rem;font-weight:700;color:var(--text-muted);margin-bottom:3px;">
                <span>${t("routeProgress")}</span>
                <span>${doneCount}/${totalStops} ${t("stopsLabel")} (%${pct})</span>
              </div>
              <div class="dp-bar"><div class="dp-fill" style="width:${pct}%"></div></div>
            </div>
            <ul class="route-stops">${stopsHtml}</ul>
            <button class="btn btn-primary btn-sm" style="margin-top:auto;" onclick="window.AppUI.viewRouteOnMap('${r.id}')">
              ${t("showRouteOnMap")}
            </button>
          </article>
        `;
      }).join("");
    },

    renderJournal: function () {
      const t = (k, v) => window.AppI18n.t(k, v);
      const el = document.getElementById("journalContent");
      if (!el) return;
      const user = window.AppStore.getCurrentUser();
      const visitedIds = window.AppStore.getVisitedIds();
      const visitedPlaces = window.ISTANBUL_PLACES.filter((p) => visitedIds.includes(p.id)).map((p) => window.AppI18n.tPlace(p));
      const savedEvents = window.ISTANBUL_EVENTS.filter((e) => window.AppStore.getSavedEvents().includes(e.id)).map((e) => window.AppI18n.tEvent(e));
      const achievements = window.AppStore.getAchievements();
      const pct = Math.round((visitedPlaces.length / window.ISTANBUL_PLACES.length) * 100);

      el.innerHTML = `
        <div class="journal-header-card">
          <div>
            <h2>${user ? `${user.avatar} ${escapeHtml(user.name)} — ${t("journalTitleSuffix")}` : t("journalGuestTitle")}</h2>
            <p style="color:var(--text-muted);font-size:0.9rem;margin-top:0.25rem;">
              ${user ? escapeHtml(user.bio) : t("journalGuestBio")}
            </p>
          </div>
          <div style="text-align:right;">
            <div style="font-size:1.5rem;font-weight:800;color:var(--emerald);">${t("completedLabel", { pct })}</div>
            <div style="font-size:0.82rem;color:var(--text-muted);">${t("visitedOfTotal", { visited: visitedPlaces.length, total: window.ISTANBUL_PLACES.length })}</div>
          </div>
        </div>

        <h3 style="margin-bottom:0.45rem;">${t("badgesTitle")}</h3>
        <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:0.7rem;">${t("badgesHint")}</p>
        <div class="badges-row">
          ${achievements.map((a) => `
            <button type="button" class="achievement-pill ${a.unlocked ? "unlocked" : ""}" data-badge-id="${a.id}" onclick="window.AppUI.showBadgeDetail('${a.id}')">
              ${escapeHtml(a.title)}
            </button>
          `).join("")}
        </div>
        <div id="badgeDetailBox" class="badge-detail-box hidden"></div>

        <h3 style="margin-bottom:0.75rem;">${t("visitedPlacesTitle")} (${visitedPlaces.length})</h3>
        <div class="places-grid" style="margin-bottom:2rem;">
          ${visitedPlaces.length ? visitedPlaces.map((p) => `
            <div class="kit-card" style="cursor:pointer;" onclick="window.AppUI.openPlaceModal('${p.id}')">
              <div class="place-badges" style="margin-bottom:0.4rem;">
                <span class="badge badge-emerald badge-free">${t("mapStatusVisited")}</span>
                <span class="badge badge-district">${escapeHtml(p.district)}</span>
              </div>
              <h3>${escapeHtml(p.name)}</h3>
              <p style="margin-top:0.35rem;">${escapeHtml(p.summary)}</p>
            </div>
          `).join("") : `<div class="kit-card"><p>${t("noVisitedPlaces")}</p></div>`}
        </div>

        <h3 style="margin-bottom:0.75rem;">${t("savedEventsTitle")} (${savedEvents.length})</h3>
        <div class="events-grid">
          ${savedEvents.length ? savedEvents.map((ev) => `
            <div class="event-card">
              <div class="event-date-pill">📅 ${escapeHtml(ev.dateRange)}</div>
              <h3>${escapeHtml(ev.title)}</h3>
              <p style="font-size:0.84rem;color:var(--text-muted);">${escapeHtml(ev.transport)}</p>
            </div>
          `).join("") : `<div class="kit-card"><p>${t("noSavedEvents")}</p></div>`}
        </div>
      `;
    },

    showBadgeDetail: function (badgeId) {
      const t = (k, v) => window.AppI18n.t(k, v);
      const box = document.getElementById("badgeDetailBox");
      if (!box) return;
      const achievements = window.AppStore.getAchievements();
      const badge = achievements.find((a) => a.id === badgeId);
      if (!badge) return;

      document.querySelectorAll(".achievement-pill").forEach((btn) => {
        btn.classList.toggle("selected", btn.dataset.badgeId === badgeId);
      });

      const pct = badge.target ? Math.min(100, Math.round((badge.current / badge.target) * 100)) : 0;
      const actionLabel = badge.actionTab === "album" ? t("goAlbum") : badge.actionTab === "map" ? t("goMap") : t("goExplore");

      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;">
          <div>
            <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.35rem;">
              <strong style="font-size:1rem;">${escapeHtml(badge.title)}</strong>
              <span class="badge ${badge.unlocked ? "badge-free" : "badge-paid"}">
                ${badge.unlocked ? t("badgeUnlocked") : t("badgeLocked")}
              </span>
            </div>
            <p style="font-size:0.88rem;color:var(--text);margin-bottom:0.5rem;">
              <strong>${t("howToEarn")}</strong> ${escapeHtml(badge.howTo)}
            </p>
            <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">
              <div class="dp-bar" style="width:180px;">
                <div class="dp-fill" style="width:${pct}%"></div>
              </div>
              <span style="font-size:0.78rem;font-weight:700;color:var(--text-muted);">${t("progressLabel")} ${badge.current} / ${badge.target} (%${pct})</span>
            </div>
          </div>
          ${!badge.unlocked ? `
            <button type="button" class="btn btn-primary btn-sm" onclick="window.AppMain.switchTab('${badge.actionTab || "explore"}')">
              ${actionLabel}
            </button>
          ` : ""}
        </div>
      `;
      box.classList.remove("hidden");
    },

    toggleVisited: function (placeId) {
      const nowVisited = window.AppStore.toggleVisited(placeId);
      const place = window.ISTANBUL_PLACES.find((p) => p.id === placeId);
      this.syncHeaderUser();
      this.renderHeroStats();
      this.renderPlaces();
      this.renderDistrictProgressSidebar();
      this.renderRoutes();
      this.renderJournal();
      window.IstanbulMap.refresh();
      if (currentModalPlaceId === placeId) this.openPlaceModal(placeId);
      showToast(nowVisited ? `🌿 "${place?.name}" gezildi! Haritan yeşilleniyor.` : `"${place?.name}" gezilenlerden çıkarıldı.`);
    },

    toggleEvent: function (eventId) {
      const saved = window.AppStore.toggleSavedEvent(eventId);
      this.renderEvents();
      this.renderJournal();
      showToast(saved ? "📅 Etkinlik planına eklendi!" : "Etkinlik planından çıkarıldı.");
    },

    viewRouteOnMap: function (routeId) {
      const route = window.ISTANBUL_ROUTES.find((r) => r.id === routeId);
      if (!route) return;
      window.AppMain.switchTab("map");
      window.IstanbulMap.showRoute(route.placeIds, route.title);
      showToast(`🗺️ "${route.title}" haritada çizildi!`);
    },

    getGuideNarrative: function (p) {
      return window.AppI18n.tGuideNote(p);
    },

    openPlaceModal: function (placeId) {
      const t = (k, v) => window.AppI18n.t(k, v);
      const rawP = window.ISTANBUL_PLACES.find((x) => x.id === placeId);
      if (!rawP) return;
      const p = window.AppI18n.tPlace(rawP);
      currentModalPlaceId = placeId;
      selectedRating = 5;

      const isVisited = window.AppStore.isVisited(placeId);
      const reviews = window.AppStore.getReviews(placeId);
      const photos = window.AppStore.getPhotos(placeId);
      const commRating = window.AppStore.getPlaceCommunityRating(placeId);
      const primaryName = rawP.name.split("&")[0].trim();
      const primaryDistrict = rawP.district.split("&")[0].trim();
      const queryText = encodeURIComponent(`${primaryName}, ${primaryDistrict}, İstanbul`);
      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${queryText}`;
      const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${queryText}`;

      const backdrop = document.getElementById("placeModalBackdrop");
      const content = document.getElementById("placeModalContent");

      const modalHeroImg = p.image
        ? `<div class="modal-hero-img-wrap">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" onerror="if(!this.dataset.fb&&this.src.indexOf('assets/places/')!==-1){this.dataset.fb='1';this.src=this.src.replace('assets/places/','');}else{this.parentElement.style.display='none';}" />
            <span class="modal-img-credit">📷 ${escapeHtml(p.imageSource || "Wikimedia Commons")}</span>
          </div>`
        : "";

      content.innerHTML = `
        <button class="modal-close" onclick="window.AppUI.closePlaceModal()">✕</button>
        ${modalHeroImg}
        <div class="modal-header">
          <div class="place-badges" style="margin-bottom:0.55rem;">
            <span class="badge badge-district">${escapeHtml(p.district)}</span>
            <span class="badge badge-cat">${escapeHtml(window.AppI18n.tCategory(rawP.category))}</span>
            <span class="badge ${p.isFree ? "badge-free" : "badge-paid"}">${escapeHtml(p.priceNote)}</span>
          </div>
          <h2 style="font-size:1.6rem;">${escapeHtml(p.name)}</h2>
          <p style="color:var(--text-muted);font-size:0.92rem;margin-top:0.35rem;">${escapeHtml(p.summary)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:1rem;">
            <button class="btn ${isVisited ? "btn-emerald" : "btn-emerald-outline"}" onclick="window.AppUI.toggleVisited('${p.id}')">
              ${isVisited ? t("visitedModal") : t("markVisitedModal")}
            </button>
            <a class="btn btn-primary" href="${mapsUrl}" target="_blank" rel="noopener">
              ${t("openInMaps")}
            </a>
            <a class="btn btn-gold" href="${directionsUrl}" target="_blank" rel="noopener">
              ${t("getDirections")}
            </a>
          </div>
        </div>

        <div class="modal-body">
          <div class="guide-note-box">
            <h3>${t("guideNoteTitle")}</h3>
            <p>${escapeHtml(this.getGuideNarrative(rawP))}</p>
          </div>

          <div class="info-grid">
            <div class="info-box">
              <strong>${t("transportTitle")}</strong>
              ${escapeHtml(p.transport)}
            </div>
            <div class="info-box">
              <strong>${t("hoursTitle")}</strong>
              ${escapeHtml(p.hours)}<br/><small style="opacity:0.8;">${t("bestTimePrefix")} ${escapeHtml(p.bestTime)}</small>
            </div>
            <div class="info-box">
              <strong>${t("ratingTitle")}</strong>
              Google: <strong>${p.googleRating}/5</strong> ${commRating ? `• ${t("visitorScore")} <strong>${commRating}/5</strong>` : ""}<br/>
              <small style="opacity:0.85;">"${escapeHtml(p.googleReviewSummary)}"</small>
            </div>
            <div class="info-box">
              <strong>${t("foodTitle")}</strong>
              ${escapeHtml(p.nearbyFood)}
            </div>
          </div>

          <!-- Fotoğraf Ekleme & Galeri -->
          <section>
            <h3 style="margin-bottom:0.65rem;">${t("photosTitle")} (${photos.length})</h3>
            <p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:0.6rem;">${t("photosHint")}</p>
            <div class="photo-gallery" style="margin-bottom:0.85rem;">
              ${photos.length ? photos.map((ph) => {
                const phRating = window.AppStore.getPhotoRating(ph);
                return `
                  <div class="photo-item" onclick="window.AppUI.openPhotoModal('${p.id}','${ph.id}')">
                    <span class="photo-rating-pill">${phRating ? `⭐ ${phRating}/10 (${ph.ratingCount})` : t("scoreGiveBtn")}</span>
                    <img src="${ph.dataUrl}" alt="${escapeHtml(ph.caption)}" />
                    <div class="photo-caption">
                      <strong>${ph.avatar} ${escapeHtml(ph.author)}</strong><br/>
                      <span>${escapeHtml(ph.caption)}</span>
                    </div>
                  </div>
                `;
              }).join("") : `<p style="font-size:0.85rem;color:var(--text-muted);grid-column:1/-1;">${t("noPhotosYet")}</p>`}
            </div>

            <form class="review-form" id="photoUploadForm">
              <strong style="font-size:0.85rem;">${t("addPhotoTitle")}</strong>
              <input type="file" id="photoFileInput" accept="image/*" required />
              <input type="text" id="photoCaptionInput" placeholder="${t("photoCaptionPlaceholder")}" />
              <button type="submit" class="btn btn-gold btn-sm" style="width:fit-content;">${t("sharePhotoBtn")}</button>
            </form>
          </section>

          <!-- Oy Verme & Yorumlar -->
          <section>
            <h3 style="margin-bottom:0.65rem;">${t("reviewsTitle")} (${reviews.length})</h3>
            <form class="review-form" id="reviewSubmitForm" style="margin-bottom:0.9rem;">
              <div style="display:flex;align-items:center;gap:0.75rem;">
                <span style="font-size:0.85rem;font-weight:700;">${t("yourScore")}</span>
                <div class="star-picker" id="starPicker">
                  ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn active" data-star="${n}">★</button>`).join("")}
                </div>
              </div>
              <textarea id="reviewTextInput" rows="2" placeholder="${t("reviewPlaceholder")}" required></textarea>
              <button type="submit" class="btn btn-primary btn-sm" style="width:fit-content;">${t("sendReviewBtn")}</button>
            </form>

            <div class="review-list">
              ${reviews.map((r) => {
                const ur = window.AppStore.getUserReaction(r.id);
                return `
                  <div class="review-item">
                    <div class="review-head">
                      <strong>${r.avatar} ${escapeHtml(r.author)} • <span style="color:var(--gold);">${"★".repeat(r.rating)}</span></strong>
                      <span style="color:var(--text-muted);font-size:0.76rem;">${escapeHtml(r.date)}</span>
                    </div>
                    <p style="font-size:0.87rem;">${escapeHtml(r.text)}</p>
                    <div class="reaction-row">
                      <button class="reaction-btn ${ur.like ? "active-like" : ""}" onclick="window.AppUI.reactReview('${p.id}','${r.id}','like')">
                        ${t("likeBtn")} (${r.likes || 0})
                      </button>
                      <button class="reaction-btn ${ur.dislike ? "active-dislike" : ""}" onclick="window.AppUI.reactReview('${p.id}','${r.id}','dislike')">
                        ${t("dislikeBtn")} (${r.dislikes || 0})
                      </button>
                      <button class="reaction-btn ${ur.heart ? "active-heart" : ""}" onclick="window.AppUI.reactReview('${p.id}','${r.id}','heart')">
                        ${t("heartBtn")} (${r.hearts || 0})
                      </button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </section>
        </div>
      `;

      backdrop.classList.remove("hidden");

      // Yıldız seçimi
      content.querySelectorAll(".star-btn").forEach((btn) => {
        btn.onclick = () => {
          selectedRating = Number(btn.dataset.star);
          content.querySelectorAll(".star-btn").forEach((b) => {
            b.classList.toggle("active", Number(b.dataset.star) <= selectedRating);
          });
        };
      });

      // Yorum gönderme
      document.getElementById("reviewSubmitForm").onsubmit = (e) => {
        e.preventDefault();
        try {
          const text = document.getElementById("reviewTextInput").value;
          window.AppStore.addReview(p.id, { rating: selectedRating, text });
          this.openPlaceModal(p.id);
          this.renderPlaces();
          showToast("💬 Yorumun ve oyun paylaşıldı!");
        } catch (err) {
          showToast("⚠️ " + err.message);
          this.openAuthModal();
        }
      };

      // Fotoğraf yükleme
      document.getElementById("photoUploadForm").onsubmit = async (e) => {
        e.preventDefault();
        const fileInput = document.getElementById("photoFileInput");
        const caption = document.getElementById("photoCaptionInput").value;
        if (!fileInput.files || !fileInput.files[0]) return;
        try {
          const dataUrl = await resizeImageFile(fileInput.files[0]);
          window.AppStore.addPhoto(p.id, { dataUrl, caption });
          this.openPlaceModal(p.id);
          this.renderPlaces();
          this.renderHeroStats();
          showToast("📷 Fotoğrafın başarıyla eklendi!");
        } catch (err) {
          showToast("⚠️ " + err.message);
          if (!window.AppStore.getCurrentUser()) this.openAuthModal();
        }
      };
    },

    closePlaceModal: function () {
      currentModalPlaceId = null;
      document.getElementById("placeModalBackdrop").classList.add("hidden");
    },

    reactReview: function (placeId, reviewId, type) {
      window.AppStore.toggleReaction(placeId, reviewId, type);
      this.openPlaceModal(placeId);
    },

    openPhotoModal: function (placeId, photoId) {
      const t = (k, v) => window.AppI18n.t(k, v);
      const photos = window.AppStore.getPhotos(placeId);
      const ph = photos.find((x) => x.id === photoId);
      const rawPlace = window.ISTANBUL_PLACES.find((x) => x.id === placeId);
      const place = rawPlace ? window.AppI18n.tPlace(rawPlace) : null;
      if (!ph) return;

      const avg = window.AppStore.getPhotoRating(ph);
      const userVote = window.AppStore.getUserPhotoVote(photoId);
      const backdrop = document.getElementById("photoModalBackdrop");
      const content = document.getElementById("photoModalContent");

      content.innerHTML = `
        <button class="modal-close" onclick="window.AppUI.closePhotoModal()">✕</button>
        <div style="margin-bottom:0.65rem;">
          <span class="badge badge-district">${escapeHtml(place?.name || "")}</span>
        </div>
        <img class="photo-modal-img" src="${ph.dataUrl}" alt="${escapeHtml(ph.caption)}" />
        <div class="info-box" style="margin-bottom:0.85rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;">
            <strong>${ph.avatar} ${escapeHtml(ph.author)}</strong>
            <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(ph.date)}</span>
          </div>
          <p style="font-size:0.92rem;">"${escapeHtml(ph.caption)}"</p>
        </div>

        <div class="review-form" style="flex-direction:column;align-items:stretch;gap:0.65rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;">
            <strong style="font-size:0.88rem;">${t("ratePhoto10Title")}</strong>
            <div style="font-size:0.8rem;color:var(--text-muted);">
              ${avg ? t("ratePhotoAvg", { avg, count: ph.ratingCount }) : t("ratePhotoNone")}
            </div>
          </div>
          <div class="score-10-picker">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `
              <button type="button" class="score-pill-btn ${n === userVote ? "active" : ""}" onclick="window.AppUI.ratePhoto('${placeId}','${photoId}',${n})" title="${n}/10">${n}</button>
            `).join("")}
          </div>
        </div>
      `;

      backdrop.classList.remove("hidden");
    },

    ratePhoto: function (placeId, photoId, score) {
      try {
        window.AppStore.ratePhoto(placeId, photoId, score);
        this.openPhotoModal(placeId, photoId);
        if (currentModalPlaceId === placeId) this.openPlaceModal(placeId);
        this.renderAlbum();
        showToast(`🏆 Fotoğrafa ${score}/10 puan verdin!`);
      } catch (err) {
        showToast("⚠️ " + err.message);
        this.openAuthModal();
      }
    },

    closePhotoModal: function () {
      document.getElementById("photoModalBackdrop").classList.add("hidden");
    },

    openAuthModal: function () {
      const t = (k, v) => window.AppI18n.t(k, v);
      const backdrop = document.getElementById("authModalBackdrop");
      const content = document.getElementById("authModalContent");
      const current = window.AppStore.getCurrentUser();
      const users = window.AppStore.getAllUsers();
      const avatars = ["🧭", "📸", "⛴️", "🕌", "🎨", "🍽️", "🌿", "📚"];

      content.innerHTML = `
        <button class="modal-close" onclick="window.AppUI.closeAuthModal()">✕</button>
        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.35rem;">
          <h2>${t("authTitle")}</h2>
          <span class="pro-badge">${t("authLigBadge")}</span>
        </div>
        <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:0.9rem;">
          ${t("authDesc")}
        </p>

        ${current ? `
          <div class="info-box" style="margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap;">
            <div>
              <strong>${t("activeAccount")} ${current.membershipTier === "pro" ? '<span class="pro-badge">PRO</span>' : ""}</strong>
              ${current.avatar} ${escapeHtml(current.name)} ${current.email ? `• <small>${escapeHtml(current.email)}</small>` : ""}
            </div>
            <button class="btn btn-ghost btn-sm" id="logoutBtn">${t("logoutBtn")}</button>
          </div>
        ` : ""}

        <div style="margin-bottom:0.9rem;">
          <strong style="font-size:0.8rem;display:block;margin-bottom:0.45rem;">${t("quickSwitchLabel")}</strong>
          <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
            ${users.map((u) => `
              <button class="chip ${current?.id === u.id ? "active" : ""}" onclick="window.AppUI.switchUser('${u.id}')">
                ${u.avatar} ${escapeHtml(u.name)} ${u.membershipTier === "pro" ? "★" : ""}
              </button>
            `).join("")}
          </div>
        </div>

        <div class="auth-tabs">
          <button type="button" class="chip active" id="authTabRegBtn">${t("tabCreatePro")}</button>
          <button type="button" class="chip" id="authTabLoginBtn">${t("tabLogin")}</button>
        </div>

        <form class="auth-form" id="registerForm">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:0.55rem;">
            <input type="text" id="regFullName" placeholder="${t("regFullName")}" required />
            <input type="text" id="regName" placeholder="${t("regName")}" required />
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:0.55rem;">
            <input type="email" id="regEmail" placeholder="${t("regEmail")}" required />
            <input type="text" id="regPhone" placeholder="${t("regPhone")}" />
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:0.55rem;">
            <input type="password" id="regPassword" placeholder="${t("regPassword")}" />
            <select id="regTier" style="padding:0.55rem 0.75rem;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);">
              <option value="pro">${t("tierPro")}</option>
              <option value="standard">${t("tierStandard")}</option>
            </select>
          </div>
          <input type="text" id="regBio" placeholder="${t("regBio")}" />
          <label style="display:flex;align-items:center;gap:0.45rem;font-size:0.8rem;color:var(--text-muted);cursor:pointer;">
            <input type="checkbox" id="regPrizeOptIn" checked />
            ${t("regOptIn")}
          </label>
          <div>
            <span style="font-size:0.78rem;color:var(--text-muted);">${t("pickAvatar")}</span>
            <div style="display:flex;gap:0.35rem;margin-top:0.3rem;" id="avatarPicker">
              ${avatars.map((av, idx) => `<button type="button" class="chip ${idx === 0 ? "active" : ""}" data-av="${av}">${av}</button>`).join("")}
            </div>
          </div>
          <button type="submit" class="btn btn-primary">${t("startProBtn")}</button>
        </form>

        <form class="auth-form hidden" id="loginForm">
          <input type="text" id="loginIdentifier" placeholder="${t("loginId")}" required />
          <input type="password" id="loginPassword" placeholder="${t("loginPass")}" />
          <button type="submit" class="btn btn-primary">${t("loginBtn")}</button>
        </form>
      `;

      backdrop.classList.remove("hidden");

      const regTabBtn = document.getElementById("authTabRegBtn");
      const loginTabBtn = document.getElementById("authTabLoginBtn");
      const regForm = document.getElementById("registerForm");
      const loginForm = document.getElementById("loginForm");

      regTabBtn.onclick = () => {
        regTabBtn.classList.add("active");
        loginTabBtn.classList.remove("active");
        regForm.classList.remove("hidden");
        loginForm.classList.add("hidden");
      };
      loginTabBtn.onclick = () => {
        loginTabBtn.classList.add("active");
        regTabBtn.classList.remove("active");
        loginForm.classList.remove("hidden");
        regForm.classList.add("hidden");
      };

      let chosenAvatar = avatars[0];
      content.querySelectorAll("#avatarPicker .chip").forEach((btn) => {
        btn.onclick = () => {
          chosenAvatar = btn.dataset.av;
          content.querySelectorAll("#avatarPicker .chip").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        };
      });

      const logoutBtn = document.getElementById("logoutBtn");
      if (logoutBtn) {
        logoutBtn.onclick = () => {
          window.AppStore.logout();
          this.refreshAll();
          this.closeAuthModal();
          showToast("Hesaptan çıkış yapıldı.");
        };
      }

      regForm.onsubmit = (e) => {
        e.preventDefault();
        try {
          const user = window.AppStore.registerUser({
            fullName: document.getElementById("regFullName").value,
            name: document.getElementById("regName").value,
            email: document.getElementById("regEmail").value,
            phone: document.getElementById("regPhone").value,
            password: document.getElementById("regPassword").value,
            membershipTier: document.getElementById("regTier").value,
            prizeOptIn: document.getElementById("regPrizeOptIn").checked,
            bio: document.getElementById("regBio").value,
            avatar: chosenAvatar
          });
          this.refreshAll();
          this.closeAuthModal();
          showToast(`🏆 Hoş geldin ${user.name}! Profesyonel Kaşif hesabın hazır.`);
        } catch (err) {
          showToast("⚠️ " + err.message);
        }
      };

      loginForm.onsubmit = (e) => {
        e.preventDefault();
        try {
          const user = window.AppStore.loginUser(
            document.getElementById("loginIdentifier").value,
            document.getElementById("loginPassword").value
          );
          this.refreshAll();
          this.closeAuthModal();
          showToast(`👋 Tekrar hoş geldin ${user.name}!`);
        } catch (err) {
          showToast("⚠️ " + err.message);
        }
      };
    },

    switchUser: function (uid) {
      window.AppStore.switchUser(uid);
      this.refreshAll();
      this.closeAuthModal();
      showToast("Kaşif hesabı değiştirildi.");
    },

    closeAuthModal: function () {
      document.getElementById("authModalBackdrop").classList.add("hidden");
    },

    setAlbumFilter: function (mode) {
      filterState.albumFilter = mode;
      this.renderAlbum();
    },

    deleteAlbumPhoto: function (placeId, photoId) {
      window.AppStore.deletePhoto(placeId, photoId);
      this.renderAlbum();
      this.renderPlaces();
      this.renderHeroStats();
      showToast("🗑️ Fotoğraf albümden kaldırıldı.");
    },

    renderAlbum: function () {
      const t = (k, v) => window.AppI18n.t(k, v);
      const el = document.getElementById("albumContent");
      if (!el) return;
      const user = window.AppStore.getCurrentUser();
      const allPhotos = window.AppStore.getAllPhotosWithPlace();
      const myPhotos = user
        ? allPhotos.filter((ph) => ph.userId === user.id || ph.author === user.name)
        : [];
      const shownPhotos = filterState.albumFilter === "all" ? allPhotos : myPhotos;

      const placeOptions = [...window.ISTANBUL_PLACES]
        .map((p) => window.AppI18n.tPlace(p))
        .sort((a, b) => a.name.localeCompare(b.name, window.AppI18n.getLang()))
        .map((p) => `<option value="${p.id}">${escapeHtml(p.name)} (${escapeHtml(p.district)})</option>`)
        .join("");

      const leaders = window.AppStore.getPhotoLeaderboard(3);
      const medals = ["🥇 1.", "🥈 2.", "🥉 3."];

      el.innerHTML = `
        <div class="journal-header-card">
          <div>
            <h2>📸 ${user ? `${escapeHtml(user.name)} — ${t("albumTitleSuffix")}` : t("albumTitleSuffix")}</h2>
            <p style="color:var(--text-muted);font-size:0.9rem;margin-top:0.25rem;">
              ${t("albumDesc")}
            </p>
          </div>
          <div style="text-align:right;">
            <div style="font-size:1.5rem;font-weight:800;color:var(--bosphorus);">${myPhotos.length} ${t("albumCountUnit")}</div>
            <div style="font-size:0.82rem;color:var(--text-muted);">${t("albumTotalPhotos", { count: allPhotos.length })}</div>
          </div>
        </div>

        ${leaders.length ? `
          <div class="leaderboard-banner">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
              <div>
                <strong>${t("albumLeadersTitle")}</strong>
                <div style="font-size:0.8rem;color:var(--text-muted);">${t("albumLeadersDesc")}</div>
              </div>
              <button type="button" class="btn btn-gold btn-sm" onclick="window.AppUI.openAuthModal()">${t("becomeProBtn")}</button>
            </div>
            <div class="leaderboard-grid">
              ${leaders.map((ph, idx) => {
                const rawPl = window.ISTANBUL_PLACES.find((x) => x.id === ph.placeId);
                const place = rawPl ? window.AppI18n.tPlace(rawPl) : null;
                return `
                  <div class="leaderboard-card" onclick="window.AppUI.openPhotoModal('${ph.placeId}','${ph.id}')">
                    <img class="leaderboard-thumb" src="${ph.dataUrl}" alt="${escapeHtml(ph.caption)}" />
                    <div style="min-width:0;">
                      <div style="font-size:0.76rem;font-weight:800;color:var(--bosphorus);">${medals[idx] || ""} ⭐ ${ph.avgScore ? ph.avgScore.toFixed(1) : "0.0"} / 10</div>
                      <div style="font-weight:700;font-size:0.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(place?.name || "")}</div>
                      <div style="font-size:0.75rem;color:var(--text-muted);">${ph.avatar} ${escapeHtml(ph.author)} (${ph.ratingCount || 0})</div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        ` : ""}

        <form class="review-form" id="albumUploadForm" style="margin-bottom:1.25rem;background:var(--surface);padding:1rem;border-radius:16px;border:1px solid var(--border);">
          <strong style="font-size:0.92rem;">${t("albumAddTitle")}</strong>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.65rem;">
            <select id="albumPlaceSelect" required style="padding:0.55rem 0.75rem;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);">
              ${placeOptions}
            </select>
            <input type="file" id="albumFileInput" accept="image/*" required />
          </div>
          <div style="display:flex;gap:0.65rem;flex-wrap:wrap;align-items:center;">
            <input type="text" id="albumCaptionInput" placeholder="${t("albumCaptionPlaceholder")}" style="flex:1;min-width:220px;" />
            <button type="submit" class="btn btn-gold btn-sm">${t("albumAddBtn")}</button>
          </div>
        </form>

        <div class="events-toolbar" style="margin-bottom:1rem;">
          <div class="chip-scroll">
            <button class="chip ${filterState.albumFilter === "mine" ? "active" : ""}" onclick="window.AppUI.setAlbumFilter('mine')">
              ${t("myPhotosTab")} (${myPhotos.length})
            </button>
            <button class="chip ${filterState.albumFilter === "all" ? "active" : ""}" onclick="window.AppUI.setAlbumFilter('all')">
              ${t("allPhotosTab")} (${allPhotos.length})
            </button>
          </div>
        </div>

        <div class="album-grid">
          ${shownPhotos.length ? shownPhotos.map((ph) => {
            const rawPl = window.ISTANBUL_PLACES.find((x) => x.id === ph.placeId);
            const place = rawPl ? window.AppI18n.tPlace(rawPl) : null;
            const phRating = window.AppStore.getPhotoRating(ph);
            const canDelete = user && (ph.userId === user.id || ph.author === user.name);
            return `
              <article class="album-card">
                <div class="album-img-wrap" onclick="window.AppUI.openPhotoModal('${ph.placeId}','${ph.id}')">
                  <span class="photo-rating-pill">${phRating ? `⭐ ${phRating}/10 (${ph.ratingCount})` : t("scoreGiveBtn")}</span>
                  <img src="${ph.dataUrl}" alt="${escapeHtml(ph.caption)}" />
                </div>
                <div class="album-card-body">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                    <span class="badge badge-district">${escapeHtml(place?.district || "İstanbul")}</span>
                    <span style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(ph.date)}</span>
                  </div>
                  <h4 style="margin:0.35rem 0 0.2rem;cursor:pointer;" onclick="window.AppUI.openPlaceModal('${ph.placeId}')">${escapeHtml(place?.name || ph.placeId)}</h4>
                  <p style="font-size:0.83rem;color:var(--text-muted);margin-bottom:0.5rem;">${escapeHtml(ph.caption)}</p>
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;">
                    <span>${ph.avatar} ${escapeHtml(ph.author)}</span>
                    ${canDelete ? `<button class="btn btn-ghost btn-sm" style="padding:2px 8px;font-size:0.74rem;" onclick="window.AppUI.deleteAlbumPhoto('${ph.placeId}','${ph.id}')">${t("deleteBtn")}</button>` : ""}
                  </div>
                </div>
              </article>
            `;
          }).join("") : `
            <div class="kit-card" style="grid-column:1/-1;text-align:center;padding:2.5rem;">
              <h3>${filterState.albumFilter === "mine" ? t("albumEmptyMine") : t("albumEmptyAll")}</h3>
              <p style="margin-top:0.5rem;">${t("albumEmptyDesc")}</p>
            </div>
          `}
        </div>
      `;

      const form = document.getElementById("albumUploadForm");
      if (form) {
        form.onsubmit = async (e) => {
          e.preventDefault();
          const placeId = document.getElementById("albumPlaceSelect").value;
          const fileInput = document.getElementById("albumFileInput");
          const caption = document.getElementById("albumCaptionInput").value;
          if (!fileInput.files || !fileInput.files[0]) return;
          try {
            const dataUrl = await resizeImageFile(fileInput.files[0]);
            window.AppStore.addPhoto(placeId, { dataUrl, caption });
            this.renderAlbum();
            this.renderPlaces();
            this.renderHeroStats();
            showToast("📸 Fotoğraf albümüne eklendi!");
          } catch (err) {
            showToast("⚠️ " + err.message);
            if (!window.AppStore.getCurrentUser()) this.openAuthModal();
          }
        };
      }
    },

    refreshAll: function () {
      this.syncHeaderUser();
      this.renderHeroStats();
      this.renderPlaces();
      this.renderDistrictProgressSidebar();
      this.renderEvents();
      this.renderRoutes();
      this.renderAlbum();
      this.renderJournal();
      window.IstanbulMap.refresh();
    }
  };
})();
