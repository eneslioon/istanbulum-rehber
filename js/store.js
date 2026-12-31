// Yerel Profil, Yorum, Puan, Fotoğraf ve "Gezdim" İlerleme Deposu
// Sunucu yoktur: her şey yalnızca bu tarayıcının localStorage alanında tutulur.

(function () {
  const STORAGE_KEY = "istanbulum_community_v2";

  // Eski sürümün hazır gelen demo hesabı (yalnızca eski kayıtları temizlemek için)
  const LEGACY_DEMO_ID = "demo-kasif";
  const LEGACY_DEMO_VISITED = ["fatih-ayasofya", "karakoy-salt-galata", "kadikoy-moda-sahili"];
  const LEGACY_DEMO_EVENTS = ["ev-pera-uzun-cuma"];
  const LEGACY_DEMO_EMAIL = "kasif@istanbulum.app";
  const LEGACY_DEFAULT_BIO = "İstanbul'u adım adım keşfeden Pro Kaşif.";

  function getDefaultState() {
    return {
      theme: "light",
      lang: "tr",
      currentUser: null,
      users: [],
      visitedByUser: {},
      savedEventsByUser: {},
      reviewsByPlace: {},
      photosByPlace: {},
      userReactions: {},
      photoVotesByUser: {}
    };
  }

  function sameItems(a, b) {
    return a.length === b.length && a.every((x) => b.includes(x));
  }

  // Eski kayıtlardan şifreleri, ödül alanlarını ve hazır (sahte) içeriği siler.
  // Kullanıcının kendi eklediği her şey korunur.
  function cleanLegacyState(saved) {
    const isObject = (x) => x && typeof x === "object" && !Array.isArray(x);
    const next = { ...getDefaultState(), ...saved };
    next.users = Array.isArray(next.users) ? next.users.filter(isObject) : [];
    ["visitedByUser", "savedEventsByUser", "reviewsByPlace", "photosByPlace"].forEach((key) => {
      if (!isObject(next[key])) next[key] = {};
      next[key] = Object.fromEntries(Object.entries(next[key]).filter(([, list]) => Array.isArray(list)));
    });
    ["userReactions", "photoVotesByUser"].forEach((key) => {
      if (!isObject(next[key])) next[key] = {};
      next[key] = Object.fromEntries(Object.entries(next[key]).filter(([k]) => !k.includes(":seed-")));
    });
    ["reviewsByPlace", "photosByPlace"].forEach((key) => {
      const kept = Object.entries(next[key])
        .map(([placeId, list]) => [placeId, list.filter((x) => isObject(x) && !String(x.id).startsWith("seed-"))])
        .filter(([, list]) => list.length);
      next[key] = Object.fromEntries(kept);
    });

    const cleanUser = (user) => {
      const { password, prizeOptIn, membershipTier, ...rest } = user;
      if (rest.email === LEGACY_DEMO_EMAIL) delete rest.email;
      if (rest.bio === LEGACY_DEFAULT_BIO) rest.bio = "";
      return rest;
    };
    const activeId = isObject(next.currentUser) ? next.currentUser.id : null;
    if (activeId && !next.users.some((u) => u.id === activeId)) next.users.push(next.currentUser);
    next.users = next.users.map(cleanUser);

    // Demo hesap hiç kullanılmadıysa kaldırılır; kullanıldıysa sıradan bir yerel profil olarak kalır.
    const authored = [...Object.values(next.reviewsByPlace), ...Object.values(next.photosByPlace)].flat();
    const demoUntouched =
      sameItems(next.visitedByUser[LEGACY_DEMO_ID] || [], LEGACY_DEMO_VISITED) &&
      sameItems(next.savedEventsByUser[LEGACY_DEMO_ID] || [], LEGACY_DEMO_EVENTS) &&
      !authored.some((x) => x.userId === LEGACY_DEMO_ID);
    if (demoUntouched) {
      next.users = next.users.filter((u) => u.id !== LEGACY_DEMO_ID);
      delete next.visitedByUser[LEGACY_DEMO_ID];
      delete next.savedEventsByUser[LEGACY_DEMO_ID];
    }

    next.currentUser = next.users.find((u) => u.id === activeId) || null;
    return next;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      const cleaned = cleanLegacyState(JSON.parse(raw));
      const json = JSON.stringify(cleaned);
      if (json !== raw) localStorage.setItem(STORAGE_KEY, json);
      return cleaned;
    } catch (err) {
      console.warn("Kayıtlı veriler okunamadı:", err);
      return getDefaultState();
    }
  }

  let state = loadState();

  const msg = (key) => window.AppI18n.t(key);

  function writeState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.warn("Depolama limiti uyarısı:", err);
      return false;
    }
  }

  function saveState() {
    const ok = writeState();
    if (!ok) window.AppUI.showToast(msg("errStorageFull"));
    return ok;
  }

  function getUserId() {
    return state.currentUser ? state.currentUser.id : "guest";
  }

  window.AppStore = {
    getState: () => state,

    getTheme: () => state.theme,
    toggleTheme: () => {
      state.theme = state.theme === "light" ? "dark" : "light";
      saveState();
      return state.theme;
    },

    getLang: () => state.lang || "tr",
    toggleLang: () => {
      state.lang = (state.lang || "tr") === "tr" ? "en" : "tr";
      saveState();
      return state.lang;
    },

    getCurrentUser: () => state.currentUser,
    getAllUsers: () => state.users,

    // Şifre istemez: profil yalnızca bu cihazdaki verileri ayırmaya yarar.
    createProfile: ({ name, avatar, bio }) => {
      const cleanName = (name || "").trim();
      if (!cleanName) throw new Error(msg("errNameRequired"));
      const id = "user-" + Date.now();
      const newUser = {
        id,
        name: cleanName,
        joinedAt: new Date().toISOString().slice(0, 10),
        avatar: avatar || "🧭",
        bio: (bio || "").trim()
      };
      state.users.push(newUser);
      state.currentUser = newUser;
      // Misafirken işaretlenenler yeni profile taşınır
      state.visitedByUser[id] = state.visitedByUser.guest || [];
      state.savedEventsByUser[id] = state.savedEventsByUser.guest || [];
      delete state.visitedByUser.guest;
      delete state.savedEventsByUser.guest;
      saveState();
      return newUser;
    },

    switchUser: (userId) => {
      const found = state.users.find((u) => u.id === userId);
      if (found) {
        state.currentUser = found;
        saveState();
      }
      return found;
    },

    logout: () => {
      state.currentUser = null;
      saveState();
    },

    getVisitedIds: () => {
      const uid = getUserId();
      return state.visitedByUser[uid] || [];
    },

    isVisited: (placeId) => {
      const uid = getUserId();
      return (state.visitedByUser[uid] || []).includes(placeId);
    },

    toggleVisited: (placeId) => {
      const uid = getUserId();
      if (!state.visitedByUser[uid]) state.visitedByUser[uid] = [];
      const idx = state.visitedByUser[uid].indexOf(placeId);
      let nowVisited = false;
      if (idx === -1) {
        state.visitedByUser[uid].push(placeId);
        nowVisited = true;
      } else {
        state.visitedByUser[uid].splice(idx, 1);
      }
      saveState();
      return nowVisited;
    },

    getSavedEvents: () => {
      const uid = getUserId();
      return state.savedEventsByUser[uid] || [];
    },

    toggleSavedEvent: (eventId) => {
      const uid = getUserId();
      if (!state.savedEventsByUser[uid]) state.savedEventsByUser[uid] = [];
      const idx = state.savedEventsByUser[uid].indexOf(eventId);
      let saved = false;
      if (idx === -1) {
        state.savedEventsByUser[uid].push(eventId);
        saved = true;
      } else {
        state.savedEventsByUser[uid].splice(idx, 1);
      }
      saveState();
      return saved;
    },

    getReviews: (placeId) => state.reviewsByPlace[placeId] || [],

    getPlaceCommunityRating: (placeId) => {
      const list = state.reviewsByPlace[placeId] || [];
      if (!list.length) return null;
      const sum = list.reduce((acc, r) => acc + r.rating, 0);
      return (sum / list.length).toFixed(1);
    },

    addReview: (placeId, { rating, text }) => {
      if (!state.currentUser) throw new Error(msg("errProfileForReview"));
      const cleanText = (text || "").trim();
      if (!cleanText) throw new Error(msg("errReviewEmpty"));
      if (!state.reviewsByPlace[placeId]) state.reviewsByPlace[placeId] = [];
      const review = {
        id: "rev-" + Date.now(),
        userId: state.currentUser.id,
        author: state.currentUser.name,
        avatar: state.currentUser.avatar,
        rating: Number(rating) || 5,
        text: cleanText,
        date: new Date().toISOString().slice(0, 10),
        likes: 0,
        dislikes: 0,
        hearts: 0
      };
      state.reviewsByPlace[placeId].unshift(review);
      if (!writeState()) {
        state.reviewsByPlace[placeId].shift();
        throw new Error(msg("errReviewNotSaved"));
      }
      return review;
    },

    getUserReaction: (reviewId) => {
      const uid = getUserId();
      return state.userReactions[`${uid}:${reviewId}`] || { like: false, dislike: false, heart: false };
    },

    toggleReaction: (placeId, reviewId, type) => {
      const uid = getUserId();
      const key = `${uid}:${reviewId}`;
      const list = state.reviewsByPlace[placeId] || [];
      const target = list.find((r) => r.id === reviewId);
      if (!target) return;

      if (!state.userReactions[key]) {
        state.userReactions[key] = { like: false, dislike: false, heart: false };
      }
      const rec = state.userReactions[key];

      if (type === "like") {
        if (rec.like) {
          rec.like = false;
          target.likes = Math.max(0, (target.likes || 0) - 1);
        } else {
          rec.like = true;
          target.likes = (target.likes || 0) + 1;
          if (rec.dislike) {
            rec.dislike = false;
            target.dislikes = Math.max(0, (target.dislikes || 0) - 1);
          }
        }
      } else if (type === "dislike") {
        if (rec.dislike) {
          rec.dislike = false;
          target.dislikes = Math.max(0, (target.dislikes || 0) - 1);
        } else {
          rec.dislike = true;
          target.dislikes = (target.dislikes || 0) + 1;
          if (rec.like) {
            rec.like = false;
            target.likes = Math.max(0, (target.likes || 0) - 1);
          }
        }
      } else if (type === "heart") {
        if (rec.heart) {
          rec.heart = false;
          target.hearts = Math.max(0, (target.hearts || 0) - 1);
        } else {
          rec.heart = true;
          target.hearts = (target.hearts || 0) + 1;
        }
      }
      saveState();
    },

    getPhotos: (placeId) => state.photosByPlace[placeId] || [],

    getAllPhotosWithPlace: () => {
      const list = [];
      Object.entries(state.photosByPlace).forEach(([placeId, arr]) => {
        arr.forEach((ph) => {
          list.push({ ...ph, placeId });
        });
      });
      return list;
    },

    getAllUserPhotosCount: () => {
      return Object.values(state.photosByPlace).reduce((sum, arr) => sum + arr.length, 0);
    },

    addPhoto: (placeId, { dataUrl, caption }) => {
      if (!state.currentUser) throw new Error(msg("errProfileForPhoto"));
      if (!state.photosByPlace[placeId]) state.photosByPlace[placeId] = [];
      const photo = {
        id: "ph-" + Date.now(),
        userId: state.currentUser.id,
        author: state.currentUser.name,
        avatar: state.currentUser.avatar,
        dataUrl,
        caption: (caption || "").trim() || msg("defaultCaption"),
        date: new Date().toISOString().slice(0, 10),
        ratingSum: 0,
        ratingCount: 0
      };
      state.photosByPlace[placeId].unshift(photo);
      // Yer kalmadıysa fotoğrafı eklenmiş gibi gösterme: geri al ve kullanıcıya söyle
      if (!writeState()) {
        state.photosByPlace[placeId].shift();
        throw new Error(msg("errPhotoNotSaved"));
      }
      return photo;
    },

    deletePhoto: (placeId, photoId) => {
      const list = state.photosByPlace[placeId];
      if (!list) return;
      state.photosByPlace[placeId] = list.filter((x) => x.id !== photoId);
      saveState();
    },

    getPhotoRating: (photo) => {
      if (!photo || !photo.ratingCount) return null;
      return (photo.ratingSum / photo.ratingCount).toFixed(1);
    },

    getUserPhotoVote: (photoId) => {
      const uid = getUserId();
      return state.photoVotesByUser[`${uid}:${photoId}`] || 0;
    },

    getPhotoLeaderboard: (limit = 3) => {
      const all = [];
      Object.entries(state.photosByPlace).forEach(([placeId, arr]) => {
        arr.forEach((ph) => {
          const avg = ph.ratingCount ? ph.ratingSum / ph.ratingCount : 0;
          all.push({ ...ph, placeId, avgScore: avg });
        });
      });
      all.sort((a, b) => (b.avgScore - a.avgScore) || ((b.ratingCount || 0) - (a.ratingCount || 0)));
      return all.slice(0, limit);
    },

    ratePhoto: (placeId, photoId, score) => {
      if (!state.currentUser) throw new Error(msg("errProfileForRating"));
      const list = state.photosByPlace[placeId] || [];
      const ph = list.find((x) => x.id === photoId);
      if (!ph) return;
      const uid = getUserId();
      const key = `${uid}:${photoId}`;
      const prev = state.photoVotesByUser[key] || 0;
      const val = Math.min(10, Math.max(1, Number(score)));

      if (prev > 0) {
        ph.ratingSum = (ph.ratingSum || 0) - prev + val;
      } else {
        ph.ratingSum = (ph.ratingSum || 0) + val;
        ph.ratingCount = (ph.ratingCount || 0) + 1;
      }
      state.photoVotesByUser[key] = val;
      saveState();
      return ph;
    },

    getDistrictProgress: (districtId) => {
      const visited = new Set(window.AppStore.getVisitedIds());
      const districtPlaces = window.ISTANBUL_PLACES.filter((p) => p.district === districtId);
      const count = districtPlaces.filter((p) => visited.has(p.id)).length;
      const total = districtPlaces.length;
      const pct = total ? Math.round((count / total) * 100) : 0;
      return { count, total, pct };
    },

    getAchievements: () => {
      const visitedIds = new Set(window.AppStore.getVisitedIds());
      const visitedPlaces = window.ISTANBUL_PLACES.filter((p) => visitedIds.has(p.id));
      const user = state.currentUser;
      const userPhotos = user
        ? Object.values(state.photosByPlace).flat().filter((ph) => ph.userId === user.id || ph.author === user.name).length
        : 0;
      const fatihCount = window.AppStore.getDistrictProgress("Fatih").count;
      const bosphorusCount = visitedPlaces.filter((p) => ["Beşiktaş", "Sarıyer", "Beykoz"].includes(p.district)).length;
      const anadoluCount = visitedPlaces.filter((p) => p.district === "Kadıköy" || p.district === "Üsküdar").length;
      const islandsCount = visitedPlaces.filter((p) => p.district === "Adalar").length;
      const museumCount = visitedPlaces.filter((p) => p.category === "Müze & Saray").length;
      const mosqueCount = visitedPlaces.filter((p) => p.category === "Cami & Tarihi Yapı").length;
      const natureCount = visitedPlaces.filter((p) => p.category === "Doğa & Park").length;
      const libraryCount = visitedPlaces.filter((p) => p.category === "Kütüphane").length;
      const foodCount = visitedPlaces.filter((p) => p.category === "Meşhur Lezzet").length;
      const distinctDistricts = new Set(visitedPlaces.map((p) => p.district)).size;
      const vLen = visitedPlaces.length;

      const en = (state.lang || "tr") === "en";
      return [
        { id: "first", title: en ? "🧭 First Steps" : "🧭 İlk Adım", desc: en ? "Visit at least 3 places" : "En az 3 mekan gez", howTo: en ? "Mark at least 3 different places as 'Visited' from Explore or Map." : "Keşfet veya Harita sekmesinden en az 3 farklı mekanı 'Gezdim' olarak işaretle.", current: Math.min(vLen, 3), target: 3, actionTab: "explore", unlocked: vLen >= 3 },
        { id: "five", title: en ? "🌿 City Explorer" : "🌿 Şehir Kaşifi", desc: en ? "Visit 15 places" : "15 farklı mekan gez", howTo: en ? "Mark 15 different places across Istanbul as 'Visited'." : "İstanbul genelinde toplam 15 farklı mekanı 'Gezdim' olarak işaretle.", current: Math.min(vLen, 15), target: 15, actionTab: "explore", unlocked: vLen >= 15 },
        { id: "fifteen", title: en ? "🗺️ Istanbul Traveler" : "🗺️ İstanbul Gezgini", desc: en ? "Visit 35 places" : "35 farklı mekan gez", howTo: en ? "Explore and mark 35 places across different neighborhoods." : "Şehrin farklı köşelerinden toplam 35 mekanı gezerek işaretle.", current: Math.min(vLen, 35), target: 35, actionTab: "explore", unlocked: vLen >= 35 },
        { id: "thirty", title: en ? "🏅 Master of Quarters" : "🏅 Semtlerin Efendisi", desc: en ? "Visit 75 places" : "75 farklı mekan gez", howTo: en ? "Discover 75 places and add them to your Visited list." : "Toplam 75 mekanı keşfedip 'Gezdim' listene ekle.", current: Math.min(vLen, 75), target: 75, actionTab: "explore", unlocked: vLen >= 75 },
        { id: "fifty", title: en ? "👑 Istanbul Legend" : "👑 İstanbul Duayeni", desc: en ? "Visit 150 places" : "150 farklı mekan gez", howTo: en ? "Visit 150 places to earn the true Istanbul Legend title." : "Toplam 150 mekanı gezerek gerçek bir İstanbul duayeni unvanını kazan.", current: Math.min(vLen, 150), target: 150, actionTab: "explore", unlocked: vLen >= 150 },
        { id: "districts15", title: en ? "📍 District Collector" : "📍 İlçe Koleksiyoneri", desc: en ? "Visit 15+ districts" : "15+ farklı ilçeden mekan gez", howTo: en ? "Visit at least 1 place in 15 different Istanbul districts." : "İstanbul'un 39 ilçesinden en az 15 farklı ilçede birer mekan ziyaret et.", current: Math.min(distinctDistricts, 15), target: 15, actionTab: "map", unlocked: distinctDistricts >= 15 },
        { id: "districts39", title: en ? "🌟 39-District Conqueror" : "🌟 39 İlçe Fatihi", desc: en ? "Visit all 39 districts" : "39 ilçenin tamamında mekan gez", howTo: en ? "Mark at least 1 place as Visited in all 39 official districts of Istanbul." : "İstanbul'un 39 resmi ilçesinin her birinden en az 1 mekanı 'Gezdim' olarak işaretle.", current: Math.min(distinctDistricts, 39), target: 39, actionTab: "map", unlocked: distinctDistricts >= 39 },
        { id: "fatih", title: en ? "🏛️ Historic Peninsula Pro" : "🏛️ Tarihi Yarımada Ustası", desc: en ? "8+ places in Fatih" : "Fatih'te 8+ mekan gez", howTo: en ? "Filter by Fatih and mark at least 8 historic places as Visited." : "Fatih ilçesini filtreleyerek en az 8 tarihi mekanı 'Gezdim' olarak işaretle.", current: Math.min(fatihCount, 8), target: 8, actionTab: "explore", unlocked: fatihCount >= 8 },
        { id: "bosphorus", title: en ? "🌉 Bosphorus Explorer" : "🌉 Boğaz Hattı Kaşifi", desc: en ? "10+ in Beşiktaş/Sarıyer/Beykoz" : "Beşiktaş/Sarıyer/Beykoz'da 10+ mekan", howTo: en ? "Visit 10+ places across Beşiktaş, Sarıyer, or Beykoz." : "Beşiktaş, Sarıyer veya Beykoz ilçelerinden toplam en az 10 mekan gez.", current: Math.min(bosphorusCount, 10), target: 10, actionTab: "map", unlocked: bosphorusCount >= 10 },
        { id: "anadolu", title: en ? "⛴️ Asian Side Nomad" : "⛴️ Anadolu Yakası Gezgini", desc: en ? "8+ in Kadıköy/Üsküdar" : "Kadıköy/Üsküdar'da 8+ mekan", howTo: en ? "Visit 8+ places across Kadıköy or Üsküdar." : "Kadıköy veya Üsküdar ilçelerinden toplam en az 8 mekanı ziyaret et.", current: Math.min(anadoluCount, 8), target: 8, actionTab: "explore", unlocked: anadoluCount >= 8 },
        { id: "islands", title: en ? "🚲 Island Hopper" : "🚲 Ada Yolcusu", desc: en ? "5+ places in Adalar" : "Adalar'da 5+ mekan gez", howTo: en ? "Filter by Adalar and visit 5 places across the Princes' Islands." : "Adalar ilçesini seçerek Büyükada, Heybeliada, Burgazada veya Kınalıada'da 5 mekan gez.", current: Math.min(islandsCount, 5), target: 5, actionTab: "explore", unlocked: islandsCount >= 5 },
        { id: "museum", title: en ? "🖼️ Museum & Palace Lover" : "🖼️ Müze & Saray Tutkunu", desc: en ? "12+ Museums & Palaces" : "12+ Müze & Saray gez", howTo: en ? "Visit at least 12 places in the 'Museums & Palaces' category." : "'Müze & Saray' kategorisindeki mekanlardan en az 12 tanesini gez.", current: Math.min(museumCount, 12), target: 12, actionTab: "explore", unlocked: museumCount >= 12 },
        { id: "mosque", title: en ? "🕌 Architecture Enthusiast" : "🕌 Tarih & Mimari Meraklısı", desc: en ? "12+ Mosques & Historic Sites" : "12+ Cami & Tarihi Yapı gez", howTo: en ? "Visit at least 12 landmarks in 'Mosques & Historic Sites'." : "'Cami & Tarihi Yapı' kategorisinden en az 12 yapıyı ziyaret et.", current: Math.min(mosqueCount, 12), target: 12, actionTab: "explore", unlocked: mosqueCount >= 12 },
        { id: "nature", title: en ? "🌲 Nature & Park Friend" : "🌲 Doğa & Koru Dostu", desc: en ? "12+ Nature & Parks" : "12+ Doğa & Park alanı gez", howTo: en ? "Visit 12 parks, groves, or coastal trails in 'Nature & Parks'." : "'Doğa & Park' kategorisindeki koru, sahil veya parklardan 12 tanesini gez.", current: Math.min(natureCount, 12), target: 12, actionTab: "explore", unlocked: natureCount >= 12 },
        { id: "library", title: en ? "📚 Book & Library Friend" : "📚 Kitap & Kütüphane Dostu", desc: en ? "6+ Libraries" : "6+ Kütüphane ziyaret et", howTo: en ? "Mark at least 6 places in the 'Libraries' category as Visited." : "'Kütüphane' kategorisinden en az 6 mekanı 'Gezdim' olarak işaretle.", current: Math.min(libraryCount, 6), target: 6, actionTab: "explore", unlocked: libraryCount >= 6 },
        { id: "gurme", title: en ? "🍽️ Istanbul Foodie" : "🍽️ İstanbul Gurmesi", desc: en ? "8+ Local Flavors" : "8+ meşhur lezzet durağı", howTo: en ? "Experience at least 8 iconic food stops in 'Local Flavors'." : "'Meşhur Lezzet' kategorisindeki duraklardan en az 8 tanesini deneyimle.", current: Math.min(foodCount, 8), target: 8, actionTab: "explore", unlocked: foodCount >= 8 },
        { id: "photo", title: en ? "📸 Memory Hunter" : "📸 Anı Avcısı", desc: en ? "Add 3+ photos" : "Albümüne 3+ fotoğraf ekle", howTo: en ? "Add at least 3 of your own photos via Photo Album or any place page." : "Fotoğraf Albümüm sekmesinden veya mekan detaylarından kendi çektiğin en az 3 fotoğrafı ekle.", current: Math.min(userPhotos, 3), target: 3, actionTab: "album", unlocked: userPhotos >= 3 }
      ];
    }
  };
})();
