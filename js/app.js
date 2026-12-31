// İstanbul Keşif Rehberi — Ana Uygulama Başlatıcısı

(function () {
  // Adres çubuğu: #map, #events ... sekmeleri; #place/<id> mekan detayını açar.
  const TABS = ["explore", "map", "events", "routes", "kit", "album", "journal"];
  let currentTab = null;

  function parseHash() {
    let hash = "";
    try {
      hash = decodeURIComponent(location.hash.slice(1));
    } catch {
      // Bozuk adres: ana sekmeye dön
    }
    if (hash.startsWith("place/")) {
      const id = hash.slice("place/".length);
      if (window.ISTANBUL_PLACES.some((p) => p.id === id)) return { placeId: id };
    }
    return { tab: TABS.includes(hash) ? hash : "explore" };
  }

  function pushHash(hash) {
    if (location.hash !== hash) history.pushState({ inApp: true }, "", hash);
  }

  function showTab(tabName) {
    if (tabName === currentTab) return;
    currentTab = tabName;
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
    document.querySelectorAll(".nav-btn, .mobile-nav-btn, #cityKitBtn").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    window.scrollTo({ top: 0, behavior: "instant" });

    if (tabName === "map") {
      window.IstanbulMap.init();
      window.IstanbulMap.invalidateSize();
      window.IstanbulMap.refresh();
    } else if (tabName === "album") {
      window.AppUI.renderAlbum();
    } else if (tabName === "journal") {
      window.AppUI.renderJournal();
    }
  }

  function switchTab(tabName) {
    if (tabName === currentTab) window.scrollTo({ top: 0, behavior: "instant" });
    showTab(tabName);
    pushHash(`#${tabName}`);
  }

  // Geri / ileri tuşu veya elle değiştirilen adres
  function applyRoute() {
    const route = parseHash();
    if (route.placeId) {
      if (!currentTab) showTab("explore");
      window.AppUI.openPlaceModal(route.placeId);
    } else {
      window.AppUI.closeAllModals();
      showTab(route.tab);
    }
  }

  function placeOpened(placeId) {
    if (parseHash().placeId !== placeId) pushHash(`#place/${encodeURIComponent(placeId)}`);
  }

  function placeClosed() {
    if (!parseHash().placeId) return;
    if (history.state?.inApp) history.back();
    else history.replaceState(null, "", `#${currentTab}`);
  }

  window.AppMain = { switchTab, placeOpened, placeClosed };

  document.addEventListener("DOMContentLoaded", () => {
    const { setPressed } = window.AppUI;
    document
      .querySelectorAll(".toggle-chip, .mpill, .ms-tab, .layer-btn, #toggleRegionsBtn, #eventFilterBar .chip")
      .forEach((btn) => setPressed(btn, btn.classList.contains("active")));

    // Tema ve dil uygula
    window.AppUI.syncThemeUI();
    if (window.AppI18n) window.AppI18n.applyStaticTranslations();

    // Filtre çubukları ve başlangıç renderları
    window.AppUI.renderFilterBars();
    window.AppUI.refreshAll();

    applyRoute();
    window.addEventListener("popstate", applyRoute);

    // Tab geçişleri
    document.querySelectorAll(".nav-btn, .mobile-nav-btn, #cityKitBtn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.getElementById("brandHome").addEventListener("click", () => switchTab("explore"));

    // Dil Değiştirici (TR / EN)
    const langBtn = document.getElementById("langToggleBtn");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        window.AppStore.toggleLang();
        if (window.AppI18n) window.AppI18n.applyStaticTranslations();
        window.AppUI.renderFilterBars();
        window.AppUI.refreshAll();
        window.AppUI.showToast(window.AppI18n.t("toastLang"));
      });
    }

    // Boğaz Gecesi (Tema Değiştirici)
    document.getElementById("themeToggleBtn").addEventListener("click", () => {
      const next = window.AppStore.toggleTheme();
      window.AppUI.syncThemeUI();
      window.AppUI.showToast(window.AppI18n.t(next === "dark" ? "toastThemeDark" : "toastThemeLight"));
    });

    // Profil modalı
    document.getElementById("authTriggerBtn").addEventListener("click", () => {
      window.AppUI.openAuthModal();
    });

    // Arama
    const searchInput = document.getElementById("searchInput");
    const clearSearchBtn = document.getElementById("clearSearchBtn");
    searchInput.addEventListener("input", () => {
      window.AppUI.filterState.search = searchInput.value;
      clearSearchBtn.classList.toggle("hidden", !searchInput.value);
      window.AppUI.renderPlaces();
    });
    clearSearchBtn.addEventListener("click", () => {
      searchInput.value = "";
      window.AppUI.filterState.search = "";
      clearSearchBtn.classList.add("hidden");
      searchInput.focus();
      window.AppUI.renderPlaces();
    });

    // Hızlı filtreler
    const freeBtn = document.getElementById("filterFreeBtn");
    const muzeBtn = document.getElementById("filterMuzekartBtn");
    const unvisBtn = document.getElementById("filterUnvisitedBtn");

    freeBtn.addEventListener("click", () => {
      window.AppUI.filterState.onlyFree = !window.AppUI.filterState.onlyFree;
      setPressed(freeBtn, window.AppUI.filterState.onlyFree);
      window.AppUI.renderPlaces();
    });

    muzeBtn.addEventListener("click", () => {
      window.AppUI.filterState.onlyMuzekart = !window.AppUI.filterState.onlyMuzekart;
      setPressed(muzeBtn, window.AppUI.filterState.onlyMuzekart);
      window.AppUI.renderPlaces();
    });

    unvisBtn.addEventListener("click", () => {
      window.AppUI.filterState.onlyUnvisited = !window.AppUI.filterState.onlyUnvisited;
      setPressed(unvisBtn, window.AppUI.filterState.onlyUnvisited);
      window.AppUI.renderPlaces();
    });

    // Sıralama
    document.getElementById("sortSelect").addEventListener("change", (e) => {
      window.AppUI.filterState.sort = e.target.value;
      window.AppUI.renderPlaces();
    });

    // Harita filtreleri & profesyonel kontrol çubuğu
    document.getElementById("mapDistrictFilter").addEventListener("change", (e) => {
      const val = e.target.value;
      window.IstanbulMap.refresh();
      if (val === "all") {
        window.IstanbulMap.resetView();
      } else {
        window.IstanbulMap.focusDistrict(val);
      }
    });
    document.getElementById("mapCategoryFilter").addEventListener("change", () => window.IstanbulMap.refresh());

    const mapSearchInput = document.getElementById("mapSearchInput");
    const clearMapSearchBtn = document.getElementById("clearMapSearchBtn");
    mapSearchInput.addEventListener("input", () => {
      clearMapSearchBtn.classList.toggle("hidden", !mapSearchInput.value);
      window.IstanbulMap.refresh();
    });
    clearMapSearchBtn.addEventListener("click", () => {
      mapSearchInput.value = "";
      clearMapSearchBtn.classList.add("hidden");
      mapSearchInput.focus();
      window.IstanbulMap.refresh();
    });

    // Harita hızlı filtre hapları
    const mapFreeBtn = document.getElementById("mapFreeBtn");
    const mapMuzeBtn = document.getElementById("mapMuzeBtn");
    const mapVisitedBtn = document.getElementById("mapVisitedBtn");

    mapFreeBtn.addEventListener("click", () => {
      window.IstanbulMap.filters.onlyFree = !window.IstanbulMap.filters.onlyFree;
      setPressed(mapFreeBtn, window.IstanbulMap.filters.onlyFree);
      window.IstanbulMap.refresh();
    });
    mapMuzeBtn.addEventListener("click", () => {
      window.IstanbulMap.filters.onlyMuzekart = !window.IstanbulMap.filters.onlyMuzekart;
      setPressed(mapMuzeBtn, window.IstanbulMap.filters.onlyMuzekart);
      window.IstanbulMap.refresh();
    });
    mapVisitedBtn.addEventListener("click", () => {
      window.IstanbulMap.filters.onlyVisited = !window.IstanbulMap.filters.onlyVisited;
      setPressed(mapVisitedBtn, window.IstanbulMap.filters.onlyVisited);
      window.IstanbulMap.refresh();
    });

    // Kenar çubuğu sekmeleri (Mekanlar / 39 İlçe) & ilçe arama
    document.querySelectorAll(".ms-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".ms-tab").forEach((b) => setPressed(b, b === btn));
        const tab = btn.dataset.mstab;
        document.getElementById("mapPlacesPanel").classList.toggle("hidden", tab !== "places");
        document.getElementById("mapDistrictsPanel").classList.toggle("hidden", tab !== "districts");
      });
    });
    document.getElementById("mapDistrictSearch").addEventListener("input", () => {
      window.AppUI.renderDistrictProgressSidebar();
    });

    // Harita alt katman seçici (Sokak / Sade / Uydu)
    document.querySelectorAll(".layer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".layer-btn").forEach((b) => setPressed(b, b === btn));
        window.IstanbulMap.setBasemap(btn.dataset.layer);
      });
    });

    document.getElementById("clearRouteBtn").addEventListener("click", () => {
      window.IstanbulMap.clearRoute();
    });
    document.getElementById("locateMeBtn").addEventListener("click", () => window.IstanbulMap.locateUser());
    document.getElementById("resetMapViewBtn").addEventListener("click", () => window.IstanbulMap.resetView());
    const toggleRegBtn = document.getElementById("toggleRegionsBtn");
    toggleRegBtn.addEventListener("click", () => {
      const on = window.IstanbulMap.toggleRegions();
      setPressed(toggleRegBtn, on);
      window.AppUI.showToast(window.AppI18n.t(on ? "toastRegionsOn" : "toastRegionsOff"));
    });

    // Etkinlik filtreleri
    document.getElementById("eventFilterBar").querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.AppUI.filterState.eventFilter = btn.dataset.evfilter;
        document.getElementById("eventFilterBar").querySelectorAll(".chip").forEach((b) => setPressed(b, b === btn));
        window.AppUI.renderEvents();
      });
    });

    // Modal dışına tıklayınca kapat
    document.getElementById("placeModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "placeModalBackdrop") window.AppUI.closePlaceModal();
    });
    document.getElementById("authModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "authModalBackdrop") window.AppUI.closeAuthModal();
    });
    document.getElementById("photoModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "photoModalBackdrop") window.AppUI.closePhotoModal();
    });
  });
})();
