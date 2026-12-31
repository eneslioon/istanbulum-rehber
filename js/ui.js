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

  // Satır içi onclick'e güvenli metin argümanı: onclick="fn(${jsArg(id)})"
  function jsArg(value) {
    return escapeHtml(JSON.stringify(String(value)));
  }

  // Bir düğmenin seçili durumunu hem görsel hem ekran okuyucu için ayarlar
  function setPressed(btn, on) {
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", String(on));
  }

  // Yeniden çizimden sonra klavye odağını aynı düğmeye (data-fk) geri verir
  function findByFocusKey(key) {
    return key ? [...document.querySelectorAll("[data-fk]")].find((el) => el.dataset.fk === key && !el.closest("[inert]")) : null;
  }

  function keepFocus(render) {
    const key = document.activeElement?.dataset?.fk;
    render();
    if (key && !document.activeElement?.dataset?.fk) findByFocusKey(key)?.focus({ preventScroll: true });
  }

  // ---- Modallar: odak taşıma, odağı içeride tutma, Escape ve geri dönüş ----
  const modalStack = [];

  function syncInert() {
    const top = modalStack[modalStack.length - 1]?.backdrop;
    document.querySelectorAll(".skip-link, .topbar, .main-container, .mobile-nav, .modal-backdrop").forEach((el) => {
      el.inert = Boolean(top) && el !== top;
    });
    document.body.classList.toggle("modal-open", Boolean(top));
  }

  function showModal(backdropId, close) {
    const backdrop = document.getElementById(backdropId);
    if (modalStack.some((m) => m.backdrop === backdrop)) return;
    const opener = document.activeElement;
    modalStack.push({ backdrop, close, opener, openerKey: opener?.dataset?.fk });
    backdrop.style.zIndex = String(1200 + modalStack.length);
    backdrop.classList.remove("hidden");
    backdrop.firstElementChild.scrollTop = 0;
    syncInert();
    backdrop.querySelector(".modal-close")?.focus();
  }

  function hideModal(backdropId) {
    const idx = modalStack.findIndex((m) => m.backdrop.id === backdropId);
    if (idx === -1) return;
    const [{ backdrop, opener, openerKey }] = modalStack.splice(idx, 1);
    backdrop.classList.add("hidden");
    syncInert();
    const target = opener?.isConnected && opener !== document.body ? opener : findByFocusKey(openerKey);
    target?.focus({ preventScroll: true });
  }

  document.addEventListener("keydown", (e) => {
    // role="button" verilen kartlar Enter ve boşluk ile de çalışsın
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.('[role="button"]:not(button):not(a)') && !e.target.closest(".leaflet-container")) {
      e.preventDefault();
      e.target.click();
      return;
    }
    const top = modalStack[modalStack.length - 1];
    if (!top) return;
    if (e.key === "Escape") {
      e.preventDefault();
      top.close();
    } else if (e.key === "Tab") {
      const items = [...top.backdrop.querySelectorAll("a[href], button, input, select, textarea, [tabindex='0']")].filter(
        (el) => !el.disabled && el.offsetParent !== null
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = top.backdrop.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // ---- Mekan görselleri: görsel yoksa ya da yüklenemezse kategori yer tutucusu ----
  function placeholderHtml(category) {
    const cat = window.ISTANBUL_CATEGORIES.find((c) => c.id === category);
    return `<div class="cover-placeholder" aria-hidden="true"><span>${cat ? cat.icon : "📍"}</span><small>${escapeHtml(window.AppI18n.tCategory(category))}</small></div>`;
  }

  function placeImageHtml(place, lazy = true) {
    if (!place.image) return placeholderHtml(place.category);
    return `<img src="${escapeHtml(place.image)}" alt="${escapeHtml(place.name)}" data-cover-cat="${escapeHtml(place.category)}" decoding="async" ${lazy ? 'loading="lazy"' : ""} />`;
  }

  document.addEventListener(
    "error",
    (e) => {
      const category = e.target.dataset?.coverCat;
      if (category) e.target.outerHTML = placeholderHtml(category);
    },
    true
  );

  function starsHtml(rating) {
    return "★".repeat(Math.min(5, Math.max(1, Math.round(Number(rating) || 1))));
  }

  function dayOfYear(date) {
    return Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 1)) / 86400000);
  }

  function showToast(msg) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), Math.max(3200, msg.length * 65));
  }

  function resizeImageFile(file, maxWidth = 900) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error(window.AppI18n.t("errFileRead")));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error(window.AppI18n.t("errImageInvalid")));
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
    escapeHtml,
    jsArg,
    setPressed,
    placeImageHtml,
    closeAllModals: function () {
      while (modalStack.length) modalStack[modalStack.length - 1].close();
    },

    syncThemeUI: function () {
      const theme = window.AppStore.getTheme();
      document.documentElement.setAttribute("data-theme", theme);
      const icon = document.getElementById("themeIcon");
      if (icon) icon.textContent = theme === "dark" ? "☀️" : "🌙";
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0d1d2f" : "#ffffff");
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
      const dayIndex = dayOfYear(new Date()) % window.ISTANBUL_PLACES.length;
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
        const chips = [`<button class="chip ${filterState.district === "all" ? "active" : ""}" data-district="all" data-fk="district:all" aria-pressed="${filterState.district === "all"}">${t("allDistrictsChip", { count: window.ISTANBUL_DISTRICTS.length })}</button>`];
        window.ISTANBUL_DISTRICTS.forEach((d) => {
          chips.push(`<button class="chip ${filterState.district === d.id ? "active" : ""}" data-district="${escapeHtml(d.id)}" data-fk="district:${escapeHtml(d.id)}" aria-pressed="${filterState.district === d.id}">${escapeHtml(d.id)}</button>`);
        });
        dBar.innerHTML = chips.join("");
        dBar.querySelectorAll(".chip").forEach((btn) => {
          btn.onclick = () => {
            filterState.district = btn.dataset.district;
            keepFocus(() => this.renderFilterBars());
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
        const chips = [`<button class="chip ${filterState.category === "all" ? "active" : ""}" data-cat="all" data-fk="cat:all" aria-pressed="${filterState.category === "all"}">${t("allChip")}</button>`];
        window.ISTANBUL_CATEGORIES.forEach((c) => {
          const cLabel = window.AppI18n.tCategory(c.id);
          chips.push(`<button class="chip ${filterState.category === c.id ? "active" : ""}" data-cat="${escapeHtml(c.id)}" data-fk="cat:${escapeHtml(c.id)}" aria-pressed="${filterState.category === c.id}">${c.icon} ${escapeHtml(cLabel)}</button>`);
        });
        cBar.innerHTML = chips.join("");
        cBar.querySelectorAll(".chip").forEach((btn) => {
          btn.onclick = () => {
            filterState.category = btn.dataset.cat;
            keepFocus(() => this.renderFilterBars());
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
      const q = window.AppI18n.normalize(filterState.search.trim());

      let list = window.ISTANBUL_PLACES.filter((p) => {
        if (filterState.district !== "all" && p.district !== filterState.district) return false;
        if (filterState.category !== "all" && p.category !== filterState.category) return false;
        if (filterState.onlyFree && !p.isFree) return false;
        if (filterState.onlyMuzekart && !p.muzekartValid) return false;
        if (filterState.onlyUnvisited && visitedSet.has(p.id)) return false;

        if (q && !window.AppI18n.placeSearchText(p).includes(q)) return false;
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
          <p style="margin-top:0.5rem;">${t("noPlaceFoundDesc", { count: window.ISTANBUL_PLACES.length })}</p>
        </div>`;
        return;
      }

      grid.innerHTML = list.map((rawP) => {
        const p = window.AppI18n.tPlace(rawP);
        const isVisited = visitedSet.has(p.id);
        const reviewsCount = window.AppStore.getReviews(p.id).length;
        const photosCount = window.AppStore.getPhotos(p.id).length;

        return `
          <article class="place-card ${isVisited ? "is-visited" : ""}" onclick="window.AppUI.openPlaceModal(${jsArg(p.id)})">
            <div class="place-card-cover">${placeImageHtml({ ...p, category: rawP.category })}</div>
            <div class="place-card-banner">
              <div class="place-badges">
                <span class="badge badge-district">${escapeHtml(p.district)}</span>
                <span class="badge badge-cat">${escapeHtml(window.AppI18n.tCategory(rawP.category))}</span>
                <span class="badge ${p.isFree ? "badge-free" : "badge-paid"}">
                  ${p.isFree ? t("freeLabel") : (p.muzekartValid ? t("muzekartLabel") : t("paidLabel"))}
                </span>
              </div>
              <span class="rating-box" title="${t("googleRatingLabel")}">⭐ ${p.googleRating}</span>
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
                <button class="btn btn-sm ${isVisited ? "btn-emerald" : "btn-emerald-outline"}" data-fk="card-visit:${escapeHtml(p.id)}" aria-pressed="${isVisited}" aria-label="${t("markVisitedBtn")}: ${escapeHtml(p.name)}" onclick="event.stopPropagation(); window.AppUI.toggleVisited(${jsArg(p.id)})">
                  ${isVisited ? t("visitedBtn") : t("markVisitedBtn")}
                </button>
                <button class="btn btn-sm btn-ghost" data-fk="card-detail:${escapeHtml(p.id)}" aria-label="${t("detailBtn")}: ${escapeHtml(p.name)}" onclick="event.stopPropagation(); window.AppUI.openPlaceModal(${jsArg(p.id)})">${t("detailBtn")}</button>
              </div>
            </div>
          </article>
        `;
      }).join("");
    },

    renderDistrictProgressSidebar: function () {
      const el = document.getElementById("districtProgressList");
      if (!el) return;
      const q = (document.getElementById("mapDistrictSearch")?.value || "").trim();
      const filtered = window.ISTANBUL_DISTRICTS.filter((d) => window.AppI18n.normalize(d.name).includes(window.AppI18n.normalize(q)));
      el.innerHTML = filtered.map((d) => {
        const prog = window.AppStore.getDistrictProgress(d.id);
        return `
          <div class="dp-item" role="button" tabindex="0" data-fk="dp:${escapeHtml(d.id)}" onclick="window.IstanbulMap.focusDistrict(${jsArg(d.id)})">
            <div class="dp-top">
              <span>${escapeHtml(d.id)}</span>
              <span>${prog.count}/${prog.total} (${window.AppI18n.pct(prog.pct)})</span>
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
              <button class="btn btn-sm ${isSaved ? "btn-emerald" : "btn-primary"}" data-fk="event:${escapeHtml(ev.id)}" aria-pressed="${isSaved}" onclick="window.AppUI.toggleEvent(${jsArg(ev.id)})">
                ${isSaved ? t("addedToPlan") : t("addToPlan")}
              </button>
              ${ev.placeId ? `<button class="btn btn-sm btn-ghost" data-fk="event-place:${escapeHtml(ev.id)}" onclick="window.AppUI.openPlaceModal(${jsArg(ev.placeId)})">${t("seePlace")}</button>` : ""}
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
              <span class="stop-num" style="${done ? "background:#047857;color:#fff;" : ""}">${done ? "✓" : idx + 1}</span>
              <button type="button" class="link-btn" data-fk="stop:${escapeHtml(r.id)}:${escapeHtml(p.id)}" onclick="window.AppUI.openPlaceModal(${jsArg(p.id)})">
                ${escapeHtml(p.name)} <small>(${escapeHtml(p.district)})</small>
              </button>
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
                <span>${doneCount}/${totalStops} ${t("stopsLabel")} (${window.AppI18n.pct(pct)})</span>
              </div>
              <div class="dp-bar"><div class="dp-fill" style="width:${pct}%"></div></div>
            </div>
            <ul class="route-stops">${stopsHtml}</ul>
            <button class="btn btn-primary btn-sm" style="margin-top:auto;" onclick="window.AppUI.viewRouteOnMap(${jsArg(r.id)})">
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
            <h2>${user ? `${escapeHtml(user.avatar)} ${escapeHtml(user.name)} — ${t("journalTitleSuffix")}` : t("journalGuestTitle")}</h2>
            <p style="color:var(--text-muted);font-size:0.9rem;margin-top:0.25rem;">
              ${user ? escapeHtml(user.bio || t("defaultBio")) : t("journalGuestBio")}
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
            <button type="button" class="achievement-pill ${a.unlocked ? "unlocked" : ""}" data-badge-id="${a.id}" aria-pressed="false" onclick="window.AppUI.showBadgeDetail('${a.id}')">
              ${escapeHtml(a.title)}
            </button>
          `).join("")}
        </div>
        <div id="badgeDetailBox" class="badge-detail-box hidden"></div>

        <h3 style="margin-bottom:0.75rem;">${t("visitedPlacesTitle")} (${visitedPlaces.length})</h3>
        <div class="places-grid" style="margin-bottom:2rem;">
          ${visitedPlaces.length ? visitedPlaces.map((p) => `
            <div class="kit-card" style="cursor:pointer;" role="button" tabindex="0" data-fk="journal:${escapeHtml(p.id)}" onclick="window.AppUI.openPlaceModal(${jsArg(p.id)})">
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
        const selected = btn.dataset.badgeId === badgeId;
        btn.classList.toggle("selected", selected);
        btn.setAttribute("aria-pressed", String(selected));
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
              <span style="font-size:0.78rem;font-weight:700;color:var(--text-muted);">${t("progressLabel")} ${badge.current} / ${badge.target} (${window.AppI18n.pct(pct)})</span>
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
      const t = (k, v) => window.AppI18n.t(k, v);
      const nowVisited = window.AppStore.toggleVisited(placeId);
      const place = window.ISTANBUL_PLACES.find((p) => p.id === placeId);
      keepFocus(() => {
        this.syncHeaderUser();
        this.renderHeroStats();
        this.renderPlaces();
        this.renderDistrictProgressSidebar();
        this.renderRoutes();
        this.renderJournal();
        window.IstanbulMap.refresh();
        if (currentModalPlaceId === placeId) this.openPlaceModal(placeId);
      });
      const name = place ? window.AppI18n.tPlace(place).name : "";
      showToast(t(nowVisited ? "toastVisitedOn" : "toastVisitedOff", { name }));
    },

    toggleEvent: function (eventId) {
      const saved = window.AppStore.toggleSavedEvent(eventId);
      keepFocus(() => {
        this.renderEvents();
        this.renderJournal();
      });
      showToast(window.AppI18n.t(saved ? "toastEventOn" : "toastEventOff"));
    },

    viewRouteOnMap: function (routeId) {
      const route = window.ISTANBUL_ROUTES.find((r) => r.id === routeId);
      if (!route) return;
      window.AppMain.switchTab("map");
      window.IstanbulMap.showRoute(route);
      showToast(window.AppI18n.t("toastRouteShown", { name: window.AppI18n.tRoute(route).title }));
    },

    getGuideNarrative: function (p) {
      return window.AppI18n.tGuideNote(p);
    },

    openPlaceModal: function (placeId, clearDraft = false) {
      const t = (k, v) => window.AppI18n.t(k, v);
      const rawP = window.ISTANBUL_PLACES.find((x) => x.id === placeId);
      if (!rawP) return;
      const p = window.AppI18n.tPlace(rawP);

      // Aynı mekan yeniden çiziliyorsa yazılmakta olan not, puan ve kaydırma konumu korunur
      const sameModal = currentModalPlaceId === placeId;
      const draft = sameModal && !clearDraft
        ? { review: document.getElementById("reviewTextInput").value, caption: document.getElementById("photoCaptionInput").value }
        : { review: "", caption: "" };
      const scrollTop = sameModal ? document.getElementById("placeModalContent").scrollTop : 0;
      if (!sameModal || clearDraft) selectedRating = 5;
      currentModalPlaceId = placeId;

      const isVisited = window.AppStore.isVisited(placeId);
      const reviews = window.AppStore.getReviews(placeId);
      const photos = window.AppStore.getPhotos(placeId);
      const commRating = window.AppStore.getPlaceCommunityRating(placeId);
      const primaryName = rawP.name.split("&")[0].trim();
      const primaryDistrict = rawP.district.split("&")[0].trim();
      const queryText = encodeURIComponent(`${primaryName}, ${primaryDistrict}, İstanbul`);
      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${queryText}`;
      const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${queryText}`;

      const content = document.getElementById("placeModalContent");

      const guideNote = this.getGuideNarrative(rawP);
      const modalHeroImg = `<div class="modal-hero-img-wrap">
            ${placeImageHtml({ ...p, category: rawP.category }, false)}
            ${p.image ? `<span class="modal-img-credit">📷 ${escapeHtml(p.imageSource || "Wikimedia Commons")}</span>` : ""}
          </div>`;

      content.innerHTML = `
        <button type="button" class="modal-close" data-fk="modal-close" aria-label="${t("closeLabel")}" onclick="window.AppUI.closePlaceModal()">✕</button>
        ${modalHeroImg}
        <div class="modal-header">
          <div class="place-badges" style="margin-bottom:0.55rem;">
            <span class="badge badge-district">${escapeHtml(p.district)}</span>
            <span class="badge badge-cat">${escapeHtml(window.AppI18n.tCategory(rawP.category))}</span>
            <span class="badge ${p.isFree ? "badge-free" : "badge-paid"}">${escapeHtml(p.priceNote)}</span>
          </div>
          <h2 id="placeModalTitle" style="font-size:1.6rem;">${escapeHtml(p.name)}</h2>
          ${guideNote === p.summary ? "" : `<p style="color:var(--text-muted);font-size:0.92rem;margin-top:0.35rem;">${escapeHtml(p.summary)}</p>`}
          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:1rem;">
            <button class="btn ${isVisited ? "btn-emerald" : "btn-emerald-outline"}" data-fk="modal-visit" aria-pressed="${isVisited}" onclick="window.AppUI.toggleVisited(${jsArg(p.id)})">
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
            <p>${escapeHtml(guideNote)}</p>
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
              ${p.googleReviewSummary ? `<small style="opacity:0.85;">"${escapeHtml(p.googleReviewSummary)}"</small>` : ""}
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
                  <div class="photo-item" role="button" tabindex="0" data-fk="photo:${escapeHtml(ph.id)}" onclick="window.AppUI.openPhotoModal(${jsArg(p.id)}, ${jsArg(ph.id)})">
                    <span class="photo-rating-pill">${phRating ? `⭐ ${phRating}/10 (${Number(ph.ratingCount)})` : t("scoreGiveBtn")}</span>
                    <img src="${escapeHtml(ph.dataUrl)}" alt="${escapeHtml(ph.caption)}" />
                    <div class="photo-caption">
                      <strong>${escapeHtml(ph.avatar)} ${escapeHtml(ph.author)}</strong><br/>
                      <span>${escapeHtml(ph.caption)}</span>
                    </div>
                  </div>
                `;
              }).join("") : `<p style="font-size:0.85rem;color:var(--text-muted);grid-column:1/-1;">${t("noPhotosYet")}</p>`}
            </div>

            <form class="review-form" id="photoUploadForm">
              <strong style="font-size:0.85rem;">${t("addPhotoTitle")}</strong>
              <input type="file" id="photoFileInput" accept="image/*" aria-label="${t("photoFileLabel")}" required />
              <input type="text" id="photoCaptionInput" value="${escapeHtml(draft.caption)}" aria-label="${t("photoCaptionLabel")}" placeholder="${t("photoCaptionPlaceholder")}" />
              <button type="submit" class="btn btn-gold btn-sm" style="width:fit-content;">${t("sharePhotoBtn")}</button>
            </form>
          </section>

          <!-- Oy Verme & Yorumlar -->
          <section>
            <h3 style="margin-bottom:0.65rem;">${t("reviewsTitle")} (${reviews.length})</h3>
            <form class="review-form" id="reviewSubmitForm" style="margin-bottom:0.9rem;">
              <div style="display:flex;align-items:center;gap:0.75rem;">
                <span style="font-size:0.85rem;font-weight:700;">${t("yourScore")}</span>
                <div class="star-picker" id="starPicker" role="group" aria-label="${t("yourScore")}">
                  ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn ${n <= selectedRating ? "active" : ""}" data-star="${n}" aria-label="${t("starLabel", { n })}" aria-pressed="${n === selectedRating}">★</button>`).join("")}
                </div>
              </div>
              <textarea id="reviewTextInput" rows="2" aria-label="${t("reviewTextLabel")}" placeholder="${t("reviewPlaceholder")}" required>${escapeHtml(draft.review)}</textarea>
              <button type="submit" class="btn btn-primary btn-sm" style="width:fit-content;">${t("sendReviewBtn")}</button>
            </form>

            <div class="review-list">
              ${reviews.map((r) => {
                const ur = window.AppStore.getUserReaction(r.id);
                return `
                  <div class="review-item">
                    <div class="review-head">
                      <strong>${escapeHtml(r.avatar)} ${escapeHtml(r.author)} • <span style="color:var(--gold-text);">${starsHtml(r.rating)}</span></strong>
                      <span style="color:var(--text-muted);font-size:0.76rem;">${escapeHtml(r.date)}</span>
                    </div>
                    <p style="font-size:0.87rem;">${escapeHtml(r.text)}</p>
                    <div class="reaction-row">
                      <button class="reaction-btn ${ur.like ? "active-like" : ""}" data-fk="react:${escapeHtml(r.id)}:like" aria-pressed="${ur.like}" onclick="window.AppUI.reactReview(${jsArg(p.id)}, ${jsArg(r.id)}, 'like')">
                        ${t("likeBtn")} (${Number(r.likes) || 0})
                      </button>
                      <button class="reaction-btn ${ur.dislike ? "active-dislike" : ""}" data-fk="react:${escapeHtml(r.id)}:dislike" aria-pressed="${ur.dislike}" onclick="window.AppUI.reactReview(${jsArg(p.id)}, ${jsArg(r.id)}, 'dislike')">
                        ${t("dislikeBtn")} (${Number(r.dislikes) || 0})
                      </button>
                      <button class="reaction-btn ${ur.heart ? "active-heart" : ""}" data-fk="react:${escapeHtml(r.id)}:heart" aria-pressed="${ur.heart}" onclick="window.AppUI.reactReview(${jsArg(p.id)}, ${jsArg(r.id)}, 'heart')">
                        ${t("heartBtn")} (${Number(r.hearts) || 0})
                      </button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </section>
        </div>
      `;

      if (sameModal) content.scrollTop = scrollTop;
      showModal("placeModalBackdrop", () => this.closePlaceModal());
      window.AppMain.placeOpened(placeId);

      // Yıldız seçimi
      content.querySelectorAll(".star-btn").forEach((btn) => {
        btn.onclick = () => {
          selectedRating = Number(btn.dataset.star);
          content.querySelectorAll(".star-btn").forEach((b) => {
            b.classList.toggle("active", Number(b.dataset.star) <= selectedRating);
            b.setAttribute("aria-pressed", String(Number(b.dataset.star) === selectedRating));
          });
        };
      });

      // Yorum gönderme
      document.getElementById("reviewSubmitForm").onsubmit = (e) => {
        e.preventDefault();
        try {
          const text = document.getElementById("reviewTextInput").value;
          window.AppStore.addReview(p.id, { rating: selectedRating, text });
          this.openPlaceModal(p.id, true);
          this.renderPlaces();
          showToast(t("toastReviewAdded"));
        } catch (err) {
          showToast("⚠️ " + err.message);
          if (!window.AppStore.getCurrentUser()) this.openAuthModal();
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
          if (currentModalPlaceId === p.id) this.openPlaceModal(p.id);
          this.renderPlaces();
          this.renderHeroStats();
          showToast(t("toastPhotoAdded"));
        } catch (err) {
          showToast("⚠️ " + err.message);
          if (!window.AppStore.getCurrentUser()) this.openAuthModal();
        }
      };
    },

    closePlaceModal: function () {
      if (!currentModalPlaceId) return;
      currentModalPlaceId = null;
      hideModal("placeModalBackdrop");
      window.AppMain.placeClosed();
    },

    reactReview: function (placeId, reviewId, type) {
      window.AppStore.toggleReaction(placeId, reviewId, type);
      keepFocus(() => this.openPlaceModal(placeId));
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
      const content = document.getElementById("photoModalContent");

      content.innerHTML = `
        <button type="button" class="modal-close" data-fk="modal-close" aria-label="${t("closeLabel")}" onclick="window.AppUI.closePhotoModal()">✕</button>
        <div style="margin-bottom:0.65rem;">
          <span class="badge badge-district">${escapeHtml(place?.name || "")}</span>
        </div>
        <img class="photo-modal-img" src="${escapeHtml(ph.dataUrl)}" alt="${escapeHtml(ph.caption)}" />
        <div class="info-box" style="margin-bottom:0.85rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;">
            <strong>${escapeHtml(ph.avatar)} ${escapeHtml(ph.author)}</strong>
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
              <button type="button" class="score-pill-btn ${n === userVote ? "active" : ""}" data-fk="score:${n}" aria-pressed="${n === userVote}" aria-label="${t("scoreLabel", { n })}" onclick="window.AppUI.ratePhoto(${jsArg(placeId)}, ${jsArg(photoId)}, ${n})">${n}</button>
            `).join("")}
          </div>
        </div>
      `;

      showModal("photoModalBackdrop", () => this.closePhotoModal());
    },

    ratePhoto: function (placeId, photoId, score) {
      try {
        window.AppStore.ratePhoto(placeId, photoId, score);
        keepFocus(() => {
          this.openPhotoModal(placeId, photoId);
          if (currentModalPlaceId === placeId) this.openPlaceModal(placeId);
          this.renderAlbum();
        });
        showToast(window.AppI18n.t("toastPhotoRated", { n: score }));
      } catch (err) {
        showToast("⚠️ " + err.message);
        this.openAuthModal();
      }
    },

    closePhotoModal: function () {
      hideModal("photoModalBackdrop");
    },

    openAuthModal: function () {
      const t = (k, v) => window.AppI18n.t(k, v);
      const content = document.getElementById("authModalContent");
      const current = window.AppStore.getCurrentUser();
      const users = window.AppStore.getAllUsers();
      const avatars = ["🧭", "📸", "⛴️", "🕌", "🎨", "🍽️", "🌿", "📚"];

      content.innerHTML = `
        <button type="button" class="modal-close" data-fk="modal-close" aria-label="${t("closeLabel")}" onclick="window.AppUI.closeAuthModal()">✕</button>
        <h2 id="authModalTitle" style="margin-bottom:0.35rem;">${t("authTitle")}</h2>
        <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:0.9rem;">
          ${t("authDesc")}
        </p>

        ${current ? `
          <div class="info-box" style="margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap;">
            <div>
              <strong>${t("activeAccount")}</strong>
              ${escapeHtml(current.avatar)} ${escapeHtml(current.name)}
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="logoutBtn">${t("logoutBtn")}</button>
          </div>
        ` : ""}

        ${users.length ? `
          <div style="margin-bottom:0.9rem;">
            <strong style="font-size:0.8rem;display:block;margin-bottom:0.45rem;">${t("quickSwitchLabel")}</strong>
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
              ${users.map((u) => `
                <button type="button" class="chip ${current?.id === u.id ? "active" : ""}" aria-pressed="${current?.id === u.id}" onclick="window.AppUI.switchUser(${jsArg(u.id)})">
                  ${escapeHtml(u.avatar)} ${escapeHtml(u.name)}
                </button>
              `).join("")}
            </div>
          </div>
        ` : ""}

        <form class="auth-form" id="registerForm">
          <h3 style="font-size:1rem;">${t("newProfileTitle")}</h3>
          <label class="field-label">${t("regName")}
            <input type="text" id="regName" maxlength="40" autocomplete="nickname" required />
          </label>
          <label class="field-label">${t("regBio")}
            <input type="text" id="regBio" maxlength="160" />
          </label>
          <div role="group" aria-labelledby="avatarPickerLabel">
            <span class="field-label" id="avatarPickerLabel">${t("pickAvatar")}</span>
            <div style="display:flex;flex-wrap:wrap;gap:0.35rem;margin-top:0.3rem;" id="avatarPicker">
              ${avatars.map((av, idx) => `<button type="button" class="chip ${idx === 0 ? "active" : ""}" aria-pressed="${idx === 0}" data-av="${av}">${av}</button>`).join("")}
            </div>
          </div>
          <button type="submit" class="btn btn-primary">${t("createProfileBtn")}</button>
          ${current ? "" : `<small style="color:var(--text-muted);">${t("guestTransferNote")}</small>`}
        </form>
      `;

      showModal("authModalBackdrop", () => this.closeAuthModal());

      let chosenAvatar = avatars[0];
      const avatarBtns = content.querySelectorAll("#avatarPicker .chip");
      avatarBtns.forEach((btn) => {
        btn.onclick = () => {
          chosenAvatar = btn.dataset.av;
          avatarBtns.forEach((b) => setPressed(b, b === btn));
        };
      });

      const logoutBtn = document.getElementById("logoutBtn");
      if (logoutBtn) {
        logoutBtn.onclick = () => {
          window.AppStore.logout();
          this.refreshAll();
          this.closeAuthModal();
          showToast(t("toastGuest"));
        };
      }

      document.getElementById("registerForm").onsubmit = (e) => {
        e.preventDefault();
        try {
          const user = window.AppStore.createProfile({
            name: document.getElementById("regName").value,
            bio: document.getElementById("regBio").value,
            avatar: chosenAvatar
          });
          this.refreshAll();
          this.closeAuthModal();
          showToast(t("toastWelcome", { name: user.name }));
        } catch (err) {
          showToast("⚠️ " + err.message);
        }
      };
    },

    switchUser: function (uid) {
      window.AppStore.switchUser(uid);
      this.refreshAll();
      this.closeAuthModal();
      showToast(window.AppI18n.t("toastProfileSwitched"));
    },

    closeAuthModal: function () {
      hideModal("authModalBackdrop");
    },

    setAlbumFilter: function (mode) {
      filterState.albumFilter = mode;
      keepFocus(() => this.renderAlbum());
    },

    deleteAlbumPhoto: function (placeId, photoId) {
      window.AppStore.deletePhoto(placeId, photoId);
      this.renderAlbum();
      this.renderPlaces();
      this.renderHeroStats();
      showToast(window.AppI18n.t("toastPhotoDeleted"));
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
        .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.district)})</option>`)
        .join("");

      const leaders = window.AppStore.getPhotoLeaderboard(3).filter((ph) => ph.ratingCount);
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
              <strong>${t("albumLeadersTitle")}</strong>
            </div>
            <div class="leaderboard-grid">
              ${leaders.map((ph, idx) => {
                const rawPl = window.ISTANBUL_PLACES.find((x) => x.id === ph.placeId);
                const place = rawPl ? window.AppI18n.tPlace(rawPl) : null;
                return `
                  <div class="leaderboard-card" role="button" tabindex="0" data-fk="leader:${escapeHtml(ph.id)}" onclick="window.AppUI.openPhotoModal(${jsArg(ph.placeId)}, ${jsArg(ph.id)})">
                    <img class="leaderboard-thumb" src="${escapeHtml(ph.dataUrl)}" alt="${escapeHtml(ph.caption)}" />
                    <div style="min-width:0;">
                      <div style="font-size:0.76rem;font-weight:800;color:var(--bosphorus);">${medals[idx] || ""} ⭐ ${ph.avgScore ? ph.avgScore.toFixed(1) : "0.0"} / 10</div>
                      <div style="font-weight:700;font-size:0.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(place?.name || "")}</div>
                      <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(ph.avatar)} ${escapeHtml(ph.author)} (${Number(ph.ratingCount) || 0})</div>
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
            <select id="albumPlaceSelect" aria-label="${t("albumPlaceLabel")}" required style="padding:0.55rem 0.75rem;border-radius:10px;border:1px solid var(--border);background:var(--bg);color:var(--text);">
              ${placeOptions}
            </select>
            <input type="file" id="albumFileInput" aria-label="${t("photoFileLabel")}" accept="image/*" required />
          </div>
          <div style="display:flex;gap:0.65rem;flex-wrap:wrap;align-items:center;">
            <input type="text" id="albumCaptionInput" aria-label="${t("photoCaptionLabel")}" placeholder="${t("albumCaptionPlaceholder")}" style="flex:1;min-width:220px;" />
            <button type="submit" class="btn btn-gold btn-sm">${t("albumAddBtn")}</button>
          </div>
        </form>

        <div class="events-toolbar" style="margin-bottom:1rem;">
          <div class="chip-scroll">
            <button class="chip ${filterState.albumFilter === "mine" ? "active" : ""}" data-fk="album:mine" aria-pressed="${filterState.albumFilter === "mine"}" onclick="window.AppUI.setAlbumFilter('mine')">
              ${t("myPhotosTab")} (${myPhotos.length})
            </button>
            <button class="chip ${filterState.albumFilter === "all" ? "active" : ""}" data-fk="album:all" aria-pressed="${filterState.albumFilter === "all"}" onclick="window.AppUI.setAlbumFilter('all')">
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
                <div class="album-img-wrap" role="button" tabindex="0" data-fk="album-photo:${escapeHtml(ph.id)}" onclick="window.AppUI.openPhotoModal(${jsArg(ph.placeId)}, ${jsArg(ph.id)})">
                  <span class="photo-rating-pill">${phRating ? `⭐ ${phRating}/10 (${Number(ph.ratingCount)})` : t("scoreGiveBtn")}</span>
                  <img src="${escapeHtml(ph.dataUrl)}" alt="${escapeHtml(ph.caption)}" />
                </div>
                <div class="album-card-body">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                    <span class="badge badge-district">${escapeHtml(place?.district || "İstanbul")}</span>
                    <span style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(ph.date)}</span>
                  </div>
                  <h4 style="margin:0.35rem 0 0.2rem;"><button type="button" class="link-btn" data-fk="album-place:${escapeHtml(ph.id)}" onclick="window.AppUI.openPlaceModal(${jsArg(ph.placeId)})">${escapeHtml(place?.name || ph.placeId)}</button></h4>
                  <p style="font-size:0.83rem;color:var(--text-muted);margin-bottom:0.5rem;">${escapeHtml(ph.caption)}</p>
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;">
                    <span>${escapeHtml(ph.avatar)} ${escapeHtml(ph.author)}</span>
                    ${canDelete ? `<button class="btn btn-ghost btn-sm" style="padding:2px 8px;font-size:0.74rem;" aria-label="${t("deleteBtn")}: ${escapeHtml(ph.caption)}" onclick="window.AppUI.deleteAlbumPhoto(${jsArg(ph.placeId)}, ${jsArg(ph.id)})">${t("deleteBtn")}</button>` : ""}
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
            showToast(t("toastPhotoAdded"));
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
