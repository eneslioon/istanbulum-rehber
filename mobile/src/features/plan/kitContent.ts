import type { IconName } from '@/components/ui';
import type { Lang } from '@/core/types';

export interface KitSection {
  id: string;
  icon: IconName;
  /** Number to call; it must appear in the text. */
  phone?: { number: string; label: string };
  content: Record<Lang, { title: string; text: string }>;
}

/** Ported from the website's #tab-kit section and KIT_EN. `<strong>` marks bold runs. */
export const KIT: KitSection[] = [
  {
    id: 'card', icon: 'card-outline',
    content: {
      tr: {
        title: 'İstanbulkart, Abonman & Aktarma',
        text: "Metro, tramvay, metrobüs, otobüs, teleferik ve şehir hatları vapurlarının tamamında geçerlidir. İstasyonlardaki sarı/mavi Biletmatik'lerden veya <strong>İstanbulkart Mobil</strong> üzerinden QR kodla kullanılabilir. 2 saat içindeki ilk 5 aktarmada kademeli aktarma indirimi uygulanır; Marmaray ve Metrobüs'te mesafe bazlı ücret çekildiği için çıkışta turnike yanındaki <strong>ücret iade cihazlarına</strong> kartınızı okutmayı unutmayın.",
      },
      en: {
        title: 'Istanbulkart, Passes & Transfers',
        text: 'Works across all metros, trams, metrobus, buses, cable cars, and city ferries. Buy one at yellow/blue Biletmatik kiosks or use QR via <strong>Istanbulkart Mobile</strong>. Up to 5 transfers within 2 hours receive progressive discounts; on Marmaray and Metrobus, tap your card at the <strong>fare refund machines</strong> beside exit turnstiles.',
      },
    },
  },
  {
    id: 'rail', icon: 'subway-outline',
    content: {
      tr: {
        title: 'Ana Raylı Sistem Omurgası',
        text: "Avrupa yakasında <strong>T1 (Kabataş–Bağcılar)</strong> Tarihi Yarımada'nın bel kemiğidir; <strong>M2 (Yenikapı–Hacıosman)</strong> Taksim, Şişli ve Sarıyer'i bağlar; <strong>T5</strong> Haliç kıyısını Eyüp'e taşır. Anadolu yakasında <strong>M4 (Kadıköy–Sabiha Gökçen)</strong> ve <strong>M5 (Üsküdar–Samandıra)</strong> en hızlı hatlardır. Dik yokuşlar için Kabataş–Taksim (F1) ve Karaköy–Beyoğlu (F2 Tarihi Tünel) fünikülerlerini kullanın.",
      },
      en: {
        title: 'Core Rail Transit Network',
        text: 'On the European side, <strong>T1 (Kabataş–Bağcılar)</strong> is the Historic Peninsula backbone; <strong>M2 (Yenikapı–Hacıosman)</strong> connects Taksim, Şişli & Sarıyer; <strong>T5</strong> runs along the Golden Horn. On the Asian side, <strong>M4</strong> & <strong>M5</strong> are fastest. Use funiculars F1 (Kabataş–Taksim) and F2 (Karaköy–Beyoğlu) to skip steep hills.',
      },
    },
  },
  {
    id: 'marmaray', icon: 'train-outline',
    content: {
      tr: {
        title: 'Marmaray & 24 Saat Metrobüs',
        text: "<strong>Marmaray</strong> Halkalı'dan Gebze'ye Boğaz'ın altından 4 dakikada kıtalararası geçiş sağlar ve Sirkeci, Üsküdar, Yenikapı, Kadıköy (Ayrılık Çeşmesi) ile tüm banliyöleri bağlar. <strong>Metrobüs</strong> ise Söğütlüçeşme–Beylikdüzü arasında kendi özel şeridinden <strong>7/24 kesintisiz</strong> çalışır; hafta sonu gece 00:30–05:30 arası M1, M2, M4, M5, M6, M7 metrolarında da Gece Metrosu seferleri vardır.",
      },
      en: {
        title: 'Marmaray & 24/7 Metrobus',
        text: '<strong>Marmaray</strong> crosses under the Bosphorus in 4 minutes connecting Europe and Asia (Sirkeci, Üsküdar, Yenikapı, Kadıköy). <strong>Metrobus</strong> runs <strong>24/7</strong> in its own dedicated lane between Söğütlüçeşme and Beylikdüzü; weekend Night Metro also runs 00:30–05:30 on M1, M2, M4, M5, M6, M7.',
      },
    },
  },
  {
    id: 'ferry', icon: 'boat-outline',
    content: {
      tr: {
        title: 'Vapur, Deniz Taksi & Bisiklet',
        text: "Eminönü, Karaköy, Beşiktaş, Kadıköy ve Üsküdar arası trafiğe takılmadan en keyifli ulaşım yoludur. Boğaz Hattı vapurları Rumeli Kavağı ve Anadolu Kavağı'na kadar çıkar; Haliç Hattı Üsküdar'dan Eyüp'e uğrar. Adalar'a Kabataş, Eminönü, Kadıköy ve Bostancı'dan düzenli vapurlar kalkar; vapurlara ekstra ücret ödemeden bisikletle binebilirsiniz.",
      },
      en: {
        title: 'Ferries, Sea Taxis & Bikes',
        text: "City ferries between Eminönü, Karaköy, Beşiktaş, Kadıköy, and Üsküdar are the most scenic and traffic-free way to cross. Bosphorus lines reach Rumeli/Anadolu Kavağı, and regular ferries serve the Princes' Islands from Kabataş, Eminönü, Kadıköy & Bostancı (bicycles ride free).",
      },
    },
  },
  {
    id: 'museum', icon: 'business-outline',
    content: {
      tr: {
        title: 'Müzekart, E-Bilet & Pazartesi Kuralı',
        text: 'T.C. vatandaşları için yıllık <strong>Müzekart</strong>; Topkapı Sarayı (ana bölüm), Galata Kulesi, Rumeli Hisarı, Ihlamur Kasrı, Yıldız Sarayı ve Arkeoloji Müzeleri gibi Kültür Bakanlığı ile Milli Saraylar noktalarında büyük tasarruf sağlar. <strong>Önemli:</strong> Devlet müzelerinin çoğu <strong>Pazartesi</strong> günleri kapalıdır (Topkapı Sarayı <strong>Salı</strong> günü kapalıdır!); özel müzeler (Pera, Sabancı, Rahmi Koç) ise genellikle Pazartesi kapalıdır.',
      },
      en: {
        title: 'MuseumPass, E-Tickets & Closed Days',
        text: 'MuseumPass Istanbul / Türkiye offers major savings at state & National Palaces sites (Topkapı Palace, Galata Tower, Rumeli Fortress, Ihlamur Pavilion, Yıldız Palace). <strong>Important:</strong> Most state museums close on <strong>Mondays</strong> (Topkapı Palace closes on <strong>Tuesdays</strong>!); private museums (Pera, Sabancı, Rahmi Koç) also usually close Mondays.',
      },
    },
  },
  {
    id: 'airport', icon: 'airplane-outline',
    content: {
      tr: {
        title: 'Havalimanlarından Merkeze (IST & SAW)',
        text: "<strong>İstanbul Havalimanı (IST):</strong> <strong>M11 Metrosu</strong> ile Gayrettepe (M2 aktarma) veya Kağıthane (M7 aktarma) yönüne hızla inebilir, ya da <strong>Havaist</strong> otobüsleriyle Taksim, Kadıköy ve Bakırköy'e geçebilirsiniz. <strong>Sabiha Gökçen (SAW):</strong> <strong>M4 Metrosu</strong> doğrudan terminale bağlıdır; Ayrılık Çeşmesi'nden Marmaray'a, Kadıköy'den vapurlara veya Havabus ile Taksim'e ulaşabilirsiniz.",
      },
      en: {
        title: 'Airport Transfers (IST & SAW)',
        text: '<strong>Istanbul Airport (IST):</strong> Take the fast <strong>M11 Metro</strong> to Gayrettepe (M2) or Kağıthane (M7), or <strong>Havaist</strong> coaches to Taksim, Kadıköy & Bakırköy. <strong>Sabiha Gökçen (SAW):</strong> The <strong>M4 Metro</strong> connects directly inside the terminal to Kadıköy & Marmaray, or take Havabus to Taksim.',
      },
    },
  },
  {
    id: 'rush', icon: 'time-outline',
    content: {
      tr: {
        title: 'Yoğun Saat & Trafik Taktikleri',
        text: 'Hafta içi <strong>07:45–10:00</strong> ve <strong>17:15–19:45</strong> arası köprüler, D-100 ve sahil yolları çok yoğundur. Bu saatlerde taksi veya otobüs yerine mutlaka <strong>Marmaray, M2/M4/M5 Metro, T1 Tramvay</strong> veya <strong>vapur</strong> tercih edin. İstiklal, Eminönü ve Kadıköy Çarşı gibi yoğun noktalarda yürümek araçtan her zaman daha hızlıdır.',
      },
      en: {
        title: 'Rush Hour & Traffic Tactics',
        text: 'Avoid road traffic on weekdays between <strong>07:45–10:00</strong> and <strong>17:15–19:45</strong> when bridges and coastal roads jam. Always prefer <strong>Marmaray, M2/M4/M5 Metro, T1 Tram</strong>, or <strong>ferries</strong>. Walking in İstiklal, Eminönü, and Kadıköy Çarşı is almost always faster than driving.',
      },
    },
  },
  {
    id: 'apps', icon: 'phone-portrait-outline',
    phone: { number: '153', label: 'ALO 153 (Beyaz Masa)' },
    content: {
      tr: {
        title: 'Hayat Kurtaran Uygulamalar & Acil Hatlar',
        text: 'Otobüs saatleri için <strong>Otobüsüm Nerede</strong>, anlık yol durumu için <strong>İBB CepTrafik</strong>, taksi çağırmak için <strong>BiTaksi / iTaksi</strong> (taksimetre ve güzergah takibi için) kullanın. Meydanlarda ve toplu taşımada <strong>İBB Wi-Fi</strong> ücretsizdir. Turist danışma, kayıp eşya ve şehir içi tüm sorunlar için <strong>ALO 153 (Beyaz Masa)</strong> 7/24 hizmet verir.',
      },
      en: {
        title: 'Essential Apps & ALO 153',
        text: 'Use <strong>Otobüsüm Nerede</strong> for live bus arrivals, <strong>İBB CepTrafik</strong> for traffic, and <strong>BiTaksi / iTaksi</strong> for metered taxis. Free <strong>İBB Wi-Fi</strong> is available in major squares and transit. Call <strong>ALO 153 (Beyaz Masa)</strong> 24/7 for tourist assistance or lost items.',
      },
    },
  },
];
