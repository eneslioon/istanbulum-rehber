// İstanbul'um — Türkçe / İngilizce (TR / EN) Dil Modülü

(function () {
  const UI_STRINGS = {
    tr: {
      pageTitle: "İstanbul'um — Cebindeki Şehir & Keşif Rehberi",
      brandSub: "Cebindeki Keşif Rehberi",
      navExplore: "Keşfet",
      navMap: "Yeşillenen Harita",
      navEvents: "Etkinlikler",
      navRoutes: "Hazır Rotalar",
      navAlbum: "Fotoğraf Albümüm",
      navJournal: "Günlüğüm",
      mNavExplore: "Keşfet",
      mNavMap: "Harita",
      mNavEvents: "Etkinlik",
      mNavRoutes: "Rotalar",
      mNavAlbum: "Albüm",
      mNavJournal: "Günlük",
      visitedProgress: "{visited}/{total} Gezildi",
      signIn: "Profil",
      heroBadge: "✨ 39 Resmi İlçe • Tüm İstanbul Rehberi",
      heroTitle: "İstanbul'u Bir Turist Gibi Değil, Bir Kaşif Gibi Yaşa",
      heroDesc: "Tarihi yapılar, gizli kütüphaneler, meşhur sokaklar, yerel lezzetler ve ulaşım tüyoları tek yerde. Gittiğin yerleri <strong>\"Gezdim\"</strong> olarak işaretle, haritanı yeşillendir, fotoğraf ve notlarınla deneyimlerini kaydet!",
      dailyPickTitle: "Bugünün Önerisi",
      dailyPickBtn: "Mekanı İncele →",
      searchPlaceholder: "Mekan, sokak, yemek, metro durağı veya ilçe ara... (örn: Balat, boza, ücretsiz)",
      filterFree: "🎟️ Sadece Ücretsiz",
      filterMuzekart: "🏛️ Müzekart",
      filterUnvisited: "📍 Henüz Gezmediklerim",
      filterDistrictLabel: "İlçe / Bölge:",
      filterCategoryLabel: "Kategori:",
      sortLabel: "Sırala:",
      sortFeatured: "Öne Çıkanlar",
      sortRating: "Google Puanı (Yüksek → Düşük)",
      sortVisitor: "Kendi Puanım",
      sortUnvisited: "Önce Gezmediklerim",
      mapSidebarTitle: "🗺️ İstanbul Haritası",
      mapTabPlaces: "📍 Mekanlar",
      mapTabDistricts: "📊 39 İlçe",
      mapAllDistricts: "Tüm İlçeler (39)",
      mapAllCategories: "Tüm Kategoriler",
      mapDistrictSearch: "İlçe ara (örn: Kadıköy, Beşiktaş)...",
      mapSearchPlaceholder: "Haritada mekan, sokak, yemek ara...",
      mapFree: "🎟️ Ücretsiz",
      mapMuzekart: "🏛️ Müzekart",
      mapVisited: "✓ Gezdiklerim",
      locateMe: "📍 Konumum",
      toggleRegions: "🌿 Bölgeler",
      resetMap: "🧭 İstanbul",
      layerStreet: "🗺️ Sokak",
      layerClean: "✨ Sade",
      layerSat: "🛰️ Uydu",
      closeRoute: "Rotayı Kapat ✕",
      eventsHeadTitle: "🎭 İstanbul Etkinlik & Kültür Takvimi",
      eventsHeadDesc: "Sergiler, festivaller, gece müzeciliği, konserler ve ücretsiz şehir yürüyüşleri",
      evAll: "Tümü",
      evFree: "🎟️ Ücretsiz Etkinlikler",
      evExhibition: "🖼️ Sergi",
      evConcert: "🎶 Konser & Sahne",
      evFestival: "🎉 Festival",
      evNight: "🌙 Gece & Tur",
      routesHeadTitle: "🚶 Süreye & Ruh Haline Göre Hazır Rotalar",
      routesHeadDesc: "İstanbul'da kısıtlı zamanın varsa durak durak planlanmış, ulaşımı hesaplanmış rotaları takip et",
      kitHeadTitle: "🚇 İstanbul Pratik Ulaşım & Şehir Kiti",
      kitHeadDesc: "İlk kez gelenler, kısa süreli yaşayanlar ve şehri yerlisi gibi gezmek isteyenler için detaylı ulaşım ve hayatta kalma rehberi",
      statPlaces: "Seçkin Mekan",
      statDistricts: "Resmi İlçe",
      statProgress: "Senin İlerlemen",
      statPhotos: "Eklediğin Fotoğraf",
      allDistrictsChip: "Tümü ({count} İlçe)",
      allChip: "Tümü",
      placesListed: "{count} mekan listeleniyor",
      noPlaceFoundTitle: "Aradığın kriterlere uygun mekan bulunamadı",
      noPlaceFoundDesc: "Filtreleri temizleyerek İstanbul'un {count} seçkin noktasını yeniden keşfedebilirsin.",
      freeLabel: "Ücretsiz",
      muzekartLabel: "Müzekart",
      paidLabel: "Ücretli",
      nearbyLabel: "Yakında:",
      visitedBtn: "Gezdim ✓",
      markVisitedBtn: "Gezdim",
      detailBtn: "Detay",
      addedToPlan: "Planıma Eklendi ✓",
      addToPlan: "+ Planıma Ekle",
      seePlace: "Mekanı Gör",
      routeProgress: "Rota İlerlemesi",
      stopsLabel: "Durak",
      showRouteOnMap: "🗺️ Rotayı Haritada Göster",
      guideNoteTitle: "🧭 Rehberin Notu: Tarihi & Neden Önemli?",
      transportTitle: "🚇 Ulaşım Bilgisi",
      hoursTitle: "⏰ Saat & En İyi Zaman",
      bestTimePrefix: "Öneri:",
      ratingTitle: "⭐ Puan",
      visitorScore: "Senin puanın:",
      foodTitle: "🍽️ Yakınında Ne Yenir?",
      photosTitle: "📷 Fotoğrafların",
      photosHint: "Fotoğraflar yalnızca bu cihazda saklanır. Tam boy görmek ve 10 üzerinden puanlamak için üzerine tıkla.",
      noPhotosYet: "Henüz fotoğraf eklemedin.",
      addPhotoTitle: "📸 Bu mekana fotoğraf ekle",
      photoCaptionPlaceholder: "Fotoğrafla ilgili yorumun / kısa açıklaman...",
      sharePhotoBtn: "Fotoğrafı Ekle",
      reviewsTitle: "💬 Notların & Puanın",
      yourScore: "Puanın:",
      reviewPlaceholder: "Deneyimini, ulaşım tüyonu veya önerini not et...",
      sendReviewBtn: "Notu Kaydet",
      likeBtn: "👍 Beğen",
      dislikeBtn: "👎 Beğenme",
      heartBtn: "❤️ Kalp",
      openInMaps: "📍 Google Haritalar'da Yer & Yorumlar",
      getDirections: "🚗 Yol Tarifi Al",
      markVisitedModal: "📍 Gezdim Olarak İşaretle",
      visitedModal: "✓ Gezdim (Haritada Yeşil)",
      ratePhoto10Title: "🏆 Bu fotoğrafa 10 üzerinden puan ver:",
      ratePhotoAvg: "Ortalama: <strong>{avg} / 10</strong> ({count} oy)",
      ratePhotoNone: "Henüz puan verilmemiş.",
      scoreGiveBtn: "⭐ Puan Ver (1-10)",
      albumTitleSuffix: "Fotoğraf Albümüm",
      albumDesc: "İstanbul gezilerinde çektiğin kareleri albümünde topla ve 10 üzerinden puanla. Fotoğraflar yalnızca bu cihazda saklanır.",
      albumCountUnit: "Kare",
      albumTotalPhotos: "Bu cihazda toplam {count} fotoğraf",
      albumLeadersTitle: "🏆 En Yüksek Puanlı Karelerin",
      albumAddTitle: "✨ Albümüne Yeni Fotoğraf Ekle",
      albumCaptionPlaceholder: "Bu kare nereden, neler hissettirdi? (kısa not)",
      albumAddBtn: "Albüme Ekle",
      myPhotosTab: "👤 Benim Fotoğraflarım",
      allPhotosTab: "🖼️ Bu Cihazdaki Tümü",
      deleteBtn: "Sil",
      albumEmptyMine: "Albümünde henüz fotoğraf yok",
      albumEmptyAll: "Henüz fotoğraf yok",
      albumEmptyDesc: "Yukarıdaki formdan veya mekan kartlarının içinden ilk İstanbul fotoğrafını albümüne ekleyebilirsin!",
      journalTitleSuffix: "Keşif Günlüğü",
      journalGuestTitle: "Misafir Keşif Günlüğü",
      journalGuestBio: "Misafir olarak geziyorsun. Fotoğraf ve not eklemek için bu cihazda bir profil oluştur.",
      completedLabel: "%{pct} Tamamlandı",
      visitedOfTotal: "{visited} / {total} mekan gezildi",
      badgesTitle: "🏆 Keşif Rozetlerin",
      badgesHint: "Nasıl kazanılacağını ve ilerleme durumunu görmek için herhangi bir rozete tıkla:",
      badgeUnlocked: "✓ Kazanıldı!",
      badgeLocked: "🔒 Henüz Kazanılmadı",
      howToEarn: "Nasıl Kazanılır?",
      progressLabel: "İlerleme:",
      goExplore: "Keşfet'e Git →",
      goMap: "Haritaya Git →",
      goAlbum: "Albüme Git →",
      visitedPlacesTitle: "📍 Gezdiğin Mekanlar",
      noVisitedPlaces: "Henüz \"Gezdim\" olarak işaretlediğin bir mekan yok. Keşfet sekmesinden ilk durağını seç!",
      savedEventsTitle: "🎭 Planına Eklediğin Etkinlikler",
      noSavedEvents: "Etkinlikler sekmesinden ilgini çeken konser veya sergileri planına ekleyebilirsin.",
      authTitle: "Kaşif Profilin",
      authDesc: "Profilin, gezdiğin yerler, notların ve fotoğrafların <strong>yalnızca bu cihazdaki tarayıcıda</strong> saklanır; hiçbir yere gönderilmez. Tarayıcı verilerini silersen onlar da silinir.",
      activeAccount: "Aktif Profil",
      logoutBtn: "Misafir Olarak Devam Et",
      quickSwitchLabel: "Bu cihazdaki profiller:",
      regName: "Kaşif adın",
      regBio: "Kısa tanıtım (isteğe bağlı)",
      pickAvatar: "Avatar Seç:",
      createProfileBtn: "Profili Oluştur",
      mapStatusVisited: "✓ Gezildi",
      mapStatusUnvisited: "○ Keşfedilmedi",
      mapDetailPhotoBtn: "Detay & Fotoğraf",
      mapNoPlaces: "Bu filtreye uygun mekan bulunamadı.",
      mapSideAsia: "Anadolu",
      mapSideEurope: "Avrupa",
      newProfileTitle: "Yeni profil oluştur",
      guestTransferNote: "Misafirken işaretlediklerin yeni profiline taşınır.",
      defaultBio: "İstanbul'u adım adım keşfediyor.",
      defaultCaption: "Kaşif karesi",
      pctFormat: "%{n}",
      skipLink: "İçeriğe geç",
      navLabel: "Ana menü",
      mNavLabel: "Mobil menü",
      brandHomeLabel: "İstanbul'um ana sayfa",
      progressTitle: "Toplam İstanbul keşif ilerlemen",
      kitBtnLabel: "İstanbul Pratik Ulaşım & Şehir Kiti",
      themeBtnLabel: "Boğaz Gecesi / Gündüz Modu",
      searchLabel: "Mekan ara",
      clearSearch: "Aramayı temizle",
      mapSearchLabel: "Haritada ara",
      mapDistrictLabel: "İlçeye göre filtrele",
      mapCategoryLabel: "Kategoriye göre filtrele",
      mapDistrictSearchLabel: "İlçe ara",
      mapLayersLabel: "Harita görünümü",
      locateMeTitle: "Konumumu haritada göster",
      toggleRegionsTitle: "İlçe yeşillenme alanlarını göster/gizle",
      resetMapTitle: "Tüm İstanbul'u göster",
      closeLabel: "Kapat",
      googleRatingLabel: "Google puanı",
      photoFileLabel: "Fotoğraf dosyası",
      photoCaptionLabel: "Fotoğraf açıklaması",
      reviewTextLabel: "Notun",
      albumPlaceLabel: "Mekan",
      starLabel: "5 üzerinden {n}",
      scoreLabel: "10 üzerinden {n}",
      photoDialogLabel: "Fotoğraf",
      toastThemeDark: "🌙 Boğaz Gecesi modu açıldı",
      toastThemeLight: "☀️ Boğaz Gündüzü modu açıldı",
      toastLang: "🌐 Türkçe diline geçildi",
      toastVisitedOn: "🌿 \"{name}\" gezildi! Haritan yeşilleniyor.",
      toastVisitedOff: "\"{name}\" gezilenlerden çıkarıldı.",
      toastEventOn: "📅 Etkinlik planına eklendi!",
      toastEventOff: "Etkinlik planından çıkarıldı.",
      toastRouteShown: "🗺️ \"{name}\" haritada çizildi!",
      toastReviewAdded: "💬 Notun ve puanın kaydedildi!",
      toastPhotoAdded: "📸 Fotoğraf albümüne eklendi!",
      toastPhotoRated: "🏆 Fotoğrafa {n}/10 puan verdin!",
      toastPhotoDeleted: "🗑️ Fotoğraf albümden kaldırıldı.",
      toastWelcome: "👋 Hoş geldin {name}! Profilin bu cihazda hazır.",
      toastGuest: "Misafir olarak devam ediyorsun.",
      toastProfileSwitched: "Profil değiştirildi.",
      toastRegionsOn: "🌿 Yeşillenen bölgeler açıldı",
      toastRegionsOff: "🗺️ Saf harita görünümüne geçildi",
      toastLocating: "📍 Konumun aranıyor...",
      errNoGeolocation: "Tarayıcın konum servisini desteklemiyor.",
      errLocation: "Konum izni verilmedi veya konum alınamadı.",
      errNameRequired: "Lütfen bir kaşif adı gir.",
      errProfileForReview: "Not eklemek için önce bir profil oluştur.",
      errProfileForPhoto: "Fotoğraf eklemek için önce bir profil oluştur.",
      errProfileForRating: "Puan vermek için önce bir profil oluştur.",
      errReviewEmpty: "Lütfen düşünceni yaz.",
      errPhotoNotSaved: "Fotoğraf kaydedilemedi: bu tarayıcıdaki depolama alanı dolu. Albümünden birkaç fotoğraf silip tekrar dene.",
      errReviewNotSaved: "Notun kaydedilemedi: bu tarayıcıdaki depolama alanı dolu. Albümünden birkaç fotoğraf silip tekrar dene.",
      errStorageFull: "⚠️ Değişiklik kaydedilemedi: tarayıcının depolama alanı dolu veya kapalı. Sayfayı kapatınca kaybolabilir.",
      errFileRead: "Dosya okunamadı.",
      errImageInvalid: "Geçersiz görsel dosyası.",
      mapUnavailable: "Harita yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.",
      mapYouAreHere: "📍 Şu an buradasın",
      mapSortedByDistance: "Mekanlar mesafeye göre sıralandı.",
      mapDiscovery: "Keşif:",
      mapRouteBanner: "🗺️ {name} ({count} durak)"
    },
    en: {
      pageTitle: "İstanbul'um — Your Pocket City & Discovery Guide",
      brandSub: "Your Pocket Discovery Guide",
      navExplore: "Explore",
      navMap: "Greening Map",
      navEvents: "Events",
      navRoutes: "Routes",
      navAlbum: "Photo Album",
      navJournal: "My Journal",
      mNavExplore: "Explore",
      mNavMap: "Map",
      mNavEvents: "Events",
      mNavRoutes: "Routes",
      mNavAlbum: "Album",
      mNavJournal: "Journal",
      visitedProgress: "{visited}/{total} Visited",
      signIn: "Profile",
      heroBadge: "✨ 39 Official Districts • Complete Istanbul Guide",
      heroTitle: "Experience Istanbul Not as a Tourist, but as an Explorer",
      heroDesc: "Historic landmarks, hidden libraries, iconic streets, local flavors, and transit tips in one place. Mark places as <strong>\"Visited\"</strong> to turn your map green, and keep your photos and notes together!",
      dailyPickTitle: "Today's Pick",
      dailyPickBtn: "Explore Place →",
      searchPlaceholder: "Search place, street, food, metro stop or district... (e.g. Balat, ferry, free)",
      filterFree: "🎟️ Free Only",
      filterMuzekart: "🏛️ MuseumPass",
      filterUnvisited: "📍 Not Visited Yet",
      filterDistrictLabel: "District / Area:",
      filterCategoryLabel: "Category:",
      sortLabel: "Sort by:",
      sortFeatured: "Featured",
      sortRating: "Google Rating (High → Low)",
      sortVisitor: "My Rating",
      sortUnvisited: "Unvisited First",
      mapSidebarTitle: "🗺️ Istanbul Map",
      mapTabPlaces: "📍 Places",
      mapTabDistricts: "📊 39 Districts",
      mapAllDistricts: "All Districts (39)",
      mapAllCategories: "All Categories",
      mapDistrictSearch: "Search district (e.g. Kadıköy, Beşiktaş)...",
      mapSearchPlaceholder: "Search places, streets, food on map...",
      mapFree: "🎟️ Free",
      mapMuzekart: "🏛️ MuseumPass",
      mapVisited: "✓ Visited",
      locateMe: "📍 My Location",
      toggleRegions: "🌿 Districts",
      resetMap: "🧭 Istanbul",
      layerStreet: "🗺️ Street",
      layerClean: "✨ Clean",
      layerSat: "🛰️ Satellite",
      closeRoute: "Close Route ✕",
      eventsHeadTitle: "🎭 Istanbul Events & Culture Calendar",
      eventsHeadDesc: "Exhibitions, festivals, night museums, concerts, and free guided city walks",
      evAll: "All",
      evFree: "🎟️ Free Events",
      evExhibition: "🖼️ Exhibitions",
      evConcert: "🎶 Concerts & Stage",
      evFestival: "🎉 Festivals",
      evNight: "🌙 Night & Tours",
      routesHeadTitle: "🚶 Curated Routes by Duration & Theme",
      routesHeadDesc: "Follow step-by-step itineraries with planned transit if you have limited time in Istanbul",
      kitHeadTitle: "🚇 Practical Istanbul Transit & City Survival Kit",
      kitHeadDesc: "Essential transit, ticketing, museum pass, and local survival tips for visitors and short-term residents",
      statPlaces: "Curated Places",
      statDistricts: "Official Districts",
      statProgress: "Your Progress",
      statPhotos: "Your Photos",
      allDistrictsChip: "All ({count} Districts)",
      allChip: "All",
      placesListed: "{count} places listed",
      noPlaceFoundTitle: "No places match your filters",
      noPlaceFoundDesc: "Clear your filters to rediscover all {count} curated spots across Istanbul.",
      freeLabel: "Free",
      muzekartLabel: "MuseumPass",
      paidLabel: "Paid",
      nearbyLabel: "Nearby:",
      visitedBtn: "Visited ✓",
      markVisitedBtn: "Visited",
      detailBtn: "Details",
      addedToPlan: "Saved to Plan ✓",
      addToPlan: "+ Save to Plan",
      seePlace: "View Place",
      routeProgress: "Route Progress",
      stopsLabel: "Stops",
      showRouteOnMap: "🗺️ Show Route on Map",
      guideNoteTitle: "🧭 Guide's Note: History & Significance",
      transportTitle: "🚇 Getting There",
      hoursTitle: "⏰ Hours & Best Time",
      bestTimePrefix: "Tip:",
      ratingTitle: "⭐ Rating",
      visitorScore: "Your rating:",
      foodTitle: "🍽️ What to Eat Nearby?",
      photosTitle: "📷 Your Photos",
      photosHint: "Photos are stored only on this device. Click one to view it full-size and rate it out of 10.",
      noPhotosYet: "No photos added yet.",
      addPhotoTitle: "📸 Add a photo to this place",
      photoCaptionPlaceholder: "Your note or caption about this photo...",
      sharePhotoBtn: "Add Photo",
      reviewsTitle: "💬 Your Notes & Rating",
      yourScore: "Your Rating:",
      reviewPlaceholder: "Note your experience, transit tip or recommendation...",
      sendReviewBtn: "Save Note",
      likeBtn: "👍 Like",
      dislikeBtn: "👎 Dislike",
      heartBtn: "❤️ Heart",
      openInMaps: "📍 Google Maps & Reviews",
      getDirections: "🚗 Get Directions",
      markVisitedModal: "📍 Mark as Visited",
      visitedModal: "✓ Visited (Green on Map)",
      ratePhoto10Title: "🏆 Rate this photo out of 10:",
      ratePhotoAvg: "Average: <strong>{avg} / 10</strong> ({count} votes)",
      ratePhotoNone: "No rating yet.",
      scoreGiveBtn: "⭐ Rate (1-10)",
      albumTitleSuffix: "Photo Album",
      albumDesc: "Collect your Istanbul shots and rate them out of 10. Photos are stored only on this device.",
      albumCountUnit: "Shots",
      albumTotalPhotos: "{count} photos on this device",
      albumLeadersTitle: "🏆 Your Top-Rated Shots",
      albumAddTitle: "✨ Add a New Photo to Your Album",
      albumCaptionPlaceholder: "Where was this taken and how did it feel? (short note)",
      albumAddBtn: "Add to Album",
      myPhotosTab: "👤 My Photos",
      allPhotosTab: "🖼️ All on This Device",
      deleteBtn: "Delete",
      albumEmptyMine: "No photos in your album yet",
      albumEmptyAll: "No photos yet",
      albumEmptyDesc: "Upload your first Istanbul photo using the form above or from any place card!",
      journalTitleSuffix: "Discovery Journal",
      journalGuestTitle: "Guest Discovery Journal",
      journalGuestBio: "You are browsing as a guest. Create a profile on this device to add photos and notes.",
      completedLabel: "{pct}% Complete",
      visitedOfTotal: "{visited} / {total} places visited",
      badgesTitle: "🏆 Explorer Badges",
      badgesHint: "Click any badge below to see how to earn it and track your progress:",
      badgeUnlocked: "✓ Unlocked!",
      badgeLocked: "🔒 Locked",
      howToEarn: "How to Earn?",
      progressLabel: "Progress:",
      goExplore: "Go to Explore →",
      goMap: "Go to Map →",
      goAlbum: "Go to Album →",
      visitedPlacesTitle: "📍 Visited Places",
      noVisitedPlaces: "You haven't marked any place as \"Visited\" yet. Pick your first stop from Explore!",
      savedEventsTitle: "🎭 Saved Events",
      noSavedEvents: "Save concerts, exhibitions, or festivals from the Events tab.",
      authTitle: "Your Explorer Profile",
      authDesc: "Your profile, visited places, notes and photos are stored <strong>only in this browser on this device</strong> and are never sent anywhere. Clearing your browser data deletes them too.",
      activeAccount: "Active Profile",
      logoutBtn: "Continue as Guest",
      quickSwitchLabel: "Profiles on this device:",
      regName: "Explorer name",
      regBio: "Short bio (optional)",
      pickAvatar: "Choose Avatar:",
      createProfileBtn: "Create Profile",
      mapStatusVisited: "✓ Visited",
      mapStatusUnvisited: "○ Not Visited",
      mapDetailPhotoBtn: "Details & Photos",
      mapNoPlaces: "No places match this filter.",
      mapSideAsia: "Asia",
      mapSideEurope: "Europe",
      newProfileTitle: "Create a new profile",
      guestTransferNote: "Places you marked as a guest move to your new profile.",
      defaultBio: "Exploring Istanbul step by step.",
      defaultCaption: "Explorer shot",
      pctFormat: "{n}%",
      skipLink: "Skip to content",
      navLabel: "Main menu",
      mNavLabel: "Mobile menu",
      brandHomeLabel: "İstanbul'um home",
      progressTitle: "Your overall Istanbul progress",
      kitBtnLabel: "Istanbul Transit & City Kit",
      themeBtnLabel: "Bosphorus Night / Day Mode",
      searchLabel: "Search places",
      clearSearch: "Clear search",
      mapSearchLabel: "Search the map",
      mapDistrictLabel: "Filter by district",
      mapCategoryLabel: "Filter by category",
      mapDistrictSearchLabel: "Search districts",
      mapLayersLabel: "Map view",
      locateMeTitle: "Show my location on the map",
      toggleRegionsTitle: "Show/hide district areas",
      resetMapTitle: "Show all of Istanbul",
      closeLabel: "Close",
      googleRatingLabel: "Google rating",
      photoFileLabel: "Photo file",
      photoCaptionLabel: "Photo caption",
      reviewTextLabel: "Your note",
      albumPlaceLabel: "Place",
      starLabel: "{n} out of 5",
      scoreLabel: "{n} out of 10",
      photoDialogLabel: "Photo",
      toastThemeDark: "🌙 Bosphorus Night mode enabled",
      toastThemeLight: "☀️ Bosphorus Day mode enabled",
      toastLang: "🌐 Switched to English",
      toastVisitedOn: "🌿 \"{name}\" visited! Your map is turning green.",
      toastVisitedOff: "\"{name}\" removed from visited places.",
      toastEventOn: "📅 Event added to your plan!",
      toastEventOff: "Event removed from your plan.",
      toastRouteShown: "🗺️ \"{name}\" is now on the map!",
      toastReviewAdded: "💬 Your note and rating are saved!",
      toastPhotoAdded: "📸 Photo added to your album!",
      toastPhotoRated: "🏆 You rated this photo {n}/10!",
      toastPhotoDeleted: "🗑️ Photo removed from your album.",
      toastWelcome: "👋 Welcome {name}! Your profile is ready on this device.",
      toastGuest: "You are now browsing as a guest.",
      toastProfileSwitched: "Profile switched.",
      toastRegionsOn: "🌿 District areas shown",
      toastRegionsOff: "🗺️ District areas hidden",
      toastLocating: "📍 Finding your location...",
      errNoGeolocation: "Your browser does not support location.",
      errLocation: "Location permission was denied or your location is unavailable.",
      errNameRequired: "Please enter an explorer name.",
      errProfileForReview: "Create a profile first to add a note.",
      errProfileForPhoto: "Create a profile first to add a photo.",
      errProfileForRating: "Create a profile first to rate a photo.",
      errReviewEmpty: "Please write your note.",
      errPhotoNotSaved: "The photo could not be saved: this browser's storage is full. Delete a few photos from your album and try again.",
      errReviewNotSaved: "Your note could not be saved: this browser's storage is full. Delete a few photos from your album and try again.",
      errStorageFull: "⚠️ This change could not be saved: browser storage is full or disabled. It may be lost when you close the page.",
      errFileRead: "The file could not be read.",
      errImageInvalid: "This is not a valid image file.",
      mapUnavailable: "The map could not be loaded. Check your connection and reload the page.",
      mapYouAreHere: "📍 You are here",
      mapSortedByDistance: "Places are sorted by distance.",
      mapDiscovery: "Explored:",
      mapRouteBanner: "🗺️ {name} ({count} stops)"
    }
  };

  const CATEGORY_EN = {
    "Müze & Saray": "Museums & Palaces",
    "Cami & Tarihi Yapı": "Mosques & Historic Sites",
    "Doğa & Park": "Nature & Parks",
    "Kütüphane": "Libraries",
    "Cadde & Sokak": "Streets & Quarters",
    "Meşhur Lezzet": "Local Flavors"
  };

  const KIT_EN = [
    {
      title: "Istanbulkart, Passes & Transfers",
      text: "Works across all metros, trams, metrobus, buses, cable cars, and city ferries. Buy one at yellow/blue Biletmatik kiosks or use QR via <strong>Istanbulkart Mobile</strong>. Up to 5 transfers within 2 hours receive progressive discounts; on Marmaray and Metrobus, tap your card at the <strong>fare refund machines</strong> beside exit turnstiles."
    },
    {
      title: "Core Rail Transit Network",
      text: "On the European side, <strong>T1 (Kabataş–Bağcılar)</strong> is the Historic Peninsula backbone; <strong>M2 (Yenikapı–Hacıosman)</strong> connects Taksim, Şişli & Sarıyer; <strong>T5</strong> runs along the Golden Horn. On the Asian side, <strong>M4</strong> & <strong>M5</strong> are fastest. Use funiculars F1 (Kabataş–Taksim) and F2 (Karaköy–Beyoğlu) to skip steep hills."
    },
    {
      title: "Marmaray & 24/7 Metrobus",
      text: "<strong>Marmaray</strong> crosses under the Bosphorus in 4 minutes connecting Europe and Asia (Sirkeci, Üsküdar, Yenikapı, Kadıköy). <strong>Metrobus</strong> runs <strong>24/7</strong> in its own dedicated lane between Söğütlüçeşme and Beylikdüzü; weekend Night Metro also runs 00:30–05:30 on M1, M2, M4, M5, M6, M7."
    },
    {
      title: "Ferries, Sea Taxis & Bikes",
      text: "City ferries between Eminönü, Karaköy, Beşiktaş, Kadıköy, and Üsküdar are the most scenic and traffic-free way to cross. Bosphorus lines reach Rumeli/Anadolu Kavağı, and regular ferries serve the Princes' Islands from Kabataş, Eminönü, Kadıköy & Bostancı (bicycles ride free)."
    },
    {
      title: "MuseumPass, E-Tickets & Closed Days",
      text: "MuseumPass Istanbul / Türkiye offers major savings at state & National Palaces sites (Topkapı Palace, Galata Tower, Rumeli Fortress, Ihlamur Pavilion, Yıldız Palace). <strong>Important:</strong> Most state museums close on <strong>Mondays</strong> (Topkapı Palace closes on <strong>Tuesdays</strong>!); private museums (Pera, Sabancı, Rahmi Koç) also usually close Mondays."
    },
    {
      title: "Airport Transfers (IST & SAW)",
      text: "<strong>Istanbul Airport (IST):</strong> Take the fast <strong>M11 Metro</strong> to Gayrettepe (M2) or Kağıthane (M7), or <strong>Havaist</strong> coaches to Taksim, Kadıköy & Bakırköy. <strong>Sabiha Gökçen (SAW):</strong> The <strong>M4 Metro</strong> connects directly inside the terminal to Kadıköy & Marmaray, or take Havabus to Taksim."
    },
    {
      title: "Rush Hour & Traffic Tactics",
      text: "Avoid road traffic on weekdays between <strong>07:45–10:00</strong> and <strong>17:15–19:45</strong> when bridges and coastal roads jam. Always prefer <strong>Marmaray, M2/M4/M5 Metro, T1 Tram</strong>, or <strong>ferries</strong>. Walking in İstiklal, Eminönü, and Kadıköy Çarşı is almost always faster than driving."
    },
    {
      title: "Essential Apps & ALO 153",
      text: "Use <strong>Otobüsüm Nerede</strong> for live bus arrivals, <strong>İBB CepTrafik</strong> for traffic, and <strong>BiTaksi / iTaksi</strong> for metered taxis. Free <strong>İBB Wi-Fi</strong> is available in major squares and transit. Call <strong>ALO 153 (Beyaz Masa)</strong> 24/7 for tourist assistance or lost items."
    }
  ];

  const searchTextCache = new Map();

  window.AppI18n = {
    getLang: function () {
      return window.AppStore ? window.AppStore.getLang() : "tr";
    },

    t: function (key, vars) {
      const lang = this.getLang();
      let str = (UI_STRINGS[lang] && UI_STRINGS[lang][key]) || UI_STRINGS.tr[key] || key;
      if (vars) {
        Object.entries(vars).forEach(([k, v]) => {
          str = str.split(`{${k}}`).join(String(v));
        });
      }
      return str;
    },

    // Aramayı büyük/küçük harf ve Türkçe karakterlerden bağımsız yapar ("besiktas" → "Beşiktaş")
    normalize: function (text) {
      return String(text || "")
        .replace(/[İIı]/g, "i")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    },

    // Bir mekanın iki dildeki aranabilir metni (dil başına bir kez hesaplanır)
    placeSearchText: function (p) {
      const cacheKey = `${this.getLang()}:${p.id}`;
      if (!searchTextCache.has(cacheKey)) {
        const tp = this.tPlace(p);
        const parts = [p, tp].flatMap((x) => [x.name, x.district, x.summary, x.transport, x.nearbyFood]);
        parts.push(p.category, this.tCategory(p.category), p.isFree ? this.t("freeLabel") : "", ...p.tags);
        searchTextCache.set(cacheKey, this.normalize(parts.join(" ")));
      }
      return searchTextCache.get(cacheKey);
    },

    pct: function (n) {
      return this.t("pctFormat", { n });
    },

    tSide: function (side) {
      return this.t(side === "Anadolu" ? "mapSideAsia" : "mapSideEurope");
    },

    tCategory: function (catId) {
      if (this.getLang() === "en" && CATEGORY_EN[catId]) return CATEGORY_EN[catId];
      return catId;
    },

    tPlace: function (p) {
      if (!p || this.getLang() !== "en") return p;
      const enMap = window.ISTANBUL_EN_PLACES || {};
      const ov = enMap[p.id] || {};
      const translatePriceNote = (note, place) => {
        if (!note) return place.isFree ? "Free entry" : (place.muzekartValid ? "MuseumPass valid / Paid ticket" : "Paid ticket");
        const exact = {
          "Tamamen ücretsiz": "Completely free",
          "Ücretsiz": "Free",
          "Ücretsiz giriş": "Free entry",
          "Giriş ücretsiz": "Free entry",
          "Park girişi ücretsiz": "Free park entry",
          "Sokak gezisi ücretsiz": "Free street walk",
          "Ücretsiz gezinti": "Free walk",
          "Ücretsiz yürüyüş": "Free walk",
          "Ücretsiz doğa alanı": "Free nature area",
          "Ücretsiz doğal alan": "Free nature area",
          "Ücretsiz doğa ve sahil": "Free nature & coast",
          "Ücretsiz kamusal alan": "Free public space",
          "Dış alan ve çevre ücretsiz": "Free exterior & grounds",
          "Dışarıdan ziyaret ücretsiz": "Free exterior visit",
          "Sergiler ücretsiz": "Free exhibitions",
          "Kütüphane ve sergiler ücretsiz": "Free library & exhibitions",
          "Kütüphane ve sergi alanı ücretsiz": "Free library & exhibition area",
          "Ücretsiz açık hava gezisi": "Free open-air visit",
          "Ücretsiz açık arkeolojik alan": "Free open archaeological site",
          "Ücretsiz açık arkeopark": "Free open archaeopark",
          "Ücretsiz açık hava arkeoloji alanı": "Free open-air archaeology site",
          "Ücretsiz açık hava kale alanı": "Free open-air fortress grounds",
          "Ücretsiz açık hava kalıntıları": "Free open-air ruins",
          "Ücretsiz köy ve fener çevresi": "Free village & lighthouse area",
          "Ücretsiz halk plajları ve sahil şeridi": "Free public beaches & coastline",
          "Doğal kaya ve halk plajları ücretsiz": "Free natural rocks & public beaches",
          "Yaya girişi ücretsiz": "Free pedestrian entry",
          "Yaya girişi ücretsiz (Araç girişi ücretli)": "Free pedestrian entry (paid vehicle entry)",
          "Yaya girişi ücretsiz (araç otoparkı ücretli)": "Free pedestrian entry (paid parking)",
          "Yaya girişi çok düşük ücretli": "Very low pedestrian entry fee",
          "Müzekart geçerli": "MuseumPass valid",
          "Müzekart geçerli (Yabancı ziyaretçiler için ücretli bilet)": "MuseumPass valid (paid ticket for foreign visitors)",
          "Müzekart geçerli (Harem & Aya İrini ek bilet gerektirebilir)": "MuseumPass valid (Harem & Hagia Irene may require extra ticket)",
          "Müzekart geçerli (Salacak'tan kalkan tekne ücreti ayrıca ödenir)": "MuseumPass valid (boat fare from Salacak paid separately)",
          "Milli Saraylar bileti / Müzekart geçerli": "National Palaces ticket / MuseumPass valid",
          "Milli Saraylar bileti (Müzekart geçerli alanlar mevcut)": "National Palaces ticket (MuseumPass valid in select areas)",
          "Milli Saraylar bileti (Müzekart bahçe/seçili alanlarda geçerli)": "National Palaces ticket (MuseumPass valid in garden/select areas)",
          "Milli Saraylar bileti (Müzekart Selamlık'ta geçerli; detaylı bilgi gişeden)": "National Palaces ticket (MuseumPass valid in Selamlık; check ticket office)",
          "Ücretli giriş": "Paid entry",
          "Randevulu / özel müze girişi": "Private museum / appointment entry",
          "Ekonomik": "Budget-friendly",
          "Ekonomik - Orta bütçe": "Budget to moderate",
          "Uygun - Orta bütçe": "Affordable to moderate",
          "Orta bütçe": "Moderate budget",
          "Orta - Yüksek bütçe": "Moderate to upscale",
          "Etkinliklere göre biletli": "Ticketed per event",
          "Etkinlik ve sergi biletine tabi": "Subject to event/exhibition ticket",
          "İbadet alanı ücretsiz (Turistik galeri katı ücretlidir)": "Prayer area free (tourist gallery floor is ticketed)",
          "İbadet alanı ücretsiz (turistik ziyaret kurallarına tabi)": "Prayer area free (subject to visitor rules)",
          "Tepe ücretsiz (Teleferik İstanbulkart ile standart biniş)": "Hilltop free (cable car uses standard Istanbulkart)",
          "Ücretli (Cuma 18:00-22:00 'Uzun Cuma' ücretsiz!)": "Paid (Free on Fridays 18:00-22:00 'Long Friday'!)",
          "Ücretli (Salı günleri ücretsiz! Öğrenci/öğretmen indirimli)": "Paid (Free on Tuesdays! Student/teacher discount)",
          "Ücretli (Kitabın sonundaki biletle 1 kez ücretsiz giriş!)": "Paid (1 free entry with the ticket inside the novel!)",
          "Ücretli (Kültür A.Ş. bileti)": "Paid (Kültür A.Ş. ticket)",
          "Ücretli (Kültür A.Ş. — Öğrenci/indirimli bilet mevcut)": "Paid (Kültür A.Ş. — student/reduced ticket available)",
          "Ücretli (Kültür A.Ş. bileti — Gündüz & Gece seansı)": "Paid (Kültür A.Ş. ticket — day & night sessions)",
          "Ücretli (Öğrenci indirimi mevcut; Müzekart geçerli değildir)": "Paid (student discount available; MuseumPass not valid)",
          "Ücretli (online bilet avantajlı)": "Paid (online booking recommended)",
          "Ücretli (hafta sonları açık)": "Paid (open on weekends)",
          "Ücretli (her iki müze ayrı biletli)": "Paid (separate tickets for both museums)",
          "Ücretli (Çarşamba günleri indirimli/ücretsiz)": "Paid (discounted/free on Wednesdays)",
          "Ücretli termal hamam ve havuz girişi": "Paid thermal bath & pool entry",
          "Giriş / termal kür ücretli": "Paid entry / thermal cure",
          "Milli Parklar giriş ücreti (yaya/araç)": "National Parks entry fee (pedestrian/vehicle)",
          "Tabiat parkı giriş ücreti (Yaya uygun fiyatlı)": "Nature park entry fee (affordable for pedestrians)",
          "Seyir terası biletli (Öğrenci/indirimli mevcut)": "Observation deck ticketed (student discount available)"
        };
        if (exact[note]) return exact[note];
        if (place.isFree) {
          if (/plaj|beach/i.test(note)) return "Free public beach access (clubs paid)";
          if (/müze|sergi|etkinlik|konser|tiyatro|sinema|gondol|akvaryum/i.test(note)) return "Free grounds (select events/venues ticketed)";
          if (/kütüphane|üyelik/i.test(note)) return "Free access (library membership for 24/7)";
          return "Free entry";
        }
        return place.muzekartValid ? "Paid entry (MuseumPass options available)" : "Paid entry / Budget varies";
      };

      const baseHours = (ov.hours || p.hours || "")
        .replace(/Her gün/gi, "Daily")
        .replace(/24 saat açık/gi, "Open 24/7")
        .replace(/Salı - Pazar/gi, "Tue - Sun")
        .replace(/Gün boyu açık/gi, "Open all day")
        .replace(/Gün boyu/gi, "All day")
        .replace(/Pazartesi hariç/gi, "Except Monday")
        .replace(/Pazartesi kapalı/gi, "Closed Mondays");

      return {
        ...p,
        ...ov,
        hours: baseHours,
        priceNote: ov.priceNote || translatePriceNote(p.priceNote, p),
        googleReviewSummary: ov.googleReviewSummary || ""
      };
    },

    tGuideNote: function (p) {
      if (!p) return "";
      if (this.getLang() === "en") {
        const enNotes = window.ISTANBUL_EN_GUIDE_NOTES || {};
        if (enNotes[p.id]) return enNotes[p.id];
        return this.tPlace(p).summary;
      }
      if (window.ISTANBUL_GUIDE_NOTES && window.ISTANBUL_GUIDE_NOTES[p.id]) {
        return window.ISTANBUL_GUIDE_NOTES[p.id];
      }
      return p.guideNote || p.summary;
    },

    tEvent: function (ev) {
      if (!ev || this.getLang() !== "en") return ev;
      const enEvents = window.ISTANBUL_EN_EVENTS || {};
      return enEvents[ev.id] ? { ...ev, ...enEvents[ev.id] } : ev;
    },

    tRoute: function (r) {
      if (!r || this.getLang() !== "en") return r;
      const enRoutes = window.ISTANBUL_EN_ROUTES || {};
      return enRoutes[r.id] ? { ...r, ...enRoutes[r.id] } : r;
    },

    applyStaticTranslations: function () {
      const lang = this.getLang();
      document.documentElement.lang = lang;
      document.title = this.t("pageTitle");

      const langBtn = document.getElementById("langToggleBtn");
      if (langBtn) {
        langBtn.textContent = lang === "tr" ? "EN" : "TR";
        const label = lang === "tr" ? "Switch to English" : "Türkçeye geç";
        langBtn.title = label;
        langBtn.setAttribute("aria-label", label);
        langBtn.lang = lang === "tr" ? "en" : "tr";
      }

      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        el.textContent = this.t(key);
      });
      document.querySelectorAll("[data-i18n-html]").forEach((el) => {
        const key = el.getAttribute("data-i18n-html");
        el.innerHTML = this.t(key);
      });
      document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        const key = el.getAttribute("data-i18n-placeholder");
        el.setAttribute("placeholder", this.t(key));
      });

      document.querySelectorAll("[data-i18n-title]").forEach((el) => {
        el.title = this.t(el.getAttribute("data-i18n-title"));
      });
      document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
        el.setAttribute("aria-label", this.t(el.getAttribute("data-i18n-aria")));
      });

      // Translate City Kit cards if EN, or restore TR from data-tr
      const kitCards = document.querySelectorAll("#tab-kit .kit-card");
      kitCards.forEach((card, idx) => {
        const h3 = card.querySelector("h3");
        const p = card.querySelector("p");
        if (!h3 || !p) return;
        if (!h3.dataset.tr) h3.dataset.tr = h3.textContent;
        if (!p.dataset.tr) p.dataset.tr = p.innerHTML;
        if (lang === "en" && KIT_EN[idx]) {
          h3.textContent = KIT_EN[idx].title;
          p.innerHTML = KIT_EN[idx].text;
        } else {
          h3.textContent = h3.dataset.tr;
          p.innerHTML = p.dataset.tr;
        }
      });
    }
  };
})();
