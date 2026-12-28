import { useCallback, useEffect, useState } from "react";
import { STRINGS } from "@/lib/i18nStrings";

// UI translation for the app shell, home shelves, player and settings.
// Keys are the English labels; a missing key falls back to English.
const DICT = {
  Swahili: {
    Home: "Mwanzo", Discover: "Gundua", Trending: "Maarufu", Upcoming: "Zinazokuja", "Top Rated": "Bora Zaidi",
    Movies: "Filamu", "TV Series": "Mifulani", Anime: "Anime", "Live TV": "TV Moja kwa Moja", Genres: "Aina",
    Search: "Tafuta", "Kids Live TV": "TV ya Watoto", "YouTube Kids": "YouTube ya Watoto", "Kids Shows": "Vipindi vya Watoto",
    "Watch by provider": "Tazama kwa mtoa huduma", "My Watchlist": "Orodha Yangu", "Continue Watching": "Endelea Kutazama",
    Watched: "Zilizotazamwa", Favourites: "Vipendwa", "My Stats": "Takwimu Zangu", "Monthly Recap": "Muhtasari wa Mwezi",
    "Cinider Wrapped": "Cinider Wrapped", "My Awards": "Tuzo Zangu", "Phone remote": "Rimoti ya Simu",
    Settings: "Mipangilio", "Help & Support": "Msaada", Browse: "Vinjari", "Your lists": "Orodha Zako",
    "Your Cinema": "Sinema Yako", Kids: "Watoto", More: "Zaidi", "Switch profile": "Badilisha Wasifu",
    "On air": "Hewani", channels: "chaneli", "loading all sources…": "inapakia vyanzo…",
    "Pick a channel to start watching": "Chagua chaneli kuanza kutazama",
    "It plays right here on this page": "Inacheza hapa hapa kwenye ukurasa",
    "Search channel name or number": "Tafuta jina au namba ya chaneli", Add: "Ongeza", "Add playlist": "Ongeza orodha",
    "Liked channels": "Chaneli ulizopenda", "All channels": "Chaneli zote", "Kids channels": "Chaneli za watoto",
    "Load more channels": "Pakia chaneli zaidi", "No channels match this filter.": "Hakuna chaneli inayolingana.",
    "No liked channels yet — tap the heart on a channel": "Hakuna chaneli ulizopenda bado — gusa moyo",
    "By type": "Kwa aina", "By country": "Kwa nchi", "All countries": "Nchi zote",
    General: "Jumla", Display: "Onyesho", Appearance: "Muonekano", Personalisation: "Ubinafsishaji",
    Notifications: "Arifa", "Storage and data": "Hifadhi na data", "Privacy and security": "Faragha na usalama",
    "About and support": "Kuhusu na msaada", "Theme colour": "Rangi ya mandhari", "Default player server": "Seva chaguo-msingi",
    "Player servers": "Seva za kicheza", Sound: "Sauti", Profile: "Wasifu", "App Language": "Lugha ya programu",
    Theme: "Mandhari", Dark: "Giza", Light: "Mwanga", "Font family": "Aina ya herufi", "Text colour": "Rangi ya maandishi",
    "Accent colour": "Rangi ya msisitizo", "Default View": "Mwonekano chaguo-msingi", "Poster Size": "Ukubwa wa bango",
    "Grid Columns": "Safu wima", "Show Movie Ratings": "Onyesha makadirio", "Show Release Year": "Onyesha mwaka",
    "Reduce Motion": "Punguza mwendo", "App Lock": "Kufuli ya programu", "Clear Cache": "Futa akiba",
    "Reset App": "Weka upya", "Save server": "Hifadhi seva", Remove: "Ondoa", Clear: "Futa", Reset: "Weka upya",
    Read: "Soma", Check: "Angalia", View: "Tazama", Rate: "Kadiria", About: "Kuhusu",
    "Privacy Policy": "Sera ya faragha", "Terms of Service": "Masharti", "App Version": "Toleo la programu",
  },
  French: {
    Home: "Accueil", Discover: "Découvrir", Trending: "Tendances", Upcoming: "À venir", "Top Rated": "Mieux notés",
    Movies: "Films", "TV Series": "Séries", Anime: "Animé", "Live TV": "TV en direct", Genres: "Genres",
    Search: "Rechercher", "Kids Live TV": "TV enfants", "YouTube Kids": "YouTube Kids", "Kids Shows": "Séries enfants",
    "Watch by provider": "Par plateforme", "My Watchlist": "Ma liste", "Continue Watching": "Reprendre",
    Watched: "Vus", Favourites: "Favoris", "My Stats": "Mes stats", "Monthly Recap": "Récap du mois",
    "Cinider Wrapped": "Cinider Wrapped", "My Awards": "Mes récompenses", "Phone remote": "Télécommande",
    Settings: "Paramètres", "Help & Support": "Aide", Browse: "Parcourir", "Your lists": "Vos listes",
    "Your Cinema": "Votre cinéma", Kids: "Enfants", More: "Plus", "Switch profile": "Changer de profil",
    "On air": "En direct", channels: "chaînes", "loading all sources…": "chargement des sources…",
    "Pick a channel to start watching": "Choisissez une chaîne pour commencer",
    "It plays right here on this page": "La lecture se fait sur cette page",
    "Search channel name or number": "Chercher un nom ou un numéro", Add: "Ajouter", "Add playlist": "Ajouter une liste",
    "Liked channels": "Chaînes aimées", "All channels": "Toutes les chaînes", "Kids channels": "Chaînes enfants",
    "Load more channels": "Charger plus", "No channels match this filter.": "Aucune chaîne pour ce filtre.",
    "No liked channels yet — tap the heart on a channel": "Aucune chaîne aimée — touchez le cœur",
    "By type": "Par type", "By country": "Par pays", "All countries": "Tous les pays",
    General: "Général", Display: "Affichage", Appearance: "Apparence", Personalisation: "Personnalisation",
    Notifications: "Notifications", "Storage and data": "Stockage et données", "Privacy and security": "Confidentialité",
    "About and support": "À propos et aide", "Theme colour": "Couleur du thème", "Default player server": "Serveur par défaut",
    "Player servers": "Serveurs du lecteur", Sound: "Son", Profile: "Profil", "App Language": "Langue de l'app",
    Theme: "Thème", Dark: "Sombre", Light: "Clair", "Font family": "Police", "Text colour": "Couleur du texte",
    "Accent colour": "Couleur d'accent", "Default View": "Vue par défaut", "Poster Size": "Taille des affiches",
    "Grid Columns": "Colonnes", "Show Movie Ratings": "Afficher les notes", "Show Release Year": "Afficher l'année",
    "Reduce Motion": "Réduire les animations", "App Lock": "Verrouillage", "Clear Cache": "Vider le cache",
    "Reset App": "Réinitialiser", "Save server": "Enregistrer", Remove: "Retirer", Clear: "Vider", Reset: "Réinitialiser",
    Read: "Lire", Check: "Vérifier", View: "Voir", Rate: "Noter", About: "À propos",
    "Privacy Policy": "Confidentialité", "Terms of Service": "Conditions", "App Version": "Version",
  },
  Spanish: {
    Home: "Inicio", Discover: "Descubrir", Trending: "Tendencias", Upcoming: "Próximos", "Top Rated": "Mejor valoradas",
    Movies: "Películas", "TV Series": "Series", Anime: "Anime", "Live TV": "TV en vivo", Genres: "Géneros",
    Search: "Buscar", "Kids Live TV": "TV infantil", "YouTube Kids": "YouTube Kids", "Kids Shows": "Series infantiles",
    "Watch by provider": "Por proveedor", "My Watchlist": "Mi lista", "Continue Watching": "Seguir viendo",
    Watched: "Vistas", Favourites: "Favoritas", "My Stats": "Mis stats", "Monthly Recap": "Resumen mensual",
    "Cinider Wrapped": "Cinider Wrapped", "My Awards": "Mis premios", "Phone remote": "Mando del móvil",
    Settings: "Ajustes", "Help & Support": "Ayuda", Browse: "Explorar", "Your lists": "Tus listas",
    "Your Cinema": "Tu cine", Kids: "Niños", More: "Más", "Switch profile": "Cambiar perfil",
    "On air": "En vivo", channels: "canales", "loading all sources…": "cargando fuentes…",
    "Pick a channel to start watching": "Elige un canal para empezar",
    "It plays right here on this page": "Se reproduce aquí mismo",
    "Search channel name or number": "Buscar nombre o número", Add: "Añadir", "Add playlist": "Añadir lista",
    "Liked channels": "Canales que te gustan", "All channels": "Todos los canales", "Kids channels": "Canales infantiles",
    "Load more channels": "Cargar más", "No channels match this filter.": "Ningún canal coincide.",
    "No liked channels yet — tap the heart on a channel": "Aún no hay canales favoritos — toca el corazón",
    "By type": "Por tipo", "By country": "Por país", "All countries": "Todos los países",
    General: "General", Display: "Pantalla", Appearance: "Apariencia", Personalisation: "Personalización",
    Notifications: "Notificaciones", "Storage and data": "Almacenamiento", "Privacy and security": "Privacidad",
    "About and support": "Acerca de y ayuda", "Theme colour": "Color del tema", "Default player server": "Servidor por defecto",
    "Player servers": "Servidores", Sound: "Sonido", Profile: "Perfil", "App Language": "Idioma de la app",
    Theme: "Tema", Dark: "Oscuro", Light: "Claro", "Font family": "Tipografía", "Text colour": "Color del texto",
    "Accent colour": "Color de acento", "Default View": "Vista por defecto", "Poster Size": "Tamaño del póster",
    "Grid Columns": "Columnas", "Show Movie Ratings": "Mostrar puntuaciones", "Show Release Year": "Mostrar año",
    "Reduce Motion": "Reducir movimiento", "App Lock": "Bloqueo", "Clear Cache": "Borrar caché",
    "Reset App": "Restablecer", "Save server": "Guardar servidor", Remove: "Quitar", Clear: "Borrar", Reset: "Restablecer",
    Read: "Leer", Check: "Comprobar", View: "Ver", Rate: "Valorar", About: "Acerca de",
    "Privacy Policy": "Privacidad", "Terms of Service": "Términos", "App Version": "Versión",
  },
  Arabic: {
    Home: "الرئيسية", Discover: "اكتشف", Trending: "الأكثر رواجًا", Upcoming: "قريبًا", "Top Rated": "الأعلى تقييمًا",
    Movies: "أفلام", "TV Series": "مسلسلات", Anime: "أنيمي", "Live TV": "بث مباشر", Genres: "التصنيفات",
    Search: "بحث", "Kids Live TV": "بث للأطفال", "YouTube Kids": "يوتيوب للأطفال", "Kids Shows": "برامج الأطفال",
    "Watch by provider": "حسب المزوّد", "My Watchlist": "قائمتي", "Continue Watching": "متابعة المشاهدة",
    Watched: "تمت مشاهدته", Favourites: "المفضلة", "My Stats": "إحصائياتي", "Monthly Recap": "ملخص الشهر",
    "Cinider Wrapped": "سينيدر رابّد", "My Awards": "جوائزي", "Phone remote": "ريموت الهاتف",
    Settings: "الإعدادات", "Help & Support": "المساعدة", Browse: "تصفح", "Your lists": "قوائمك",
    "Your Cinema": "سينماك", Kids: "الأطفال", More: "المزيد", "Switch profile": "تغيير الملف",
    "On air": "على الهواء", channels: "قناة", "loading all sources…": "جارٍ تحميل المصادر…",
    "Pick a channel to start watching": "اختر قناة لبدء المشاهدة",
    "It plays right here on this page": "يعمل هنا في هذه الصفحة",
    "Search channel name or number": "ابحث باسم القناة أو رقمها", Add: "إضافة", "Add playlist": "إضافة قائمة",
    "Liked channels": "القنوات المفضلة", "All channels": "كل القنوات", "Kids channels": "قنوات الأطفال",
    "Load more channels": "تحميل المزيد", "No channels match this filter.": "لا توجد قنوات مطابقة.",
    "No liked channels yet — tap the heart on a channel": "لا قنوات مفضلة بعد — اضغط القلب",
    "By type": "حسب النوع", "By country": "حسب البلد", "All countries": "كل البلدان",
    General: "عام", Display: "العرض", Appearance: "المظهر", Personalisation: "التخصيص",
    Notifications: "الإشعارات", "Storage and data": "التخزين والبيانات", "Privacy and security": "الخصوصية والأمان",
    "About and support": "حول والدعم", "Theme colour": "لون الواجهة", "Default player server": "الخادم الافتراضي",
    "Player servers": "خوادم المشغل", Sound: "الصوت", Profile: "الملف", "App Language": "لغة التطبيق",
    Theme: "الواجهة", Dark: "داكن", Light: "فاتح", "Font family": "نوع الخط", "Text colour": "لون النص",
    "Accent colour": "لون التمييز", "Default View": "العرض الافتراضي", "Poster Size": "حجم الملصق",
    "Grid Columns": "الأعمدة", "Show Movie Ratings": "إظهار التقييمات", "Show Release Year": "إظهار السنة",
    "Reduce Motion": "تقليل الحركة", "App Lock": "قفل التطبيق", "Clear Cache": "مسح الذاكرة",
    "Reset App": "إعادة الضبط", "Save server": "حفظ الخادم", Remove: "إزالة", Clear: "مسح", Reset: "إعادة",
    Read: "قراءة", Check: "تحقق", View: "عرض", Rate: "تقييم", About: "حول",
    "Privacy Policy": "سياسة الخصوصية", "Terms of Service": "الشروط", "App Version": "إصدار التطبيق",
  },
};

const LANGS = { English: "en", Swahili: "sw", French: "fr", Spanish: "es", Arabic: "ar" };
const SETTINGS_KEY = "app_settings";
const SETTINGS_EVT = "app-settings-updated";

/** The language currently saved in settings (safe before hydration). */
export function currentLanguage() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}").language || "English";
  } catch {
    return "English";
  }
}

export function translate(language, key) {
  const dict = DICT[language];
  if (dict && dict[key]) return dict[key];
  const extra = STRINGS[key];
  const code = LANGS[language];
  return (extra && code && extra[code]) || key;
}

/** Translate hook — re-renders the caller whenever the language setting changes. */
export function useT() {
  // Start on English so the server and first client render agree, then read
  // the saved language in the effect.
  const [language, setLanguage] = useState("English");

  useEffect(() => {
    const refresh = () => setLanguage(currentLanguage());
    window.addEventListener(SETTINGS_EVT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(SETTINGS_EVT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return useCallback((key) => translate(language, key), [language]);
}

export function applyLanguage(language) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = LANGS[language] || "en";
  // The TV layout stays left-to-right in every language, Arabic included.
  document.documentElement.dir = "ltr";
}