/* ==========================================================================
   Hikmah — Offline-First Islamic Microlearning PWA (EN | SW)
   ========================================================================== */

const EDGE_TTS_MODULE_URL = "https://esm.sh/edge-tts-ts";
let edgeCommunicateCtor = null;

async function getEdgeCommunicate() {
  if (edgeCommunicateCtor) return edgeCommunicateCtor;
  const mod = await import(EDGE_TTS_MODULE_URL);
  edgeCommunicateCtor = mod?.Communicate || mod?.default?.Communicate || null;
  return edgeCommunicateCtor;
}

const API_URL = "https://script.google.com/macros/s/AKfycbx8c6VkrfaA6UtymDEciVMD7IbjX5sU0Z3yBvarSJaFQmW0MiskrQMNYb3LVnfAuwv6Ew/exec";

const STORAGE_KEYS = {
  CARDS: "hikmah_stash_cards_v2",
  PENDING: "hikmah_stash_pending_posts_v1",
  REFLECTIONS: "hikmah_stash_reflections_v1",
  JOURNEYS: "hikmah_stash_journey_progress_v1",
  STASHES: "hikmah_stash_folders_v1",
  NOTES: "hikmah_stash_tadabbur_notes_v1",
  SRS: "hikmah_stash_muraqabah_srs_v1",
  BARAKAH_TIME: "hikmah_stash_barakah_time_v1",
  QURAN_AUDIO: "hikmah_stash_quran_audio_v1",
  AMALS: "hikmah_stash_amals_v1",
  DHIKR: "hikmah_stash_dhikr_v1",
  STORIES_SEEN: "hikmah_stash_stories_seen_v1",
  READ_CARDS: "hikmah_stash_read_cards_v1",
  ESSENTIALS: "hikmah_stash_essentials_v1",
  ESSENTIALS_MASTERED: "hikmah_stash_essentials_mastered_v1",
  PRAYER_CACHE: "hikmah_stash_prayer_cache_v1",
  PRAYER_LOC: "hikmah_stash_prayer_loc_v1",
  PREFS: "hikmah_stash_prefs_v1"
};

const DEFAULT_CATEGORIES = [
  "Seerah",
  "Quran Reflections",
  "Sahaba Stories",
  "Tazkiyah",
  "Prophetic Character"
];

const DEFAULT_MOODS = [
  "Facing Hardship",
  "Need Gratitude",
  "Seeking Focus",
  "Family & Marriage"
];

const DEFAULT_STASHES = {
  "Favorites": [],
  "Heart Softeners": [],
  "Daily Sunnah": []
};

const SRS_INTERVALS_DAYS = [1, 3, 7, 14, 30];
const DAILY_GOAL = 5;

/* ==================== EN | SW LOCALIZATION DICTIONARY ==================== */
const I18N = {
  en: {
    pageTitle: "Hikmah — Daily Islamic Wisdom",
    btnAdd: "Add",
    navHome: "Home Feed",
    navJourneys: "Journeys",
    navStashes: "My Stashes",
    jumuahBadge: "✦ Jumu'ah Mubarak",
    jumuahBanner: "<strong>Jumu'ah Reflections:</strong> Send abundant salawat upon the Prophet ﷺ, recite Surah Al-Kahf, and seek the blessed hour of du'a before Maghrib.",
    heroSubtitle: "Pause for five quiet reflections today and carry one amal into your day.",
    ringLabel: "Reflections",
    habitCaption: "Today's 5 Reflections",
    habitGoalMet: "MashaAllah • Daily Goal Met!",
    streakChip: (n) => `✦ ${n} Day Streak`,
    totalCardsChip: (n) => `${n} Wisdom Card${n === 1 ? "" : "s"}`,
    searchPlaceholder: "Search titles, sources, Quran, Hadith, or reflections…",
    btnReset: "Reset",
    labelCategories: "Categories",
    labelMoodSOS: "Mood SOS",
    allCategory: "All",
    showingCards: (n) => `Showing ${n} wisdom card${n === 1 ? "" : "s"}`,
    showingFiltered: (n, total, parts) => `Showing ${n} of ${total} cards (${parts})`,
    moodPrefix: "Mood",
    arabicLabel: "Arabic Text",
    showArabic: "Show Arabic",
    hideArabic: "Hide Arabic",
    todaysAmal: "✦ Today's Amal",
    todaysAmalCanvas: "TODAY'S AMAL",
    personalNoteLabel: "✎ Personal Tadabbur Note",
    pendingSync: " • Pending Sync",
    btnReflect: "○ Reflect",
    btnReflected: "✓ Reflected",
    btnStash: "🔖 Stash",
    btnStashed: (n) => `🔖 Stashed (${n})`,
    btnTadabbur: "✎ Tadabbur",
    btnTadabburDone: "✎ Tadabbur ✓",
    btnShareImage: "↗ Share Image",
    btnListen: "🔊 Listen",
    btnLoadingListen: "Loading…",
    btnStopListen: "⏹ Stop",
    btnAutoPlay: "Auto-Play",
    btnAutoPlayActive: "Playing",
    barakahShort: "Barakah",
    barakahFull: "Barakah Time",
    menuSyncTitle: "Sync Library",
    menuSyncNow: "Refresh DB",
    menuLanguage: "Language / Lugha",
    menuAutoPlay: "Hands-Free Audio",
    menuVoice: "Narration Voice",
    menuNightMode: "Night Mode",
    menuClassicMode: "Classic Mode",
    menuArabicOn: "Arabic: On",
    menuArabicOff: "Arabic: Off",
    statusAll: "All",
    statusUnread: "Unread",
    statusStashed: "Stashed",
    quickSearchPlaceholder: "Search EN, SW, source…",
    btnFilters: "Filters",
    modeReels: "Swipe",
    modeList: "List",
    verifiedSourceTag: "Verified Source",
    reelHint: "Double-tap to Stash • Swipe ↑ for next",
    toastBarakahTime: (m, s) => m > 0
      ? `Barakah Time today: ${m} min ${s}s reclaimed for wisdom ✦`
      : `Barakah Time today: ${s}s reclaimed for wisdom ✦`,
    toastDoubleTapStashed: "Saved to My Stashes ✦",
    toastDoubleTapAlready: "Already in My Stashes ✦",
    toastAutoPlayOn: "Hands-free Auto-Play ON — listening like a podcast 🔊",
    toastAutoPlayOff: "Hands-free Auto-Play paused",
    toastSpeechUnsupported: "Audio narration is not supported in this browser",
    toastAutoPlayEnd: "Finished narrating all cards in this feed ✦",
    toastVoiceChanged: (name) => `Narration voice: ${name}`,
    voiceGroupRecommended: "Recommended",
    voiceStudioOption: "★ Studio Neural (MP3)",
    voiceAutoOption: "★ Auto Best Device Voice",
    voiceGroupDevice: "Installed Voices",
    voiceGroupOther: "Other Device Voices",
    audioLabelQuran: "Qur'an Recitation • Alafasy",
    audioLabelArabic: "Arabic Voice • Hamed",
    btnHearArabic: "🔊 Hear Arabic",
    audioLabelStudio: "Edge Neural • EN",
    audioLabelSynthesizing: "Preparing Neural Voice…",
    audioLabelDevice: "Offline Voice • EN",
    // Story Rings, Dhikr, Quizzes & Amal Streak
    storyTodays5: "Today's 5",
    storySeerah: "2-Min Seerah",
    storySalaf: "Salaf Gems",
    storyMorningDuas: "Morning Duas",
    storyEveningDuas: "Evening Shield",
    toastNoDuasYet: "Sync live DB to load Morning & Evening Duas",
    storySurprise: "Surprise Me",
    storyPrev: "Prev",
    storyNext: "Next",
    storyFinish: "Finish Story ✦",
    toastStoryDone: (name) => `MashaAllah! Completed "${name}" story deck ✦`,
    btnMarkAmal: "○ Mark Amal Done",
    btnAmalCompleted: "✓ Amal Completed",
    toastAmalDone: (n, streak) => `MashaAllah! Amal completed • ${n} today • ${streak}-day streak 🔥`,
    toastAmalRemoved: "Amal unmarked for today",
    toastStreakSummary: (amals, days) => `${amals} Amal${amals === 1 ? "" : "s"} completed today • ${days}-day consecutive streak 🔥`,
    dhikrEyebrow: "✦ Tap-to-Count Dhikr",
    dhikrPrompt: (target) => `Tap the circle ${target} times to complete this dhikr`,
    dhikrCompletePrompt: "MashaAllah! Target reached & Amal completed ✓",
    toastDhikrDone: (target) => `MashaAllah! Completed ${target}x Dhikr & marked Amal done ✦`,
    quizBadge: "🧠 10-Second Quiz",
    quizTimer: "10s Challenge",
    quizAnsweredTag: "Completed",
    quizQFigure: "Who is connected to this wisdom?",
    quizQSource: "Which verified source anchors this lesson?",
    quizQTitle: "Which wisdom card teaches this Amal?",
    quizRight: "✓ MashaAllah! Spot on.",
    quizWrong: (ans) => `Close! The right answer is: ${ans}`,
    emptySearchTitle: "No matching wisdom cards",
    emptySearchDesc: "Try clearing your filters or add a new reflection to Hikmah.",
    btnShowAllCards: "Show All Cards",

    // Sync states
    syncConnecting: "Connecting…",
    syncSyncing: "Syncing live DB…",
    syncRefreshing: "Refreshing…",
    syncLive: (n) => `Live DB • ${n} cards`,
    syncCached: (n) => `Cached • ${n} cards`,
    syncOffline: (n) => `Offline • ${n} cards`,

    // Journeys
    journeysEyebrow: "Structured Microlearning",
    journeysTitle: "Guided Journeys",
    journeysDesc: "Walk day-by-day through themed reflections from the Qur'an and Seerah, tracking your spiritual progress step by step.",
    btnAllJourneys: "All Journeys",
    btnPrevDay: "← Previous Day",
    emptyJourneysTitle: "No Guided Journeys Yet",
    emptyJourneysDesc: "Assign a Journey name to any wisdom card using the + Add button to build a multi-day mini-course.",
    miniCourseBadge: (n) => `${n}-Day Mini-Course`,
    daysProgress: (done, total, pct) => `${done}/${total} Days (${pct}%)`,
    daysRatio: (done, total) => `${done} / ${total} Days`,
    dayPreviewPrefix: "Day 1",
    dayStep: (n) => `Day ${n}`,
    ctaBeginJourney: "Begin Journey",
    ctaCompletedRevisit: "Completed ✓ • Revisit",
    ctaContinueDay: (n) => `Continue Day ${n}`,
    ctaJourneyCompleted: "✓ Journey Completed!",
    ctaCompleteFinal: "Complete Final Day ✓",
    ctaNextDay: (n) => `Next: Day ${n} →`,
    ctaCompleteAndContinue: (n) => `Complete Day ${n} & Continue →`,

    // My Stashes & Muraqabah
    muraqabahEyebrow: "✦ Muraqabah Spaced-Repetition",
    muraqabahTitle: "Revisit & Reflect",
    btnMarkRevisited: "✓ Mark Revisited",
    btnTadabburNote: "✎ Tadabbur Note",
    btnNextCard: "Next Card →",
    myStashesHeading: "My Stashes",
    btnNewStash: "+ New Stash",
    allSavedLabel: (n) => `All Saved (${n})`,
    tadabburNotesLabel: (n) => `Tadabbur Notes (${n})`,
    muraqabahCycle: (count, days) => `Review #${count} • ${days}d cycle`,
    muraqabahFirstRecall: "First Recall • 1d cycle",
    muraqabahAmalLabel: "Today's Amal",
    muraqabahNoteLabel: "Your Tadabbur",
    emptyNotesTitle: "No Tadabbur Notes Yet",
    emptyNotesDesc: "Tap '✎ Tadabbur' on any wisdom card to write private heart reflections stored only on your device.",
    emptyStashTitle: "This Stash Is Empty",
    emptyStashDesc: "Tap '🔖 Stash' on any card in the Home Feed to save it into your custom Stash folders.",
    btnExploreHome: "Explore Home Feed",
    promptNewFolder: "Name your new Stash folder (e.g., Ramadan Prep, Gratitude):",

    // Modals
    modalAddEyebrow: "Quick-Add Creator",
    modalAddTitle: "New Wisdom Card",
    fieldCategory: "Category *",
    fieldMood: "Mood SOS Tag *",
    fieldJourney: "Guided Journey (optional)",
    phJourney: "e.g., Prophetic Emotional Intelligence",
    fieldTitle: "Hook Title *",
    phTitle: "A compelling headline for this wisdom card…",
    fieldArabic: "Arabic Text (optional)",
    fieldBody: "Insightful Story / Reflection (3–4 sentences) *",
    phBody: "Share the reflection, context, and heart-level takeaway…",
    fieldSource: "Exact Source Reference *",
    phSource: "e.g., Sahih al-Bukhari 6114 or Surah Yusuf 12:86",
    fieldAction: "Today's Amal (Actionable Prompt) *",
    phAction: "One concrete, practical step to practice this wisdom today…",
    swOptionalSummary: "+ Optional Swahili Translation (Title_SW, Body_SW, Action_SW)",
    fieldTitleSW: "Swahili Title (Title_SW)",
    fieldBodySW: "Swahili Reflection (Body_SW)",
    fieldActionSW: "Swahili Today's Amal (Action_SW)",
    btnCancel: "Cancel",
    btnSaveSync: "Save & Sync Card",
    modalStashEyebrow: "Organize Wisdom",
    modalStashTitle: "Save to Stash",
    phNewStash: "Create new Stash folder…",
    btnCreate: "Create",
    btnDone: "Done",
    modalNoteEyebrow: "Private Reflection",
    modalNoteTitle: "Tadabbur Note",
    fieldTadabbur: "Your Private Reflection (stored only on this device)",
    phTadabbur: "What stirred in your heart while reading this? How does it connect to your week?",
    notePrivateHint: "Private to your browser — never uploaded.",
    noteLastReflected: (dt) => `Last reflected: ${dt}`,
    btnDeleteNote: "Delete Note",
    btnSaveTadabbur: "Save Tadabbur",
    modalShareEyebrow: "1080 × 1920 WhatsApp Status",
    modalShareTitle: "Share Wisdom Card",
    shareIncludeArabic: "Include Arabic text on share card",
    btnShareWhatsApp: "Share Image (WhatsApp)",
    btnDownloadPNG: "Download PNG",
    btnCopyCardLink: "Copy Direct Link",
    shareThemeEmerald: "Emerald Manuscript",
    shareThemeMidnight: "Midnight Gold",
    shareThemeParchment: "Warm Parchment",
    shareCanvasFooter: "DAILY ISLAMIC WISDOM  •  REFLECT & ACT",
    shareTextSuffix: "Shared from Hikmah",
    menuDeviceSync: "Sync Devices",
    btnNeedPeace: "Need Peace?",
    jumuahShort: "✦ Al-Kahf",
    syncModalEyebrow: "Phone ↔ iPad ↔ Desktop",
    syncModalTitle: "Sync Your Progress",
    syncModalDesc: "Transfer your Stashes, private Tadabbur notes, Amal Streaks, Journey progress, and Read history across devices — no account required.",
    syncExportHeading: "1. Export From This Device",
    btnCopySyncCode: "📋 Copy Sync Code",
    btnDownloadBackup: "↓ Save Backup (.json)",
    syncImportHeading: "2. Import Onto This Device",
    syncMergeLabel: "Smart Merge (keep both devices)",
    phPasteSyncCode: "Paste your HIKMAH1:... sync code here…",
    btnRestoreSync: "✓ Restore & Sync",
    btnUploadBackup: "↑ Load .json File",
    prayerModalEyebrow: "AlAdhan Prayer Companion",
    prayerModalTitle: "Today's Prayer Times",
    btnUseGPS: "📍 Use My GPS",
    phPrayerCity: "City (e.g., Dar es Salaam, London)",
    phPrayerCountry: "Country (e.g., Tanzania, UK)",
    btnUpdateCity: "Update",
    prayerNextIn: (name, timeStr) => `${name} in ${timeStr}`,
    prayerPhaseMorning: "🌅 Morning Duas Story Ring is active (Fajr → Asr).",
    prayerPhaseEvening: "🌙 Evening Shield Story Ring is active (Asr → Fajr).",
    prayerJumuahTip: " ✦ Jumu'ah Mubarak — recite Surah Al-Kahf & send abundant Salawat today.",
    sosEyebrow: "✦ 60-Second Calm Mode",
    sosTitle: "Heart SOS — Find Sakinah",
    sosIntro: "Take 60 quiet seconds with Allah. Choose what your heart is carrying right now:",
    sosBreathInhale: "Inhale Slowly",
    sosBreathHold: "Hold Gently",
    sosBreathExhale: "Exhale & Release",
    sosBreathSub: "Breathe deeply and soften your shoulders — Allah is near.",
    sosBtnToAyah: "Continue to Ayah →",
    sosBtnPlayAyah: "🔊 Listen to Alafasy Recitation",
    sosBtnPlayingAyah: "⏹ Stop Recitation",
    sosDuaHeading: "Prophetic Du'a for Your Heart",
    sosBtnToDhikr: "Continue to Dhikr →",
    sosDhikrTapHint: "Tap to count",
    sosDhikrDoneTitle: "May Allah fill your heart with lasting sakinah ✦",
    sosBtnBackHome: "Return to Feed ✦",
    sosBtnChangeMood: "← Choose Another",
    toastLinkCopied: "Direct card link copied! Share anywhere ✦",
    toastDeepLinkOpened: (id) => `Opened shared wisdom card ${id} ✦`,
    toastSyncCodeCopied: "Sync code copied! Paste on your iPad or Phone ✦",
    toastSyncDownloaded: "Saved hikmah-backup.json!",
    toastSyncRestored: (stashes, notes) => `Synced! ${stashes} stashed cards & ${notes} Tadabbur notes ready ✦`,
    toastSyncInvalid: "Invalid sync code — please paste a complete HIKMAH1:... code",
    toastPrayerUpdated: (loc) => `Prayer times updated for ${loc} 🕌`,
    toastPrayerGPSDenied: "Location unavailable — enter your city below instead",

    // Essentials (Fard 'Ayn) Handbook
    modeDailyHikmah: "Daily Hikmah",
    modeEssentialsFull: "Essentials (Fard 'Ayn)",
    navDailyHikmah: "Daily Hikmah",
    navEssentials: "Essentials",
    essentialsEyebrow: "Practical Islamic Handbook",
    essentialsTitle: "Essentials (Fard 'Ayn)",
    essentialsDesc: "Step-by-step rulings every Muslim needs daily — anchored in verified Qur'an & Sunnah proofs, common mistakes to avoid, and mastery tracking.",
    essentialsSearchPh: "Search wudu, salah, fasting, zakah, riba…",
    btnAllModules: "All Modules",
    essentialsMasteredCount: (done, total) => `${done} / ${total} Mastered`,
    essentialsLessonsCount: (n) => `${n} Lesson${n === 1 ? "" : "s"}`,
    essentialsOpenModule: "Open Module →",
    essentialsModuleDone: "Mastered ✓ • Review",
    essentialsProofLabel: "Arabic Proof & Transliteration",
    essentialsStepsHeading: "Step-by-Step Practical Guide",
    essentialsExceptionHeading: "If Exception / Common Mistake",
    btnMarkMastered: "○ Mark Mastered",
    btnMasteredDone: "✓ Mastered",
    toastEssentialMastered: (id) => `MashaAllah! Marked ${id} as Mastered ✓`,
    toastEssentialUnmastered: (id) => `Unmarked ${id} from Mastered`,
    essentialsEmptySearch: "No matching Essentials lessons found",

    // Toasts
    toastLangSwitched: "Language set to English",
    toastSynced: (n) => `Synced ${n} cards from Hikmah DB`,
    toastOfflineCache: "Offline mode — showing cached wisdom cards",
    toastRemovedReflection: "Removed from today's reflections",
    toastGoalMet: "MashaAllah! You completed Today's 5 Reflections ✦",
    toastReflectionLogged: (n, goal) => `Reflection logged • ${n}/${goal} today`,
    toastArabicShown: "Arabic text shown",
    toastArabicHidden: "Arabic text hidden",
    toastNightOn: "Night Reading mode enabled",
    toastManuscriptOn: "Classic Manuscript mode enabled",
    toastDayComplete: (day, next) => `Day ${day} complete! Moving to Day ${next}`,
    toastJourneyDone: (name) => `MashaAllah! Completed "${name}" ✦`,
    toastRevisited: (days) => `Revisited! Scheduled next recall in ${days} day${days > 1 ? "s" : ""}`,
    toastCreatedStash: (name) => `Created Stash "${name}"`,
    toastSavedToStash: (name) => `Saved to "${name}"`,
    toastSavedLocalSyncing: "Saved locally • Syncing to Hikmah DB…",
    toastPublishedSynced: "Card published & synced to Hikmah DB ✓",
    toastSavedOfflineQueue: "Saved offline — will sync to DB when online",
    toastNoteSaved: "Private Tadabbur note saved",
    toastNoteDeleted: "Tadabbur note removed",
    toastShared: "Shared wisdom card!",
    toastDownloadedPNG: "Saved 1080×1920 WhatsApp Status PNG!",
    toastBackOnline: "Back online — syncing Hikmah DB",

    // Canonical taxonomy display translations
    categories: {
      "All": "All",
      "Seerah": "Seerah",
      "Quran Reflections": "Quran Reflections",
      "Sahaba Stories": "Sahaba Stories",
      "Tazkiyah": "Tazkiyah",
      "Prophetic Character": "Prophetic Character"
    },
    moods: {
      "Facing Hardship": "Facing Hardship",
      "Need Gratitude": "Need Gratitude",
      "Seeking Focus": "Seeking Focus",
      "Family & Marriage": "Family & Marriage"
    },
    defaultFolders: {
      "Favorites": "Favorites",
      "Heart Softeners": "Heart Softeners",
      "Daily Sunnah": "Daily Sunnah"
    }
  },

  sw: {
    pageTitle: "Hikmah — Hekima ya Kiislamu Kila Siku",
    btnAdd: "Ongeza",
    navHome: "Mwanzo",
    navJourneys: "Safari",
    navStashes: "Hifadhi Zangu",
    jumuahBadge: "✦ Ijumaa Mubarak",
    jumuahBanner: "<strong>Tafakuri za Ijumaa:</strong> Zidisha salawat kwa Mtume ﷺ, soma Surah Al-Kahf, na utafute saa yenye baraka ya du'a kabla ya Maghrib.",
    heroSubtitle: "Tulia kwa tafakuri tano za moyo leo na uchukue amali moja ya kutekeleza.",
    ringLabel: "Tafakuri",
    habitCaption: "Tafakuri 5 za Leo",
    habitGoalMet: "MashaAllah • Lengo la Leo Limetimia!",
    streakChip: (n) => `✦ Mfululizo wa Siku ${n}`,
    totalCardsChip: (n) => `Kadi ${n} za Hekima`,
    searchPlaceholder: "Tafuta kichwa, rejea, Qur'an, Hadithi, au tafakuri…",
    btnReset: "Futa",
    labelCategories: "Makundi",
    labelMoodSOS: "Hali ya Moyo (SOS)",
    allCategory: "Zote",
    showingCards: (n) => `Inaonyesha kadi ${n} za hekima`,
    showingFiltered: (n, total, parts) => `Inaonyesha ${n} kati ya kadi ${total} (${parts})`,
    moodPrefix: "Hali",
    arabicLabel: "Matini ya Kiarabu",
    showArabic: "Onyesha Kiarabu",
    hideArabic: "Ficha Kiarabu",
    todaysAmal: "✦ Amali ya Leo",
    todaysAmalCanvas: "AMALI YA LEO",
    personalNoteLabel: "✎ Dokezo Langu la Tadabburi",
    pendingSync: " • Inasubiri Kusawazishwa",
    btnReflect: "○ Tafakari",
    btnReflected: "✓ Imetafakariwa",
    btnStash: "🔖 Hifadhi",
    btnStashed: (n) => `🔖 Imehifadhiwa (${n})`,
    btnTadabbur: "✎ Tadabburi",
    btnTadabburDone: "✎ Tadabburi ✓",
    btnShareImage: "↗ Shiriki Picha",
    emptySearchTitle: "Hakuna kadi za hekima zilizolingana",
    emptySearchDesc: "Jaribu kufuta vichujio au ongeza tafakuri mpya kwenye Hikmah.",
    btnShowAllCards: "Onyesha Kadi Zote",

    // Sync states
    syncConnecting: "Inaunganisha…",
    syncSyncing: "Inasawazisha…",
    syncRefreshing: "Inasasisha…",
    syncLive: (n) => `Hifadhidata Hai • Kadi ${n}`,
    syncCached: (n) => `Imehifadhiwa • Kadi ${n}`,
    syncOffline: (n) => `Nje ya Mtandao • Kadi ${n}`,

    // Journeys
    journeysEyebrow: "Mafunzo ya Hatua kwa Hatua",
    journeysTitle: "Safari za Elimu",
    journeysDesc: "Tembea siku baada ya siku kupitia tafakuri za Qur'an na Sira, ukifuatilia maendeleo yako ya kiroho hatua kwa hatua.",
    btnAllJourneys: "Safari Zote",
    btnPrevDay: "← Siku Iliyopita",
    emptyJourneysTitle: "Hakuna Safari za Elimu Bado",
    emptyJourneysDesc: "Weka jina la Safari kwenye kadi yoyote kupitia kitufe cha + Ongeza ili kuunda kozi fupi ya siku kadhaa.",
    miniCourseBadge: (n) => `Kozi Fupi ya Siku ${n}`,
    daysProgress: (done, total, pct) => `Siku ${done}/${total} (${pct}%)`,
    daysRatio: (done, total) => `Siku ${done} / ${total}`,
    dayPreviewPrefix: "Siku ya 1",
    dayStep: (n) => `Siku ya ${n}`,
    ctaBeginJourney: "Anza Safari",
    ctaCompletedRevisit: "Imekamilika ✓ • Rejelea",
    ctaContinueDay: (n) => `Endelea Siku ya ${n}`,
    ctaJourneyCompleted: "✓ Safari Imekamilika!",
    ctaCompleteFinal: "Kamilisha Siku ya Mwisho ✓",
    ctaNextDay: (n) => `Inayofuata: Siku ya ${n} →`,
    ctaCompleteAndContinue: (n) => `Kamilisha Siku ya ${n} na Endelea →`,

    // My Stashes & Muraqabah
    muraqabahEyebrow: "✦ Muraqaba • Kurejelea Hekima",
    muraqabahTitle: "Rejelea na Utafakari",
    btnMarkRevisited: "✓ Nimerejelea",
    btnTadabburNote: "✎ Dokezo la Tadabburi",
    btnNextCard: "Kadi Inayofuata →",
    myStashesHeading: "Hifadhi Zangu",
    btnNewStash: "+ Folda Mpya",
    allSavedLabel: (n) => `Zote Zilizohifadhiwa (${n})`,
    tadabburNotesLabel: (n) => `Madokezo ya Tadabburi (${n})`,
    muraqabahCycle: (count, days) => `Marudio #${count} • Mzunguko wa siku ${days}`,
    muraqabahFirstRecall: "Kumbusho la Kwanza • Siku 1",
    muraqabahAmalLabel: "Amali ya Leo",
    muraqabahNoteLabel: "Tadabburi Yako",
    emptyNotesTitle: "Hakuna Madokezo ya Tadabburi Bado",
    emptyNotesDesc: "Bonyeza '✎ Tadabburi' kwenye kadi yoyote ili kuandika tafakuri zako binafsi zinazohifadhiwa kwenye kifaa chako pekee.",
    emptyStashTitle: "Folda Hii Haina Kadi Bado",
    emptyStashDesc: "Bonyeza '🔖 Hifadhi' kwenye kadi yoyote katika ukurasa wa Mwanzo ili kuihifadhi kwenye folda zako.",
    btnExploreHome: "Vinjari Ukurasa wa Mwanzo",
    promptNewFolder: "Taja jina la folda mpya ya Hifadhi (mf. Maandalizi ya Ramadhani, Shukrani):",

    // Modals
    modalAddEyebrow: "Muundaji wa Haraka",
    modalAddTitle: "Kadi Mpya ya Hekima",
    fieldCategory: "Kundi *",
    fieldMood: "Hali ya Moyo (SOS) *",
    fieldJourney: "Safari ya Elimu (hiari)",
    phJourney: "mf., Prophetic Emotional Intelligence",
    fieldTitle: "Kichwa cha Habari *",
    phTitle: "Kichwa chenye kuvutia kwa kadi hii ya hekima…",
    fieldArabic: "Matini ya Kiarabu (hiari)",
    fieldBody: "Kisa / Tafakuri Yenye Kina (sentensi 3–4) *",
    phBody: "Shiriki tafakuri, muktadha, na funzo la moyo…",
    fieldSource: "Rejea Kamili (Qur'an / Hadithi / Sira) *",
    phSource: "mf., Sahih al-Bukhari 6114 au Surah Yusuf 12:86",
    fieldAction: "Amali ya Leo (Hatua ya Kutekeleza) *",
    phAction: "Hatua moja dhahiri ya kutekeleza hekima hii leo…",
    swOptionalSummary: "+ Tafsiri ya Kiswahili (hiari: Title_SW, Body_SW, Action_SW)",
    fieldTitleSW: "Kichwa kwa Kiswahili (Title_SW)",
    fieldBodySW: "Tafakuri kwa Kiswahili (Body_SW)",
    fieldActionSW: "Amali ya Leo kwa Kiswahili (Action_SW)",
    btnCancel: "Ghairi",
    btnSaveSync: "Hifadhi na Sawazisha",
    modalStashEyebrow: "Panga Hekima",
    modalStashTitle: "Hifadhi Kwenye Folda",
    phNewStash: "Unda folda mpya ya Hifadhi…",
    btnCreate: "Unda",
    btnDone: "Maliza",
    modalNoteEyebrow: "Tafakuri Binafsi",
    modalNoteTitle: "Dokezo la Tadabburi",
    fieldTadabbur: "Tafakuri Yako Binafsi (inahifadhiwa kwenye kifaa hiki pekee)",
    phTadabbur: "Ni nini kilichogusa moyo wako uliposoma hili? Linahusiana vipi na wiki yako?",
    notePrivateHint: "Ni siri kwenye kivinjari chako — halitumwi mtandaoni.",
    noteLastReflected: (dt) => `Mwisho kutafakariwa: ${dt}`,
    btnDeleteNote: "Futa Dokezo",
    btnSaveTadabbur: "Hifadhi Tadabburi",
    modalShareEyebrow: "WhatsApp Status 1080 × 1920",
    modalShareTitle: "Shiriki Kadi ya Hekima",
    shareIncludeArabic: "Jumuisha matini ya Kiarabu kwenye picha",
    btnShareWhatsApp: "Shiriki Picha (WhatsApp)",
    btnDownloadPNG: "Pakua PNG",
    btnCopyCardLink: "Nakili Kiungo",
    shareThemeEmerald: "Zumariadi Asili",
    shareThemeMidnight: "Usiku wa Dhahabu",
    shareThemeParchment: "Ngozi ya Zamani",
    shareCanvasFooter: "HEKIMA YA KIISLAMU KILA SIKU  •  TAFAKARI NA UTENDE",
    shareTextSuffix: "Imeshirikiwa kutoka Hikmah",
    menuDeviceSync: "Sawazisha Vifaa",
    btnNeedPeace: "Utulivu wa Moyo",
    jumuahShort: "✦ Al-Kahf",
    syncModalEyebrow: "Simu ↔ iPad ↔ Kompyuta",
    syncModalTitle: "Sawazisha Maendeleo Yako",
    syncModalDesc: "Hamisha Hifadhi zako, madokezo binafsi ya Tadabburi, Mfululizo wa Amali, na maendeleo ya Safari kati ya vifaa — bila akaunti.",
    syncExportHeading: "1. Hamisha Kutoka Kifaa Hiki",
    btnCopySyncCode: "📋 Nakili Msimbo",
    btnDownloadBackup: "↓ Hifadhi Nakala (.json)",
    syncImportHeading: "2. Ingiza Kwenye Kifaa Hiki",
    syncMergeLabel: "Unganisha (weka data za vifaa vyote)",
    phPasteSyncCode: "Bandika msimbo wako wa HIKMAH1:... hapa…",
    btnRestoreSync: "✓ Rejesha na Sawazisha",
    btnUploadBackup: "↑ Pakia Faili (.json)",
    prayerModalEyebrow: "Msaidizi wa Nyakati za Swala",
    prayerModalTitle: "Nyakati za Swala Leo",
    btnUseGPS: "📍 Tumia Eneo Langu",
    phPrayerCity: "Mji (mf., Dar es Salaam, Nairobi)",
    phPrayerCountry: "Nchi (mf., Tanzania, Kenya)",
    btnUpdateCity: "Sasisha",
    prayerNextIn: (name, timeStr) => `${name} baada ya ${timeStr}`,
    prayerPhaseMorning: "🌅 Dua za Asubuhi zinawaka (Alfajiri → Alasiri).",
    prayerPhaseEvening: "🌙 Ngao ya Jioni inawaka (Alasiri → Alfajiri).",
    prayerJumuahTip: " ✦ Ijumaa Mubarak — soma Surah Al-Kahf na uzidishe Salawat leo.",
    sosEyebrow: "✦ Hali ya Utulivu (Sekunde 60)",
    sosTitle: "Msaada wa Moyo — Pata Sakinah",
    sosIntro: "Tulia sekunde 60 na Allah. Chagua hali unayopitia moyoni sasa hivi:",
    sosBreathInhale: "Vuta Pumzi Taratibu",
    sosBreathHold: "Shikilia Kidogo",
    sosBreathExhale: "Toa Pumzi na Uachie",
    sosBreathSub: "Pumua kwa utulivu na ulegeze mabega — Allah yu karibu.",
    sosBtnToAyah: "Endelea Kwenye Aya →",
    sosBtnPlayAyah: "🔊 Sikiliza Kisomo cha Alafasy",
    sosBtnPlayingAyah: "⏹ Simamisha Kisomo",
    sosDuaHeading: "Du'a ya Mtume ﷺ kwa Moyo Wako",
    sosBtnToDhikr: "Endelea Kwenye Dhikr →",
    sosDhikrTapHint: "Gusa kuhesabu",
    sosDhikrDoneTitle: "Allah aujaze moyo wako utulivu wa kudumu ✦",
    sosBtnBackHome: "Rudi Mwanzo ✦",
    sosBtnChangeMood: "← Chagua Hali Nyingine",
    toastLinkCopied: "Kiungo cha kadi kimenakiliwa! Shiriki popote ✦",
    toastDeepLinkOpened: (id) => `Imefungua kadi iliyoshirikiwa ${id} ✦`,
    toastSyncCodeCopied: "Msimbo umenakiliwa! Bandika kwenye iPad au Simu ✦",
    toastSyncDownloaded: "Faili hikmah-backup.json imehifadhiwa!",
    toastSyncRestored: (stashes, notes) => `Imesawazishwa! Kadi ${stashes} zilizohifadhiwa & madokezo ${notes} ✦`,
    toastSyncInvalid: "Msimbo si sahihi — tafadhali bandika msimbo kamili wa HIKMAH1:...",
    toastPrayerUpdated: (loc) => `Nyakati za Swala zimesasishwa kwa ${loc} 🕌`,
    toastPrayerGPSDenied: "Eneo halikupatikana — andika jina la mji wako hapo chini",

    // Essentials (Fard 'Ayn) Handbook
    modeDailyHikmah: "Hekima za Leo",
    modeEssentialsFull: "Misingi (Fard 'Ayn)",
    navDailyHikmah: "Hekima",
    navEssentials: "Misingi",
    essentialsEyebrow: "Mwongozo wa Kila Siku",
    essentialsTitle: "Misingi (Fard 'Ayn)",
    essentialsDesc: "Hukumu za hatua kwa hatua anazohitaji kila Muislamu kila siku — zenye dalili sahihi za Qur'an na Sunnah, makosa ya kuepuka, na ufuatiliaji wa umahiri.",
    essentialsSearchPh: "Tafuta udhu, swala, saumu, zaka, riba…",
    btnAllModules: "Moduli Zote",
    essentialsMasteredCount: (done, total) => `${done} / ${total} Zimefahamika`,
    essentialsLessonsCount: (n) => `Masomo ${n}`,
    essentialsOpenModule: "Fungua Moduli →",
    essentialsModuleDone: "Imekamilika ✓ • Rejelea",
    essentialsProofLabel: "Dalili ya Kiarabu na Matamshi",
    essentialsStepsHeading: "Mwongozo wa Hatua kwa Hatua",
    essentialsExceptionHeading: "Uduru / Kosa la Kawaida",
    btnMarkMastered: "○ Tia Alama Nimefahamu",
    btnMasteredDone: "✓ Nimefahamu",
    toastEssentialMastered: (id) => `MashaAllah! Umeifahamu ${id} ✓`,
    toastEssentialUnmastered: (id) => `Alama ya ${id} imeondolewa`,
    essentialsEmptySearch: "Hakuna somo la Misingi lililolingana",

    // Toasts
    toastLangSwitched: "Lugha imebadilishwa kuwa Kiswahili",
    toastSynced: (n) => `Kadi ${n} zimesawazishwa kutoka Hikmah DB`,
    toastOfflineCache: "Hali ya nje ya mtandao — inaonyesha kadi zilizohifadhiwa",
    toastRemovedReflection: "Imeondolewa kwenye tafakuri za leo",
    toastGoalMet: "MashaAllah! Umekamilisha Tafakuri 5 za Leo ✦",
    toastReflectionLogged: (n, goal) => `Tafakuri imerekodiwa • ${n}/${goal} leo`,
    toastArabicShown: "Matini ya Kiarabu inaonyeshwa",
    toastArabicHidden: "Matini ya Kiarabu imefichwa",
    toastNightOn: "Hali ya Kusoma Usiku imewashwa",
    toastManuscriptOn: "Hali ya Nakala ya Asili imewashwa",
    toastDayComplete: (day, next) => `Siku ya ${day} imekamilika! Tunaendelea Siku ya ${next}`,
    toastJourneyDone: (name) => `MashaAllah! Umekamilisha "${name}" ✦`,
    toastRevisited: (days) => `Imerejelewa! Kumbusho lijalo ni baada ya siku ${days}`,
    toastCreatedStash: (name) => `Folda "${name}" imeundwa`,
    toastSavedToStash: (name) => `Imehifadhiwa katika "${name}"`,
    toastSavedLocalSyncing: "Imehifadhiwa kifaa hiki • Inasawazisha na DB…",
    toastPublishedSynced: "Kadi imechapishwa na kusawazishwa na DB ✓",
    toastSavedOfflineQueue: "Imehifadhiwa nje ya mtandao — itasawazishwa mtandao ukirudi",
    toastNoteSaved: "Dokezo binafsi la Tadabburi limehifadhiwa",
    toastNoteDeleted: "Dokezo la Tadabburi limefutwa",
    toastShared: "Kadi ya hekima imeshirikiwa!",
    toastDownloadedPNG: "Picha 1080×1920 ya WhatsApp Status imepakuliwa!",
    toastBackOnline: "Mtandao umerudi — inasawazisha Hikmah DB",
    btnListen: "🔊 Sikiliza",
    btnLoadingListen: "Inaandaa…",
    btnStopListen: "⏹ Simamisha",
    btnAutoPlay: "Sauti Moja",
    btnAutoPlayActive: "Inasoma",
    barakahShort: "Baraka",
    barakahFull: "Muda wa Baraka",
    menuSyncTitle: "Maktaba",
    menuSyncNow: "Sasisha DB",
    menuLanguage: "Lugha / Language",
    menuAutoPlay: "Sauti ya Moja kwa Moja",
    menuVoice: "Sauti ya Usomaji",
    menuNightMode: "Hali ya Usiku",
    menuClassicMode: "Hali ya Asili",
    menuArabicOn: "Kiarabu: Washa",
    menuArabicOff: "Kiarabu: Zima",
    statusAll: "Zote",
    statusUnread: "Hazijasomwa",
    statusStashed: "Zilizohifadhiwa",
    quickSearchPlaceholder: "Tafuta EN, SW, rejea…",
    btnFilters: "Chuja",
    modeReels: "Telezesha",
    modeList: "Orodha",
    verifiedSourceTag: "Rejea Sahihi",
    reelHint: "Gusa mara 2 kuhifadhi • Telezesha ↑",
    toastBarakahTime: (m, s) => m > 0
      ? `Muda wa Baraka leo: dakika ${m} na sekunde ${s} za hekima ✦`
      : `Muda wa Baraka leo: sekunde ${s} za hekima ✦`,
    toastDoubleTapStashed: "Imehifadhiwa katika Hifadhi Zangu ✦",
    toastDoubleTapAlready: "Tayari iko Hifadhi Zangu ✦",
    toastAutoPlayOn: "Sauti ya Moja kwa Moja IMEWASHWA 🔊",
    toastAutoPlayOff: "Sauti ya Moja kwa Moja imesimamishwa",
    toastSpeechUnsupported: "Usomaji wa sauti haupatikani kwenye kivinjari hiki",
    toastAutoPlayEnd: "Imemaliza kusoma kadi zote kwenye orodha hii ✦",
    toastVoiceChanged: (name) => `Sauti ya usomaji: ${name}`,
    voiceGroupRecommended: "Zinazopendekezwa",
    voiceStudioOption: "★ Sauti ya Studio (MP3)",
    voiceAutoOption: "★ Sauti Bora ya Kifaa (Auto)",
    voiceGroupDevice: "Sauti za Kifaa",
    voiceGroupOther: "Sauti Nyingine",
    audioLabelQuran: "Kisomo cha Qur'an • Alafasy",
    audioLabelArabic: "Sauti ya Kiarabu • Hamed",
    btnHearArabic: "🔊 Sikia Kiarabu",
    audioLabelStudio: "Edge Neural • SW",
    audioLabelSynthesizing: "Inaandaa Sauti Halisi…",
    audioLabelDevice: "Sauti Nje ya Mtandao • SW",
    // Story Rings, Dhikr, Quizzes & Amal Streak
    storyTodays5: "5 za Leo",
    storySeerah: "Sira Dakika 2",
    storySalaf: "Lulu za Salaf",
    storyMorningDuas: "Dua Asubuhi",
    storyEveningDuas: "Ngao ya Jioni",
    toastNoDuasYet: "Sasisha DB ili kupakia Dua za Asubuhi na Jioni",
    storySurprise: "Nishtue",
    storyPrev: "Nyuma",
    storyNext: "Mbele",
    storyFinish: "Maliza ✦",
    toastStoryDone: (name) => `MashaAllah! Umekamilisha "${name}" ✦`,
    btnMarkAmal: "○ Tia Alama Amali",
    btnAmalCompleted: "✓ Amali Imekamilika",
    toastAmalDone: (n, streak) => `MashaAllah! Amali imekamilika • ${n} leo • Mfululizo siku ${streak} 🔥`,
    toastAmalRemoved: "Alama ya amali imeondolewa kwa leo",
    toastStreakSummary: (amals, days) => `Amali ${amals} zimekamilika leo • Mfululizo wa siku ${days} 🔥`,
    dhikrEyebrow: "✦ Tasbihi ya Kugusa",
    dhikrPrompt: (target) => `Gusa duara mara ${target} kukamilisha dhikr hii`,
    dhikrCompletePrompt: "MashaAllah! Lengo limefikiwa na Amali imekamilika ✓",
    toastDhikrDone: (target) => `MashaAllah! Umekamilisha Dhikr mara ${target} na Amali ✓`,
    quizBadge: "🧠 Maswali ya Sekunde 10",
    quizTimer: "Changamoto 10s",
    quizAnsweredTag: "Imekamilika",
    quizQFigure: "Ni nani anayehusishwa na hekima hii?",
    quizQSource: "Ni rejea ipi sahihi inayoambatana na funzo hili?",
    quizQTitle: "Ni kadi ipi ya hekima inayofundisha Amali hii?",
    quizRight: "✓ MashaAllah! Umepatia kabisa.",
    quizWrong: (ans) => `Karibu sana! Jibu sahihi ni: ${ans}`,

    // Canonical taxonomy display translations
    categories: {
      "All": "Zote",
      "Seerah": "Sira ya Mtume",
      "Quran Reflections": "Tafakuri za Qur'an",
      "Sahaba Stories": "Visa vya Maswahaba",
      "Tazkiyah": "Tazkiya ya Nafsi",
      "Prophetic Character": "Tabia za Mtume",
      "Business Ethics": "Maadili ya Biashara",
      "Stories of the Prophets": "Visa vya Manabii",
      "Family & Marriage": "Familia na Ndoa",
      "Daily Duas": "Dua za Kila Siku",
      "Classical Gems": "Lulu za Wanazuoni"
    },
    moods: {
      "Facing Hardship": "Kukabili Mitihani",
      "Need Gratitude": "Kuhitaji Shukrani",
      "Seeking Focus": "Kutafuta Utulivu",
      "Family & Marriage": "Familia na Ndoa"
    },
    journeys: {
      "Prophetic Emotional Intelligence": "Akili ya Kihisia ya Mtume ﷺ",
      "5 Lessons from Surah Yusuf": "Mafunzo 5 kutoka Surah Yusuf",
      "Morning & Evening Adhkar": "Adhkar za Asubuhi na Jioni"
    },
    defaultFolders: {
      "Favorites": "Pendwa",
      "Heart Softeners": "Vilainishi vya Moyo",
      "Daily Sunnah": "Sunnah za Kila Siku"
    }
  }
};

/* ==================== APPLICATION STATE ==================== */
const state = {
  cards: [],
  essentials: [],
  essentialsMastered: new Set(),
  activeEssentialModule: null,
  essentialsSearchQuery: "",
  pendingPosts: [],
  reflectionsByDate: {}, // { "YYYY-MM-DD": ["HIK-001", ...] }
  journeyProgress: {},   // { "Journey Name": ["HIK-001", ...] }
  stashes: {},           // { "Favorites": ["HIK-001", ...] }
  notes: {},             // { "HIK-001": { text: "...", updatedAt: iso } }
  srs: {},               // { "HIK-001": { stage: 0, nextReviewAt: ms, lastReviewedAt: ms, count: 1 } }
  barakahSecondsByDate: {}, // { "YYYY-MM-DD": 185 }
  quranAudioCache: {},      // { "94:5": "https://cdn.islamic.network/..." }
  amalsByDate: {},          // { "YYYY-MM-DD": ["HIK-001", ...] }
  dhikrByDate: {},          // { "YYYY-MM-DD": { "HIK-001": 12 } }
  storiesSeenByDate: {},    // { "YYYY-MM-DD": ["todays5", ...] }
  readCardIds: new Set(),   // Persisted read history for Unread-First feed sorting
  readDwellTimer: null,
  statusFilter: "all",      // "all" | "unread" | "stashed"
  prayerTimes: null,        // { dateKey, locationLabel, timings: { Fajr, Dhuhr, Asr, Maghrib, Isha } }
  prayerCountdownTimer: null,
  pendingDeepLinkCardId: null,
  deepLinkedCardId: null,
  sosState: {
    moodKey: null,
    step: 0,
    dhikrCount: 0,
    breathTimer: null,
    breathPhaseIdx: 0,
    audioPlaying: false
  },
  activeStoryDeck: null,    // { id, title, icon, cards, index }
  quizBank: {},             // { "quiz-0": { question, clue, options, correctIndex, explanation } }
  quizAnswers: {},          // { "quiz-0": chosenIndex }
  prefs: {
    theme: "manuscript", // "manuscript" | "night"
    showArabic: true,
    lang: "en",          // "en" | "sw"
    feedMode: "reels",   // "reels" | "list"
    shareTheme: "emerald", // "emerald" | "midnight" | "parchment"
    voiceEN: "edge:en-US-AndrewMultilingualNeural",
    voiceSW: "edge:sw-TZ-DaudiNeural"
  },

  // Sync Status State (re-localized automatically on language switch)
  syncMode: "syncing", // "syncing" | "live" | "cached" | "offline"

  // Audio Narration & Hands-Free Auto-Play State
  autoPlay: false,
  speakingCardId: null,
  speechSessionId: 0,
  autoAdvanceTimer: null,
  speechPauseTimer: null,
  audioPlayer: null,
  audioMode: null, // "quran" | "edge" | "mp3" | "tts" | "loading"
  audioManifest: { en: new Set(), sw: new Set() },
  edgeAudioCache: new Map(), // Map<`${card.ID}_${lang}`, { url: blobUrl, voice: string }>

  // UI View State
  activeView: "home",
  selectedCategory: "All",
  selectedMood: null,
  searchQuery: "",
  collapsedArabicIds: new Set(),
  activeReelIndex: 0,
  filtersDrawerOpen: false,
  reelObserver: null,
  activeJourneyName: null,
  activeJourneyIndex: 0,
  selectedStashFilter: "__ALL__",
  muraqabahCardId: null,
  muraqabahSkipSet: new Set(),

  // Active modal target IDs
  stashModalCardId: null,
  noteModalCardId: null,
  shareModalCardId: null
};

/* ==================== I18N & CARD LOCALIZATION HELPERS ==================== */
function getLang() {
  return state.prefs.lang === "sw" ? "sw" : "en";
}

function t(key, ...args) {
  const dict = I18N[getLang()] || I18N.en;
  const val = dict[key] !== undefined ? dict[key] : I18N.en[key];
  return typeof val === "function" ? val(...args) : val;
}

function tCategory(cat) {
  const dict = I18N[getLang()]?.categories || {};
  return dict[cat] || cat;
}

function tMood(mood) {
  const dict = I18N[getLang()]?.moods || {};
  return dict[mood] || mood;
}

function tFolderName(folder) {
  const dict = I18N[getLang()]?.defaultFolders || {};
  return dict[folder] || folder;
}

function tJourney(journeyName) {
  const dict = I18N[getLang()]?.journeys || {};
  return dict[journeyName] || journeyName;
}

// Card content getters: display Title_SW, Body_SW, Action_SW when SW is active, falling back to English if blank
function getCardTitle(card) {
  if (!card) return "";
  if (getLang() === "sw" && card.Title_SW && card.Title_SW.trim()) {
    return card.Title_SW.trim();
  }
  return card.Title;
}

function getCardBody(card) {
  if (!card) return "";
  if (getLang() === "sw" && card.Body_SW && card.Body_SW.trim()) {
    return card.Body_SW.trim();
  }
  return card.Body_Text;
}

function getCardAction(card) {
  if (!card) return "";
  if (getLang() === "sw" && card.Action_SW && card.Action_SW.trim()) {
    return card.Action_SW.trim();
  }
  return card.Action_Item;
}

function applyStaticTranslations() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.title = t("pageTitle");

  // Update EN | SW toggle buttons (mobile dropdown + tablet/desktop header) & header menu lang badge
  document.querySelectorAll("#lang-toggle .lang-btn, #desktop-lang-toggle .lang-btn").forEach((btn) => {
    const isActive = btn.dataset.lang === lang;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
  const triggerLang = document.getElementById("menu-trigger-lang");
  if (triggerLang) triggerLang.textContent = lang.toUpperCase();

  // Static data-i18n text elements
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    const translated = t(key);
    if (typeof translated === "string") {
      el.textContent = translated;
    }
  });

  // Static data-i18n-placeholder inputs
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    const translated = t(key);
    if (typeof translated === "string") {
      el.setAttribute("placeholder", translated);
    }
  });

  // Translate Quick-Add select options while keeping canonical English values for DB storage
  const catSelect = document.getElementById("add-category");
  if (catSelect) {
    Array.from(catSelect.options).forEach((opt) => {
      opt.textContent = tCategory(opt.value);
    });
  }
  const moodSelect = document.getElementById("add-mood");
  if (moodSelect) {
    Array.from(moodSelect.options).forEach((opt) => {
      opt.textContent = tMood(opt.value);
    });
  }

  // Jumu'ah banner rich HTML
  const jumuahBanner = document.getElementById("jumuah-banner");
  if (jumuahBanner) {
    jumuahBanner.innerHTML = t("jumuahBanner");
  }

  refreshSyncPillText();
  populateVoiceSelector();
}

/* ==================== STORAGE HELPERS ==================== */
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("localStorage write failed:", key, err);
  }
}

function todayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function escapeHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeCard(raw, idx = 0) {
  if (!raw || typeof raw !== "object") return null;
  const pick = (...keys) => {
    for (const k of keys) {
      if (raw[k] !== undefined && raw[k] !== null && String(raw[k]).trim() !== "") {
        return String(raw[k]).trim();
      }
    }
    return "";
  };

  const title = pick("Title", "title");
  const body = pick("Body_Text", "body_text", "Body", "body");
  if (!title && !body) return null;

  return {
    ID: pick("ID", "id") || `HIK-${String(idx + 1).padStart(3, "0")}`,
    Category: pick("Category", "category") || "Tazkiyah",
    Mood_Tag: pick("Mood_Tag", "mood_tag", "Mood") || "Seeking Focus",
    Journey: pick("Journey", "journey"),
    Title: title || "Untitled Reflection",
    Title_SW: pick("Title_SW", "title_sw", "Title_Sw"),
    Arabic_Text: pick("Arabic_Text", "arabic_text", "Arabic"),
    Transliteration: pick("Transliteration", "transliteration", "Arabic_Transliteration"),
    Body_Text: body,
    Body_SW: pick("Body_SW", "body_sw", "Body_Sw"),
    Source_Ref: pick("Source_Ref", "source_ref", "Source") || "Islamic Tradition",
    Action_Item: pick("Action_Item", "action_item", "Action") || "Pause and reflect on this wisdom today.",
    Action_SW: pick("Action_SW", "action_sw", "Action_Sw"),
    Audio_URL: pick("Audio_URL", "audio_url"),
    Audio_URL_SW: pick("Audio_URL_SW", "audio_url_sw"),
    Status: pick("Status", "status") || "Published",
    _pendingSync: Boolean(raw._pendingSync)
  };
}

function isPublishableCard(card) {
  const st = (card.Status || "").toLowerCase();
  return st !== "draft" && st !== "archived" && st !== "hidden";
}

function getCardById(id) {
  return state.cards.find((c) => c.ID === id) || null;
}

/* ==================== TOAST NOTIFICATIONS ==================== */
function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "all 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 2800);
}

/* ==================== SYNC STATUS UI ==================== */
function setSyncStatus(mode) {
  state.syncMode = mode;
  refreshSyncPillText();
}

function refreshSyncPillText() {
  const dot = document.getElementById("sync-dot");
  const label = document.getElementById("sync-label");
  if (!dot || !label) return;

  const mode = state.syncMode;
  const count = state.cards.length;
  if (mode === "live") {
    dot.className = "sync-dot live";
    label.textContent = t("syncLive", count);
  } else if (mode === "offline") {
    dot.className = "sync-dot offline";
    label.textContent = t("syncOffline", count);
  } else if (mode === "cached") {
    dot.className = "sync-dot offline";
    label.textContent = t("syncCached", count);
  } else if (mode === "refreshing") {
    dot.className = "sync-dot syncing";
    label.textContent = t("syncRefreshing");
  } else {
    dot.className = "sync-dot syncing";
    label.textContent = t("syncSyncing");
  }
}

/* ==================== INITIALIZATION & DATA SYNC ==================== */
function loadPersistedUserState() {
  state.pendingPosts = readJSON(STORAGE_KEYS.PENDING, []);
  state.reflectionsByDate = readJSON(STORAGE_KEYS.REFLECTIONS, {});
  state.journeyProgress = readJSON(STORAGE_KEYS.JOURNEYS, {});
  state.stashes = readJSON(STORAGE_KEYS.STASHES, null) || structuredClone(DEFAULT_STASHES);
  state.notes = readJSON(STORAGE_KEYS.NOTES, {});
  state.srs = readJSON(STORAGE_KEYS.SRS, {});
  state.barakahSecondsByDate = readJSON(STORAGE_KEYS.BARAKAH_TIME, {});
  state.quranAudioCache = readJSON(STORAGE_KEYS.QURAN_AUDIO, {});
  state.amalsByDate = readJSON(STORAGE_KEYS.AMALS, {});
  state.dhikrByDate = readJSON(STORAGE_KEYS.DHIKR, {});
  state.storiesSeenByDate = readJSON(STORAGE_KEYS.STORIES_SEEN, {});
  const savedReadIds = readJSON(STORAGE_KEYS.READ_CARDS, []);
  state.readCardIds = new Set(Array.isArray(savedReadIds) ? savedReadIds : []);
  const savedMastered = readJSON(STORAGE_KEYS.ESSENTIALS_MASTERED, []);
  state.essentialsMastered = new Set(Array.isArray(savedMastered) ? savedMastered : []);
  // Hydrate read set from existing reflections & amals history so already-completed cards count as read
  Object.values(state.reflectionsByDate).forEach((arr) => {
    if (Array.isArray(arr)) arr.forEach((id) => state.readCardIds.add(id));
  });
  Object.values(state.amalsByDate).forEach((arr) => {
    if (Array.isArray(arr)) arr.forEach((id) => state.readCardIds.add(id));
  });
  const savedPrefs = readJSON(STORAGE_KEYS.PREFS, null);
  if (savedPrefs) {
    state.prefs = { ...state.prefs, ...savedPrefs };
  }
  if (state.prefs.feedMode !== "list" && state.prefs.feedMode !== "reels") {
    state.prefs.feedMode = "reels";
  }
  // Always keep Arabic_Text visible by default on boot
  state.prefs.showArabic = true;
}

function mergeCardsWithPending(baseCards) {
  const map = new Map();
  for (const card of baseCards) {
    if (card && isPublishableCard(card)) {
      map.set(card.ID, card);
    }
  }
  const pendingCards = [];
  for (const p of state.pendingPosts) {
    const normalized = normalizeCard({ ...p, _pendingSync: true });
    if (normalized && !map.has(normalized.ID)) {
      pendingCards.push(normalized);
    }
  }
  return [...pendingCards, ...Array.from(map.values())];
}

async function bootEssentials() {
  const cachedEss = readJSON(STORAGE_KEYS.ESSENTIALS, null);
  if (Array.isArray(cachedEss) && cachedEss.length > 0) {
    state.essentials = sortEssentials(cachedEss.map((e, i) => normalizeEssential(e, i)).filter(Boolean));
    if (state.activeView === "essentials") renderEssentialsView();
    return;
  }
  try {
    const res = await fetch("./essentials.json", { cache: "no-cache" });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data.essentials || []);
      const normalized = sortEssentials(list.map((e, i) => normalizeEssential(e, i)).filter(Boolean));
      if (normalized.length > 0) {
        state.essentials = normalized;
        writeJSON(STORAGE_KEYS.ESSENTIALS, state.essentials);
        if (state.activeView === "essentials") renderEssentialsView();
      }
    }
  } catch (err) {
    console.warn("Could not load fallback essentials.json:", err);
  }
}

async function bootCards() {
  // Load Essentials handbook immediately from cache or bundled essentials.json
  bootEssentials();

  // 1. Immediate load from localStorage if available
  const cachedRaw = readJSON(STORAGE_KEYS.CARDS, null);
  if (Array.isArray(cachedRaw) && cachedRaw.length > 0) {
    const normalized = cachedRaw.map((c, i) => normalizeCard(c, i)).filter(Boolean);
    state.cards = mergeCardsWithPending(normalized);
    renderAll();
    tryOpenPendingDeepLinkCard();
    setSyncStatus("syncing");
  } else {
    // 2. Fallback to bundled cards.json on first offline boot
    try {
      const fallbackRes = await fetch("./cards.json", { cache: "no-cache" });
      if (fallbackRes.ok) {
        const fallbackData = await fallbackRes.json();
        const list = Array.isArray(fallbackData) ? fallbackData : (fallbackData.cards || []);
        const normalized = list.map((c, i) => normalizeCard(c, i)).filter(Boolean);
        state.cards = mergeCardsWithPending(normalized);
        writeJSON(STORAGE_KEYS.CARDS, state.cards);
        renderAll();
        tryOpenPendingDeepLinkCard();
      }
    } catch (err) {
      console.warn("Could not load fallback cards.json:", err);
    }
    setSyncStatus("syncing");
  }

  // 3. Simultaneously fetch fresh JSON from live Apps Script API_URL without blocking UI
  await syncFromRemote(false);

  // 4. Retry any pending offline Quick-Add cards
  if (state.pendingPosts.length > 0 && navigator.onLine) {
    flushPendingPosts();
  }
}

async function syncFromRemote(manual = false) {
  setSyncStatus(manual ? "refreshing" : "syncing");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(API_URL, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();

    if (payload && payload.status === "success" && Array.isArray(payload.cards)) {
      const remoteCards = payload.cards.map((c, i) => normalizeCard(c, i)).filter(Boolean);
      if (remoteCards.length > 0) {
        const remoteKeys = new Set(remoteCards.map((c) => `${c.Title.toLowerCase()}|${c.Source_Ref.toLowerCase()}`));
        state.pendingPosts = state.pendingPosts.filter(
          (p) => !remoteKeys.has(`${(p.Title || "").toLowerCase()}|${(p.Source_Ref || "").toLowerCase()}`)
        );
        writeJSON(STORAGE_KEYS.PENDING, state.pendingPosts);

        state.cards = mergeCardsWithPending(remoteCards);
        writeJSON(STORAGE_KEYS.CARDS, state.cards);
      }
      // Also parse & cache live `essentials` array from Google Apps Script whenever present
      if (Array.isArray(payload.essentials) && payload.essentials.length > 0) {
        const remoteEss = sortEssentials(
          payload.essentials.map((e, i) => normalizeEssential(e, i)).filter(Boolean)
        );
        if (remoteEss.length > 0) {
          state.essentials = remoteEss;
          writeJSON(STORAGE_KEYS.ESSENTIALS, state.essentials);
        }
      }
      renderAll();
      tryOpenPendingDeepLinkCard();
      setSyncStatus("live");
      if (manual) showToast(t("toastSynced", state.cards.length));
      return true;
    } else {
      throw new Error("Unexpected API payload format");
    }
  } catch (err) {
    clearTimeout(timeoutId);
    console.warn("Remote sync fell back to offline cache:", err);
    setSyncStatus(navigator.onLine ? "cached" : "offline");
    if (manual) showToast(t("toastOfflineCache"));
    return false;
  }
}

async function postCardToRemote(cardPayload) {
  const payload = {
    Category: cardPayload.Category,
    Mood_Tag: cardPayload.Mood_Tag,
    Journey: cardPayload.Journey,
    Title: cardPayload.Title,
    Arabic_Text: cardPayload.Arabic_Text,
    Body_Text: cardPayload.Body_Text,
    Source_Ref: cardPayload.Source_Ref,
    Action_Item: cardPayload.Action_Item
  };
  if (cardPayload.Title_SW) payload.Title_SW = cardPayload.Title_SW;
  if (cardPayload.Body_SW) payload.Body_SW = cardPayload.Body_SW;
  if (cardPayload.Action_SW) payload.Action_SW = cardPayload.Action_SW;

  const res = await fetch(API_URL, {
    method: "POST",
    redirect: "follow",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`POST HTTP ${res.status}`);
  return res.json().catch(() => ({ status: "success" }));
}

async function flushPendingPosts() {
  if (!state.pendingPosts.length) return;
  const remaining = [];
  let syncedCount = 0;

  for (const item of state.pendingPosts) {
    try {
      await postCardToRemote(item);
      syncedCount++;
    } catch {
      remaining.push(item);
    }
  }

  state.pendingPosts = remaining;
  writeJSON(STORAGE_KEYS.PENDING, state.pendingPosts);

  if (syncedCount > 0) {
    await syncFromRemote(false);
  }
}

/* ==================== HIJRI DATE & DAILY HABIT RING ==================== */
function renderHijriAndHeader() {
  const now = new Date();
  const isFriday = now.getDay() === 5;
  const locale = getLang() === "sw" ? "sw-TZ" : "en-US";

  let hijriText = "";
  try {
    hijriText = new Intl.DateTimeFormat(`${getLang() === "sw" ? "sw" : "en"}-u-ca-islamic-umalqura`, {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(now);
  } catch {
    try {
      hijriText = new Intl.DateTimeFormat("en-u-ca-islamic", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(now);
    } catch {
      hijriText = "Hijri Calendar";
    }
  }

  let gregorianText = "";
  try {
    gregorianText = new Intl.DateTimeFormat(locale, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    }).format(now);
  } catch {
    gregorianText = now.toDateString();
  }

  document.getElementById("hijri-date").textContent = hijriText;
  document.getElementById("gregorian-date").textContent = gregorianText;
  const miniHijri = document.getElementById("mini-hijri-date");
  if (miniHijri) miniHijri.textContent = isFriday ? `✦ ${hijriText}` : hijriText;

  const jumuahBadge = document.getElementById("jumuah-badge");
  const jumuahBanner = document.getElementById("jumuah-banner");
  if (isFriday) {
    jumuahBadge.classList.remove("hidden");
    jumuahBanner.classList.remove("hidden");
  } else {
    jumuahBadge.classList.add("hidden");
    jumuahBanner.classList.add("hidden");
  }

  renderHabitRing();
}

function calculateStreak() {
  let streak = 0;
  const cursor = new Date();
  const getKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const todayList = state.reflectionsByDate[getKey(cursor)] || [];
  if (todayList.length === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const list = state.reflectionsByDate[getKey(cursor)] || [];
    if (list.length > 0) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function renderHabitRing() {
  const today = todayKey();
  const doneToday = state.reflectionsByDate[today] || [];
  const count = doneToday.length;
  const clamped = Math.min(count, DAILY_GOAL);
  const circumference = 2 * Math.PI * 48; // 301.59
  const offset = circumference * (1 - clamped / DAILY_GOAL);

  const ringEl = document.getElementById("habit-ring-progress");
  const countEl = document.getElementById("habit-count");
  const captionEl = document.getElementById("habit-caption");
  const streakEl = document.getElementById("streak-chip");
  const totalEl = document.getElementById("total-cards-chip");

  ringEl.style.strokeDashoffset = offset.toFixed(2);
  ringEl.classList.toggle("goal-met", count >= DAILY_GOAL);
  countEl.textContent = `${count}/${DAILY_GOAL}`;
  captionEl.textContent = count >= DAILY_GOAL ? t("habitGoalMet") : t("habitCaption");

  const streak = calculateStreak();
  streakEl.textContent = t("streakChip", streak);
  totalEl.textContent = t("totalCardsChip", state.cards.length);

  const miniHabit = document.getElementById("mini-habit-pill");
  if (miniHabit) {
    miniHabit.textContent = `✦ ${count}/${DAILY_GOAL}`;
  }
}

function isCardRead(cardId) {
  return state.readCardIds.has(cardId);
}

function markCardRead(cardId) {
  if (!cardId || state.readCardIds.has(cardId)) return;
  state.readCardIds.add(cardId);
  writeJSON(STORAGE_KEYS.READ_CARDS, Array.from(state.readCardIds));
}

function syncReflectButtonsInline(cardId, reflected) {
  document.querySelectorAll(`.wisdom-card[data-card-id="${CSS.escape(cardId)}"]`).forEach((cardEl) => {
    cardEl.classList.toggle("reflected-today", reflected);
    const rBtn = cardEl.querySelector('[data-action="reflect"]');
    if (rBtn) {
      rBtn.classList.toggle("active", reflected);
      rBtn.textContent = reflected ? t("btnReflected") : t("btnReflect");
    }
  });
}

function toggleCardReflected(cardId) {
  const today = todayKey();
  const list = state.reflectionsByDate[today] ? [...state.reflectionsByDate[today]] : [];
  const idx = list.indexOf(cardId);
  let nowReflected = false;

  if (idx >= 0) {
    list.splice(idx, 1);
    state.reflectionsByDate[today] = list;
    writeJSON(STORAGE_KEYS.REFLECTIONS, state.reflectionsByDate);
    showToast(t("toastRemovedReflection"));
  } else {
    list.push(cardId);
    nowReflected = true;
    state.reflectionsByDate[today] = list;
    writeJSON(STORAGE_KEYS.REFLECTIONS, state.reflectionsByDate);
    markCardRead(cardId);
    ensureInSRS(cardId);
    if (list.length === DAILY_GOAL) {
      showToast(t("toastGoalMet"));
    } else {
      showToast(t("toastReflectionLogged", list.length, DAILY_GOAL));
    }
  }

  renderHabitRing();
  if (state.activeView === "home" && state.statusFilter !== "unread") {
    syncReflectButtonsInline(cardId, nowReflected);
  } else {
    renderCurrentView();
  }
}

function markReflectedSilent(cardId) {
  const today = todayKey();
  const list = state.reflectionsByDate[today] ? [...state.reflectionsByDate[today]] : [];
  if (!list.includes(cardId)) {
    list.push(cardId);
    state.reflectionsByDate[today] = list;
    writeJSON(STORAGE_KEYS.REFLECTIONS, state.reflectionsByDate);
  }
  markCardRead(cardId);
  ensureInSRS(cardId);
  renderHabitRing();
}

function isReflectedToday(cardId) {
  const list = state.reflectionsByDate[todayKey()] || [];
  return list.includes(cardId);
}

/* ==================== SPACED-REPETITION (MURAQABAH) ==================== */
function ensureInSRS(cardId) {
  if (!state.srs[cardId]) {
    const next = Date.now() + SRS_INTERVALS_DAYS[0] * 86400000;
    state.srs[cardId] = {
      stage: 0,
      nextReviewAt: next,
      lastReviewedAt: Date.now(),
      count: 1
    };
    writeJSON(STORAGE_KEYS.SRS, state.srs);
  }
}

function advanceSRS(cardId) {
  const prev = state.srs[cardId] || { stage: 0, count: 0 };
  const nextStage = Math.min(prev.stage + 1, SRS_INTERVALS_DAYS.length - 1);
  const days = SRS_INTERVALS_DAYS[nextStage];
  state.srs[cardId] = {
    stage: nextStage,
    nextReviewAt: Date.now() + days * 86400000,
    lastReviewedAt: Date.now(),
    count: (prev.count || 0) + 1
  };
  writeJSON(STORAGE_KEYS.SRS, state.srs);
  return days;
}

function pickMuraqabahCard() {
  if (!state.cards.length) return null;
  const now = Date.now();
  const savedSet = getAllStashedCardIds();
  const notedIds = new Set(Object.keys(state.notes));

  const candidates = state.cards.filter((c) => !state.muraqabahSkipSet.has(c.ID));
  const pool = candidates.length ? candidates : state.cards;

  const due = pool.filter((c) => state.srs[c.ID] && state.srs[c.ID].nextReviewAt <= now);
  if (due.length) {
    due.sort((a, b) => state.srs[a.ID].nextReviewAt - state.srs[b.ID].nextReviewAt);
    return due[0];
  }

  const personal = pool.filter((c) => savedSet.has(c.ID) || notedIds.has(c.ID));
  if (personal.length) {
    personal.sort((a, b) => (state.srs[a.ID]?.lastReviewedAt || 0) - (state.srs[b.ID]?.lastReviewedAt || 0));
    return personal[0];
  }

  const daySeed = new Date().getDate() + state.muraqabahSkipSet.size;
  return pool[daySeed % pool.length];
}

/* ==================== STASH HELPERS ==================== */
function getCardFolders(cardId) {
  return Object.keys(state.stashes).filter((folder) =>
    Array.isArray(state.stashes[folder]) && state.stashes[folder].includes(cardId)
  );
}

function getAllStashedCardIds() {
  const set = new Set();
  for (const ids of Object.values(state.stashes)) {
    if (Array.isArray(ids)) ids.forEach((id) => set.add(id));
  }
  return set;
}

function toggleCardInFolder(cardId, folderName) {
  if (!state.stashes[folderName]) state.stashes[folderName] = [];
  const arr = state.stashes[folderName];
  const idx = arr.indexOf(cardId);
  if (idx >= 0) {
    arr.splice(idx, 1);
  } else {
    arr.push(cardId);
    ensureInSRS(cardId);
  }
  writeJSON(STORAGE_KEYS.STASHES, state.stashes);
}

/* ==================== RENDERING: FILTERS ==================== */
function renderFilterPills() {
  const catContainer = document.getElementById("category-pills");
  const moodContainer = document.getElementById("mood-pills");

  const dynamicCats = Array.from(new Set([
    ...DEFAULT_CATEGORIES,
    ...state.cards.map((c) => c.Category).filter(Boolean)
  ]));

  const dynamicMoods = Array.from(new Set([
    ...DEFAULT_MOODS,
    ...state.cards.map((c) => c.Mood_Tag).filter(Boolean)
  ]));

  catContainer.innerHTML = ["All", ...dynamicCats].map((cat) => {
    const active = state.selectedCategory === cat ? "active" : "";
    return `<button type="button" class="filter-pill ${active}" data-cat="${escapeHTML(cat)}">${escapeHTML(tCategory(cat))}</button>`;
  }).join("");

  moodContainer.innerHTML = dynamicMoods.map((mood) => {
    const active = state.selectedMood === mood ? "active" : "";
    return `<button type="button" class="filter-pill mood-pill ${active}" data-mood="${escapeHTML(mood)}">${escapeHTML(tMood(mood))}</button>`;
  }).join("");

  const datalist = document.getElementById("existing-journeys-list");
  if (datalist) {
    const journeys = Array.from(new Set(state.cards.map((c) => c.Journey).filter(Boolean)));
    datalist.innerHTML = journeys.map((j) => `<option value="${escapeHTML(j)}"></option>`).join("");
  }

  const hasFilters =
    state.selectedCategory !== "All" ||
    Boolean(state.selectedMood) ||
    state.searchQuery.trim() !== "" ||
    state.statusFilter !== "all";
  document.getElementById("btn-reset-filters").classList.toggle("hidden", !hasFilters);
  const activeDot = document.getElementById("filter-active-dot");
  if (activeDot) activeDot.classList.toggle("hidden", !hasFilters);

  document.querySelectorAll("#status-filter-group .status-pill").forEach((pill) => {
    const active = pill.dataset.statusFilter === state.statusFilter;
    pill.classList.toggle("active", active);
    pill.setAttribute("aria-pressed", String(active));
  });
}

/* ==================== BARAKAH TIME COUNTER ==================== */
function getTodayBarakahSeconds() {
  return Number(state.barakahSecondsByDate[todayKey()] || 0);
}

function formatBarakahShort(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  }
  return `${mins}m`;
}

function renderBarakahTime() {
  const valEl = document.getElementById("barakah-time-value");
  const deskValEl = document.getElementById("desktop-barakah-value");
  const pillEl = document.getElementById("barakah-time-pill");
  const deskPillEl = document.getElementById("desktop-barakah-pill");
  const secs = getTodayBarakahSeconds();
  const formatted = formatBarakahShort(secs);
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  const tip = t("toastBarakahTime", m, s);

  if (valEl) valEl.textContent = formatted;
  if (deskValEl) deskValEl.textContent = formatted;
  if (pillEl) pillEl.title = tip;
  if (deskPillEl) deskPillEl.title = tip;
}

function startBarakahTimeTracker() {
  let unsavedTicks = 0;
  renderBarakahTime();

  setInterval(() => {
    const isReadingOrListening = document.visibilityState === "visible" || Boolean(state.speakingCardId);
    if (!isReadingOrListening) return;

    const key = todayKey();
    const next = Number(state.barakahSecondsByDate[key] || 0) + 1;
    state.barakahSecondsByDate[key] = next;
    unsavedTicks++;

    if (next % 60 === 0 || next === 1) {
      renderBarakahTime();
    }
    if (unsavedTicks >= 5) {
      writeJSON(STORAGE_KEYS.BARAKAH_TIME, state.barakahSecondsByDate);
      unsavedTicks = 0;
    }
  }, 1000);

  const flushBarakah = () => writeJSON(STORAGE_KEYS.BARAKAH_TIME, state.barakahSecondsByDate);
  window.addEventListener("visibilitychange", flushBarakah);
  window.addEventListener("beforeunload", flushBarakah);
}

/* ==================== QURAN RECITATION (ALQURAN CLOUD) + NATURAL VOICE + STUDIO MP3 ==================== */
function supportsSpeech() {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

function getSharedAudioPlayer() {
  if (!state.audioPlayer) {
    state.audioPlayer = new Audio();
    state.audioPlayer.preload = "auto";
  }
  return state.audioPlayer;
}

async function loadAudioManifest() {
  try {
    const res = await fetch("./audio/manifest.json", { cache: "no-cache" });
    if (!res.ok) return;
    const data = await res.json();
    if (data && Array.isArray(data.en)) state.audioManifest.en = new Set(data.en);
    if (data && Array.isArray(data.sw)) state.audioManifest.sw = new Set(data.sw);
    populateVoiceSelector();
  } catch {
    // Manifest optional; Voice Selector gracefully defaults to best on-device voice
  }
}

function parseQuranRef(sourceRef) {
  if (!sourceRef) return null;
  const match = String(sourceRef).match(/(?:qur['’]?an|surah|sura)[^0-9]{0,30}(\d{1,3})\s*:\s*(\d{1,3})/i);
  if (!match) return null;
  const surah = Number(match[1]);
  const ayah = Number(match[2]);
  if (!Number.isInteger(surah) || surah < 1 || surah > 114 || !Number.isInteger(ayah) || ayah < 1) {
    return null;
  }
  return { surah, ayah };
}

async function fetchQuranAudioUrl(surah, ayah) {
  const key = `${surah}:${ayah}`;
  if (state.quranAudioCache[key]) {
    return state.quranAudioCache[key];
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/ayah/${surah}:${ayah}/ar.alafasy`, {
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const payload = await res.json();
    const audioUrl = payload?.data?.audio;
    if (typeof audioUrl === "string" && audioUrl.startsWith("http")) {
      state.quranAudioCache[key] = audioUrl;
      writeJSON(STORAGE_KEYS.QURAN_AUDIO, state.quranAudioCache);
      return audioUrl;
    }
  } catch {
    clearTimeout(timer);
  }
  return null;
}

function resolveCardAudioUrl(card, lang) {
  if (!card) return null;
  if (lang === "sw" && card.Audio_URL_SW) return card.Audio_URL_SW;
  if (lang === "en" && card.Audio_URL) return card.Audio_URL;

  const safeId = String(card.ID || "").replace(/[^A-Za-z0-9_-]/g, "");
  if (!safeId) return null;
  if (state.audioManifest[lang] && state.audioManifest[lang].has(safeId)) {
    return `./audio/${lang}/${safeId}.mp3`;
  }
  return null;
}

function formatAudioClock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function updateActiveAudioProgress(currentSec, durationSec) {
  if (!state.speakingCardId) return;
  const pct = durationSec > 0 ? Math.min(100, Math.max(0, (currentSec / durationSec) * 100)) : 0;
  document.querySelectorAll(`.wisdom-card[data-card-id="${CSS.escape(state.speakingCardId)}"]`).forEach((cardEl) => {
    const fill = cardEl.querySelector(".audio-progress-fill");
    const clock = cardEl.querySelector(".audio-clock");
    if (fill) fill.style.width = `${pct.toFixed(1)}%`;
    if (clock) {
      clock.textContent = durationSec > 0
        ? `${formatAudioClock(currentSec)} / ${formatAudioClock(durationSec)}`
        : formatAudioClock(currentSec);
    }
  });
}

function updateActiveTTSStageProgress(partIndex, totalParts) {
  if (!state.speakingCardId) return;
  const pct = Math.round(((partIndex + 1) / totalParts) * 100);
  document.querySelectorAll(`.wisdom-card[data-card-id="${CSS.escape(state.speakingCardId)}"]`).forEach((cardEl) => {
    const fill = cardEl.querySelector(".audio-progress-fill");
    const clock = cardEl.querySelector(".audio-clock");
    if (fill) fill.style.width = `${pct}%`;
    if (clock) clock.textContent = `${partIndex + 1} / ${totalParts}`;
  });
}

function isPremiumVoiceName(name) {
  return /(enhanced|premium|natural|siri|google)/i.test(String(name || ""));
}

function scoreDeviceVoice(voice, targetLang) {
  const vLang = String(voice.lang || "").toLowerCase();
  const vName = String(voice.name || "");
  let score = 0;

  if (targetLang === "sw") {
    if (/^sw(-|_)?ke/.test(vLang)) score += 120;
    else if (/^sw(-|_)?tz/.test(vLang)) score += 115;
    else if (/^sw\b/.test(vLang) || /swahili/i.test(vName)) score += 100;
    else return -1;
  } else {
    if (/^en(-|_)?us/.test(vLang)) score += 115;
    else if (/^en(-|_)?gb/.test(vLang)) score += 110;
    else if (/^en\b/.test(vLang)) score += 95;
    else return -1;
  }

  // Prioritize Enhanced, Premium, Natural, Siri, or Google voices
  if (/premium/i.test(vName)) score += 60;
  if (/enhanced/i.test(vName)) score += 55;
  if (/natural/i.test(vName)) score += 52;
  if (/siri/i.test(vName)) score += 48;
  if (/google/i.test(vName)) score += 44;
  if (/daniel|samantha|ava|zoe|allison|serena|aria|brian|andrew|rafiki|zuri|daudi|rehema/i.test(vName)) score += 12;
  if (!voice.localService) score += 6;

  return score;
}

function getRankedVoicesForLang(targetLang) {
  if (!supportsSpeech()) return { matching: [], others: [] };
  const voices = window.speechSynthesis.getVoices() || [];
  const matching = [];
  const others = [];

  for (const v of voices) {
    const sc = scoreDeviceVoice(v, targetLang);
    if (sc >= 0) matching.push({ voice: v, score: sc });
    else others.push(v);
  }

  matching.sort((a, b) => b.score - a.score || a.voice.name.localeCompare(b.voice.name));
  others.sort((a, b) => a.name.localeCompare(b.name));
  return { matching: matching.map((m) => m.voice), others };
}

const EDGE_SPEECH_RATE = "-6%";

const EDGE_NEURAL_VOICES = {
  en: [
    { id: "en-US-AndrewMultilingualNeural", label: "★ Andrew Neural (EN-US)" },
    { id: "en-GB-RyanNeural", label: "★ Ryan Neural (EN-GB)" }
  ],
  sw: [
    { id: "sw-TZ-DaudiNeural", label: "★ Daudi Neural (SW-TZ)" },
    { id: "sw-TZ-RehemaNeural", label: "★ Rehema Neural (SW-TZ)" }
  ]
};

function getDefaultEdgeVoiceId(lang = getLang()) {
  return lang === "sw" ? "sw-TZ-DaudiNeural" : "en-US-AndrewMultilingualNeural";
}

function getSelectedVoicePref(lang = getLang()) {
  const defaultPref = `edge:${getDefaultEdgeVoiceId(lang)}`;
  const saved = lang === "sw" ? state.prefs.voiceSW : state.prefs.voiceEN;
  // Migrate older "__STUDIO__" default seamlessly to the new Edge Neural default
  if (!saved || saved === "__STUDIO__") return defaultPref;
  return saved;
}

function setSelectedVoicePref(lang, voiceVal) {
  if (lang === "sw") state.prefs.voiceSW = voiceVal;
  else state.prefs.voiceEN = voiceVal;
  writeJSON(STORAGE_KEYS.PREFS, state.prefs);
}

function pickSpeechVoice(targetLang) {
  if (!supportsSpeech()) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;

  const pref = getSelectedVoicePref(targetLang);
  if (pref && !pref.startsWith("edge:") && pref !== "__STUDIO__" && pref !== "__AUTO_TTS__") {
    const exact = voices.find((v) => v.voiceURI === pref || v.name === pref);
    if (exact) return exact;
  }

  const { matching } = getRankedVoicesForLang(targetLang);
  return matching[0] || null;
}

function populateVoiceSelector() {
  const select = document.getElementById("voice-select");
  if (!select) return;

  const lang = getLang();
  const edgeVoices = EDGE_NEURAL_VOICES[lang] || EDGE_NEURAL_VOICES.en;
  const { matching, others } = getRankedVoicesForLang(lang);
  const currentPref = getSelectedVoicePref(lang);

  select.innerHTML = "";

  const recGroup = document.createElement("optgroup");
  recGroup.label = `${t("voiceGroupRecommended")} (Edge Neural)`;

  for (const ev of edgeVoices) {
    const opt = document.createElement("option");
    opt.value = `edge:${ev.id}`;
    opt.textContent = ev.label;
    recGroup.appendChild(opt);
  }

  const autoOpt = document.createElement("option");
  autoOpt.value = "__AUTO_TTS__";
  const topAuto = matching[0];
  autoOpt.textContent = topAuto
    ? `${t("voiceAutoOption")} (${topAuto.name})`
    : t("voiceAutoOption");
  recGroup.appendChild(autoOpt);
  select.appendChild(recGroup);

  if (matching.length) {
    const devGroup = document.createElement("optgroup");
    devGroup.label = `${t("voiceGroupDevice")} (${lang.toUpperCase()})`;
    for (const v of matching) {
      const opt = document.createElement("option");
      opt.value = v.voiceURI;
      const star = isPremiumVoiceName(v.name) ? "★ " : "";
      opt.textContent = `${star}${v.name} (${v.lang})`;
      devGroup.appendChild(opt);
    }
    select.appendChild(devGroup);
  }

  if (others.length && (lang === "sw" || matching.length < 3)) {
    const otherGroup = document.createElement("optgroup");
    otherGroup.label = t("voiceGroupOther");
    for (const v of others.slice(0, 40)) {
      const opt = document.createElement("option");
      opt.value = v.voiceURI;
      const star = isPremiumVoiceName(v.name) ? "★ " : "";
      opt.textContent = `${star}${v.name} (${v.lang})`;
      otherGroup.appendChild(opt);
    }
    select.appendChild(otherGroup);
  }

  const hasSavedOption = Array.from(select.options).some((o) => o.value === currentPref);
  select.value = hasSavedOption ? currentPref : `edge:${getDefaultEdgeVoiceId(lang)}`;
}

/* ==================== MICROSOFT EDGE NEURAL TTS ENGINE ==================== */
function buildEdgeNarrationText(card, lang) {
  const title = cleanSpeechSegment(getCardTitle(card), lang);
  const body = cleanSpeechSegment(getCardBody(card), lang);
  const action = cleanSpeechSegment(getCardAction(card), lang);
  const amalPrefix = lang === "sw" ? "Amali ya Leo." : "Today's Amal.";
  const parts = [];
  if (title) parts.push(title.endsWith(".") || title.endsWith("!") || title.endsWith("?") ? title : `${title}.`);
  if (body) parts.push(body.endsWith(".") || body.endsWith("!") || body.endsWith("?") ? body : `${body}.`);
  if (action) parts.push(`${amalPrefix} ${action}`);
  return parts.join(" ... ");
}

function stripMarkdownForTTS(text) {
  if (!text) return "";
  return String(text)
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[•✦⚠️✓○🔖✎↗🔊⏹]/g, " ")
    .replace(/[*_`~]/g, "")
    .replace(/\r?\n+/g, ". ")
    .replace(/\.\s*\./g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

function splitTextForTTSChunks(text, maxChars = 600) {
  const clean = String(text || "").trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  // Split at sentence boundaries while keeping every chunk <= maxChars
  const sentences = clean.match(/[^.!?؟]+[.!?؟]*\s*/g) || [clean];
  const chunks = [];
  let current = "";

  for (const rawSent of sentences) {
    const sent = rawSent.trim();
    if (!sent) continue;
    if ((current + " " + sent).trim().length <= maxChars) {
      current = current ? `${current} ${sent}` : sent;
    } else {
      if (current) chunks.push(current);
      if (sent.length <= maxChars) {
        current = sent;
      } else {
        // Hard-wrap an unusually long single sentence cleanly on word boundaries
        const words = sent.split(/\s+/);
        let part = "";
        for (const w of words) {
          if ((part + " " + w).trim().length <= maxChars) {
            part = part ? `${part} ${w}` : w;
          } else {
            if (part) chunks.push(part);
            part = w;
          }
        }
        current = part;
      }
    }
  }
  if (current) chunks.push(current);

  // If text fits cleanly into 2 balanced chunks (<= 1200 chars), balance them nicely
  if (chunks.length > 2 && clean.length <= maxChars * 2) {
    const mid = Math.floor(clean.length / 2);
    let splitAt = clean.lastIndexOf(". ", mid + 120);
    if (splitAt < clean.length * 0.3 || splitAt > maxChars) {
      splitAt = clean.lastIndexOf(" ", maxChars);
    }
    if (splitAt > 0 && clean.length - splitAt <= maxChars) {
      return [clean.slice(0, splitAt + 1).trim(), clean.slice(splitAt + 1).trim()].filter(Boolean);
    }
  }

  return chunks;
}

async function synthesizeViaTtsApi(text, langCode, voiceName, rate = EDGE_SPEECH_RATE) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch("./api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        lang: String(langCode || "EN").toUpperCase(),
        voice: voiceName,
        rate
      }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (!ct.includes("audio")) return null;
    const blob = await res.blob();
    return blob && blob.size > 512 ? blob : null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

async function synthesizeEdgeTTSViaEndpoint(text, voiceName, rate = EDGE_SPEECH_RATE) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch("./api/edge-tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice: voiceName, rate }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (!ct.includes("audio")) return null;
    const blob = await res.blob();
    return blob && blob.size > 512 ? blob : null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

async function synthesizeNeuralChunkBlob(text, langCode, voiceName, rate = EDGE_SPEECH_RATE) {
  if (!navigator.onLine || !text) return null;
  // 1. Primary: /api/tts neural voice endpoint
  let blob = await synthesizeViaTtsApi(text, langCode, voiceName, rate);
  // 2. Fallback: /api/edge-tts endpoint
  if (!blob) {
    blob = await synthesizeEdgeTTSViaEndpoint(text, voiceName, rate);
  }
  // 3. Fallback: client-side edge-tts-ts stream
  if (!blob) {
    blob = await synthesizeWithEdgeTtsTs(text, voiceName, rate);
  }
  return blob;
}

async function getOrSynthesizeChunkedNeuralUrls(cacheKey, rawText, langCode, voiceName, rate = EDGE_SPEECH_RATE) {
  const cached = state.edgeAudioCache.get(cacheKey);
  if (cached && cached.voice === voiceName && Array.isArray(cached.urls) && cached.urls.length > 0) {
    return cached.urls;
  }

  // Revoke stale cached URLs if switching voice
  if (cached) {
    const oldUrls = Array.isArray(cached.urls) ? cached.urls : (cached.url ? [cached.url] : []);
    for (const u of oldUrls) {
      if (u && u.startsWith("blob:")) {
        try { URL.revokeObjectURL(u); } catch {}
      }
    }
    state.edgeAudioCache.delete(cacheKey);
  }

  const cleaned = cleanSpeechSegment(stripMarkdownForTTS(rawText), langCode);
  const chunks = splitTextForTTSChunks(cleaned, 600);
  if (!chunks.length) return null;

  const blobs = await Promise.all(
    chunks.map((chunk) => synthesizeNeuralChunkBlob(chunk, langCode, voiceName, rate))
  );
  if (!blobs.length || blobs.some((b) => !b)) {
    return null;
  }

  const urls = blobs.map((b) => URL.createObjectURL(b));
  state.edgeAudioCache.set(cacheKey, { urls, url: urls[0], voice: voiceName });
  return urls;
}

async function synthesizeWithEdgeTtsTs(text, voiceName, rate = EDGE_SPEECH_RATE) {
  try {
    const Communicate = await getEdgeCommunicate();
    if (!Communicate) return null;
    const comm = new Communicate(text, { voice: voiceName, rate });
    const chunks = [];
    for await (const chunk of comm.stream()) {
      if (chunk && chunk.type === "audio" && chunk.data) {
        chunks.push(chunk.data instanceof Uint8Array ? chunk.data : new Uint8Array(chunk.data));
      }
    }
    if (!chunks.length) return null;
    return new Blob(chunks, { type: "audio/mp3" });
  } catch (err) {
    console.warn("edge-tts-ts stream fallback:", err);
    return null;
  }
}

async function getOrSynthesizeEdgeAudioUrl(card, lang, voiceName) {
  const cacheKey = `${card.ID}_${lang}`;
  const cached = state.edgeAudioCache.get(cacheKey);
  if (cached && cached.voice === voiceName && cached.url) {
    return cached.url;
  }

  // If cached with a different voice, revoke previous object URL before replacing
  if (cached && cached.url && cached.url.startsWith("blob:")) {
    try { URL.revokeObjectURL(cached.url); } catch {}
    state.edgeAudioCache.delete(cacheKey);
  }

  const text = stripMarkdownForTTS(buildEdgeNarrationText(card, lang));
  let blob = null;

  if (navigator.onLine) {
    blob = await synthesizeNeuralChunkBlob(text, lang, voiceName, EDGE_SPEECH_RATE);
  }

  if (blob) {
    const blobUrl = URL.createObjectURL(blob);
    state.edgeAudioCache.set(cacheKey, { url: blobUrl, urls: [blobUrl], voice: voiceName });
    return blobUrl;
  }

  // 3. Offline neural fallback: bundled pre-generated MP3 if available
  const bundledUrl = resolveCardAudioUrl(card, lang);
  if (bundledUrl) {
    try {
      const res = await fetch(bundledUrl);
      if (res.ok) {
        const offlineBlob = await res.blob();
        if (offlineBlob && offlineBlob.size > 512) {
          const blobUrl = URL.createObjectURL(offlineBlob);
          state.edgeAudioCache.set(cacheKey, { url: blobUrl, urls: [blobUrl], voice: voiceName });
          return blobUrl;
        }
      }
    } catch {
      return bundledUrl;
    }
  }

  return null;
}

function cleanSpeechSegment(text, lang) {
  if (!text) return "";
  let s = String(text).trim();
  if (lang === "sw") {
    s = s.replace(/ﷺ/g, ", swalla Allahu alayhi wa sallam,");
  } else {
    s = s.replace(/ﷺ/g, ", peace be upon him,");
  }
  return s.replace(/\s+/g, " ").trim();
}

function buildThreePartSpeechSegments(card) {
  const lang = getLang();
  const title = cleanSpeechSegment(getCardTitle(card), lang);
  const body = cleanSpeechSegment(getCardBody(card), lang);
  const action = cleanSpeechSegment(getCardAction(card), lang);
  const amalPrefix = lang === "sw" ? "Amali ya Leo:" : "Today's Amal:";

  const segments = [];
  if (title) segments.push(title);
  if (body) segments.push(body);
  if (action) segments.push(`${amalPrefix} ${action}`);
  return segments;
}

function updateSpeakingUI() {
  document.querySelectorAll("#btn-toggle-autoplay, #desktop-autoplay-btn").forEach((autoBtn) => {
    autoBtn.setAttribute("aria-pressed", String(state.autoPlay));
    const playIcon = autoBtn.querySelector(".autoplay-icon-play");
    const eqBars = autoBtn.querySelector(".autoplay-bars");
    const label = autoBtn.querySelector(".autoplay-label");
    if (playIcon) playIcon.classList.toggle("hidden", state.autoPlay);
    if (eqBars) eqBars.classList.toggle("hidden", !state.autoPlay);
    if (label) label.textContent = state.autoPlay ? t("btnAutoPlayActive") : t("btnAutoPlay");
  });

  document.querySelectorAll(".wisdom-card[data-card-id]").forEach((cardEl) => {
    const isSpeaking = cardEl.dataset.cardId === state.speakingCardId;
    const isLoading = isSpeaking && state.audioMode === "loading";
    cardEl.classList.toggle("is-speaking", isSpeaking);
    const listenBtn = cardEl.querySelector('[data-action="listen"]');
    if (listenBtn) {
      listenBtn.classList.toggle("speaking", isSpeaking && !isLoading);
      listenBtn.classList.toggle("loading", isLoading);
      if (isLoading) {
        listenBtn.innerHTML = `<span class="listen-spinner" aria-hidden="true"></span> ${escapeHTML(t("btnLoadingListen"))}`;
      } else {
        listenBtn.textContent = isSpeaking ? t("btnStopListen") : t("btnListen");
      }
      listenBtn.setAttribute("aria-pressed", String(isSpeaking));
    }
    const audioBar = cardEl.querySelector(".card-audio-bar");
    if (audioBar) {
      audioBar.classList.toggle("hidden", !isSpeaking);
      const badge = audioBar.querySelector(".audio-source-label");
      if (badge && isSpeaking) {
        if (state.audioMode === "quran") badge.textContent = t("audioLabelQuran");
        else if (state.audioMode === "arabic") badge.textContent = t("audioLabelArabic");
        else if (state.audioMode === "loading") badge.textContent = t("audioLabelSynthesizing");
        else if (state.audioMode === "edge" || state.audioMode === "mp3") badge.textContent = t("audioLabelStudio");
        else badge.textContent = t("audioLabelDevice");
      }
      if (!isSpeaking) {
        const fill = audioBar.querySelector(".audio-progress-fill");
        const clock = audioBar.querySelector(".audio-clock");
        if (fill) fill.style.width = "0%";
        if (clock) clock.textContent = "0:00";
      }
    }
  });

  // Sync Listen buttons on Essentials (Fard 'Ayn) lesson cards
  document.querySelectorAll("[data-essential-listen]").forEach((btn) => {
    const essKey = `ess:${btn.dataset.essentialListen}`;
    const isSpeaking = state.speakingCardId === essKey;
    const isLoading = isSpeaking && state.audioMode === "loading";
    btn.classList.toggle("speaking", isSpeaking && !isLoading);
    btn.classList.toggle("loading", isLoading);
    if (isLoading) {
      btn.innerHTML = `<span class="listen-spinner" aria-hidden="true"></span> ${escapeHTML(t("btnLoadingListen"))}`;
    } else {
      btn.textContent = isSpeaking ? t("btnStopListen") : t("btnListen");
    }
    btn.setAttribute("aria-pressed", String(isSpeaking));
  });

  // Sync dedicated "🔊 Hear Arabic" pills on both Cards and Essentials
  document.querySelectorAll("[data-hear-arabic-card], [data-hear-arabic-essential]").forEach((btn) => {
    const arKey = btn.dataset.hearArabicCard
      ? `ar-card:${btn.dataset.hearArabicCard}`
      : `ar-ess:${btn.dataset.hearArabicEssential}`;
    const isSpeaking = state.speakingCardId === arKey;
    const isLoading = isSpeaking && state.audioMode === "loading";
    btn.classList.toggle("speaking", isSpeaking && !isLoading);
    btn.classList.toggle("loading", isLoading);
    if (isLoading) {
      btn.innerHTML = `<span class="listen-spinner" aria-hidden="true"></span> ${escapeHTML(t("btnLoadingListen"))}`;
    } else {
      btn.textContent = isSpeaking ? t("btnStopListen") : t("btnHearArabic");
    }
    btn.setAttribute("aria-pressed", String(isSpeaking));
  });
}

function stopSpeech(disableAutoPlay = false) {
  state.speechSessionId++;
  if (state.autoAdvanceTimer) {
    clearTimeout(state.autoAdvanceTimer);
    state.autoAdvanceTimer = null;
  }
  if (state.speechPauseTimer) {
    clearTimeout(state.speechPauseTimer);
    state.speechPauseTimer = null;
  }
  if (state.audioPlayer) {
    try {
      state.audioPlayer.onended = null;
      state.audioPlayer.onerror = null;
      state.audioPlayer.ontimeupdate = null;
      state.audioPlayer.onloadedmetadata = null;
      state.audioPlayer.pause();
      state.audioPlayer.currentTime = 0;
    } catch {
      // ignore
    }
  }
  if (supportsSpeech()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  state.speakingCardId = null;
  state.audioMode = null;
  if (disableAutoPlay) {
    state.autoPlay = false;
  }
  updateSpeakingUI();
}

function sleepSession(ms, sessionId) {
  return new Promise((resolve) => {
    state.speechPauseTimer = setTimeout(() => {
      state.speechPauseTimer = null;
      resolve(state.speechSessionId === sessionId);
    }, ms);
  });
}

function playHtmlAudioSession(url, sessionId) {
  return new Promise((resolve) => {
    if (state.speechSessionId !== sessionId) {
      resolve(false);
      return;
    }
    const player = getSharedAudioPlayer();
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      player.onended = null;
      player.onerror = null;
      player.ontimeupdate = null;
      player.onloadedmetadata = null;
      resolve(ok && state.speechSessionId === sessionId);
    };

    player.src = url;
    player.onloadedmetadata = () => {
      if (state.speechSessionId !== sessionId) return;
      updateActiveAudioProgress(player.currentTime || 0, player.duration || 0);
    };
    player.ontimeupdate = () => {
      if (state.speechSessionId !== sessionId) return;
      updateActiveAudioProgress(player.currentTime || 0, player.duration || 0);
    };
    player.onended = () => finish(true);
    player.onerror = () => finish(false);

    const p = player.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => finish(false));
    }
  });
}

function speakSingleUtterance(text, lang, voice, sessionId) {
  return new Promise((resolve) => {
    if (!supportsSpeech() || state.speechSessionId !== sessionId) {
      resolve(false);
      return;
    }
    let settled = false;
    const done = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok && state.speechSessionId === sessionId);
    };

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "sw" ? "sw-KE" : "en-US";
    utterance.rate = 0.92;
    utterance.pitch = 0.98;
    if (voice) utterance.voice = voice;

    utterance.onend = () => done(true);
    utterance.onerror = () => done(false);

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      done(false);
    }
  });
}

async function speakNaturalThreePartTTS(card, sessionId) {
  if (!supportsSpeech()) {
    showToast(t("toastSpeechUnsupported"));
    return false;
  }
  const lang = getLang();
  const voice = pickSpeechVoice(lang);
  const segments = buildThreePartSpeechSegments(card);
  if (!segments.length) return true;

  state.audioMode = "tts";
  updateSpeakingUI();

  for (let i = 0; i < segments.length; i++) {
    if (state.speechSessionId !== sessionId) return false;
    updateActiveTTSStageProgress(i, segments.length);
    const ok = await speakSingleUtterance(segments[i], lang, voice, sessionId);
    if (!ok || state.speechSessionId !== sessionId) return false;

    // 500ms calm pause between (a) Title, (b) Body reflection, and (c) Today's Amal
    if (i < segments.length - 1) {
      const stillActive = await sleepSession(500, sessionId);
      if (!stillActive) return false;
    }
  }
  return true;
}

function getCurrentlyVisibleHomeCard() {
  const feed = document.getElementById("feed-container");
  if (feed && state.prefs.feedMode === "reels") {
    const slides = feed.querySelectorAll(".reel-slide");
    const activeSlide = slides[state.activeReelIndex];
    if (activeSlide && activeSlide.dataset.cardId) {
      const exact = getCardById(activeSlide.dataset.cardId);
      if (exact) return exact;
    }
  }
  const filtered = getFilteredCards();
  if (!filtered.length) return null;
  const idx = Math.max(0, Math.min(state.activeReelIndex, filtered.length - 1));
  return filtered[idx] || filtered[0];
}

function scrollToReelIndex(index) {
  const feed = document.getElementById("feed-container");
  if (!feed) return;
  const slides = feed.querySelectorAll(".reel-slide, .wisdom-card");
  if (!slides.length) return;
  const clamped = Math.max(0, Math.min(index, slides.length - 1));
  state.activeReelIndex = clamped;
  updateReelCounter(clamped, slides.length);
  slides[clamped].scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleNarrationFinished(cardId, sessionId) {
  if (state.speechSessionId !== sessionId) return;
  state.speakingCardId = null;
  state.audioMode = null;
  markReflectedSilent(cardId);
  document.querySelectorAll(`.wisdom-card[data-card-id="${CSS.escape(cardId)}"]`).forEach((cardEl) => {
    cardEl.classList.add("reflected-today");
    const rBtn = cardEl.querySelector('[data-action="reflect"]');
    if (rBtn) {
      rBtn.classList.add("active");
      rBtn.textContent = t("btnReflected");
    }
  });
  updateSpeakingUI();
  if (state.autoPlay) {
    advanceToNextCardAndSpeak(cardId);
  }
}

function advanceToNextCardAndSpeak(finishedCardId) {
  if (!state.autoPlay) return;
  const filtered = getFilteredCards();
  if (!filtered.length) {
    stopSpeech(true);
    return;
  }
  const currentIdx = filtered.findIndex((c) => c.ID === finishedCardId);
  const nextIdx = currentIdx >= 0 ? currentIdx + 1 : state.activeReelIndex + 1;

  if (nextIdx >= filtered.length) {
    stopSpeech(true);
    showToast(t("toastAutoPlayEnd"));
    return;
  }

  const nextCard = filtered[nextIdx];
  if (state.activeView === "home") {
    const feed = document.getElementById("feed-container");
    const targetSlide = feed?.querySelector(`.reel-slide[data-card-id="${CSS.escape(nextCard.ID)}"]`);
    if (targetSlide) {
      const slideIdx = Number(targetSlide.dataset.reelIndex || nextIdx);
      scrollToReelIndex(slideIdx);
    } else {
      scrollToReelIndex(nextIdx);
    }
  }

  const sessionAtSchedule = state.speechSessionId;
  state.autoAdvanceTimer = setTimeout(() => {
    state.autoAdvanceTimer = null;
    if (!state.autoPlay || state.speechSessionId !== sessionAtSchedule) return;
    speakCard(nextCard.ID);
  }, 850);
}

const ARABIC_EDGE_VOICE = "ar-SA-HamedNeural";
const ARABIC_EDGE_RATE = "-10%";

async function synthesizeArabicTTSViaApi(arabicText) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch("./api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: arabicText, lang: "AR" }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (!ct.includes("audio")) return null;
    const blob = await res.blob();
    return blob && blob.size > 512 ? blob : null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

async function getOrSynthesizeArabicAudioUrl(arabicText, cacheId) {
  const cleanText = String(arabicText || "").trim();
  if (!cleanText) return null;

  const cacheKey = `${cacheId}_AR`;
  const cached = state.edgeAudioCache.get(cacheKey);
  if (cached && cached.voice === ARABIC_EDGE_VOICE && cached.url) {
    return cached.url;
  }

  let blob = null;
  if (navigator.onLine) {
    // 1. Primary: /api/tts with { text, lang: 'AR' } (ar-SA-HamedNeural, rate: '-10%')
    blob = await synthesizeArabicTTSViaApi(cleanText);
    // 2. Fallback: edge-tts-ts client stream or /api/edge-tts
    if (!blob) {
      blob = await synthesizeWithEdgeTtsTs(cleanText, ARABIC_EDGE_VOICE, ARABIC_EDGE_RATE);
    }
    if (!blob) {
      blob = await synthesizeEdgeTTSViaEndpoint(cleanText, ARABIC_EDGE_VOICE, ARABIC_EDGE_RATE);
    }
  }

  if (blob) {
    const blobUrl = URL.createObjectURL(blob);
    state.edgeAudioCache.set(cacheKey, { url: blobUrl, voice: ARABIC_EDGE_VOICE });
    return blobUrl;
  }
  return null;
}

function speakArabicOfflineFallback(arabicText, sessionId) {
  return new Promise((resolve) => {
    if (!supportsSpeech() || state.speechSessionId !== sessionId) {
      resolve(false);
      return;
    }
    let settled = false;
    const done = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok && state.speechSessionId === sessionId);
    };
    const utter = new SpeechSynthesisUtterance(arabicText);
    utter.lang = "ar-SA";
    utter.rate = 0.85;
    const voices = window.speechSynthesis.getVoices() || [];
    const arVoice = voices.find((v) => /^ar\b/i.test(String(v.lang || "")));
    if (arVoice) utter.voice = arVoice;
    utter.onend = () => done(true);
    utter.onerror = () => done(false);
    try {
      window.speechSynthesis.speak(utter);
    } catch {
      done(false);
    }
  });
}

async function playArabicAudioStage(arabicText, sourceRef, cacheId, sessionId) {
  const cleanArabic = String(arabicText || "").trim();
  const srcLower = String(sourceRef || "").trim().toLowerCase();
  const quranRef = parseQuranRef(sourceRef);
  const isQuran = srcLower.startsWith("quran ") || Boolean(quranRef);

  // Stage 1A: If Source_Ref is Quran, play Sheikh Mishary Alafasy recitation from AlQuran Cloud API
  if (isQuran && quranRef) {
    state.audioMode = "quran";
    updateSpeakingUI();
    const quranUrl = await fetchQuranAudioUrl(quranRef.surah, quranRef.ayah);
    if (state.speechSessionId !== sessionId) return false;
    if (quranUrl) {
      const recited = await playHtmlAudioSession(quranUrl, sessionId);
      if (state.speechSessionId !== sessionId) return false;
      if (recited) return true;
    }
  }

  // Stage 1B: Non-Quran Arabic (Hadith, Dua, Dhikr, Scholar quote) -> /api/tts { text, lang: 'AR' } (ar-SA-HamedNeural, -10%)
  if (cleanArabic) {
    const cacheKey = `${cacheId}_AR`;
    const alreadyCached = state.edgeAudioCache.get(cacheKey)?.voice === ARABIC_EDGE_VOICE;
    if (!alreadyCached) {
      state.audioMode = "loading";
      updateSpeakingUI();
    }
    const arUrl = await getOrSynthesizeArabicAudioUrl(cleanArabic, cacheId);
    if (state.speechSessionId !== sessionId) return false;

    if (arUrl) {
      state.audioMode = "arabic";
      updateSpeakingUI();
      const played = await playHtmlAudioSession(arUrl, sessionId);
      if (state.speechSessionId !== sessionId) return false;
      if (played) return true;
    }

    // Offline fallback if /api/tts is unreachable
    state.audioMode = "arabic";
    updateSpeakingUI();
    return await speakArabicOfflineFallback(cleanArabic, sessionId);
  }
  return false;
}

async function playOnlyArabic(arabicText, sourceRef, speakingKey, cacheId) {
  if (!arabicText || !String(arabicText).trim()) return;
  if (state.speakingCardId === speakingKey) {
    stopSpeech(true);
    return;
  }

  stopSpeech(true);
  const sessionId = state.speechSessionId;
  state.speakingCardId = speakingKey;
  updateSpeakingUI();

  await playArabicAudioStage(arabicText, sourceRef, cacheId, sessionId);
  if (state.speechSessionId === sessionId) {
    state.speakingCardId = null;
    state.audioMode = null;
    updateSpeakingUI();
  }
}

async function speakCard(cardId) {
  const card = getCardById(cardId);
  if (!card) return;

  if (state.speakingCardId === cardId && !state.autoPlay) {
    stopSpeech(false);
    return;
  }

  stopSpeech(false);
  const sessionId = state.speechSessionId;
  const lang = getLang();

  state.speakingCardId = cardId;

  // Stage 1: Quran verse -> Alafasy recitation; Non-Quran Arabic (Hadith/Dua/Dhikr) -> /api/tts lang:'AR' (ar-SA-HamedNeural, -10%)
  const playedArabic = await playArabicAudioStage(card.Arabic_Text, card.Source_Ref, card.ID, sessionId);
  if (state.speechSessionId !== sessionId) return;
  if (playedArabic) {
    const stillActive = await sleepSession(550, sessionId);
    if (!stillActive) return;
  }

  // Stage 2: Play English or Swahili reflection via Microsoft Edge Neural TTS (cached in Map by `${card.ID}_${lang}`),
  // falling back strictly to window.speechSynthesis if offline or if user selected a specific local device voice
  const selectedPref = getSelectedVoicePref(lang);
  const useEdgeNeural = selectedPref.startsWith("edge:");

  let finished = false;
  if (useEdgeNeural) {
    const voiceName = selectedPref.slice(5) || getDefaultEdgeVoiceId(lang);
    const cacheKey = `${card.ID}_${lang}`;
    const alreadyCached = state.edgeAudioCache.get(cacheKey)?.voice === voiceName;

    if (!alreadyCached) {
      state.audioMode = "loading";
      updateSpeakingUI();
    }

    const edgeAudioUrl = await getOrSynthesizeEdgeAudioUrl(card, lang, voiceName);
    if (state.speechSessionId !== sessionId) return;

    if (edgeAudioUrl) {
      state.audioMode = "edge";
      updateSpeakingUI();
      finished = await playHtmlAudioSession(edgeAudioUrl, sessionId);
      if (state.speechSessionId !== sessionId) return;
      if (!finished) {
        finished = await speakNaturalThreePartTTS(card, sessionId);
      }
    } else {
      // Strictly offline fallback when Edge Neural & local MP3s are unavailable
      finished = await speakNaturalThreePartTTS(card, sessionId);
    }
  } else {
    finished = await speakNaturalThreePartTTS(card, sessionId);
  }

  if (state.speechSessionId !== sessionId) return;

  if (finished) {
    handleNarrationFinished(cardId, sessionId);
  } else {
    state.speakingCardId = null;
    state.audioMode = null;
    updateSpeakingUI();
  }
}

function toggleCardListen(cardId) {
  if (state.speakingCardId === cardId) {
    stopSpeech(true);
    return;
  }
  speakCard(cardId);
}

function toggleAutoPlay() {
  if (state.autoPlay) {
    stopSpeech(true);
    showToast(t("toastAutoPlayOff"));
    return;
  }

  state.autoPlay = true;
  updateSpeakingUI();
  showToast(t("toastAutoPlayOn"));

  if (state.activeView !== "home") {
    switchView("home");
  }
  const target = getCurrentlyVisibleHomeCard();
  if (target) {
    speakCard(target.ID);
  }
}

/* ==================== DOUBLE-TAP TO STASH + GOLD GEOMETRIC PULSE ==================== */
function spawnGoldGeometricPulse(cardEl, clientX, clientY) {
  const rect = cardEl.getBoundingClientRect();
  const x = typeof clientX === "number" ? clientX - rect.left : rect.width / 2;
  const y = typeof clientY === "number" ? clientY - rect.top : rect.height / 2;

  const pulse = document.createElement("div");
  pulse.className = "double-tap-pulse";
  pulse.style.left = `${Math.max(48, Math.min(rect.width - 48, x))}px`;
  pulse.style.top = `${Math.max(48, Math.min(rect.height - 48, y))}px`;
  pulse.setAttribute("aria-hidden", "true");
  pulse.innerHTML = `
    <svg viewBox="0 0 80 80">
      <defs>
        <linearGradient id="dtGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF2B2"/>
          <stop offset="50%" stop-color="#D4AF37"/>
          <stop offset="100%" stop-color="#9A7315"/>
        </linearGradient>
      </defs>
      <rect x="17" y="17" width="46" height="46" rx="5" fill="#0D2818" fill-opacity="0.92" stroke="url(#dtGold)" stroke-width="3.5"/>
      <rect x="17" y="17" width="46" height="46" rx="5" fill="#0D2818" fill-opacity="0.92" stroke="url(#dtGold)" stroke-width="3.5" transform="rotate(45 40 40)"/>
      <path d="M32 28h16a2 2 0 0 1 2 2v23l-10-6.5L30 53V30a2 2 0 0 1 2-2z" fill="url(#dtGold)"/>
    </svg>
  `;
  cardEl.appendChild(pulse);
  setTimeout(() => pulse.remove(), 820);
}

function handleDoubleTapStash(cardEl, clientX, clientY) {
  const cardId = cardEl?.dataset?.cardId;
  if (!cardId) return;

  const existingFolders = getCardFolders(cardId);
  let newlySaved = false;
  if (existingFolders.length === 0) {
    if (!state.stashes["Favorites"]) state.stashes["Favorites"] = [];
    if (!state.stashes["Favorites"].includes(cardId)) {
      state.stashes["Favorites"].push(cardId);
      ensureInSRS(cardId);
      writeJSON(STORAGE_KEYS.STASHES, state.stashes);
      newlySaved = true;
    }
  }

  spawnGoldGeometricPulse(cardEl, clientX, clientY);

  // Update stash button UI inline without disturbing vertical snap scroll position
  const updatedFolders = getCardFolders(cardId);
  const stashBtn = cardEl.querySelector('[data-action="stash"]');
  if (stashBtn) {
    stashBtn.classList.add("active");
    stashBtn.textContent = t("btnStashed", updatedFolders.length);
  }

  showToast(newlySaved ? t("toastDoubleTapStashed") : t("toastDoubleTapAlready"));
}

/* ==================== REELS / LIST FEED LAYOUT CONTROL ==================== */
function updateReelCounter(index, total) {
  const pill = document.getElementById("reel-counter-pill");
  if (!pill) return;
  pill.textContent = total > 0 ? `${index + 1} / ${total}` : "0 / 0";
}

function setFiltersDrawerOpen(open) {
  state.filtersDrawerOpen = Boolean(open);
  const chrome = document.getElementById("home-chrome");
  const toggleBtn = document.getElementById("btn-toggle-filters-drawer");
  const closeBtn = document.getElementById("btn-close-filters-drawer");
  if (chrome) chrome.classList.toggle("drawer-open", state.filtersDrawerOpen);
  if (toggleBtn) toggleBtn.setAttribute("aria-expanded", String(state.filtersDrawerOpen));
  if (closeBtn) closeBtn.classList.toggle("hidden", !(state.filtersDrawerOpen && state.prefs.feedMode === "reels"));
}

function applyFeedModeUI() {
  const isReelsActive = state.activeView === "home" && state.prefs.feedMode === "reels";
  document.body.classList.toggle("reels-active", isReelsActive);

  const feed = document.getElementById("feed-container");
  if (feed) {
    feed.classList.toggle("reels-feed", state.prefs.feedMode === "reels");
  }

  document.querySelectorAll("#view-mode-toggle .view-mode-btn").forEach((btn) => {
    const active = btn.dataset.feedMode === state.prefs.feedMode;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  if (!isReelsActive) {
    setFiltersDrawerOpen(false);
  }
}

function setFeedMode(mode) {
  const normalized = mode === "list" ? "list" : "reels";
  if (state.prefs.feedMode === normalized) return;
  state.prefs.feedMode = normalized;
  writeJSON(STORAGE_KEYS.PREFS, state.prefs);
  setFiltersDrawerOpen(false);
  applyFeedModeUI();
  renderHomeFeed();
}

function scheduleReadDwellTimer(cardId) {
  if (state.readDwellTimer) {
    clearTimeout(state.readDwellTimer);
    state.readDwellTimer = null;
  }
  if (!cardId || isCardRead(cardId)) return;
  state.readDwellTimer = setTimeout(() => {
    state.readDwellTimer = null;
    if (document.visibilityState === "visible" && state.activeView === "home") {
      markCardRead(cardId);
    }
  }, 3500);
}

function setupReelObserver() {
  if (state.reelObserver) {
    state.reelObserver.disconnect();
    state.reelObserver = null;
  }
  if (state.readDwellTimer) {
    clearTimeout(state.readDwellTimer);
    state.readDwellTimer = null;
  }
  if (state.prefs.feedMode !== "reels") return;

  const feed = document.getElementById("feed-container");
  if (!feed) return;
  const slides = Array.from(feed.querySelectorAll(".reel-slide"));
  if (!slides.length) return;

  const initialIdx = Math.min(state.activeReelIndex, slides.length - 1);
  updateReelCounter(initialIdx, slides.length);
  const initialCardId = slides[initialIdx]?.dataset?.cardId;
  if (initialCardId) scheduleReadDwellTimer(initialCardId);

  if (typeof IntersectionObserver === "undefined") return;

  state.reelObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.58) {
          const idx = Number(entry.target.dataset.reelIndex || 0);
          const cardId = entry.target.dataset.cardId;
          if (idx !== state.activeReelIndex) {
            state.activeReelIndex = idx;
            updateReelCounter(idx, slides.length);
            scheduleReadDwellTimer(cardId);
            // If user manually swipes while Auto-Play is active, narrate the newly snapped card
            if (state.autoPlay && cardId && state.speakingCardId !== cardId) {
              speakCard(cardId);
            }
          }
        }
      }
    },
    { root: feed, threshold: [0.58, 0.75] }
  );

  slides.forEach((slide) => state.reelObserver.observe(slide));
}

/* ==================== AMAL COMPLETED ✓ & CONSECUTIVE-DAY STREAK ==================== */
function isAmalDoneToday(cardId) {
  const list = state.amalsByDate[todayKey()] || [];
  return list.includes(cardId);
}

function calculateAmalStreak() {
  let streak = 0;
  const cursor = new Date();
  const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const todayAmals = state.amalsByDate[keyOf(cursor)] || [];
  if (todayAmals.length === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const list = state.amalsByDate[keyOf(cursor)] || [];
    if (list.length > 0) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function renderAmalStreakHeader() {
  const daysEl = document.getElementById("header-streak-days");
  const todayEl = document.getElementById("header-amals-today");
  const pill = document.getElementById("header-streak-pill");
  const todayCount = (state.amalsByDate[todayKey()] || []).length;
  const streak = calculateAmalStreak();
  if (daysEl) daysEl.textContent = `${streak}d`;
  if (todayEl) todayEl.textContent = `✓${todayCount}`;
  if (pill) {
    pill.classList.toggle("streak-hot", streak > 0 || todayCount > 0);
    pill.title = t("toastStreakSummary", todayCount, streak);
  }
}

function syncAmalButtonsInline(cardId, completed) {
  document.querySelectorAll(`[data-action="amal-done"][data-id="${CSS.escape(cardId)}"]`).forEach((btn) => {
    btn.classList.toggle("completed", completed);
    btn.setAttribute("aria-pressed", String(completed));
    btn.textContent = completed ? t("btnAmalCompleted") : t("btnMarkAmal");
  });
}

function markAmalDoneSilent(cardId) {
  const today = todayKey();
  const list = state.amalsByDate[today] ? [...state.amalsByDate[today]] : [];
  if (!list.includes(cardId)) {
    list.push(cardId);
    state.amalsByDate[today] = list;
    writeJSON(STORAGE_KEYS.AMALS, state.amalsByDate);
  }
  markReflectedSilent(cardId);
  syncAmalButtonsInline(cardId, true);
  renderAmalStreakHeader();
}

function toggleAmalCompleted(cardId) {
  const today = todayKey();
  const list = state.amalsByDate[today] ? [...state.amalsByDate[today]] : [];
  const idx = list.indexOf(cardId);

  if (idx >= 0) {
    list.splice(idx, 1);
    state.amalsByDate[today] = list;
    writeJSON(STORAGE_KEYS.AMALS, state.amalsByDate);
    syncAmalButtonsInline(cardId, false);
    renderAmalStreakHeader();
    showToast(t("toastAmalRemoved"));
  } else {
    list.push(cardId);
    state.amalsByDate[today] = list;
    writeJSON(STORAGE_KEYS.AMALS, state.amalsByDate);
    markReflectedSilent(cardId);
    syncAmalButtonsInline(cardId, true);
    document.querySelectorAll(`.wisdom-card[data-card-id="${CSS.escape(cardId)}"]`).forEach((cardEl) => {
      cardEl.classList.add("reflected-today");
      const rBtn = cardEl.querySelector('[data-action="reflect"]');
      if (rBtn) {
        rBtn.classList.add("active");
        rBtn.textContent = t("btnReflected");
      }
    });
    renderAmalStreakHeader();
    if (navigator.vibrate) {
      try { navigator.vibrate(20); } catch {}
    }
    showToast(t("toastAmalDone", list.length, calculateAmalStreak()));
  }
}

/* ==================== BUILT-IN TAP-TO-COUNT DHIKR WIDGET ==================== */
function detectDhikrTarget(card) {
  if (!card) return null;
  const combined = `${card.Action_Item || ""} ${card.Action_SW || ""}`;
  // Match explicit repetition counts: "10 times", "25 times", "33 times", "100 times", "mara 33", "10x", "three times"
  const numMatch = combined.match(/\b(1000|500|100|99|70|50|40|34|33|25|20|15|11|10|7|5|3)\s*(?:times?|x\b)/i)
    || combined.match(/\bmara\s*(1000|500|100|99|70|50|40|34|33|25|20|15|11|10|7|5|3)\b/i);
  if (numMatch) {
    return Number(numMatch[1]);
  }
  const wordMap = {
    three: 3, seven: 7, ten: 10, twenty: 20, "twenty-five": 25,
    "thirty-three": 33, seventy: 70, hundred: 100,
    tatu: 3, saba: 7, kumi: 10, mia: 100
  };
  const wordMatch = combined.match(/\b(three|seven|ten|twenty-five|twenty|thirty-three|seventy|hundred)\s+times\b/i)
    || combined.match(/\bmara\s+(tatu|saba|kumi|mia)\b/i);
  if (wordMatch) {
    return wordMap[wordMatch[1].toLowerCase()] || null;
  }
  return null;
}

function getDhikrCountToday(cardId) {
  const map = state.dhikrByDate[todayKey()] || {};
  return Number(map[cardId] || 0);
}

function setDhikrCountToday(cardId, count) {
  const key = todayKey();
  if (!state.dhikrByDate[key]) state.dhikrByDate[key] = {};
  state.dhikrByDate[key][cardId] = count;
  writeJSON(STORAGE_KEYS.DHIKR, state.dhikrByDate);
}

function playDhikrCompletionChime() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // Warm C5-E5-G5-C6 golden bell triad
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.085;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1100);
  } catch {
    // Web Audio blocked or unavailable
  }
}

function updateDhikrWidgetInline(cardId, count, target) {
  const done = count >= target;
  const circ = 2 * Math.PI * 27; // r = 27 => 169.65
  const clamped = Math.min(count, target);
  const offset = circ * (1 - clamped / target);

  document.querySelectorAll(`.dhikr-widget[data-dhikr-card="${CSS.escape(cardId)}"]`).forEach((widget) => {
    widget.classList.toggle("done", done);
    const btn = widget.querySelector(".dhikr-tap-btn");
    const fg = widget.querySelector(".dhikr-ring-fg");
    const countEl = widget.querySelector(".dhikr-count-text");
    const promptEl = widget.querySelector(".dhikr-prompt");
    if (btn) btn.classList.toggle("completed", done);
    if (fg) fg.style.strokeDashoffset = offset.toFixed(2);
    if (countEl) countEl.textContent = done ? `✓\n${target}` : `${count}/${target}`;
    if (promptEl) promptEl.textContent = done ? t("dhikrCompletePrompt") : t("dhikrPrompt", target);
  });
}

function handleDhikrTap(cardId, target) {
  const prev = getDhikrCountToday(cardId);
  const next = prev >= target ? target : prev + 1;
  setDhikrCountToday(cardId, next);
  updateDhikrWidgetInline(cardId, next, target);

  if (next === target && prev < target) {
    if (navigator.vibrate) {
      try { navigator.vibrate([25, 40, 35]); } catch {}
    }
    playDhikrCompletionChime();
    markAmalDoneSilent(cardId);
    showToast(t("toastDhikrDone", target));
  } else {
    if (navigator.vibrate) {
      try { navigator.vibrate(15); } catch {}
    }
  }
}

function handleDhikrReset(cardId, target) {
  setDhikrCountToday(cardId, 0);
  updateDhikrWidgetInline(cardId, 0, target);
}

function buildDhikrWidgetHTML(card) {
  const target = detectDhikrTarget(card);
  if (!target) return "";
  const count = getDhikrCountToday(card.ID);
  const done = count >= target;
  const circ = 2 * Math.PI * 27;
  const offset = circ * (1 - Math.min(count, target) / target);

  return `
    <div class="dhikr-widget ${done ? "done" : ""}" data-dhikr-card="${escapeHTML(card.ID)}">
      <div class="dhikr-info">
        <span class="dhikr-eyebrow">${escapeHTML(t("dhikrEyebrow"))}</span>
        <span class="dhikr-prompt">${escapeHTML(done ? t("dhikrCompletePrompt") : t("dhikrPrompt", target))}</span>
      </div>
      <div class="dhikr-controls">
        <button type="button" class="dhikr-tap-btn ${done ? "completed" : ""}" data-dhikr-tap="${escapeHTML(card.ID)}" data-dhikr-target="${target}" aria-label="Tap to count dhikr">
          <svg class="dhikr-ring-svg" viewBox="0 0 62 62" width="62" height="62">
            <circle class="dhikr-ring-bg" cx="31" cy="31" r="27"></circle>
            <circle class="dhikr-ring-fg" cx="31" cy="31" r="27" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
          </svg>
          <span class="dhikr-count-text">${done ? `✓ ${target}` : `${count}/${target}`}</span>
        </button>
        <button type="button" class="dhikr-reset-btn" data-dhikr-reset="${escapeHTML(card.ID)}" data-dhikr-target="${target}" title="Reset counter" aria-label="Reset dhikr counter">↺</button>
      </div>
    </div>
  `;
}

/* ==================== INSTAGRAM-STYLE TOP STORY RINGS & STORY DECK ==================== */
function prioritizeAdhkarByTime(cards, isMorning) {
  const morningRe = /\b(morning|fajr|dawn|waking|wake|sunrise|asubuhi|alfajiri|kuamka)\b/i;
  const eveningRe = /\b(evening|night|sleep|bedtime|bed|maghrib|isha|asr|jioni|usiku|kulala|ngao|shield|kinga|ayat\s+al-?kursi|al-?falaq|al-?nas|mu['’]?awwidhat)\b/i;

  const bucketOf = (card) => {
    const blob = [
      card.Title, card.Title_SW, card.Body_Text, card.Body_SW,
      card.Action_Item, card.Action_SW, card.Source_Ref
    ].join(" ");
    const hasMorning = morningRe.test(blob);
    const hasEvening = eveningRe.test(blob);
    if (isMorning) {
      if (hasMorning && !hasEvening) return 0; // Morning-specific adhkar first
      if ((hasMorning && hasEvening) || (!hasMorning && !hasEvening)) return 1; // General adhkar next
      return 2; // Evening/sleep-only last
    }
    // After Asr/Maghrib (Evening Shield): prioritize evening & sleep adhkar
    if (hasEvening && !hasMorning) return 0; // Evening/sleep adhkar first
    if ((hasMorning && hasEvening) || (!hasMorning && !hasEvening)) return 1; // General adhkar next
    return 2; // Morning-only last
  };

  return [...cards].sort((a, b) => bucketOf(a) - bucketOf(b));
}

function getStoryDefinitions() {
  const isMorning = getCurrentAdhkarPhase() === "morning";
  const unread = state.cards.filter((c) => !isCardRead(c.ID));
  const pool = unread.length >= 5 ? unread : state.cards;

  const pickByMatcher = (matcher, limit = 5) => {
    const matched = state.cards.filter(matcher);
    return (matched.length ? matched : state.cards).slice(0, limit);
  };

  const shuffleSample = (arr, limit = 5) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, limit);
  };

  // Strictly filter for Daily Duas or Morning & Evening Adhkar — NEVER fall back to general cards
  const strictDuaCards = state.cards.filter(
    (c) => c.Category === "Daily Duas" || c.Journey === "Morning & Evening Adhkar"
  );
  const prioritizedDuas = prioritizeAdhkarByTime(strictDuaCards, isMorning);

  return [
    {
      id: "todays5",
      icon: "✦",
      title: t("storyTodays5"),
      cards: pool.slice(0, 5)
    },
    {
      id: "seerah",
      icon: "🕌",
      title: t("storySeerah"),
      cards: pickByMatcher((c) => /seerah|prophetic/i.test(c.Category), 5)
    },
    {
      id: "salaf",
      icon: "📜",
      title: t("storySalaf"),
      cards: pickByMatcher((c) => /classical|sahaba|tazkiyah/i.test(c.Category), 5)
    },
    {
      id: isMorning ? "morning-duas" : "evening-duas",
      icon: isMorning ? "🌅" : "🌙",
      title: isMorning ? t("storyMorningDuas") : t("storyEveningDuas"),
      cards: prioritizedDuas
    },
    {
      id: "surprise",
      icon: "🎲",
      title: t("storySurprise"),
      cards: shuffleSample(unread.length ? unread : state.cards, 5)
    }
  ];
}

function renderStoryRings() {
  const bar = document.getElementById("story-rings-bar");
  if (!bar) return;
  if (!state.cards.length) {
    bar.innerHTML = "";
    return;
  }
  const seenToday = new Set(state.storiesSeenByDate[todayKey()] || []);
  const defs = getStoryDefinitions();

  bar.innerHTML = defs.map((story) => {
    const seen = seenToday.has(story.id);
    return `
      <button type="button" class="story-ring-btn ${seen ? "seen" : ""}" data-open-story="${escapeHTML(story.id)}">
        <span class="story-ring-outer">
          <span class="story-ring-inner">${story.icon}</span>
          <span class="story-ring-badge">${story.cards.length}</span>
        </span>
        <span class="story-ring-label">${escapeHTML(story.title)}</span>
      </button>
    `;
  }).join("");
}

function openStoryDeck(storyId) {
  const defs = getStoryDefinitions();
  const found = defs.find((s) => s.id === storyId);
  if (!found) return;
  if (!found.cards.length) {
    showToast(t("toastNoDuasYet"));
    return;
  }

  state.activeStoryDeck = {
    id: found.id,
    title: found.title,
    icon: found.icon,
    cards: found.cards,
    index: 0
  };
  renderStoryDeckModal();
  openModal("modal-story");
}

function renderStoryDeckModal() {
  const deck = state.activeStoryDeck;
  if (!deck || !deck.cards.length) return;

  const total = deck.cards.length;
  const idx = Math.max(0, Math.min(deck.index, total - 1));
  deck.index = idx;
  const card = deck.cards[idx];

  document.getElementById("story-deck-icon").textContent = deck.icon;
  document.getElementById("story-deck-title").textContent = deck.title;
  document.getElementById("story-deck-counter").textContent = `${idx + 1} / ${total}`;

  const segEl = document.getElementById("story-progress-segments");
  segEl.innerHTML = deck.cards.map((_, i) => {
    const cls = i < idx ? "done" : i === idx ? "active" : "";
    return `<div class="story-seg ${cls}"><div class="story-seg-fill"></div></div>`;
  }).join("");

  document.getElementById("story-card-stage").innerHTML = buildCardHTML(card, { hideJourneyBadge: true });

  const prevBtn = document.getElementById("btn-story-prev");
  const nextBtn = document.getElementById("btn-story-next");
  prevBtn.disabled = idx === 0;
  prevBtn.style.opacity = idx === 0 ? "0.45" : "1";
  nextBtn.innerHTML = idx === total - 1
    ? escapeHTML(t("storyFinish"))
    : `${escapeHTML(t("storyNext"))} →`;
}

function advanceStoryDeck(delta) {
  const deck = state.activeStoryDeck;
  if (!deck) return;
  const next = deck.index + delta;
  if (next < 0) return;

  if (next >= deck.cards.length) {
    const key = todayKey();
    const seen = state.storiesSeenByDate[key] ? [...state.storiesSeenByDate[key]] : [];
    if (!seen.includes(deck.id)) {
      seen.push(deck.id);
      state.storiesSeenByDate[key] = seen;
      writeJSON(STORAGE_KEYS.STORIES_SEEN, state.storiesSeenByDate);
    }
    const completedTitle = deck.title;
    state.activeStoryDeck = null;
    closeModal("modal-story");
    renderStoryRings();
    showToast(t("toastStoryDone", completedTitle));
    return;
  }

  deck.index = next;
  renderStoryDeckModal();
}

/* ==================== AUTO-GENERATED 10-SECOND QUIZ CARDS ==================== */
const KNOWN_ISLAMIC_FIGURES = [
  { label: "Prophet Yusuf (AS)", re: /\b(?:yusuf|joseph)\b/i },
  { label: "Prophet Ya'qub (AS)", re: /\bya['’]?qub\b/i },
  { label: "Prophet Musa (AS)", re: /\bmusa\b/i },
  { label: "Prophet Ibrahim (AS)", re: /\bibrahim\b/i },
  { label: "Prophet Yunus (AS)", re: /\byunus\b/i },
  { label: "Prophet Ayyub (AS)", re: /\bayyub\b/i },
  { label: "Prophet Sulaiman (AS)", re: /\bsulaiman|sulayman\b/i },
  { label: "Luqman al-Hakim", re: /\bluqman\b/i },
  { label: "Abu Bakr as-Siddiq (RA)", re: /\babu\s+bakr\b/i },
  { label: "Umar ibn al-Khattab (RA)", re: /\bumar\s+ibn\s+al-?khattab|\bumar\s*\(ra\)/i },
  { label: "Uthman ibn Affan (RA)", re: /\buthman\b/i },
  { label: "Ali ibn Abi Talib (RA)", re: /\bali\s+ibn\s+abi\s+talib|\b(?:imam\s+)?ali\s*\(ra\)/i },
  { label: "Aisha bint Abi Bakr (RA)", re: /\baisha\b/i },
  { label: "Khadijah (RA)", re: /\bkhadijah\b/i },
  { label: "Abdur-Rahman ibn Awf (RA)", re: /\babdur-?rahman\s+ibn\s+awf\b/i },
  { label: "Bilal ibn Rabah (RA)", re: /\bbilal\b/i },
  { label: "Ibn Abbas (RA)", re: /\bibn\s+abbas\b/i },
  { label: "Abu Hurairah (RA)", re: /\babu\s+hurairah\b/i },
  { label: "Imam al-Shafi'i", re: /\bshafi['’]?i\b/i },
  { label: "Imam Malik", re: /\bimam\s+malik\b/i },
  { label: "Imam Ahmad ibn Hanbal", re: /\bimam\s+ahmad\b/i },
  { label: "Ibn Taymiyyah", re: /\bibn\s+taymiyy?ah\b/i },
  { label: "Ibn al-Qayyim", re: /\bibn\s+(?:al-?)?qayyim\b/i },
  { label: "Hasan al-Basri", re: /\bhasan\s+al-?basri\b/i },
  { label: "Fudayl ibn Iyad", re: /\bfudayl\b/i },
  { label: "Ibn Ata'illah", re: /\bibn\s+ata['’]?illah\b/i },
  { label: "Sufyan al-Thawri", re: /\bsufyan\s+al-?thawri\b/i },
  { label: "Ibn al-Mubarak", re: /\bibn\s+al-?mubarak\b/i },
  { label: "Imam al-Ghazali", re: /\bghazali\b/i },
  { label: "Imam al-Nawawi", re: /\bnawawi\b/i },
  { label: "Umar ibn Abd al-Aziz", re: /\bumar\s+ibn\s+abd\s+al-?aziz\b/i }
];

function deterministicShuffle(arr, seed) {
  const out = [...arr];
  let s = seed + 17;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildQuizForBlock(blockCards, allCards, blockIdx) {
  const lang = getLang();
  const quizId = `quiz-${lang}-${blockIdx}-${blockCards.map((c) => c.ID).join("_")}`;

  // Pattern 1: Match a named Prophet / Sahabi / Salaf Scholar from the preceding 4 cards
  for (let i = 0; i < blockCards.length; i++) {
    const candidate = blockCards[(i + blockIdx) % blockCards.length];
    const searchBlob = `${candidate.Title} ${candidate.Body_Text} ${candidate.Source_Ref}`;
    const matchedFigure = KNOWN_ISLAMIC_FIGURES.find((f) => f.re.test(searchBlob));
    if (matchedFigure) {
      const distractors = deterministicShuffle(
        KNOWN_ISLAMIC_FIGURES.filter((f) => f.label !== matchedFigure.label).map((f) => f.label),
        blockIdx * 31 + i
      ).slice(0, 3);
      const options = deterministicShuffle([matchedFigure.label, ...distractors], blockIdx * 19 + 7);
      const clueText = getCardAction(candidate) || getCardTitle(candidate);
      const quiz = {
        id: quizId,
        question: t("quizQFigure"),
        clue: `"${clueText}" — (${candidate.Source_Ref})`,
        options,
        correctIndex: options.indexOf(matchedFigure.label),
        answerLabel: matchedFigure.label,
        sourceTitle: getCardTitle(candidate)
      };
      state.quizBank[quizId] = quiz;
      return quiz;
    }
  }

  // Pattern 2 / 3: Alternate between Source Reference match and Title-to-Amal match
  const targetCard = blockCards[blockIdx % blockCards.length];
  const others = allCards.filter((c) => c.ID !== targetCard.ID);

  if (blockIdx % 2 === 0) {
    const uniqueSources = Array.from(new Set(
      others.map((c) => c.Source_Ref).filter((s) => s && s !== targetCard.Source_Ref)
    ));
    const distractors = deterministicShuffle(uniqueSources, blockIdx * 13).slice(0, 3);
    const options = deterministicShuffle([targetCard.Source_Ref, ...distractors], blockIdx * 23);
    const quiz = {
      id: quizId,
      question: t("quizQSource"),
      clue: `"${getCardTitle(targetCard)}"`,
      options,
      correctIndex: options.indexOf(targetCard.Source_Ref),
      answerLabel: targetCard.Source_Ref,
      sourceTitle: getCardTitle(targetCard)
    };
    state.quizBank[quizId] = quiz;
    return quiz;
  }

  const targetTitle = getCardTitle(targetCard);
  const uniqueTitles = Array.from(new Set(
    others.map((c) => getCardTitle(c)).filter((title) => title && title !== targetTitle)
  ));
  const distractors = deterministicShuffle(uniqueTitles, blockIdx * 29).slice(0, 3);
  const options = deterministicShuffle([targetTitle, ...distractors], blockIdx * 37);
  const quiz = {
    id: quizId,
    question: t("quizQTitle"),
    clue: `"${getCardAction(targetCard)}"`,
    options,
    correctIndex: options.indexOf(targetTitle),
    answerLabel: targetTitle,
    sourceTitle: targetCard.Source_Ref
  };
  state.quizBank[quizId] = quiz;
  return quiz;
}

function buildQuizCardHTML(quiz) {
  const chosen = state.quizAnswers[quiz.id];
  const answered = chosen !== undefined;
  const isRight = answered && chosen === quiz.correctIndex;
  const letters = ["A", "B", "C", "D"];

  const optionsHTML = quiz.options.map((opt, idx) => {
    let cls = "";
    if (answered) {
      if (idx === quiz.correctIndex) cls = "correct";
      else if (idx === chosen) cls = "wrong";
    }
    return `
      <button type="button" class="quiz-option-btn ${cls}" data-quiz-id="${escapeHTML(quiz.id)}" data-quiz-choice="${idx}" ${answered ? "disabled" : ""}>
        <span class="quiz-option-letter">${letters[idx] || idx + 1}</span>
        <span>${escapeHTML(opt)}</span>
      </button>
    `;
  }).join("");

  const feedbackHTML = answered
    ? `<div class="quiz-feedback ${isRight ? "right" : ""}">
         <strong>${escapeHTML(isRight ? t("quizRight") : t("quizWrong", quiz.answerLabel))}</strong>
       </div>`
    : "";

  return `
    <article class="quiz-card" data-quiz-card="${escapeHTML(quiz.id)}">
      <div class="quiz-header">
        <span class="quiz-badge">${escapeHTML(t("quizBadge"))}</span>
        <span class="quiz-timer-pill">${escapeHTML(answered ? t("quizAnsweredTag") : t("quizTimer"))}</span>
      </div>
      <h3 class="quiz-question">${escapeHTML(quiz.question)}</h3>
      <p class="quiz-clue">${escapeHTML(quiz.clue)}</p>
      <div class="quiz-options">${optionsHTML}</div>
      ${feedbackHTML}
    </article>
  `;
}

function handleQuizChoice(quizId, choiceIdx) {
  if (state.quizAnswers[quizId] !== undefined) return;
  const quiz = state.quizBank[quizId];
  if (!quiz) return;
  state.quizAnswers[quizId] = choiceIdx;

  const isRight = choiceIdx === quiz.correctIndex;
  if (navigator.vibrate) {
    try { navigator.vibrate(isRight ? [15, 30, 15] : 30); } catch {}
  }

  // Update the quiz card in-place without disrupting Reels scroll position
  const el = document.querySelector(`.quiz-card[data-quiz-card="${CSS.escape(quizId)}"]`);
  if (el) {
    el.outerHTML = buildQuizCardHTML(quiz);
  }
}

/* ==================== RENDERING: CARD COMPONENT ==================== */
function buildVerifiedSalafSealSVG() {
  return `
    <span class="salaf-seal-icon" aria-hidden="true">
      <svg viewBox="0 0 28 28" width="24" height="24">
        <defs>
          <linearGradient id="sealGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#F2D479"/>
            <stop offset="55%" stop-color="#D4AF37"/>
            <stop offset="100%" stop-color="#9A7214"/>
          </linearGradient>
        </defs>
        <path d="M14 1.5l2.7 2.2 3.5-.3 1.4 3.2 3.2 1.4-.3 3.5 2.2 2.7-2.2 2.7.3 3.5-3.2 1.4-1.4 3.2-3.5-.3L14 26.5l-2.7-2.2-3.5.3-1.4-3.2-3.2-1.4.3-3.5L1.3 14l2.2-2.7-.3-3.5 3.2-1.4 1.4-3.2 3.5.3L14 1.5z" fill="url(#sealGold)"/>
        <circle cx="14" cy="14" r="8.2" fill="#0D2818"/>
        <path d="M10.4 14.3l2.4 2.4 4.9-5.1" fill="none" stroke="#F6E5B2" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
  `;
}

function buildCardHTML(card, options = {}) {
  const reflected = isReflectedToday(card.ID);
  const amalDone = isAmalDoneToday(card.ID);
  const folders = getCardFolders(card.ID);
  const isSaved = folders.length > 0;
  const isSpeaking = state.speakingCardId === card.ID;
  const noteObj = state.notes[card.ID];
  const hasNote = Boolean(noteObj && noteObj.text && noteObj.text.trim());
  const hasArabic = Boolean(card.Arabic_Text && card.Arabic_Text.trim());
  const arabicCollapsed = !state.prefs.showArabic || state.collapsedArabicIds.has(card.ID);

  const displayTitle = getCardTitle(card);
  const displayBody = getCardBody(card);
  const displayAction = getCardAction(card);
  const dhikrHTML = buildDhikrWidgetHTML(card);

  const journeyBadge = card.Journey && !options.hideJourneyBadge
    ? `<button type="button" class="badge-journey" data-open-journey="${escapeHTML(card.Journey)}" title="${escapeHTML(t("journeysTitle"))}">✦ ${escapeHTML(tJourney(card.Journey))}</button>`
    : "";

  const isArabicSoloSpeaking = state.speakingCardId === `ar-card:${card.ID}`;
  const translitHTML = card.Transliteration
    ? `<div class="card-translit-badge">${escapeHTML(card.Transliteration)}</div>`
    : "";

  const arabicBlock = hasArabic
    ? `<div class="card-arabic-block ${arabicCollapsed ? "collapsed" : ""}">
         <div class="card-arabic-header">
           <span class="card-arabic-label">${escapeHTML(t("arabicLabel"))}</span>
           <div class="card-arabic-controls">
             <button type="button" class="btn-hear-arabic ${isArabicSoloSpeaking ? "speaking" : ""}" data-hear-arabic-card="${escapeHTML(card.ID)}" aria-pressed="${isArabicSoloSpeaking}">
               ${escapeHTML(isArabicSoloSpeaking ? t("btnStopListen") : t("btnHearArabic"))}
             </button>
             <button type="button" class="btn-arabic-local-toggle" data-toggle-card-arabic="${escapeHTML(card.ID)}">
               ${escapeHTML(arabicCollapsed ? t("showArabic") : t("hideArabic"))}
             </button>
           </div>
         </div>
         <p class="card-arabic-text arabic-text" dir="rtl" lang="ar">${escapeHTML(card.Arabic_Text)}</p>
         ${translitHTML}
       </div>`
    : "";

  const stashTagsHTML = options.showStashTags && folders.length > 0
    ? `<div class="card-stash-tags">${folders.map((f) => `<span class="mini-stash-tag">🔖 ${escapeHTML(tFolderName(f))}</span>`).join("")}</div>`
    : "";

  const notePreviewHTML = hasNote
    ? `<div class="card-note-preview" data-action="note" data-id="${escapeHTML(card.ID)}">
         <span class="card-note-preview-label">${escapeHTML(t("personalNoteLabel"))}</span>
         <p class="card-note-preview-text">${escapeHTML(noteObj.text)}</p>
       </div>`
    : "";

  const syncTag = card._pendingSync ? t("pendingSync") : "";
  const reelHintHTML = options.isReel
    ? `<div class="reel-swipe-hint">
         <span>✦ ${escapeHTML(t("reelHint"))}</span>
         <span>${options.reelIndex + 1} / ${options.reelTotal}</span>
       </div>`
    : "";

  const isDeepLinked = state.deepLinkedCardId === card.ID;

  return `
    <article class="wisdom-card ${reflected ? "reflected-today" : ""} ${isSpeaking ? "is-speaking" : ""} ${isDeepLinked ? "deep-linked-highlight" : ""}" data-card-id="${escapeHTML(card.ID)}">
      <div class="card-top-flow">
        <div class="card-meta-top">
          <div class="card-badges">
            <span class="badge-category">${escapeHTML(tCategory(card.Category))}</span>
            ${card.Mood_Tag ? `<span class="badge-mood">${escapeHTML(tMood(card.Mood_Tag))}</span>` : ""}
            ${journeyBadge}
          </div>
          <span class="card-id-tag">${escapeHTML(card.ID)}${escapeHTML(syncTag)}</span>
        </div>

        <h2 class="card-title">${escapeHTML(displayTitle)}</h2>

        ${arabicBlock}

        <p class="card-body">${escapeHTML(displayBody)}</p>

        <div class="card-source-row">
          <span class="source-badge salaf-verified">
            ${buildVerifiedSalafSealSVG()}
            <span class="salaf-source-meta">
              <span class="salaf-verified-tag">${escapeHTML(t("verifiedSourceTag"))}</span>
              <span class="salaf-source-ref">${escapeHTML(card.Source_Ref)}</span>
            </span>
          </span>
        </div>

        <div class="card-amal">
          <div class="amal-header">
            <span class="amal-title">${escapeHTML(t("todaysAmal"))}</span>
            <button type="button" class="btn-amal-done ${amalDone ? "completed" : ""}" data-action="amal-done" data-id="${escapeHTML(card.ID)}" aria-pressed="${amalDone}">
              ${escapeHTML(amalDone ? t("btnAmalCompleted") : t("btnMarkAmal"))}
            </button>
          </div>
          <p class="amal-text">${escapeHTML(displayAction)}</p>
          ${dhikrHTML}
        </div>

        ${stashTagsHTML}
        ${notePreviewHTML}
      </div>

      <div class="card-bottom-flow">
        <div class="card-audio-bar ${isSpeaking ? "" : "hidden"}" data-audio-card="${escapeHTML(card.ID)}">
          <span class="autoplay-bars audio-bar-eq" aria-hidden="true"><span></span><span></span><span></span></span>
          <span class="audio-source-label">${escapeHTML(getLang() === "sw" ? "Sauti ya Studio • SW" : "Studio Voice • EN")}</span>
          <div class="audio-progress-track" data-audio-seek="${escapeHTML(card.ID)}" role="slider" aria-label="Audio progress">
            <div class="audio-progress-fill"></div>
          </div>
          <span class="audio-clock">0:00</span>
        </div>

        <div class="card-actions">
          <div class="card-actions-left">
            <button type="button" class="card-action-btn listen-btn ${isSpeaking ? "speaking" : ""}" data-action="listen" data-id="${escapeHTML(card.ID)}" aria-pressed="${isSpeaking}">
              ${escapeHTML(isSpeaking ? t("btnStopListen") : t("btnListen"))}
            </button>
            <button type="button" class="card-action-btn ${reflected ? "active" : ""}" data-action="reflect" data-id="${escapeHTML(card.ID)}">
              ${escapeHTML(reflected ? t("btnReflected") : t("btnReflect"))}
            </button>
            <button type="button" class="card-action-btn ${isSaved ? "active" : ""}" data-action="stash" data-id="${escapeHTML(card.ID)}">
              ${escapeHTML(isSaved ? t("btnStashed", folders.length) : t("btnStash"))}
            </button>
            <button type="button" class="card-action-btn ${hasNote ? "active" : ""}" data-action="note" data-id="${escapeHTML(card.ID)}">
              ${escapeHTML(hasNote ? t("btnTadabburDone") : t("btnTadabbur"))}
            </button>
          </div>
          <div class="card-actions-right">
            <button type="button" class="card-action-btn share-btn" data-action="share" data-id="${escapeHTML(card.ID)}">
              ${escapeHTML(t("btnShareImage"))}
            </button>
          </div>
        </div>
        ${reelHintHTML}
      </div>
    </article>
  `;
}

/* ==================== RENDERING: HOME FEED ==================== */
function getFilteredCards() {
  const q = state.searchQuery.trim().toLowerCase();
  const stashedSet = state.statusFilter === "stashed" ? getAllStashedCardIds() : null;

  const filtered = state.cards.filter((card) => {
    if (state.statusFilter === "unread" && isCardRead(card.ID)) {
      return false;
    }
    if (state.statusFilter === "stashed" && !stashedSet.has(card.ID)) {
      return false;
    }
    if (state.selectedCategory !== "All" && card.Category !== state.selectedCategory) {
      return false;
    }
    if (state.selectedMood && card.Mood_Tag !== state.selectedMood) {
      return false;
    }
    if (q) {
      const hay = [
        card.ID, card.Title, card.Title_SW, card.Body_Text, card.Body_SW,
        card.Arabic_Text, card.Source_Ref, card.Action_Item, card.Action_SW,
        card.Category, tCategory(card.Category), card.Mood_Tag, tMood(card.Mood_Tag),
        card.Journey, tJourney(card.Journey)
      ].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Unread-First sorting: fresh unread cards always surface ahead of previously read cards
  filtered.sort((a, b) => Number(isCardRead(a.ID)) - Number(isCardRead(b.ID)));

  // If opened via ?card=HIK-XXX deep link, keep that shared card pinned right at top
  if (state.deepLinkedCardId) {
    const dlIdx = filtered.findIndex((c) => c.ID === state.deepLinkedCardId);
    if (dlIdx > 0) {
      const [dlCard] = filtered.splice(dlIdx, 1);
      filtered.unshift(dlCard);
    }
  }
  return filtered;
}

function renderHomeFeed() {
  applyFeedModeUI();
  renderStoryRings();
  renderFilterPills();
  const filtered = getFilteredCards();
  const container = document.getElementById("feed-container");
  const label = document.getElementById("feed-results-label");

  const activeParts = [];
  if (state.statusFilter === "unread") activeParts.push(t("statusUnread"));
  else if (state.statusFilter === "stashed") activeParts.push(t("statusStashed"));
  if (state.selectedCategory !== "All") activeParts.push(tCategory(state.selectedCategory));
  if (state.selectedMood) activeParts.push(`${t("moodPrefix")}: ${tMood(state.selectedMood)}`);
  if (state.searchQuery.trim()) activeParts.push(`"${state.searchQuery.trim()}"`);

  label.textContent = activeParts.length
    ? t("showingFiltered", filtered.length, state.cards.length, activeParts.join(" • "))
    : t("showingCards", filtered.length);

  if (!filtered.length) {
    updateReelCounter(0, 0);
    container.innerHTML = `
      <div class="empty-state">
        <h3>${escapeHTML(t("emptySearchTitle"))}</h3>
        <p>${escapeHTML(t("emptySearchDesc"))}</p>
        <button type="button" class="btn-solid-gold" id="empty-reset-btn">${escapeHTML(t("btnShowAllCards"))}</button>
      </div>
    `;
    const btn = document.getElementById("empty-reset-btn");
    if (btn) btn.addEventListener("click", resetFilters);
    return;
  }

  // Build feed items, injecting an auto-generated 10-Second Quiz Card after every 4th wisdom card
  const feedItems = [];
  for (let i = 0; i < filtered.length; i++) {
    feedItems.push({ type: "card", card: filtered[i], cardIndex: i });
    if ((i + 1) % 4 === 0 && filtered.length >= 4) {
      const blockIndex = Math.floor(i / 4);
      const blockCards = filtered.slice(i - 3, i + 1);
      const quiz = buildQuizForBlock(blockCards, state.cards, blockIndex);
      feedItems.push({ type: "quiz", quiz });
    }
  }

  if (state.activeReelIndex >= feedItems.length) {
    state.activeReelIndex = 0;
  }

  if (state.prefs.feedMode === "reels") {
    const totalSlides = feedItems.length;
    container.innerHTML = feedItems.map((item, slideIdx) => {
      if (item.type === "quiz") {
        return `
          <div class="reel-slide" data-reel-index="${slideIdx}" data-quiz-slide="true">
            ${buildQuizCardHTML(item.quiz)}
          </div>
        `;
      }
      return `
        <div class="reel-slide" data-reel-index="${slideIdx}" data-card-id="${escapeHTML(item.card.ID)}">
          ${buildCardHTML(item.card, { isReel: true, reelIndex: slideIdx, reelTotal: totalSlides })}
        </div>
      `;
    }).join("");
    setupReelObserver();
  } else {
    if (state.reelObserver) {
      state.reelObserver.disconnect();
      state.reelObserver = null;
    }
    if (state.readDwellTimer) {
      clearTimeout(state.readDwellTimer);
      state.readDwellTimer = null;
    }
    container.innerHTML = feedItems.map((item) =>
      item.type === "quiz" ? buildQuizCardHTML(item.quiz) : buildCardHTML(item.card)
    ).join("");
  }
}

function syncSearchInputs(val) {
  const mainInput = document.getElementById("search-input");
  const mainClear = document.getElementById("search-clear");
  const quickInput = document.getElementById("quick-search-input");
  const quickClear = document.getElementById("quick-search-clear");
  if (mainInput && mainInput.value !== val) mainInput.value = val;
  if (quickInput && quickInput.value !== val) quickInput.value = val;
  if (mainClear) mainClear.classList.toggle("hidden", !val);
  if (quickClear) quickClear.classList.toggle("hidden", !val);
}

function resetFilters() {
  state.statusFilter = "all";
  state.selectedCategory = "All";
  state.selectedMood = null;
  state.searchQuery = "";
  state.activeReelIndex = 0;
  syncSearchInputs("");
  renderHomeFeed();
}

/* ==================== RENDERING: GUIDED JOURNEYS ==================== */
function getGroupedJourneys() {
  const groups = new Map();
  for (const card of state.cards) {
    if (card.Journey && card.Journey.trim()) {
      const name = card.Journey.trim();
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(card);
    }
  }
  return Array.from(groups.entries()).map(([name, cards]) => ({ name, cards }));
}

function renderJourneysView() {
  const overview = document.getElementById("journeys-overview");
  const detail = document.getElementById("journey-detail");
  const journeys = getGroupedJourneys();

  if (state.activeJourneyName) {
    const found = journeys.find((j) => j.name === state.activeJourneyName);
    if (found) {
      overview.classList.add("hidden");
      detail.classList.remove("hidden");
      renderJourneyDetail(found);
      return;
    } else {
      state.activeJourneyName = null;
    }
  }

  detail.classList.add("hidden");
  overview.classList.remove("hidden");
  const grid = document.getElementById("journeys-grid");

  if (!journeys.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>${escapeHTML(t("emptyJourneysTitle"))}</h3>
        <p>${escapeHTML(t("emptyJourneysDesc"))}</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = journeys.map(({ name, cards }) => {
    const doneIds = state.journeyProgress[name] || [];
    const doneCount = cards.filter((c) => doneIds.includes(c.ID)).length;
    const pct = Math.round((doneCount / cards.length) * 100);
    const preview = getCardTitle(cards[0]);
    const ctaText = doneCount === 0
      ? t("ctaBeginJourney")
      : doneCount === cards.length
        ? t("ctaCompletedRevisit")
        : t("ctaContinueDay", Math.min(doneCount + 1, cards.length));

    return `
      <div class="journey-card" data-open-journey="${escapeHTML(name)}" role="button" tabindex="0">
        <div class="journey-card-top">
          <span class="journey-days-pill">${escapeHTML(t("miniCourseBadge", cards.length))}</span>
          <span class="journey-percent">${escapeHTML(t("daysProgress", doneCount, cards.length, pct))}</span>
        </div>
        <h3 class="journey-card-title">${escapeHTML(tJourney(name))}</h3>
        <p class="journey-card-preview">${escapeHTML(t("dayPreviewPrefix"))}: ${escapeHTML(preview)}</p>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" style="width: ${pct}%"></div>
        </div>
        <div class="journey-card-cta">
          <span>${escapeHTML(ctaText)}</span>
          <span>→</span>
        </div>
      </div>
    `;
  }).join("");
}

function renderJourneyDetail(journey) {
  const { name, cards } = journey;
  const doneIds = state.journeyProgress[name] || [];
  const doneCount = cards.filter((c) => doneIds.includes(c.ID)).length;
  const pct = Math.round((doneCount / cards.length) * 100);

  if (state.activeJourneyIndex >= cards.length) state.activeJourneyIndex = cards.length - 1;
  if (state.activeJourneyIndex < 0) state.activeJourneyIndex = 0;

  document.getElementById("journey-detail-title").textContent = tJourney(name);
  document.getElementById("journey-detail-progress").textContent = t("daysRatio", doneCount, cards.length);
  document.getElementById("journey-detail-bar").style.width = `${pct}%`;

  const stepper = document.getElementById("journey-day-stepper");
  stepper.innerHTML = cards.map((card, i) => {
    const isDone = doneIds.includes(card.ID);
    const isActive = i === state.activeJourneyIndex;
    return `
      <button type="button" class="day-step-btn ${isDone ? "completed" : ""} ${isActive ? "active" : ""}" data-journey-day="${i}">
        ${escapeHTML(t("dayStep", i + 1))}${isDone ? " ✓" : ""}
      </button>
    `;
  }).join("");

  const activeCard = cards[state.activeJourneyIndex];
  document.getElementById("journey-card-slot").innerHTML = buildCardHTML(activeCard, { hideJourneyBadge: true });

  const prevBtn = document.getElementById("btn-journey-prev");
  const completeBtn = document.getElementById("btn-journey-complete");
  prevBtn.disabled = state.activeJourneyIndex === 0;
  prevBtn.style.opacity = state.activeJourneyIndex === 0 ? "0.45" : "1";

  const isLast = state.activeJourneyIndex === cards.length - 1;
  const currentDone = doneIds.includes(activeCard.ID);
  if (isLast) {
    completeBtn.textContent = currentDone ? t("ctaJourneyCompleted") : t("ctaCompleteFinal");
  } else {
    completeBtn.textContent = currentDone
      ? t("ctaNextDay", state.activeJourneyIndex + 2)
      : t("ctaCompleteAndContinue", state.activeJourneyIndex + 1);
  }
}

function openJourney(journeyName) {
  const journeys = getGroupedJourneys();
  const found = journeys.find((j) => j.name === journeyName);
  if (!found) return;

  state.activeJourneyName = journeyName;
  const doneIds = state.journeyProgress[journeyName] || [];
  const firstUnfinished = found.cards.findIndex((c) => !doneIds.includes(c.ID));
  state.activeJourneyIndex = firstUnfinished >= 0 ? firstUnfinished : 0;

  switchView("journeys");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ==================== RENDERING: STASHES & MURAQABAH ==================== */
function renderStashesView() {
  renderMuraqabahCard();
  renderStashFolderPills();
  renderStashedCardsList();
}

function renderMuraqabahCard() {
  const panel = document.getElementById("muraqabah-panel");
  const bodyEl = document.getElementById("muraqabah-card-body");
  const intervalEl = document.getElementById("muraqabah-interval");

  let card = state.muraqabahCardId ? getCardById(state.muraqabahCardId) : null;
  if (!card) {
    card = pickMuraqabahCard();
    state.muraqabahCardId = card ? card.ID : null;
  }

  if (!card) {
    panel.classList.add("hidden");
    return;
  }
  panel.classList.remove("hidden");

  const srsInfo = state.srs[card.ID];
  const intervalDays = srsInfo ? SRS_INTERVALS_DAYS[Math.min(srsInfo.stage, SRS_INTERVALS_DAYS.length - 1)] : 1;
  intervalEl.textContent = srsInfo
    ? t("muraqabahCycle", srsInfo.count, intervalDays)
    : t("muraqabahFirstRecall");

  const existingNote = state.notes[card.ID]?.text;
  const arabicHTML = card.Arabic_Text
    ? `<p class="card-arabic-text" dir="rtl" lang="ar" style="color:#F6E5B2;font-size:1.25rem;line-height:1.95;margin:6px 0 10px;">${escapeHTML(card.Arabic_Text)}</p>`
    : "";

  bodyEl.innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
      <span class="badge-category">${escapeHTML(tCategory(card.Category))}</span>
      <span class="badge-mood" style="color:#FCE296;">${escapeHTML(card.Source_Ref)}</span>
    </div>
    <h3 class="muraqabah-card-title">${escapeHTML(getCardTitle(card))}</h3>
    ${arabicHTML}
    <p class="muraqabah-card-excerpt">${escapeHTML(getCardBody(card))}</p>
    <p class="muraqabah-amal"><strong>${escapeHTML(t("muraqabahAmalLabel"))}:</strong> ${escapeHTML(getCardAction(card))}</p>
    ${existingNote ? `<p class="muraqabah-amal" style="margin-top:8px;color:#B9E6CA;"><strong>${escapeHTML(t("muraqabahNoteLabel"))}:</strong> ${escapeHTML(existingNote)}</p>` : ""}
  `;
}

function renderStashFolderPills() {
  const strip = document.getElementById("stash-folder-pills");
  const savedIds = getAllStashedCardIds();
  const notedIds = Object.keys(state.notes).filter((id) => state.notes[id]?.text?.trim());
  const folderNames = Object.keys(state.stashes);

  const pills = [
    { key: "__ALL__", label: t("allSavedLabel", savedIds.size) },
    { key: "__NOTES__", label: t("tadabburNotesLabel", notedIds.length) },
    ...folderNames.map((name) => ({
      key: name,
      label: `${tFolderName(name)} (${(state.stashes[name] || []).length})`
    }))
  ];

  if (!pills.some((p) => p.key === state.selectedStashFilter)) {
    state.selectedStashFilter = "__ALL__";
  }

  strip.innerHTML = pills.map((p) => {
    const active = state.selectedStashFilter === p.key ? "active" : "";
    return `<button type="button" class="filter-pill ${active}" data-stash-filter="${escapeHTML(p.key)}">${escapeHTML(p.label)}</button>`;
  }).join("");
}

function renderStashedCardsList() {
  const container = document.getElementById("stashes-container");
  let targetIds = [];

  if (state.selectedStashFilter === "__ALL__") {
    targetIds = Array.from(getAllStashedCardIds());
  } else if (state.selectedStashFilter === "__NOTES__") {
    targetIds = Object.keys(state.notes).filter((id) => state.notes[id]?.text?.trim());
  } else {
    targetIds = state.stashes[state.selectedStashFilter] || [];
  }

  const cards = targetIds.map(getCardById).filter(Boolean);

  if (!cards.length) {
    const isNotes = state.selectedStashFilter === "__NOTES__";
    container.innerHTML = `
      <div class="empty-state">
        <h3>${escapeHTML(isNotes ? t("emptyNotesTitle") : t("emptyStashTitle"))}</h3>
        <p>${escapeHTML(isNotes ? t("emptyNotesDesc") : t("emptyStashDesc"))}</p>
        <button type="button" class="btn-solid-gold" id="btn-go-home-from-stash">${escapeHTML(t("btnExploreHome"))}</button>
      </div>
    `;
    const btn = document.getElementById("btn-go-home-from-stash");
    if (btn) btn.addEventListener("click", () => switchView("home"));
    return;
  }

  container.innerHTML = cards.map((card) => buildCardHTML(card, { showStashTags: true })).join("");
}

/* ==================== ESSENTIALS (FARD 'AYN) HANDBOOK ==================== */
const ESSENTIAL_MODULES_ORDER = [
  "Taharah",
  "Salah",
  "Sawm",
  "Zakah & Trade",
  "Core Creed",
  "Halal & Haram"
];

const ESSENTIAL_MODULES_META = {
  "Taharah": {
    icon: "💧",
    en: "Taharah",
    sw: "Twahara",
    descEN: "Wudu, nullifiers, ghusl, tayammum & ritual purity.",
    descSW: "Udhu, vinavyobatilisha udhu, ghusli, tayammum na usafi."
  },
  "Salah": {
    icon: "🕌",
    en: "Salah",
    sw: "Swala",
    descEN: "Conditions, pillars, Sujud as-Sahw & traveler's prayer.",
    descSW: "Masharti, nguzo, Sijda ya Sahau na swala ya msafiri."
  },
  "Sawm": {
    icon: "🌙",
    en: "Sawm",
    sw: "Saumu",
    descEN: "Intention, nullifiers, valid exemptions, Qada & Fidyah.",
    descSW: "Nia, vinavyobatilisha saumu, uduru halali, Qada na Fidya."
  },
  "Zakah & Trade": {
    icon: "⚖️",
    en: "Zakah & Trade",
    sw: "Zaka na Biashara",
    descEN: "Nisab, 2.5% calculation, honest trade & avoiding Riba.",
    descSW: "Nisabu, hesabu ya 2.5%, biashara halali na kuepuka Riba."
  },
  "Core Creed": {
    icon: "✦",
    en: "Core Creed",
    sw: "Aqida Msingi",
    descEN: "Tawhid, the 6 Pillars of Iman & protecting pure belief.",
    descSW: "Tawhid, Nguzo 6 za Imani na kulinda itikadi safi."
  },
  "Halal & Haram": {
    icon: "🛡️",
    en: "Halal & Haram",
    sw: "Halali na Haramu",
    descEN: "Pure sustenance, guarding the tongue, modesty & ethics.",
    descSW: "Chakula halali, kulinda ulimi, staha na maadili ya kila siku."
  }
};

function canonicalizeEssentialModule(rawMod) {
  const s = String(rawMod || "").trim();
  if (!s) return "Core Creed";
  const lower = s.toLowerCase();
  if (lower.includes("tahar") || lower.includes("wudu") || lower.includes("purif")) return "Taharah";
  if (lower.includes("salah") || lower.includes("salat") || lower.includes("prayer")) return "Salah";
  if (lower.includes("sawm") || lower.includes("fast") || lower.includes("ramadan")) return "Sawm";
  if (lower.includes("zaka") || lower.includes("trade") || lower.includes("finance") || lower.includes("business")) return "Zakah & Trade";
  if (lower.includes("creed") || lower.includes("aqid") || lower.includes("iman") || lower.includes("tawhid")) return "Core Creed";
  if (lower.includes("halal") || lower.includes("haram") || lower.includes("ethic")) return "Halal & Haram";
  return s;
}

function normalizeEssential(raw, idx = 0) {
  if (!raw || typeof raw !== "object") return null;
  const pick = (...keys) => {
    for (const k of keys) {
      if (raw[k] !== undefined && raw[k] !== null && String(raw[k]).trim() !== "") {
        return String(raw[k]).trim();
      }
    }
    return "";
  };
  const status = pick("Status", "status").toLowerCase();
  if (status === "draft" || status === "archived" || status === "hidden") return null;

  const title = pick("Title", "title", "Lesson_Title");
  const guide = pick("Step_By_Step_Guide", "step_by_step_guide", "Guide", "guide", "Steps", "Body_Text");
  if (!title && !guide) return null;

  const id = pick("ID", "id", "Lesson_ID") || `ESS-${String(idx + 1).padStart(3, "0")}`;
  const idNumMatch = id.match(/(\d+)/);
  const explicitOrder = Number(raw.Order ?? raw.Lesson_Order ?? raw.order);
  const order = Number.isFinite(explicitOrder) && explicitOrder > 0
    ? explicitOrder
    : (idNumMatch ? Number(idNumMatch[1]) : idx + 1);

  return {
    ID: id,
    Module: canonicalizeEssentialModule(pick("Module", "module", "Category", "Topic")),
    Module_SW: pick("Module_SW", "module_sw"),
    Order: order,
    Title: title || "Essential Lesson",
    Title_SW: pick("Title_SW", "title_sw"),
    Arabic_Proof: pick("Arabic_Proof", "arabic_proof", "Arabic_Text", "arabic_text", "Arabic"),
    Transliteration: pick("Transliteration", "transliteration"),
    Step_By_Step_Guide: guide,
    Guide_SW: pick("Guide_SW", "guide_sw", "Step_By_Step_Guide_SW", "Steps_SW", "Body_SW"),
    If_Exception_Rule: pick("If_Exception_Rule", "if_exception_rule", "Exception_Rule", "Exception", "Common_Mistake"),
    Exception_SW: pick("Exception_SW", "exception_sw", "If_Exception_Rule_SW", "Common_Mistake_SW"),
    Action_Check: pick("Action_Check", "action_check", "Action_Item", "action_item"),
    Action_Check_SW: pick("Action_Check_SW", "action_check_sw", "Action_SW", "action_sw"),
    Source_Ref: pick("Source_Ref", "source_ref", "Source") || "Qur'an & Sunnah",
    Status: pick("Status", "status") || "Published"
  };
}

function sortEssentials(list) {
  return [...list].sort((a, b) => (a.Order - b.Order) || a.ID.localeCompare(b.ID, undefined, { numeric: true }));
}

function getEssentialTitle(lesson) {
  if (!lesson) return "";
  if (getLang() === "sw" && lesson.Title_SW) return lesson.Title_SW;
  return lesson.Title;
}

function getEssentialGuide(lesson) {
  if (!lesson) return "";
  if (getLang() === "sw" && lesson.Guide_SW) return lesson.Guide_SW;
  return lesson.Step_By_Step_Guide;
}

function getEssentialException(lesson) {
  if (!lesson) return "";
  if (getLang() === "sw" && lesson.Exception_SW) return lesson.Exception_SW;
  return lesson.If_Exception_Rule;
}

function getEssentialModuleLabel(moduleKey, sampleLesson = null) {
  const meta = ESSENTIAL_MODULES_META[moduleKey];
  if (getLang() === "sw") {
    if (sampleLesson?.Module_SW) return sampleLesson.Module_SW;
    if (meta?.sw) return meta.sw;
  }
  return meta?.en || moduleKey;
}

function getEssentialModuleDesc(moduleKey) {
  const meta = ESSENTIAL_MODULES_META[moduleKey];
  if (!meta) return "";
  return getLang() === "sw" ? meta.descSW : meta.descEN;
}

function buildVerifiedSourceUrl(sourceRef) {
  const raw = String(sourceRef || "").trim();
  if (!raw) return "https://quran.com";

  // 1. Direct Quran.com verse link (e.g., "Quran 5:6", "Surah Al-Baqarah 2:187")
  const qRef = parseQuranRef(raw);
  if (qRef) {
    return `https://quran.com/${qRef.surah}/${qRef.ayah}`;
  }
  const bareVerse = raw.match(/\b(\d{1,3})\s*:\s*(\d{1,3})\b/);
  if (bareVerse && !/bukhari|muslim|dawud|tirmidhi|nasa|majah|ahmad|malik/i.test(raw)) {
    const surah = Number(bareVerse[1]);
    const ayah = Number(bareVerse[2]);
    if (surah >= 1 && surah <= 114 && ayah >= 1) {
      return `https://quran.com/${surah}/${ayah}`;
    }
  }

  // 2. Direct Sunnah.com Hadith links
  const hadithCollections = [
    { re: /bukhari/i, slug: "bukhari" },
    { re: /muslim/i, slug: "muslim" },
    { re: /abi\s*dawud|abu\s*dawud/i, slug: "abudawud" },
    { re: /tirmidhi/i, slug: "tirmidhi" },
    { re: /nasa['’]?i/i, slug: "nasai" },
    { re: /ibn\s*majah/i, slug: "ibnmajah" },
    { re: /muwatta|malik/i, slug: "malik" },
    { re: /riyad/i, slug: "riyadussalihin" },
    { re: /nawawi/i, slug: "nawawi40" },
    { re: /ahmad/i, slug: "ahmad" }
  ];
  for (const col of hadithCollections) {
    if (col.re.test(raw)) {
      const numMatch = raw.match(/(\d+)/);
      if (numMatch) {
        return `https://sunnah.com/${col.slug}:${numMatch[1]}`;
      }
      return `https://sunnah.com/${col.slug}`;
    }
  }

  return `https://sunnah.com/search?q=${encodeURIComponent(raw)}`;
}

function parseNumberedSteps(guideText) {
  const raw = String(guideText || "").trim();
  if (!raw) return [];
  let parts = raw.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  if (parts.length === 1) {
    // Try splitting inline numbered lists like "1. ... 2. ... 3. ..."
    const inlineSplit = raw.split(/(?=(?:^|\s)\d+[.)]\s+)/).map((s) => s.trim()).filter(Boolean);
    if (inlineSplit.length > 1) {
      parts = inlineSplit;
    } else if (raw.includes(";")) {
      const semi = raw.split(";").map((s) => s.trim()).filter(Boolean);
      if (semi.length > 1) parts = semi;
    }
  }
  return parts.map((line) => line.replace(/^\d+[.)]\s*/, "").trim()).filter(Boolean);
}

function toggleEssentialMastered(lessonId) {
  if (!lessonId) return;
  const wasMastered = state.essentialsMastered.has(lessonId);
  if (wasMastered) {
    state.essentialsMastered.delete(lessonId);
    showToast(t("toastEssentialUnmastered", lessonId));
  } else {
    state.essentialsMastered.add(lessonId);
    if (navigator.vibrate) try { navigator.vibrate(18); } catch {}
    showToast(t("toastEssentialMastered", lessonId));
  }
  writeJSON(STORAGE_KEYS.ESSENTIALS_MASTERED, Array.from(state.essentialsMastered));
  renderEssentialsView();
}

function buildEssentialNarrationText(lesson, lang) {
  if (!lesson) return "";
  const parts = lang === "sw"
    ? [
        lesson.Title_SW || lesson.Title,
        lesson.Guide_SW || lesson.Step_By_Step_Guide,
        lesson.Exception_SW || lesson.If_Exception_Rule
      ]
    : [
        lesson.Title,
        lesson.Step_By_Step_Guide,
        lesson.If_Exception_Rule,
        lesson.Action_Check
      ];
  return parts
    .map((p) => stripMarkdownForTTS(p))
    .filter(Boolean)
    .map((p) => (/[.!?؟]$/.test(p) ? p : `${p}.`))
    .join(" ");
}

async function speakEssentialLesson(lessonId) {
  const lesson = state.essentials.find((e) => e.ID === lessonId);
  if (!lesson) return;
  const essKey = `ess:${lesson.ID}`;
  if (state.speakingCardId === essKey) {
    stopSpeech(true);
    return;
  }

  stopSpeech(true);
  const sessionId = state.speechSessionId;
  const lang = getLang();
  state.speakingCardId = essKey;

  // Stage 1: Quran proof -> Alafasy recitation; Non-Quran Hadith/Dua proof -> /api/tts lang:'AR' (ar-SA-HamedNeural, -10%), cached under ${lesson.ID}_AR
  const playedArabic = await playArabicAudioStage(lesson.Arabic_Proof, lesson.Source_Ref, lesson.ID, sessionId);
  if (state.speechSessionId !== sessionId) return;
  if (playedArabic) {
    const ok = await sleepSession(500, sessionId);
    if (!ok) return;
  }

  // Stage 2: Route Essentials EN/SW narration through the exact same /api/tts neural pipeline (chunked <= 600 chars, cached by ${lesson.ID}_${lang})
  const narration = buildEssentialNarrationText(lesson, lang);
  const selectedPref = getSelectedVoicePref(lang);
  const voiceName = selectedPref.startsWith("edge:")
    ? (selectedPref.slice(5) || getDefaultEdgeVoiceId(lang))
    : getDefaultEdgeVoiceId(lang);
  const cacheKey = `${lesson.ID}_${lang}`;

  let played = false;
  if (navigator.onLine || state.edgeAudioCache.has(cacheKey)) {
    const alreadyCached = state.edgeAudioCache.get(cacheKey)?.voice === voiceName &&
      Array.isArray(state.edgeAudioCache.get(cacheKey)?.urls);
    if (!alreadyCached) {
      state.audioMode = "loading";
      updateSpeakingUI();
    }

    const chunkUrls = await getOrSynthesizeChunkedNeuralUrls(
      cacheKey,
      narration,
      lang,
      voiceName,
      EDGE_SPEECH_RATE
    );
    if (state.speechSessionId !== sessionId) return;

    if (chunkUrls && chunkUrls.length > 0) {
      state.audioMode = "edge";
      updateSpeakingUI();
      played = true;
      for (let i = 0; i < chunkUrls.length; i++) {
        if (state.speechSessionId !== sessionId) return;
        const ok = await playHtmlAudioSession(chunkUrls[i], sessionId);
        if (!ok || state.speechSessionId !== sessionId) {
          played = false;
          break;
        }
        if (i < chunkUrls.length - 1) {
          const pauseOk = await sleepSession(250, sessionId);
          if (!pauseOk) return;
        }
      }
    }
  }

  // Strictly offline fallback only when /api/tts & cache are unavailable
  if (!played && supportsSpeech() && state.speechSessionId === sessionId) {
    state.audioMode = "tts";
    updateSpeakingUI();
    const voice = pickSpeechVoice(lang);
    const segs = splitTextForTTSChunks(cleanSpeechSegment(narration, lang), 400);
    for (const seg of segs) {
      if (state.speechSessionId !== sessionId) return;
      const ok = await speakSingleUtterance(seg, lang, voice, sessionId);
      if (!ok || state.speechSessionId !== sessionId) break;
    }
  }

  if (state.speechSessionId === sessionId) {
    state.speakingCardId = null;
    state.audioMode = null;
    updateSpeakingUI();
  }
}

function buildEssentialLessonHTML(lesson, showModuleTag = false) {
  const mastered = state.essentialsMastered.has(lesson.ID);
  const essKey = `ess:${lesson.ID}`;
  const isSpeaking = state.speakingCardId === essKey;
  const displayTitle = getEssentialTitle(lesson);
  const displayGuide = getEssentialGuide(lesson);
  const displayException = getEssentialException(lesson);
  const steps = parseNumberedSteps(displayGuide);
  const sourceUrl = buildVerifiedSourceUrl(lesson.Source_Ref);

  const isArabicSoloSpeaking = state.speakingCardId === `ar-ess:${lesson.ID}`;
  const proofHTML = (lesson.Arabic_Proof || lesson.Transliteration)
    ? `<div class="essential-proof-box">
         <div class="essential-proof-top">
           <span class="essential-proof-label">${escapeHTML(t("essentialsProofLabel"))}</span>
           ${lesson.Arabic_Proof ? `<button type="button" class="btn-hear-arabic ${isArabicSoloSpeaking ? "speaking" : ""}" data-hear-arabic-essential="${escapeHTML(lesson.ID)}" aria-pressed="${isArabicSoloSpeaking}">
             ${escapeHTML(isArabicSoloSpeaking ? t("btnStopListen") : t("btnHearArabic"))}
           </button>` : ""}
         </div>
         ${lesson.Arabic_Proof ? `<p class="essential-arabic-text arabic-text" dir="rtl" lang="ar">${escapeHTML(lesson.Arabic_Proof)}</p>` : ""}
         ${lesson.Transliteration ? `<div class="essential-translit-badge">${escapeHTML(lesson.Transliteration)}</div>` : ""}
       </div>`
    : "";

  const stepsHTML = steps.length
    ? `<div class="essential-steps-block">
         <span class="essential-steps-heading">${escapeHTML(t("essentialsStepsHeading"))}</span>
         <ol class="essential-steps-list">
           ${steps.map((st, idx) => `
             <li class="essential-step-item">
               <span class="essential-step-num">${idx + 1}</span>
               <span>${escapeHTML(st)}</span>
             </li>
           `).join("")}
         </ol>
       </div>`
    : "";

  const exceptionHTML = displayException
    ? `<div class="essential-exception-box">
         <span class="essential-exception-title">⚠️ ${escapeHTML(t("essentialsExceptionHeading"))}</span>
         <p class="essential-exception-text">${escapeHTML(displayException)}</p>
       </div>`
    : "";

  return `
    <article class="essential-lesson-card ${mastered ? "mastered" : ""}" data-essential-id="${escapeHTML(lesson.ID)}">
      <div class="essential-lesson-head">
        <div class="essential-lesson-badges">
          <span class="essential-id-pill">${escapeHTML(lesson.ID)}</span>
          ${showModuleTag ? `<span class="badge-category">${escapeHTML(getEssentialModuleLabel(lesson.Module, lesson))}</span>` : ""}
        </div>
        <a class="essential-source-link" href="${escapeHTML(sourceUrl)}" target="_blank" rel="noopener noreferrer" title="Verify on Quran.com / Sunnah.com">
          <span>✦ ${escapeHTML(lesson.Source_Ref)}</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>

      <h3 class="essential-lesson-title">${escapeHTML(displayTitle)}</h3>

      ${proofHTML}
      ${stepsHTML}
      ${exceptionHTML}

      <div class="essential-lesson-footer">
        <button type="button" class="card-action-btn listen-btn ${isSpeaking ? "speaking" : ""}" data-essential-listen="${escapeHTML(lesson.ID)}" aria-pressed="${isSpeaking}">
          ${escapeHTML(isSpeaking ? t("btnStopListen") : t("btnListen"))}
        </button>
        <button type="button" class="btn-mastered-toggle ${mastered ? "mastered" : ""}" data-essential-master="${escapeHTML(lesson.ID)}" aria-pressed="${mastered}">
          ${escapeHTML(mastered ? t("btnMasteredDone") : t("btnMarkMastered"))}
        </button>
      </div>
    </article>
  `;
}

function getGroupedEssentials() {
  const map = new Map();
  for (const mod of ESSENTIAL_MODULES_ORDER) {
    map.set(mod, []);
  }
  for (const lesson of state.essentials) {
    const key = lesson.Module || "Core Creed";
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(lesson);
  }
  return Array.from(map.entries())
    .map(([name, lessons]) => ({ name, lessons: sortEssentials(lessons) }))
    .filter((m) => m.lessons.length > 0 || ESSENTIAL_MODULES_ORDER.includes(m.name));
}

function renderEssentialsView() {
  const overview = document.getElementById("essentials-overview");
  const detail = document.getElementById("essentials-detail");
  if (!overview || !detail) return;

  const modules = getGroupedEssentials();
  const totalLessons = state.essentials.length;
  const masteredCount = state.essentials.filter((l) => state.essentialsMastered.has(l.ID)).length;
  const totalPct = totalLessons > 0 ? Math.round((masteredCount / totalLessons) * 100) : 0;

  const pillEl = document.getElementById("essentials-mastery-pill");
  const barEl = document.getElementById("essentials-mastery-bar");
  if (pillEl) pillEl.textContent = t("essentialsMasteredCount", masteredCount, totalLessons);
  if (barEl) barEl.style.width = `${totalPct}%`;

  if (state.activeEssentialModule) {
    const found = modules.find((m) => m.name === state.activeEssentialModule);
    if (found) {
      overview.classList.add("hidden");
      detail.classList.remove("hidden");
      renderEssentialsDetail(found);
      return;
    }
    state.activeEssentialModule = null;
  }

  detail.classList.add("hidden");
  overview.classList.remove("hidden");

  const q = state.essentialsSearchQuery.trim().toLowerCase();
  const searchResultsEl = document.getElementById("essentials-search-results");
  const gridEl = document.getElementById("essentials-modules-grid");

  if (q) {
    const matched = state.essentials.filter((l) => {
      const blob = [
        l.ID, l.Module, l.Module_SW, l.Title, l.Title_SW,
        l.Arabic_Proof, l.Transliteration, l.Step_By_Step_Guide, l.Guide_SW,
        l.If_Exception_Rule, l.Exception_SW, l.Source_Ref
      ].join(" ").toLowerCase();
      return blob.includes(q);
    });
    gridEl.classList.add("hidden");
    searchResultsEl.classList.remove("hidden");
    if (!matched.length) {
      searchResultsEl.innerHTML = `<div class="empty-state"><h3>${escapeHTML(t("essentialsEmptySearch"))}</h3></div>`;
    } else {
      searchResultsEl.innerHTML = matched.map((l) => buildEssentialLessonHTML(l, true)).join("");
    }
    return;
  }

  searchResultsEl.classList.add("hidden");
  gridEl.classList.remove("hidden");

  gridEl.innerHTML = modules.map(({ name, lessons }) => {
    const meta = ESSENTIAL_MODULES_META[name] || { icon: "📖" };
    const done = lessons.filter((l) => state.essentialsMastered.has(l.ID)).length;
    const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;
    const allDone = lessons.length > 0 && done === lessons.length;
    const label = getEssentialModuleLabel(name, lessons[0]);
    const desc = getEssentialModuleDesc(name);

    return `
      <button type="button" class="essential-module-card ${allDone ? "all-mastered" : ""}" data-open-essential-module="${escapeHTML(name)}">
        <div class="essential-mod-top">
          <span class="essential-mod-icon" aria-hidden="true">${meta.icon}</span>
          <span class="essential-mod-count">${escapeHTML(t("essentialsLessonsCount", lessons.length))}</span>
        </div>
        <h3 class="essential-mod-title">${escapeHTML(label)}</h3>
        ${desc ? `<p class="essential-mod-desc">${escapeHTML(desc)}</p>` : ""}
        <div class="progress-bar-track">
          <div class="progress-bar-fill" style="width: ${pct}%"></div>
        </div>
        <div class="essential-mod-footer">
          <span>${escapeHTML(t("essentialsMasteredCount", done, lessons.length))}</span>
          <span>${escapeHTML(allDone ? t("essentialsModuleDone") : t("essentialsOpenModule"))}</span>
        </div>
      </button>
    `;
  }).join("");
}

function renderEssentialsDetail(mod) {
  const { name, lessons } = mod;
  const meta = ESSENTIAL_MODULES_META[name] || { icon: "📖" };
  const done = lessons.filter((l) => state.essentialsMastered.has(l.ID)).length;
  const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;

  document.getElementById("essentials-module-icon").textContent = meta.icon;
  document.getElementById("essentials-module-title").textContent = getEssentialModuleLabel(name, lessons[0]);
  document.getElementById("essentials-module-subtitle").textContent = getEssentialModuleDesc(name);
  document.getElementById("essentials-module-progress").textContent = t("essentialsMasteredCount", done, lessons.length);
  document.getElementById("essentials-module-bar").style.width = `${pct}%`;

  const listEl = document.getElementById("essentials-lessons-list");
  listEl.innerHTML = lessons.map((l) => buildEssentialLessonHTML(l, false)).join("");
}

/* ==================== VIEW NAVIGATION & PREFERENCES ==================== */
function switchView(viewName) {
  setHeaderMenuOpen(false);
  state.activeView = viewName;
  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.toggle("hidden", sec.id !== `view-${viewName}`);
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });
  document.querySelectorAll(".nav-tab").forEach((tab) => {
    const active = tab.dataset.view === viewName;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-current", active ? "page" : "false");
  });
  const modeBar = document.getElementById("primary-mode-switcher");
  if (modeBar) {
    const showModeBar = viewName === "home" || viewName === "essentials";
    modeBar.classList.toggle("hidden", !showModeBar);
    modeBar.querySelectorAll(".primary-mode-tab").forEach((btn) => {
      const active = btn.dataset.modeTab === viewName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }
  applyFeedModeUI();
  renderCurrentView();
}

function renderCurrentView() {
  if (state.activeView === "home") renderHomeFeed();
  else if (state.activeView === "essentials") renderEssentialsView();
  else if (state.activeView === "journeys") renderJourneysView();
  else if (state.activeView === "stashes") renderStashesView();
}

function renderAll() {
  applyStaticTranslations();
  renderHijriAndHeader();
  renderBarakahTime();
  renderAmalStreakHeader();
  renderPrayerCountdown();
  updateSpeakingUI();
  renderCurrentView();
}

function setLanguage(lang) {
  const normalized = lang === "sw" ? "sw" : "en";
  if (state.prefs.lang === normalized) return;
  const wasSpeakingId = state.speakingCardId;
  const wasAutoPlay = state.autoPlay;
  if (wasSpeakingId) stopSpeech(false);

  state.prefs.lang = normalized;
  // Always keep Arabic_Text visible when switching language
  state.prefs.showArabic = true;
  state.collapsedArabicIds.clear();
  writeJSON(STORAGE_KEYS.PREFS, state.prefs);
  applyThemeAndPrefs();
  renderAll();

  // If Share Modal is currently open, re-render the 1080x1350 canvas in the new language
  const shareModal = document.getElementById("modal-share");
  if (shareModal && !shareModal.classList.contains("hidden") && state.shareModalCardId) {
    const card = getCardById(state.shareModalCardId);
    const includeArabic = document.getElementById("share-include-arabic").checked;
    if (card) renderShareCanvas(card, includeArabic);
  }

  // Resume speech in newly selected language if audio was playing
  if (wasSpeakingId) {
    state.autoPlay = wasAutoPlay;
    speakCard(wasSpeakingId);
  }

  showToast(t("toastLangSwitched"));
}

function applyThemeAndPrefs() {
  document.documentElement.setAttribute("data-theme", state.prefs.theme);
  const isNight = state.prefs.theme === "night";
  document.getElementById("icon-moon")?.classList.toggle("hidden", isNight);
  document.getElementById("icon-sun")?.classList.toggle("hidden", !isNight);
  document.querySelectorAll(".theme-icon-moon").forEach((el) => el.classList.toggle("hidden", isNight));
  document.querySelectorAll(".theme-icon-sun").forEach((el) => el.classList.toggle("hidden", !isNight));
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", isNight ? "#08180F" : "#0D2818");

  const arabicBtn = document.getElementById("btn-toggle-arabic");
  if (arabicBtn) arabicBtn.setAttribute("aria-pressed", String(state.prefs.showArabic));

  const themeLabel = document.getElementById("menu-theme-label");
  if (themeLabel) themeLabel.textContent = isNight ? t("menuClassicMode") : t("menuNightMode");

  const arabicLabel = document.getElementById("menu-arabic-label");
  if (arabicLabel) arabicLabel.textContent = state.prefs.showArabic ? t("menuArabicOn") : t("menuArabicOff");
}

function setHeaderMenuOpen(open) {
  const panel = document.getElementById("header-menu-panel");
  const trigger = document.getElementById("btn-header-menu");
  if (!panel || !trigger) return;
  const shouldOpen = Boolean(open);
  panel.classList.toggle("hidden", !shouldOpen);
  trigger.setAttribute("aria-expanded", String(shouldOpen));
}

/* ==================== MODALS: OPEN / CLOSE ==================== */
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add("hidden");
  if (id === "modal-heart-sos") {
    stopHeartSOSActivity();
  }
  const anyOpen = document.querySelector(".modal-backdrop:not(.hidden)");
  if (!anyOpen) document.body.style.overflow = "";
}

function openStashModal(cardId) {
  const card = getCardById(cardId);
  if (!card) return;
  state.stashModalCardId = cardId;
  document.getElementById("stash-modal-card-title").textContent = getCardTitle(card);
  renderStashChecklist();
  openModal("modal-stash");
}

function renderStashChecklist() {
  const container = document.getElementById("stash-folder-checklist");
  const cardId = state.stashModalCardId;
  const folderNames = Object.keys(state.stashes);

  container.innerHTML = folderNames.map((folder) => {
    const ids = state.stashes[folder] || [];
    const checked = ids.includes(cardId) ? "checked" : "";
    return `
      <label class="stash-check-item">
        <span class="stash-check-left">
          <input type="checkbox" data-stash-folder-check="${escapeHTML(folder)}" ${checked} />
          <span>${escapeHTML(tFolderName(folder))}</span>
        </span>
        <span style="font-size:0.76rem;color:var(--card-ink-soft);">${ids.length}</span>
      </label>
    `;
  }).join("");
}

function openNoteModal(cardId) {
  const card = getCardById(cardId);
  if (!card) return;
  state.noteModalCardId = cardId;
  document.getElementById("note-modal-card-title").textContent = getCardTitle(card);

  const existing = state.notes[cardId];
  const textarea = document.getElementById("tadabbur-textarea");
  const ts = document.getElementById("note-saved-timestamp");
  const delBtn = document.getElementById("btn-delete-note");

  textarea.value = existing?.text || "";
  if (existing?.updatedAt) {
    ts.textContent = t("noteLastReflected", new Date(existing.updatedAt).toLocaleString());
    delBtn.classList.remove("hidden");
  } else {
    ts.textContent = t("notePrivateHint");
    delBtn.classList.add("hidden");
  }
  openModal("modal-note");
  setTimeout(() => textarea.focus(), 60);
}

/* ==================== 1-TAP WHATSAPP STATUS SHARE IMAGE (3 THEMES + DIRECT LINKS) ==================== */
const SHARE_THEMES = {
  emerald: {
    bg0: "#143D24", bg1: "#0D2818", bg2: "#06150C",
    lattice: "#D4AF37", latticeAlpha: 0.08,
    outerBorder: "#D4AF37", innerBorder: "rgba(212, 175, 55, 0.45)",
    crestText: "rgba(245, 226, 170, 0.9)",
    sheetBg: "#FBF8F1", sheetBorder: "#D4AF37", sheetInner: "rgba(212, 175, 55, 0.34)",
    badgeBg: "#0D2818", badgeText: "#F5E2AA",
    moodBg: "rgba(212, 175, 55, 0.16)", moodBorder: "rgba(212, 175, 55, 0.65)", moodText: "#8C6912",
    titleInk: "#1A241E", ruleColor: "rgba(212, 175, 55, 0.58)",
    arBg: "#F4EEE0", arBorder: "rgba(212, 175, 55, 0.42)", arInk: "#14271C",
    bodyInk: "#1A241E",
    srcBg: "#F4EEE0", srcBorder: "rgba(212, 175, 55, 0.78)", srcTag: "#8C6912", srcInk: "#1A241E",
    sealBg: "#0D2818", sealCheck: "#F5E2AA",
    amalBg: "rgba(212, 175, 55, 0.14)", amalBorder: "rgba(212, 175, 55, 0.58)", amalAccent: "#D4AF37",
    amalHead: "#8C6912", amalInk: "#1A241E",
    footerBrand: "#FBF8F1", footerSub: "rgba(212, 175, 55, 0.88)"
  },
  midnight: {
    bg0: "#0B2014", bg1: "#06120B", bg2: "#030905",
    lattice: "#F2D479", latticeAlpha: 0.09,
    outerBorder: "#E5C158", innerBorder: "rgba(242, 212, 121, 0.42)",
    crestText: "#F2D479",
    sheetBg: "#0F2619", sheetBorder: "#E5C158", sheetInner: "rgba(242, 212, 121, 0.28)",
    badgeBg: "#D4AF37", badgeText: "#08180F",
    moodBg: "rgba(242, 212, 121, 0.14)", moodBorder: "rgba(242, 212, 121, 0.55)", moodText: "#F2D479",
    titleInk: "#FBF8F1", ruleColor: "rgba(242, 212, 121, 0.55)",
    arBg: "#091910", arBorder: "rgba(242, 212, 121, 0.36)", arInk: "#FCE296",
    bodyInk: "#E4EFE8",
    srcBg: "#091910", srcBorder: "rgba(242, 212, 121, 0.65)", srcTag: "#E5C158", srcInk: "#FBF8F1",
    sealBg: "#D4AF37", sealCheck: "#08180F",
    amalBg: "rgba(242, 212, 121, 0.11)", amalBorder: "rgba(242, 212, 121, 0.48)", amalAccent: "#F2D479",
    amalHead: "#F2D479", amalInk: "#F4F7F4",
    footerBrand: "#F2D479", footerSub: "rgba(228, 239, 232, 0.82)"
  },
  parchment: {
    bg0: "#F6EEDC", bg1: "#EFE3CA", bg2: "#E4D3B0",
    lattice: "#9A7315", latticeAlpha: 0.09,
    outerBorder: "#9A7315", innerBorder: "rgba(154, 115, 21, 0.45)",
    crestText: "#0D2818",
    sheetBg: "#FFFDF7", sheetBorder: "#B78D1F", sheetInner: "rgba(183, 141, 31, 0.35)",
    badgeBg: "#0D2818", badgeText: "#F5E2AA",
    moodBg: "rgba(13, 40, 24, 0.08)", moodBorder: "rgba(13, 40, 24, 0.25)", moodText: "#0D2818",
    titleInk: "#0D2818", ruleColor: "rgba(183, 141, 31, 0.65)",
    arBg: "#F7F0DF", arBorder: "rgba(183, 141, 31, 0.45)", arInk: "#0D2818",
    bodyInk: "#1E2B22",
    srcBg: "#F7F0DF", srcBorder: "rgba(183, 141, 31, 0.78)", srcTag: "#8C6912", srcInk: "#0D2818",
    sealBg: "#0D2818", sealCheck: "#F5E2AA",
    amalBg: "rgba(13, 40, 24, 0.06)", amalBorder: "rgba(183, 141, 31, 0.55)", amalAccent: "#0D2818",
    amalHead: "#0D2818", amalInk: "#1A241E",
    footerBrand: "#0D2818", footerSub: "#7A5B10"
  }
};

function getActiveShareThemeKey() {
  const key = state.prefs.shareTheme;
  return SHARE_THEMES[key] ? key : "emerald";
}

function buildCardShareUrl(cardId) {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("card", cardId);
  return url.toString();
}

async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    return true;
  } catch {
    return false;
  }
}

async function copyCardDirectLink(cardId) {
  if (!cardId) return;
  const link = buildCardShareUrl(cardId);
  await copyTextToClipboard(link);
  showToast(t("toastLinkCopied"));
}

function tryOpenPendingDeepLinkCard() {
  if (!state.pendingDeepLinkCardId || !state.cards.length) return;
  const target = state.cards.find(
    (c) => String(c.ID || "").toUpperCase() === state.pendingDeepLinkCardId
  );
  if (!target) return;

  state.deepLinkedCardId = target.ID;
  state.pendingDeepLinkCardId = null;
  state.statusFilter = "all";
  state.selectedCategory = "All";
  state.selectedMood = null;
  state.searchQuery = "";
  state.activeReelIndex = 0;
  syncSearchInputs("");
  switchView("home");
  setTimeout(() => {
    const feed = document.getElementById("feed-container");
    if (feed) feed.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 60);
  showToast(t("toastDeepLinkOpened", target.ID));
}

function wrapCanvasLines(ctx, text, maxWidth) {
  const paragraphs = String(text || "").split(/\n+/);
  const lines = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawRubElHizb(ctx, cx, cy, size, strokeColor, lineWidth = 2.5) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.restore();
}

async function renderShareCanvas(card, includeArabic, targetCanvas = null, themeKey = null) {
  const canvas = targetCanvas || document.getElementById("share-canvas");
  if (!canvas) return null;
  const W = 1080;
  const H = 1920;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext("2d");
  const th = SHARE_THEMES[themeKey || getActiveShareThemeKey()] || SHARE_THEMES.emerald;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const displayCategory = tCategory(card.Category);
  const displayMood = card.Mood_Tag ? tMood(card.Mood_Tag) : "";
  const displayTitle = getCardTitle(card);
  const displayBody = getCardBody(card);
  const displayAction = getCardAction(card);
  const amalHeading = t("todaysAmalCanvas");
  const verifiedTag = t("verifiedSourceTag").toUpperCase();
  const footerSubline = t("shareCanvasFooter");

  // 1. Vertical Background Gradient (1080×1920)
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, th.bg0);
  bgGrad.addColorStop(0.5, th.bg1);
  bgGrad.addColorStop(1, th.bg2);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle geometric Rub el Hizb lattice
  ctx.save();
  ctx.globalAlpha = th.latticeAlpha;
  for (let x = 60; x < W; x += 120) {
    for (let y = 60; y < H; y += 120) {
      drawRubElHizb(ctx, x, y, 44, th.lattice, 1.5);
    }
  }
  ctx.restore();

  // 2. Outer Manuscript Border + Corner Medallions
  ctx.strokeStyle = th.outerBorder;
  ctx.lineWidth = 4.5;
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 34);
  ctx.stroke();

  ctx.strokeStyle = th.innerBorder;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 52, 52, W - 104, H - 104, 26);
  ctx.stroke();

  const corners = [[80, 80], [W - 80, 80], [80, H - 80], [W - 80, H - 80]];
  for (const [cx, cy] of corners) {
    drawRubElHizb(ctx, cx, cy, 26, th.outerBorder, 2.4);
  }

  // Top Crest
  ctx.fillStyle = th.crestText;
  ctx.font = "700 22px 'Plus Jakarta Sans', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✦  HIKMAH  ✦", W / 2, 92);

  // 3. Inner Sheet
  const sheetX = 76;
  const sheetY = 132;
  const sheetW = W - 152;
  const sheetH = H - 332;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.32)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = th.sheetBg;
  drawRoundedRect(ctx, sheetX, sheetY, sheetW, sheetH, 32);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = th.sheetBorder;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, sheetX, sheetY, sheetW, sheetH, 32);
  ctx.stroke();

  ctx.strokeStyle = th.sheetInner;
  ctx.lineWidth = 1.4;
  drawRoundedRect(ctx, sheetX + 18, sheetY + 18, sheetW - 36, sheetH - 36, 22);
  ctx.stroke();

  // 4. Category & Mood Pills
  const contentX = sheetX + 64;
  const contentW = sheetW - 128;
  let y = sheetY + 86;

  const badgeText = displayCategory.toUpperCase();
  ctx.font = "700 23px 'Plus Jakarta Sans', sans-serif";
  const badgeW = Math.min(contentW, ctx.measureText(badgeText).width + 48);
  ctx.fillStyle = th.badgeBg;
  drawRoundedRect(ctx, contentX, y - 32, badgeW, 50, 25);
  ctx.fill();
  ctx.fillStyle = th.badgeText;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(badgeText, contentX + 24, y - 6, badgeW - 48);

  if (displayMood) {
    const moodW = ctx.measureText(displayMood).width + 42;
    const moodX = contentX + badgeW + 14;
    if (moodX + moodW < contentX + contentW) {
      ctx.fillStyle = th.moodBg;
      drawRoundedRect(ctx, moodX, y - 32, moodW, 50, 25);
      ctx.fill();
      ctx.strokeStyle = th.moodBorder;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = th.moodText;
      ctx.fillText(displayMood, moodX + 21, y - 6);
    }
  }

  y += 74;

  // 5. Hook Title
  ctx.fillStyle = th.titleInk;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  const titleFontSize = displayTitle.length > 68 ? 48 : 56;
  ctx.font = `700 ${titleFontSize}px 'Playfair Display', Georgia, serif`;
  const titleLines = wrapCanvasLines(ctx, displayTitle, contentW).slice(0, 3);
  const titleLineH = titleFontSize * 1.24;
  for (const line of titleLines) {
    ctx.fillText(line, contentX, y);
    y += titleLineH;
  }

  y += 28;

  // Decorative Gold Rule with Star
  ctx.strokeStyle = th.ruleColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(contentX, y);
  ctx.lineTo(contentX + contentW * 0.43, y);
  ctx.moveTo(contentX + contentW * 0.57, y);
  ctx.lineTo(contentX + contentW, y);
  ctx.stroke();
  drawRubElHizb(ctx, contentX + contentW / 2, y, 18, th.outerBorder, 2.2);

  y += 42;

  // 6. Arabic Text (Amiri RTL)
  const showArabicNow = includeArabic && card.Arabic_Text && card.Arabic_Text.trim();
  if (showArabicNow) {
    ctx.save();
    ctx.font = "400 46px 'Amiri', serif";
    const arLines = wrapCanvasLines(ctx, card.Arabic_Text, contentW - 56).slice(0, 5);
    const arLineH = 76;
    const arBoxH = arLines.length * arLineH + 44;

    ctx.fillStyle = th.arBg;
    drawRoundedRect(ctx, contentX, y, contentW, arBoxH, 20);
    ctx.fill();
    ctx.strokeStyle = th.arBorder;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = th.arInk;
    ctx.textAlign = "right";
    ctx.direction = "rtl";
    let arY = y + 24;
    for (const line of arLines) {
      ctx.fillText(line, contentX + contentW - 28, arY);
      arY += arLineH;
    }
    ctx.restore();
    y += arBoxH + 38;
  }

  // Reserve bottom space for Verified Source + Today's Amal
  const amalReserve = 210;
  const sourceReserve = 96;
  const maxBodyBottom = sheetY + sheetH - amalReserve - sourceReserve - 28;
  const availableBodyH = Math.max(220, maxBodyBottom - y);

  // 7. Body Text
  let bodyFontSize = showArabicNow ? 34 : 38;
  let bodyLines = [];
  let bodyLineH = bodyFontSize * 1.54;

  while (bodyFontSize >= 24) {
    ctx.font = `400 ${bodyFontSize}px 'Plus Jakarta Sans', sans-serif`;
    bodyLines = wrapCanvasLines(ctx, displayBody, contentW);
    bodyLineH = bodyFontSize * 1.54;
    if (bodyLines.length * bodyLineH <= availableBodyH) break;
    bodyFontSize -= 2;
  }

  const maxLines = Math.floor(availableBodyH / bodyLineH);
  const clippedLines = bodyLines.slice(0, maxLines);
  if (bodyLines.length > maxLines && clippedLines.length) {
    clippedLines[clippedLines.length - 1] = clippedLines[clippedLines.length - 1].replace(/\s+\S*$/, "") + "…";
  }

  ctx.fillStyle = th.bodyInk;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  for (const line of clippedLines) {
    ctx.fillText(line, contentX, y);
    y += bodyLineH;
  }

  // 8. Verified Source Badge
  const sourceY = sheetY + sheetH - amalReserve - sourceReserve + 2;
  ctx.font = "700 25px 'Plus Jakarta Sans', sans-serif";
  const srcText = card.Source_Ref;
  const srcTextW = ctx.measureText(srcText).width;
  ctx.font = "800 15px 'Plus Jakarta Sans', sans-serif";
  const tagW = ctx.measureText(verifiedTag).width;
  const srcW = Math.min(contentW, Math.max(srcTextW, tagW) + 108);

  ctx.fillStyle = th.srcBg;
  drawRoundedRect(ctx, contentX, sourceY, srcW, 74, 16);
  ctx.fill();
  ctx.strokeStyle = th.srcBorder;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  const sealCx = contentX + 36;
  const sealCy = sourceY + 37;
  drawRubElHizb(ctx, sealCx, sealCy, 26, th.outerBorder, 2.8);
  ctx.fillStyle = th.sealBg;
  ctx.beginPath();
  ctx.arc(sealCx, sealCy, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = th.sealCheck;
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(sealCx - 6, sealCy + 0.5);
  ctx.lineTo(sealCx - 1, sealCy + 5.5);
  ctx.lineTo(sealCx + 7, sealCy - 5);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = th.srcTag;
  ctx.font = "800 15px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(verifiedTag, contentX + 68, sourceY + 14);

  ctx.fillStyle = th.srcInk;
  ctx.font = "700 25px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(srcText, contentX + 68, sourceY + 34, contentW - 92);

  // 9. Today's Amal Box
  const amalY = sheetY + sheetH - amalReserve + 6;
  const amalH = 166;
  ctx.fillStyle = th.amalBg;
  drawRoundedRect(ctx, contentX, amalY, contentW, amalH, 18);
  ctx.fill();
  ctx.strokeStyle = th.amalBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = th.amalAccent;
  drawRoundedRect(ctx, contentX, amalY, 9, amalH, 4.5);
  ctx.fill();

  ctx.textBaseline = "top";
  ctx.fillStyle = th.amalHead;
  ctx.font = "800 21px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(amalHeading, contentX + 28, amalY + 22);

  ctx.fillStyle = th.amalInk;
  ctx.font = "500 25px 'Plus Jakarta Sans', sans-serif";
  const amalLines = wrapCanvasLines(ctx, displayAction, contentW - 56).slice(0, 3);
  let ay = amalY + 56;
  for (const line of amalLines) {
    ctx.fillText(line, contentX + 28, ay);
    ay += 34;
  }

  // 10. Footer Brand Signature ("Hikmah")
  const footerY = H - 118;
  drawRubElHizb(ctx, W / 2 - 112, footerY, 24, th.outerBorder, 2.4);
  drawRubElHizb(ctx, W / 2 + 112, footerY, 24, th.outerBorder, 2.4);
  ctx.fillStyle = th.footerBrand;
  ctx.font = "700 42px 'Playfair Display', Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Hikmah", W / 2, footerY - 2);

  ctx.fillStyle = th.footerSub;
  ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(footerSubline, W / 2, footerY + 40);

  return canvas;
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png", 1.0));
}

async function shareOrDownloadCardBlob(card, blob, preferNative = true) {
  if (!card || !blob) return;
  const langSuffix = getLang() === "sw" ? "-sw" : "";
  const themeSuffix = getActiveShareThemeKey() !== "emerald" ? `-${getActiveShareThemeKey()}` : "";
  const filename = `hikmah-${card.ID.toLowerCase()}${themeSuffix}${langSuffix}.png`;
  const file = new File([blob], filename, { type: "image/png" });
  const title = getCardTitle(card);
  const directUrl = buildCardShareUrl(card.ID);

  if (preferNative && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: `${title} — Hikmah`,
        text: `${title}\n\n${card.Source_Ref} • ${t("shareTextSuffix")}\n${directUrl}`,
        files: [file]
      });
      showToast(t("toastShared"));
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
  showToast(t("toastDownloadedPNG"));
}

async function quickShareCardImage(cardId) {
  const card = getCardById(cardId);
  if (!card) return;
  const offscreen = document.createElement("canvas");
  offscreen.width = 1080;
  offscreen.height = 1920;
  const includeArabic = Boolean(card.Arabic_Text && card.Arabic_Text.trim());
  await renderShareCanvas(card, includeArabic, offscreen);
  const blob = await canvasToPngBlob(offscreen);
  await shareOrDownloadCardBlob(card, blob, true);
}

function syncShareThemeButtons() {
  const activeKey = getActiveShareThemeKey();
  document.querySelectorAll("#share-theme-picker .share-theme-btn").forEach((btn) => {
    const isActive = btn.dataset.shareTheme === activeKey;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

async function openShareModal(cardId) {
  const card = getCardById(cardId);
  if (!card) return;
  state.shareModalCardId = cardId;

  const toggleRow = document.getElementById("share-arabic-option");
  const checkbox = document.getElementById("share-include-arabic");
  const hasArabic = Boolean(card.Arabic_Text && card.Arabic_Text.trim());
  toggleRow.classList.toggle("hidden", !hasArabic);
  checkbox.checked = hasArabic;
  syncShareThemeButtons();

  openModal("modal-share");
  await renderShareCanvas(card, checkbox.checked);
}

async function exportShareCanvasBlob() {
  const canvas = document.getElementById("share-canvas");
  return canvasToPngBlob(canvas);
}

async function triggerShareOrDownload(preferNative) {
  const card = getCardById(state.shareModalCardId);
  if (!card) return;
  const blob = await exportShareCanvasBlob();
  await shareOrDownloadCardBlob(card, blob, preferNative);
}

/* ==================== CROSS-DEVICE SYNC (PHONE ↔ IPAD ↔ MACBOOK) ==================== */
function buildDeviceSyncSnapshot() {
  return {
    v: 1,
    exportedAt: new Date().toISOString(),
    stashes: state.stashes,
    notes: state.notes,
    reflectionsByDate: state.reflectionsByDate,
    amalsByDate: state.amalsByDate,
    journeyProgress: state.journeyProgress,
    srs: state.srs,
    readCardIds: Array.from(state.readCardIds),
    essentialsMastered: Array.from(state.essentialsMastered),
    barakahSecondsByDate: state.barakahSecondsByDate,
    dhikrByDate: state.dhikrByDate,
    storiesSeenByDate: state.storiesSeenByDate,
    prefs: {
      theme: state.prefs.theme,
      lang: state.prefs.lang,
      feedMode: state.prefs.feedMode,
      shareTheme: getActiveShareThemeKey()
    }
  };
}

function encodeSyncPayload(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return "HIKMAH1:" + btoa(binary);
}

function decodeSyncPayload(rawInput) {
  const trimmed = String(rawInput || "").trim();
  if (!trimmed) return null;
  try {
    if (trimmed.startsWith("{")) {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === "object" ? parsed : null;
    }
    const clean = trimmed.replace(/^HIKMAH1:/i, "").replace(/\s+/g, "");
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function unionArrays(a, b) {
  return Array.from(new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]));
}

function mergeDateListMap(localMap, incomingMap) {
  const out = { ...(localMap || {}) };
  for (const [k, arr] of Object.entries(incomingMap || {})) {
    out[k] = unionArrays(out[k], arr);
  }
  return out;
}

function applyImportedSyncData(data, smartMerge = true) {
  if (!data || typeof data !== "object") return false;
  const hasAny = data.stashes || data.notes || data.reflectionsByDate || data.amalsByDate || data.readCardIds || data.journeyProgress;
  if (!hasAny) return false;

  if (smartMerge) {
    if (data.stashes && typeof data.stashes === "object") {
      const mergedStashes = { ...state.stashes };
      for (const [folder, ids] of Object.entries(data.stashes)) {
        mergedStashes[folder] = unionArrays(mergedStashes[folder], ids);
      }
      state.stashes = mergedStashes;
    }
    if (data.notes && typeof data.notes === "object") {
      const mergedNotes = { ...state.notes };
      for (const [id, note] of Object.entries(data.notes)) {
        if (!note || !note.text) continue;
        const localTime = Date.parse(mergedNotes[id]?.updatedAt || 0) || 0;
        const incTime = Date.parse(note.updatedAt || 0) || 0;
        if (!mergedNotes[id] || incTime >= localTime) mergedNotes[id] = note;
      }
      state.notes = mergedNotes;
    }
    state.reflectionsByDate = mergeDateListMap(state.reflectionsByDate, data.reflectionsByDate);
    state.amalsByDate = mergeDateListMap(state.amalsByDate, data.amalsByDate);
    state.journeyProgress = mergeDateListMap(state.journeyProgress, data.journeyProgress);
    state.storiesSeenByDate = mergeDateListMap(state.storiesSeenByDate, data.storiesSeenByDate);
    if (Array.isArray(data.readCardIds)) {
      data.readCardIds.forEach((id) => state.readCardIds.add(id));
    }
    if (Array.isArray(data.essentialsMastered)) {
      data.essentialsMastered.forEach((id) => state.essentialsMastered.add(id));
    }
    if (data.barakahSecondsByDate && typeof data.barakahSecondsByDate === "object") {
      for (const [k, secs] of Object.entries(data.barakahSecondsByDate)) {
        state.barakahSecondsByDate[k] = Math.max(Number(state.barakahSecondsByDate[k] || 0), Number(secs || 0));
      }
    }
    if (data.srs && typeof data.srs === "object") {
      for (const [id, s] of Object.entries(data.srs)) {
        if (!state.srs[id] || (s.count || 0) > (state.srs[id].count || 0)) {
          state.srs[id] = s;
        }
      }
    }
  } else {
    state.stashes = (data.stashes && typeof data.stashes === "object") ? data.stashes : structuredClone(DEFAULT_STASHES);
    state.notes = (data.notes && typeof data.notes === "object") ? data.notes : {};
    state.reflectionsByDate = data.reflectionsByDate || {};
    state.amalsByDate = data.amalsByDate || {};
    state.journeyProgress = data.journeyProgress || {};
    state.storiesSeenByDate = data.storiesSeenByDate || {};
    state.srs = data.srs || {};
    state.barakahSecondsByDate = data.barakahSecondsByDate || {};
    state.dhikrByDate = data.dhikrByDate || {};
    state.readCardIds = new Set(Array.isArray(data.readCardIds) ? data.readCardIds : []);
    state.essentialsMastered = new Set(Array.isArray(data.essentialsMastered) ? data.essentialsMastered : []);
  }

  writeJSON(STORAGE_KEYS.STASHES, state.stashes);
  writeJSON(STORAGE_KEYS.NOTES, state.notes);
  writeJSON(STORAGE_KEYS.REFLECTIONS, state.reflectionsByDate);
  writeJSON(STORAGE_KEYS.AMALS, state.amalsByDate);
  writeJSON(STORAGE_KEYS.JOURNEYS, state.journeyProgress);
  writeJSON(STORAGE_KEYS.STORIES_SEEN, state.storiesSeenByDate);
  writeJSON(STORAGE_KEYS.SRS, state.srs);
  writeJSON(STORAGE_KEYS.BARAKAH_TIME, state.barakahSecondsByDate);
  writeJSON(STORAGE_KEYS.DHIKR, state.dhikrByDate);
  writeJSON(STORAGE_KEYS.READ_CARDS, Array.from(state.readCardIds));
  writeJSON(STORAGE_KEYS.ESSENTIALS_MASTERED, Array.from(state.essentialsMastered));

  renderAll();
  return true;
}

function openDeviceSyncModal() {
  setHeaderMenuOpen(false);
  const code = encodeSyncPayload(buildDeviceSyncSnapshot());
  const exportBox = document.getElementById("sync-export-code");
  const importBox = document.getElementById("sync-import-code");
  if (exportBox) exportBox.value = code;
  if (importBox) importBox.value = "";

  const statsEl = document.getElementById("sync-stats-summary");
  if (statsEl) {
    const stashedCount = getAllStashedCardIds().size;
    const notesCount = Object.keys(state.notes).filter((id) => state.notes[id]?.text?.trim()).length;
    const streak = calculateAmalStreak();
    const readCount = state.readCardIds.size;
    statsEl.innerHTML = [
      `🔖 ${stashedCount}`,
      `✎ ${notesCount}`,
      `🔥 ${streak}d`,
      `✓ ${readCount}`
    ].map((lbl) => `<span class="sync-stat-chip">${escapeHTML(lbl)}</span>`).join("");
  }
  openModal("modal-device-sync");
}

/* ==================== PRAYER-TIME-AWARE COMPANION (ALADHAN FREE API) ==================== */
const TIMEZONE_CITY_MAP = {
  "Africa/Dar_es_Salaam": { city: "Dar es Salaam", country: "Tanzania" },
  "Africa/Nairobi": { city: "Nairobi", country: "Kenya" },
  "Africa/Kampala": { city: "Kampala", country: "Uganda" },
  "Africa/Mogadishu": { city: "Mogadishu", country: "Somalia" },
  "Africa/Cairo": { city: "Cairo", country: "Egypt" },
  "Africa/Lagos": { city: "Lagos", country: "Nigeria" },
  "Africa/Johannesburg": { city: "Johannesburg", country: "South Africa" },
  "Asia/Riyadh": { city: "Makkah", country: "Saudi Arabia" },
  "Asia/Dubai": { city: "Dubai", country: "United Arab Emirates" },
  "Asia/Qatar": { city: "Doha", country: "Qatar" },
  "Asia/Kuala_Lumpur": { city: "Kuala Lumpur", country: "Malaysia" },
  "Asia/Jakarta": { city: "Jakarta", country: "Indonesia" },
  "Asia/Karachi": { city: "Karachi", country: "Pakistan" },
  "Europe/London": { city: "London", country: "United Kingdom" },
  "Europe/Istanbul": { city: "Istanbul", country: "Turkey" },
  "America/New_York": { city: "New York", country: "United States" },
  "America/Chicago": { city: "Chicago", country: "United States" },
  "America/Toronto": { city: "Toronto", country: "Canada" },
  "America/Los_Angeles": { city: "Los Angeles", country: "United States" }
};

function guessLocationFromTimezone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (TIMEZONE_CITY_MAP[tz]) return TIMEZONE_CITY_MAP[tz];
  } catch {}
  return { city: "Makkah", country: "Saudi Arabia" };
}

function getSavedPrayerLocation() {
  const saved = readJSON(STORAGE_KEYS.PRAYER_LOC, null);
  if (saved && (saved.mode === "gps" || (saved.city && saved.country))) return saved;
  const guessed = guessLocationFromTimezone();
  return { mode: "city", city: guessed.city, country: guessed.country };
}

function cleanAlAdhanTime(raw) {
  const m = String(raw || "").match(/(\d{1,2}):(\d{2})/);
  return m ? `${m[1].padStart(2, "0")}:${m[2]}` : "";
}

function timeStrToMinutes(hhmm) {
  const m = String(hhmm || "").match(/(\d{1,2}):(\d{2})/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function getCurrentAdhkarPhase() {
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const timings = state.prayerTimes?.timings;
  if (timings) {
    const fajr = timeStrToMinutes(timings.Fajr);
    const asr = timeStrToMinutes(timings.Asr);
    if (fajr !== null && asr !== null) {
      return nowMins >= fajr && nowMins < asr ? "morning" : "evening";
    }
  }
  return now.getHours() < 15 ? "morning" : "evening";
}

function computeNextPrayer(timings) {
  if (!timings) return null;
  const order = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();

  for (const name of order) {
    const mins = timeStrToMinutes(timings[name]);
    if (mins !== null && mins > nowMins) {
      return { name, time: timings[name], diffMins: mins - nowMins };
    }
  }
  const fajrMins = timeStrToMinutes(timings.Fajr);
  if (fajrMins !== null) {
    return { name: "Fajr", time: timings.Fajr, diffMins: 24 * 60 - nowMins + fajrMins };
  }
  return null;
}

function formatDurationShort(totalMins) {
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${Math.max(1, m)}m`;
}

function renderPrayerCountdown() {
  const textEl = document.getElementById("prayer-countdown-text");
  const jumuahChip = document.getElementById("prayer-jumuah-chip");
  if (!textEl) return;

  const isFriday = new Date().getDay() === 5;
  if (jumuahChip) jumuahChip.classList.toggle("hidden", !isFriday);

  const timings = state.prayerTimes?.timings;
  const next = computeNextPrayer(timings);
  if (next) {
    textEl.textContent = t("prayerNextIn", next.name, formatDurationShort(next.diffMins));
  } else {
    const loc = getSavedPrayerLocation();
    textEl.textContent = loc.city ? `${loc.city} • Salah` : "Prayer Times";
  }
}

function renderPrayerModalContent() {
  const locEl = document.getElementById("prayer-location-label");
  const gridEl = document.getElementById("prayer-times-grid");
  const phaseEl = document.getElementById("prayer-adhkar-phase");
  const cityInput = document.getElementById("prayer-city-input");
  const countryInput = document.getElementById("prayer-country-input");

  const loc = getSavedPrayerLocation();
  if (locEl) locEl.textContent = state.prayerTimes?.locationLabel || (loc.city ? `${loc.city}, ${loc.country}` : "Local GPS");
  if (cityInput && loc.city) cityInput.value = loc.city;
  if (countryInput && loc.country) countryInput.value = loc.country;

  const timings = state.prayerTimes?.timings;
  const next = computeNextPrayer(timings);
  const names = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  if (gridEl) {
    gridEl.innerHTML = names.map((name) => {
      const val = timings?.[name] || "--:--";
      const isNext = next && next.name === name;
      return `
        <div class="prayer-time-card ${isNext ? "next-up" : ""}">
          <span class="prayer-time-name">${name}</span>
          <span class="prayer-time-val">${escapeHTML(val)}</span>
        </div>
      `;
    }).join("");
  }

  if (phaseEl) {
    const isMorning = getCurrentAdhkarPhase() === "morning";
    const isFriday = new Date().getDay() === 5;
    phaseEl.textContent = (isMorning ? t("prayerPhaseMorning") : t("prayerPhaseEvening")) + (isFriday ? t("prayerJumuahTip") : "");
  }
}

async function fetchPrayerTimesForToday(forceRefresh = false) {
  const today = todayKey();
  const loc = getSavedPrayerLocation();
  const locKey = loc.mode === "gps"
    ? `gps:${Number(loc.lat).toFixed(2)},${Number(loc.lon).toFixed(2)}`
    : `city:${loc.city}|${loc.country}`;

  if (!forceRefresh) {
    const cached = readJSON(STORAGE_KEYS.PRAYER_CACHE, null);
    if (cached && cached.dateKey === today && cached.locKey === locKey && cached.timings) {
      state.prayerTimes = cached;
      renderPrayerCountdown();
      renderStoryRings();
      return;
    }
  }

  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  const dateParam = `${dd}-${mm}-${yyyy}`;

  const url = loc.mode === "gps"
    ? `https://api.aladhan.com/v1/timings/${dateParam}?latitude=${encodeURIComponent(loc.lat)}&longitude=${encodeURIComponent(loc.lon)}&method=3`
    : `https://api.aladhan.com/v1/timingsByCity/${dateParam}?city=${encodeURIComponent(loc.city)}&country=${encodeURIComponent(loc.country)}&method=3`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const rawT = payload?.data?.timings;
    if (!rawT) throw new Error("No timings");

    const timings = {
      Fajr: cleanAlAdhanTime(rawT.Fajr),
      Dhuhr: cleanAlAdhanTime(rawT.Dhuhr),
      Asr: cleanAlAdhanTime(rawT.Asr),
      Maghrib: cleanAlAdhanTime(rawT.Maghrib),
      Isha: cleanAlAdhanTime(rawT.Isha)
    };
    const label = loc.mode === "gps"
      ? (payload?.data?.meta?.timezone?.replace(/_/g, " ") || "Your Location")
      : `${loc.city}, ${loc.country}`;

    state.prayerTimes = { dateKey: today, locKey, locationLabel: label, timings };
    writeJSON(STORAGE_KEYS.PRAYER_CACHE, state.prayerTimes);
    renderPrayerCountdown();
    renderStoryRings();
    const modal = document.getElementById("modal-prayer");
    if (modal && !modal.classList.contains("hidden")) renderPrayerModalContent();
  } catch (err) {
    clearTimeout(timer);
    console.warn("AlAdhan prayer times fetch skipped:", err);
    renderPrayerCountdown();
  }
}

function startPrayerTimeCompanion() {
  fetchPrayerTimesForToday(false);
  if (state.prayerCountdownTimer) clearInterval(state.prayerCountdownTimer);
  state.prayerCountdownTimer = setInterval(() => {
    renderPrayerCountdown();
  }, 30000);
}

/* ==================== "HEART SOS" 60-SECOND CALM MODE ==================== */
const HEART_SOS_PROTOCOLS = {
  anxious: {
    emoji: "🌊",
    label: { en: "Anxious", sw: "Wasiwasi" },
    sub: { en: "Racing thoughts & worry", sw: "Mawazo mengi na hofu" },
    ayah: {
      surah: 13, ayah: 28,
      arabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
      en: "Unquestionably, by the remembrance of Allah do hearts find rest.",
      sw: "Hakika kwa kumkumbuka Allah nyoyo hutulia.",
      ref: "Surah Ar-Ra'd 13:28"
    },
    dua: {
      arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ",
      translit: "Allahumma inni a'udhu bika minal-hammi wal-hazan.",
      en: "O Allah, I seek refuge in You from anxiety and sorrow.",
      sw: "Ee Allah, najikinga Kwako kutokana na wasiwasi na huzuni.",
      ref: "Sahih al-Bukhari 6369"
    },
    dhikr: {
      arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
      translit: "Hasbunallahu wa ni'mal-Wakil",
      en: "Allah is sufficient for us, and He is the best Disposer of affairs.",
      sw: "Allah anatutosha, Naye ni Mlinzi bora kabisa.",
      target: 7
    }
  },
  angry: {
    emoji: "🔥",
    label: { en: "Angry", sw: "Hasira" },
    sub: { en: "Heat rising, need restraint", sw: "Hasira inapanda, hitaji utulivu" },
    ayah: {
      surah: 3, ayah: 134,
      arabic: "وَالْكَاظِمِينَ الْغَيْظَ وَالْعَافِينَ عَنِ النَّاسِ ۗ وَاللَّهُ يُحِبُّ الْمُحْسِنِينَ",
      en: "Those who restrain anger and pardon the people — and Allah loves the doers of good.",
      sw: "Wanaozuia hasira na kuwasamehe watu — na Allah huwapenda wafanyao wema.",
      ref: "Surah Ali 'Imran 3:134"
    },
    dua: {
      arabic: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ",
      translit: "A'udhu billahi minash-shaytanir-rajim.",
      en: "I seek refuge in Allah from the accursed Shaytan. (Sit down if standing, and take a cool breath.)",
      sw: "Najikinga kwa Allah kutokana na Shetani aliyelaaniwa. (Keti chini ikiwa umesimama na pumua kwa utulivu.)",
      ref: "Sahih al-Bukhari 3282"
    },
    dhikr: {
      arabic: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ",
      translit: "Astaghfirullaha al-'Azim",
      en: "I seek the forgiveness of Allah the Almighty.",
      sw: "Naomba msamaha kwa Allah Aliye Mkuu.",
      target: 7
    }
  },
  overwhelmed: {
    emoji: "⛰️",
    label: { en: "Overwhelmed", sw: "Kulemewa" },
    sub: { en: "Heavy burden & pressure", sw: "Mzigo mzito na shinikizo" },
    ayah: {
      surah: 94, ayah: 5,
      arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
      en: "For indeed, with every hardship comes ease.",
      sw: "Basi hakika pamoja na uzito upo wepesi.",
      ref: "Surah Ash-Sharh 94:5"
    },
    dua: {
      arabic: "لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ",
      translit: "La ilaha illa Anta Subhanaka inni kuntu minaz-zalimin.",
      en: "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.",
      sw: "Hapana mola ila Wewe, Umetakasika; hakika mimi nilikuwa miongoni mwa madhalimu.",
      ref: "Surah Al-Anbiya 21:87"
    },
    dhikr: {
      arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
      translit: "La hawla wa la quwwata illa billah",
      en: "There is no power nor strength except through Allah.",
      sw: "Hapana uwezo wala nguvu ila kwa msaada wa Allah.",
      target: 7
    }
  },
  low_iman: {
    emoji: "🕯️",
    label: { en: "Low Iman", sw: "Imani Chini" },
    sub: { en: "Feeling distant or numb", sw: "Kujihisi mbali au uchovu wa roho" },
    ayah: {
      surah: 39, ayah: 53,
      arabic: "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ",
      en: "Say, O My servants who have transgressed against themselves: do not despair of the mercy of Allah.",
      sw: "Sema: Enyi waja Wangu waliojidhulumu nafsi zao! Msikate tamaa na rehema ya Allah.",
      ref: "Surah Az-Zumar 39:53"
    },
    dua: {
      arabic: "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَىٰ دِينِكَ",
      translit: "Ya Muqallibal-qulub, thabbit qalbi 'ala dinik.",
      en: "O Turner of hearts, make my heart steadfast upon Your religion.",
      sw: "Ee Mgeuzaji wa nyoyo, thibitisha moyo wangu juu ya dini Yako.",
      ref: "Jami' at-Tirmidhi 2140"
    },
    dhikr: {
      arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
      translit: "SubhanAllahi wa bihamdihi",
      en: "Glory be to Allah and praise Him.",
      sw: "Ametakasika Allah na sifa njema zote ni Zake.",
      target: 7
    }
  },
  grief: {
    emoji: "🌧️",
    label: { en: "Grief", sw: "Huzuni" },
    sub: { en: "Loss, heartache & tears", sw: "Msiba, maumivu ya moyo" },
    ayah: {
      surah: 2, ayah: 156,
      arabic: "الَّذِينَ إِذَا أَصَابَتْهُم مُّصِيبَةٌ قَالُوا إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
      en: "Who, when disaster strikes them, say: Indeed we belong to Allah, and indeed to Him we will return.",
      sw: "Ambao uwafikapo msiba husema: Hakika sisi ni wa Allah, na kwake Yeye tutarejea.",
      ref: "Surah Al-Baqarah 2:156"
    },
    dua: {
      arabic: "اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي وَأَخْلِفْ لِي خَيْرًا مِنْهَا",
      translit: "Allahumma'jurni fi musibati wakhluf li khayran minha.",
      en: "O Allah, reward me in my affliction and replace it for me with something better.",
      sw: "Ee Allah, nilipe ujira katika msiba wangu na unibadilishie kilicho bora kuliko hiki.",
      ref: "Sahih Muslim 918"
    },
    dhikr: {
      arabic: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ",
      translit: "Ya Hayyu Ya Qayyum, bi-rahmatika astaghith",
      en: "O Ever-Living, O Sustainer, in Your mercy I seek relief.",
      sw: "Ee Uliye Hai, Msimamizi wa yote, kwa rehema Yako naomba msaada.",
      target: 7
    }
  }
};

function stopHeartSOSActivity() {
  if (state.sosState.breathTimer) {
    clearInterval(state.sosState.breathTimer);
    state.sosState.breathTimer = null;
  }
  if (state.sosState.audioPlaying) {
    state.sosState.audioPlaying = false;
    stopSpeech(false);
  }
}

function openHeartSOSModal() {
  setHeaderMenuOpen(false);
  stopHeartSOSActivity();
  state.sosState = { moodKey: null, step: 0, dhikrCount: 0, breathTimer: null, breathPhaseIdx: 0, audioPlaying: false };
  renderHeartSOSStage();
  openModal("modal-heart-sos");
}

function startSOSBreathingLoop() {
  if (state.sosState.breathTimer) clearInterval(state.sosState.breathTimer);
  const phases = [
    { cls: "inhale", key: "sosBreathInhale", secs: 4 },
    { cls: "hold", key: "sosBreathHold", secs: 2 },
    { cls: "exhale", key: "sosBreathExhale", secs: 4 }
  ];
  let phaseIdx = 0;
  let remaining = phases[0].secs;

  const paint = () => {
    const orb = document.getElementById("sos-breath-orb");
    const phaseEl = document.getElementById("sos-breath-phase");
    const countEl = document.getElementById("sos-breath-count");
    if (!orb || !phaseEl || !countEl) return;
    const p = phases[phaseIdx];
    orb.className = `sos-breath-orb ${p.cls}`;
    phaseEl.textContent = t(p.key);
    countEl.textContent = `${remaining}s`;
  };

  setTimeout(paint, 40);
  state.sosState.breathTimer = setInterval(() => {
    remaining--;
    if (remaining <= 0) {
      phaseIdx = (phaseIdx + 1) % phases.length;
      remaining = phases[phaseIdx].secs;
    }
    paint();
  }, 1000);
}

async function toggleSOSAyahRecitation() {
  const proto = HEART_SOS_PROTOCOLS[state.sosState.moodKey];
  if (!proto) return;

  if (state.sosState.audioPlaying) {
    state.sosState.audioPlaying = false;
    stopSpeech(false);
    const btn = document.getElementById("btn-sos-play-ayah");
    if (btn) btn.textContent = t("sosBtnPlayAyah");
    return;
  }

  stopSpeech(false);
  const sessionId = state.speechSessionId;
  state.sosState.audioPlaying = true;
  const btn = document.getElementById("btn-sos-play-ayah");
  if (btn) btn.textContent = t("sosBtnPlayingAyah");

  const url = await fetchQuranAudioUrl(proto.ayah.surah, proto.ayah.ayah);
  if (state.speechSessionId !== sessionId || !state.sosState.audioPlaying) return;
  if (url) {
    await playHtmlAudioSession(url, sessionId);
  }
  state.sosState.audioPlaying = false;
  const btnAfter = document.getElementById("btn-sos-play-ayah");
  if (btnAfter) btnAfter.textContent = t("sosBtnPlayAyah");
}

function renderHeartSOSStage() {
  const stage = document.getElementById("sos-stage");
  const dots = document.getElementById("sos-step-dots");
  if (!stage) return;
  const lang = getLang();
  const { moodKey, step, dhikrCount } = state.sosState;

  if (dots) {
    dots.classList.toggle("hidden", step === 0);
    dots.querySelectorAll("[data-sos-step-dot]").forEach((d) => {
      const n = Number(d.dataset.sosStepDot);
      d.classList.toggle("active", n === step);
      d.classList.toggle("done", n < step);
    });
  }

  if (step === 0 || !HEART_SOS_PROTOCOLS[moodKey]) {
    stopHeartSOSActivity();
    stage.innerHTML = `
      <p class="sos-intro">${escapeHTML(t("sosIntro"))}</p>
      <div class="sos-mood-grid">
        ${Object.entries(HEART_SOS_PROTOCOLS).map(([key, p]) => `
          <button type="button" class="sos-mood-btn" data-sos-mood="${escapeHTML(key)}">
            <span class="sos-mood-emoji">${p.emoji}</span>
            <span class="sos-mood-label">${escapeHTML(p.label[lang] || p.label.en)}</span>
            <span class="sos-mood-sub">${escapeHTML(p.sub[lang] || p.sub.en)}</span>
          </button>
        `).join("")}
      </div>
    `;
    return;
  }

  const proto = HEART_SOS_PROTOCOLS[moodKey];

  if (step === 1) {
    stage.innerHTML = `
      <div class="sos-breath-wrap">
        <div id="sos-breath-orb" class="sos-breath-orb">
          <span id="sos-breath-phase" class="sos-breath-phase">${escapeHTML(t("sosBreathInhale"))}</span>
          <span id="sos-breath-count" class="sos-breath-count">4s</span>
        </div>
        <p class="sos-intro">${escapeHTML(t("sosBreathSub"))}</p>
      </div>
      <div class="sos-footer-actions">
        <button type="button" class="btn-outline-gold" data-sos-goto="0">${escapeHTML(t("sosBtnChangeMood"))}</button>
        <button type="button" class="btn-solid-gold" data-sos-goto="2">${escapeHTML(t("sosBtnToAyah"))}</button>
      </div>
    `;
    startSOSBreathingLoop();
    return;
  }

  if (step === 2) {
    if (state.sosState.breathTimer) {
      clearInterval(state.sosState.breathTimer);
      state.sosState.breathTimer = null;
    }
    stage.innerHTML = `
      <div class="sos-verse-card">
        <p class="sos-arabic" dir="rtl" lang="ar">${escapeHTML(proto.ayah.arabic)}</p>
        <p class="sos-translation">${escapeHTML(proto.ayah[lang] || proto.ayah.en)}</p>
        <span class="sos-ref">✦ ${escapeHTML(proto.ayah.ref)}</span>
        <button type="button" id="btn-sos-play-ayah" class="btn-solid-gold" data-sos-action="play-ayah">
          ${escapeHTML(state.sosState.audioPlaying ? t("sosBtnPlayingAyah") : t("sosBtnPlayAyah"))}
        </button>
      </div>
      <div class="sos-dua-box">
        <span class="sos-dua-label">${escapeHTML(t("sosDuaHeading"))}</span>
        <p class="sos-arabic" dir="rtl" lang="ar" style="font-size:1.38rem;">${escapeHTML(proto.dua.arabic)}</p>
        <p class="sos-translit">${escapeHTML(proto.dua.translit)}</p>
        <p class="sos-translation">${escapeHTML(proto.dua[lang] || proto.dua.en)}</p>
        <span class="sos-ref">${escapeHTML(proto.dua.ref)}</span>
      </div>
      <div class="sos-footer-actions">
        <button type="button" class="btn-outline-gold" data-sos-goto="1">← ${escapeHTML(t("storyPrev"))}</button>
        <button type="button" class="btn-solid-gold" data-sos-goto="3">${escapeHTML(t("sosBtnToDhikr"))}</button>
      </div>
    `;
    return;
  }

  // Step 3: Tap-to-Count Calming Dhikr
  const target = proto.dhikr.target;
  const done = dhikrCount >= target;
  stage.innerHTML = `
    <div class="sos-dhikr-wrap">
      <p class="sos-arabic" dir="rtl" lang="ar">${escapeHTML(proto.dhikr.arabic)}</p>
      <p class="sos-translit">${escapeHTML(proto.dhikr.translit)}</p>
      <p class="sos-translation">${escapeHTML(proto.dhikr[lang] || proto.dhikr.en)}</p>
      <button type="button" class="sos-dhikr-tap-btn ${done ? "done" : ""}" data-sos-action="dhikr-tap">
        <span>${done ? `✓ ${target}` : `${dhikrCount} / ${target}`}</span>
        <span class="sos-dhikr-sub">${escapeHTML(done ? "Sakinah ✦" : t("sosDhikrTapHint"))}</span>
      </button>
      ${done ? `<p class="sos-intro" style="color:#FCE296;font-weight:700;">${escapeHTML(t("sosDhikrDoneTitle"))}</p>` : ""}
    </div>
    <div class="sos-footer-actions">
      <button type="button" class="btn-outline-gold" data-sos-goto="0">${escapeHTML(t("sosBtnChangeMood"))}</button>
      <button type="button" class="btn-solid-gold" data-close-modal="modal-heart-sos">${escapeHTML(t("sosBtnBackHome"))}</button>
    </div>
  `;
}

/* ==================== EVENT WIRING ==================== */
function bindEvents() {
  // Brand home click
  document.getElementById("brand-home").addEventListener("click", () => {
    state.activeJourneyName = null;
    switchView("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Manual sync pill
  document.getElementById("sync-status-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    syncFromRemote(true);
  });

  // Unified Header Settings & Language Dropdown Menu
  const menuTrigger = document.getElementById("btn-header-menu");
  const menuPanel = document.getElementById("header-menu-panel");
  if (menuTrigger && menuPanel) {
    menuTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = !menuPanel.classList.contains("hidden");
      setHeaderMenuOpen(!isOpen);
    });
    document.addEventListener("click", (e) => {
      if (menuPanel.classList.contains("hidden")) return;
      if (!menuPanel.contains(e.target) && !menuTrigger.contains(e.target)) {
        setHeaderMenuOpen(false);
      }
    });
  }

  // Header Amal Streak pill click
  document.getElementById("header-streak-pill").addEventListener("click", () => {
    const todayAmals = (state.amalsByDate[todayKey()] || []).length;
    const streak = calculateAmalStreak();
    showToast(t("toastStreakSummary", todayAmals, streak));
  });

  // Barakah Time pill click (mobile dropdown + tablet/desktop header)
  const onBarakahClick = () => {
    const secs = getTodayBarakahSeconds();
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    showToast(t("toastBarakahTime", m, s));
  };
  document.getElementById("barakah-time-pill")?.addEventListener("click", onBarakahClick);
  document.getElementById("desktop-barakah-pill")?.addEventListener("click", onBarakahClick);

  // Hands-Free Audio Auto-Play toggle (mobile dropdown + tablet/desktop header)
  document.getElementById("btn-toggle-autoplay")?.addEventListener("click", toggleAutoPlay);
  document.getElementById("desktop-autoplay-btn")?.addEventListener("click", toggleAutoPlay);

  // Compact Voice Selector Dropdown
  const voiceSelect = document.getElementById("voice-select");
  if (voiceSelect) {
    voiceSelect.addEventListener("change", () => {
      const lang = getLang();
      const val = voiceSelect.value;
      setSelectedVoicePref(lang, val);
      const selectedLabel = voiceSelect.options[voiceSelect.selectedIndex]?.textContent || val;
      showToast(t("toastVoiceChanged", selectedLabel.replace(/^★\s*/, "")));
      if (state.speakingCardId) {
        const resumeId = state.speakingCardId;
        const keepAuto = state.autoPlay;
        stopSpeech(false);
        state.autoPlay = keepAuto;
        speakCard(resumeId);
      }
    });
  }

  // Swipe (Reels) | List View Toggle
  document.getElementById("view-mode-toggle").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-feed-mode]");
    if (!btn) return;
    setFeedMode(btn.dataset.feedMode);
  });

  // Collapsible Filters & Habit Drawer in Reels Mode
  document.getElementById("btn-toggle-filters-drawer").addEventListener("click", () => {
    setFiltersDrawerOpen(!state.filtersDrawerOpen);
  });
  document.getElementById("btn-close-filters-drawer").addEventListener("click", () => {
    setFiltersDrawerOpen(false);
  });

  // Floating Prev / Next Reels Navigation Buttons
  document.getElementById("btn-reel-prev").addEventListener("click", () => {
    scrollToReelIndex(state.activeReelIndex - 1);
  });
  document.getElementById("btn-reel-next").addEventListener("click", () => {
    scrollToReelIndex(state.activeReelIndex + 1);
  });

  // EN | SW Language Toggle (mobile dropdown + tablet/desktop header)
  const onLangClick = (e) => {
    const btn = e.target.closest("[data-lang]");
    if (!btn) return;
    setLanguage(btn.dataset.lang);
  };
  document.getElementById("lang-toggle")?.addEventListener("click", onLangClick);
  document.getElementById("desktop-lang-toggle")?.addEventListener("click", onLangClick);

  // Global Arabic toggle
  document.getElementById("btn-toggle-arabic")?.addEventListener("click", () => {
    state.prefs.showArabic = !state.prefs.showArabic;
    state.collapsedArabicIds.clear();
    writeJSON(STORAGE_KEYS.PREFS, state.prefs);
    applyThemeAndPrefs();
    renderCurrentView();
    showToast(state.prefs.showArabic ? t("toastArabicShown") : t("toastArabicHidden"));
  });

  // Night Reading mode toggle (mobile dropdown + tablet/desktop header)
  const onThemeToggle = () => {
    state.prefs.theme = state.prefs.theme === "night" ? "manuscript" : "night";
    writeJSON(STORAGE_KEYS.PREFS, state.prefs);
    applyThemeAndPrefs();
    showToast(state.prefs.theme === "night" ? t("toastNightOn") : t("toastManuscriptOn"));
  };
  document.getElementById("btn-toggle-theme")?.addEventListener("click", onThemeToggle);
  document.getElementById("desktop-theme-btn")?.addEventListener("click", onThemeToggle);

  // Open Quick-Add Modal
  document.getElementById("btn-open-add").addEventListener("click", () => {
    setHeaderMenuOpen(false);
    openModal("modal-add");
    setTimeout(() => document.getElementById("add-title").focus(), 60);
  });

  // Two-Tab Primary Mode Switcher (Daily Hikmah ↔ Essentials Fard 'Ayn)
  document.getElementById("primary-mode-switcher")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mode-tab]");
    if (!btn) return;
    const target = btn.dataset.modeTab;
    if (target === "essentials" && state.activeView === "essentials") {
      state.activeEssentialModule = null;
    }
    switchView(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Essentials (Fard 'Ayn) Back Button & Search Input
  document.getElementById("btn-back-essentials")?.addEventListener("click", () => {
    state.activeEssentialModule = null;
    renderEssentialsView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const essSearch = document.getElementById("essentials-search-input");
  const essSearchClear = document.getElementById("essentials-search-clear");
  essSearch?.addEventListener("input", () => {
    state.essentialsSearchQuery = essSearch.value;
    essSearchClear?.classList.toggle("hidden", !state.essentialsSearchQuery);
    renderEssentialsView();
  });
  essSearchClear?.addEventListener("click", () => {
    state.essentialsSearchQuery = "";
    if (essSearch) essSearch.value = "";
    essSearchClear.classList.add("hidden");
    renderEssentialsView();
  });

  // Bottom Navigation
  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.view;
      if (target === "journeys" && state.activeView === "journeys") {
        state.activeJourneyName = null;
      }
      if (target === "essentials" && state.activeView === "essentials") {
        state.activeEssentialModule = null;
      }
      switchView(target);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // Status Filter Pills (All / Unread / Stashed)
  document.getElementById("status-filter-group")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-status-filter]");
    if (!btn) return;
    const nextStatus = btn.dataset.statusFilter;
    if (state.statusFilter === nextStatus) return;
    state.statusFilter = nextStatus;
    state.activeReelIndex = 0;
    renderHomeFeed();
  });

  // Search Inputs (Compact Quick Search Bar + Collapsible Drawer Search)
  const handleSearchUpdate = (val) => {
    state.searchQuery = val;
    state.activeReelIndex = 0;
    syncSearchInputs(val);
    renderHomeFeed();
  };

  const searchInput = document.getElementById("search-input");
  const searchClear = document.getElementById("search-clear");
  const quickSearchInput = document.getElementById("quick-search-input");
  const quickSearchClear = document.getElementById("quick-search-clear");

  searchInput?.addEventListener("input", () => handleSearchUpdate(searchInput.value));
  searchClear?.addEventListener("click", () => handleSearchUpdate(""));
  quickSearchInput?.addEventListener("input", () => handleSearchUpdate(quickSearchInput.value));
  quickSearchClear?.addEventListener("click", () => handleSearchUpdate(""));
  document.getElementById("btn-reset-filters").addEventListener("click", resetFilters);

  // Category & Mood Pill Delegation
  document.getElementById("category-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    state.selectedCategory = btn.dataset.cat;
    renderHomeFeed();
  });

  document.getElementById("mood-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mood]");
    if (!btn) return;
    const mood = btn.dataset.mood;
    state.selectedMood = state.selectedMood === mood ? null : mood;
    renderHomeFeed();
  });

  // Global delegated card interactions (Feed, Journey Reader, Stashes, Story Deck)
  const handleCardSurfaceClick = (e) => {
    const hearArCard = e.target.closest("[data-hear-arabic-card]");
    if (hearArCard) {
      const card = getCardById(hearArCard.dataset.hearArabicCard);
      if (card && card.Arabic_Text) {
        playOnlyArabic(card.Arabic_Text, card.Source_Ref, `ar-card:${card.ID}`, card.ID);
      }
      return;
    }

    const hearArEss = e.target.closest("[data-hear-arabic-essential]");
    if (hearArEss) {
      const lesson = state.essentials.find((l) => l.ID === hearArEss.dataset.hearArabicEssential);
      if (lesson && lesson.Arabic_Proof) {
        playOnlyArabic(lesson.Arabic_Proof, lesson.Source_Ref, `ar-ess:${lesson.ID}`, lesson.ID);
      }
      return;
    }

    const essModTrigger = e.target.closest("[data-open-essential-module]");
    if (essModTrigger) {
      state.activeEssentialModule = essModTrigger.dataset.openEssentialModule;
      renderEssentialsView();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const essMasterBtn = e.target.closest("[data-essential-master]");
    if (essMasterBtn) {
      toggleEssentialMastered(essMasterBtn.dataset.essentialMaster);
      return;
    }

    const essListenBtn = e.target.closest("[data-essential-listen]");
    if (essListenBtn) {
      speakEssentialLesson(essListenBtn.dataset.essentialListen);
      return;
    }

    const storyBtn = e.target.closest("[data-open-story]");
    if (storyBtn) {
      openStoryDeck(storyBtn.dataset.openStory);
      return;
    }

    const dhikrTap = e.target.closest("[data-dhikr-tap]");
    if (dhikrTap) {
      handleDhikrTap(dhikrTap.dataset.dhikrTap, Number(dhikrTap.dataset.dhikrTarget));
      return;
    }

    const dhikrReset = e.target.closest("[data-dhikr-reset]");
    if (dhikrReset) {
      handleDhikrReset(dhikrReset.dataset.dhikrReset, Number(dhikrReset.dataset.dhikrTarget));
      return;
    }

    const quizBtn = e.target.closest("[data-quiz-choice]");
    if (quizBtn) {
      handleQuizChoice(quizBtn.dataset.quizId, Number(quizBtn.dataset.quizChoice));
      return;
    }

    const arToggle = e.target.closest("[data-toggle-card-arabic]");
    if (arToggle) {
      const cardId = arToggle.dataset.toggleCardArabic;
      const block = arToggle.closest(".card-arabic-block");
      if (block) {
        const willCollapse = !block.classList.contains("collapsed");
        block.classList.toggle("collapsed", willCollapse);
        arToggle.textContent = willCollapse ? t("showArabic") : t("hideArabic");
        if (willCollapse) state.collapsedArabicIds.add(cardId);
        else state.collapsedArabicIds.delete(cardId);
      }
      return;
    }

    const journeyTrigger = e.target.closest("[data-open-journey]");
    if (journeyTrigger) {
      openJourney(journeyTrigger.dataset.openJourney);
      return;
    }

    const dayBtn = e.target.closest("[data-journey-day]");
    if (dayBtn) {
      state.activeJourneyIndex = Number(dayBtn.dataset.journeyDay);
      renderJourneysView();
      return;
    }

    const stashFilterBtn = e.target.closest("[data-stash-filter]");
    if (stashFilterBtn) {
      state.selectedStashFilter = stashFilterBtn.dataset.stashFilter;
      renderStashesView();
      return;
    }

    const seekTrack = e.target.closest("[data-audio-seek]");
    if (seekTrack && state.audioPlayer && (state.audioMode === "edge" || state.audioMode === "mp3" || state.audioMode === "quran") && state.audioPlayer.duration > 0) {
      const rect = seekTrack.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      state.audioPlayer.currentTime = ratio * state.audioPlayer.duration;
      updateActiveAudioProgress(state.audioPlayer.currentTime, state.audioPlayer.duration);
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
      const action = actionBtn.dataset.action;
      const cardId = actionBtn.dataset.id;
      if (action === "listen") toggleCardListen(cardId);
      else if (action === "amal-done") toggleAmalCompleted(cardId);
      else if (action === "reflect") toggleCardReflected(cardId);
      else if (action === "stash") openStashModal(cardId);
      else if (action === "note") openNoteModal(cardId);
      else if (action === "share") openShareModal(cardId);
    }
  };

  document.querySelector(".app-main").addEventListener("click", handleCardSurfaceClick);
  document.getElementById("story-card-stage").addEventListener("click", handleCardSurfaceClick);

  // Story Deck Controls + Touch Swipe Left/Right
  document.getElementById("btn-story-prev").addEventListener("click", () => advanceStoryDeck(-1));
  document.getElementById("btn-story-next").addEventListener("click", () => advanceStoryDeck(1));
  document.getElementById("btn-story-listen").addEventListener("click", () => {
    const deck = state.activeStoryDeck;
    if (deck && deck.cards[deck.index]) {
      toggleCardListen(deck.cards[deck.index].ID);
    }
  });

  let storySwipeStartX = 0;
  const storyStage = document.getElementById("story-card-stage");
  storyStage.addEventListener("touchstart", (e) => {
    storySwipeStartX = e.changedTouches?.[0]?.clientX || 0;
  }, { passive: true });
  storyStage.addEventListener("touchend", (e) => {
    const endX = e.changedTouches?.[0]?.clientX || 0;
    const dx = endX - storySwipeStartX;
    if (Math.abs(dx) > 64) {
      advanceStoryDeck(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  // Double-Click (Desktop) & Double-Tap (Touch) on any Wisdom Card to Stash with Gold Pulse
  const appMain = document.querySelector(".app-main");
  appMain.addEventListener("dblclick", (e) => {
    if (e.target.closest("button, a, input, textarea, select, .card-note-preview, .dhikr-widget, .quiz-card")) return;
    const cardEl = e.target.closest(".wisdom-card[data-card-id]");
    if (!cardEl) return;
    handleDoubleTapStash(cardEl, e.clientX, e.clientY);
  });

  let lastTapTime = 0;
  let lastTapCardId = null;
  appMain.addEventListener("touchend", (e) => {
    if (e.target.closest("button, a, input, textarea, select, .card-note-preview, .dhikr-widget, .quiz-card")) return;
    const cardEl = e.target.closest(".wisdom-card[data-card-id]");
    if (!cardEl) return;
    const now = Date.now();
    const cardId = cardEl.dataset.cardId;
    if (lastTapCardId === cardId && now - lastTapTime < 330) {
      const touch = e.changedTouches && e.changedTouches[0];
      handleDoubleTapStash(cardEl, touch ? touch.clientX : undefined, touch ? touch.clientY : undefined);
      lastTapTime = 0;
      lastTapCardId = null;
    } else {
      lastTapTime = now;
      lastTapCardId = cardId;
    }
  }, { passive: true });

  // Journey Reader Controls
  document.getElementById("btn-back-journeys").addEventListener("click", () => {
    state.activeJourneyName = null;
    renderJourneysView();
  });

  document.getElementById("btn-journey-prev").addEventListener("click", () => {
    if (state.activeJourneyIndex > 0) {
      state.activeJourneyIndex--;
      renderJourneysView();
    }
  });

  document.getElementById("btn-journey-complete").addEventListener("click", () => {
    const journeys = getGroupedJourneys();
    const found = journeys.find((j) => j.name === state.activeJourneyName);
    if (!found) return;
    const card = found.cards[state.activeJourneyIndex];
    const done = state.journeyProgress[found.name] ? [...state.journeyProgress[found.name]] : [];
    if (!done.includes(card.ID)) {
      done.push(card.ID);
      state.journeyProgress[found.name] = done;
      writeJSON(STORAGE_KEYS.JOURNEYS, state.journeyProgress);
    }
    markReflectedSilent(card.ID);

    if (state.activeJourneyIndex < found.cards.length - 1) {
      const completedDay = state.activeJourneyIndex + 1;
      state.activeJourneyIndex++;
      showToast(t("toastDayComplete", completedDay, state.activeJourneyIndex + 1));
    } else {
      showToast(t("toastJourneyDone", found.name));
    }
    renderJourneysView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Muraqabah Spaced-Repetition Controls
  document.getElementById("btn-muraqabah-done").addEventListener("click", () => {
    if (!state.muraqabahCardId) return;
    const days = advanceSRS(state.muraqabahCardId);
    markReflectedSilent(state.muraqabahCardId);
    state.muraqabahSkipSet.add(state.muraqabahCardId);
    state.muraqabahCardId = null;
    showToast(t("toastRevisited", days));
    renderStashesView();
  });

  document.getElementById("btn-muraqabah-note").addEventListener("click", () => {
    if (state.muraqabahCardId) openNoteModal(state.muraqabahCardId);
  });

  document.getElementById("btn-muraqabah-next").addEventListener("click", () => {
    if (state.muraqabahCardId) state.muraqabahSkipSet.add(state.muraqabahCardId);
    if (state.muraqabahSkipSet.size >= state.cards.length) {
      state.muraqabahSkipSet.clear();
    }
    state.muraqabahCardId = null;
    renderMuraqabahCard();
  });

  // Create New Stash Folder button
  document.getElementById("btn-new-stash-folder").addEventListener("click", () => {
    const name = prompt(t("promptNewFolder"));
    if (!name || !name.trim()) return;
    const clean = name.trim().slice(0, 36);
    if (!state.stashes[clean]) {
      state.stashes[clean] = [];
      writeJSON(STORAGE_KEYS.STASHES, state.stashes);
      state.selectedStashFilter = clean;
      renderStashesView();
      showToast(t("toastCreatedStash", clean));
    } else {
      state.selectedStashFilter = clean;
      renderStashesView();
    }
  });

  // Quick-Add Form Submission
  document.getElementById("form-add-card").addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("btn-submit-card");
    const newCard = {
      ID: `LOCAL-${Date.now().toString(36).toUpperCase().slice(-4)}`,
      Category: document.getElementById("add-category").value.trim(),
      Mood_Tag: document.getElementById("add-mood").value.trim(),
      Journey: document.getElementById("add-journey").value.trim(),
      Title: document.getElementById("add-title").value.trim(),
      Title_SW: document.getElementById("add-title-sw").value.trim(),
      Arabic_Text: document.getElementById("add-arabic").value.trim(),
      Body_Text: document.getElementById("add-body").value.trim(),
      Body_SW: document.getElementById("add-body-sw").value.trim(),
      Source_Ref: document.getElementById("add-source").value.trim(),
      Action_Item: document.getElementById("add-action").value.trim(),
      Action_SW: document.getElementById("add-action-sw").value.trim(),
      Status: "Published",
      _pendingSync: true
    };

    if (!newCard.Title || !newCard.Body_Text) return;

    state.pendingPosts.unshift(newCard);
    writeJSON(STORAGE_KEYS.PENDING, state.pendingPosts);
    state.cards.unshift(newCard);
    writeJSON(STORAGE_KEYS.CARDS, state.cards);

    e.target.reset();
    closeModal("modal-add");
    switchView("home");
    renderAll();
    showToast(t("toastSavedLocalSyncing"));

    submitBtn.disabled = true;
    try {
      const resp = await postCardToRemote(newCard);
      state.pendingPosts = state.pendingPosts.filter((p) => p.ID !== newCard.ID);
      writeJSON(STORAGE_KEYS.PENDING, state.pendingPosts);
      if (resp && resp.id) newCard.ID = resp.id;
      newCard._pendingSync = false;
      writeJSON(STORAGE_KEYS.CARDS, state.cards);
      showToast(t("toastPublishedSynced"));
      await syncFromRemote(false);
    } catch (err) {
      console.warn("POST failed; kept in offline sync queue:", err);
      showToast(t("toastSavedOfflineQueue"));
    } finally {
      submitBtn.disabled = false;
    }
  });

  // Stash Modal Checkboxes & Inline Folder Creation
  document.getElementById("stash-folder-checklist").addEventListener("change", (e) => {
    const cb = e.target.closest("[data-stash-folder-check]");
    if (!cb || !state.stashModalCardId) return;
    toggleCardInFolder(state.stashModalCardId, cb.dataset.stashFolderCheck);
    renderStashChecklist();
    renderCurrentView();
  });

  document.getElementById("form-inline-stash").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("inline-stash-name");
    const clean = input.value.trim().slice(0, 36);
    if (!clean) return;
    if (!state.stashes[clean]) state.stashes[clean] = [];
    if (state.stashModalCardId && !state.stashes[clean].includes(state.stashModalCardId)) {
      state.stashes[clean].push(state.stashModalCardId);
      ensureInSRS(state.stashModalCardId);
    }
    writeJSON(STORAGE_KEYS.STASHES, state.stashes);
    input.value = "";
    renderStashChecklist();
    renderCurrentView();
    showToast(t("toastSavedToStash", clean));
  });

  // Tadabbur Note Form
  document.getElementById("form-tadabbur-note").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.noteModalCardId) return;
    const text = document.getElementById("tadabbur-textarea").value.trim();
    if (text) {
      state.notes[state.noteModalCardId] = {
        text,
        updatedAt: new Date().toISOString()
      };
      ensureInSRS(state.noteModalCardId);
      showToast(t("toastNoteSaved"));
    } else {
      delete state.notes[state.noteModalCardId];
    }
    writeJSON(STORAGE_KEYS.NOTES, state.notes);
    closeModal("modal-note");
    renderCurrentView();
  });

  document.getElementById("btn-delete-note").addEventListener("click", () => {
    if (!state.noteModalCardId) return;
    delete state.notes[state.noteModalCardId];
    writeJSON(STORAGE_KEYS.NOTES, state.notes);
    closeModal("modal-note");
    renderCurrentView();
    showToast(t("toastNoteDeleted"));
  });

  // Share Modal Controls (3 Themes + Include Arabic + Native Share + PNG Download + Direct Link)
  document.getElementById("share-theme-picker")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-share-theme]");
    if (!btn) return;
    const nextTheme = btn.dataset.shareTheme;
    if (!SHARE_THEMES[nextTheme]) return;
    state.prefs.shareTheme = nextTheme;
    writeJSON(STORAGE_KEYS.PREFS, state.prefs);
    syncShareThemeButtons();
    const card = getCardById(state.shareModalCardId);
    const includeArabic = document.getElementById("share-include-arabic").checked;
    if (card) renderShareCanvas(card, includeArabic);
  });

  document.getElementById("share-include-arabic").addEventListener("change", (e) => {
    const card = getCardById(state.shareModalCardId);
    if (card) renderShareCanvas(card, e.target.checked);
  });

  document.getElementById("btn-share-native").addEventListener("click", () => triggerShareOrDownload(true));
  document.getElementById("btn-share-download").addEventListener("click", () => triggerShareOrDownload(false));
  document.getElementById("btn-share-copy-link")?.addEventListener("click", () => {
    if (state.shareModalCardId) copyCardDirectLink(state.shareModalCardId);
  });

  // Cross-Device Sync Controls (Phone ↔ iPad ↔ Desktop)
  document.getElementById("btn-open-device-sync")?.addEventListener("click", openDeviceSyncModal);

  document.getElementById("btn-copy-sync-code")?.addEventListener("click", async () => {
    const code = document.getElementById("sync-export-code")?.value || "";
    if (!code) return;
    await copyTextToClipboard(code);
    showToast(t("toastSyncCodeCopied"));
  });

  document.getElementById("btn-download-sync-file")?.addEventListener("click", () => {
    const snapshot = buildDeviceSyncSnapshot();
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hikmah-backup-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    showToast(t("toastSyncDownloaded"));
  });

  document.getElementById("btn-apply-sync-code")?.addEventListener("click", () => {
    const raw = document.getElementById("sync-import-code")?.value || "";
    const smartMerge = Boolean(document.getElementById("sync-merge-checkbox")?.checked);
    const parsed = decodeSyncPayload(raw);
    if (!parsed || !applyImportedSyncData(parsed, smartMerge)) {
      showToast(t("toastSyncInvalid"));
      return;
    }
    const stashedCount = getAllStashedCardIds().size;
    const notesCount = Object.keys(state.notes).filter((id) => state.notes[id]?.text?.trim()).length;
    closeModal("modal-device-sync");
    showToast(t("toastSyncRestored", stashedCount, notesCount));
  });

  document.getElementById("btn-import-sync-file")?.addEventListener("click", () => {
    document.getElementById("sync-file-input")?.click();
  });

  document.getElementById("sync-file-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const smartMerge = Boolean(document.getElementById("sync-merge-checkbox")?.checked);
    const parsed = decodeSyncPayload(text);
    e.target.value = "";
    if (!parsed || !applyImportedSyncData(parsed, smartMerge)) {
      showToast(t("toastSyncInvalid"));
      return;
    }
    const stashedCount = getAllStashedCardIds().size;
    const notesCount = Object.keys(state.notes).filter((id) => state.notes[id]?.text?.trim()).length;
    closeModal("modal-device-sync");
    showToast(t("toastSyncRestored", stashedCount, notesCount));
  });

  // Prayer-Time-Aware Companion Controls
  document.getElementById("btn-prayer-pill")?.addEventListener("click", () => {
    renderPrayerModalContent();
    openModal("modal-prayer");
  });

  document.getElementById("btn-prayer-gps")?.addEventListener("click", () => {
    if (!navigator.geolocation) {
      showToast(t("toastPrayerGPSDenied"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc = { mode: "gps", lat: pos.coords.latitude, lon: pos.coords.longitude };
        writeJSON(STORAGE_KEYS.PRAYER_LOC, loc);
        await fetchPrayerTimesForToday(true);
        renderPrayerModalContent();
        showToast(t("toastPrayerUpdated", state.prayerTimes?.locationLabel || "GPS"));
      },
      () => showToast(t("toastPrayerGPSDenied")),
      { timeout: 8000 }
    );
  });

  document.getElementById("form-prayer-city")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const city = document.getElementById("prayer-city-input")?.value.trim();
    const country = document.getElementById("prayer-country-input")?.value.trim();
    if (!city || !country) return;
    writeJSON(STORAGE_KEYS.PRAYER_LOC, { mode: "city", city, country });
    await fetchPrayerTimesForToday(true);
    renderPrayerModalContent();
    showToast(t("toastPrayerUpdated", `${city}, ${country}`));
  });

  // "Heart SOS" 60-Second Calm Mode Controls
  document.getElementById("btn-open-heart-sos")?.addEventListener("click", openHeartSOSModal);
  document.getElementById("btn-menu-heart-sos")?.addEventListener("click", openHeartSOSModal);

  document.getElementById("sos-stage")?.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) {
      closeModal(closeBtn.dataset.closeModal);
      return;
    }

    const moodBtn = e.target.closest("[data-sos-mood]");
    if (moodBtn) {
      state.sosState.moodKey = moodBtn.dataset.sosMood;
      state.sosState.step = 1;
      state.sosState.dhikrCount = 0;
      renderHeartSOSStage();
      return;
    }

    const gotoBtn = e.target.closest("[data-sos-goto]");
    if (gotoBtn) {
      const nextStep = Number(gotoBtn.dataset.sosGoto);
      if (state.sosState.audioPlaying) {
        state.sosState.audioPlaying = false;
        stopSpeech(false);
      }
      state.sosState.step = nextStep;
      renderHeartSOSStage();
      return;
    }

    const actionBtn = e.target.closest("[data-sos-action]");
    if (actionBtn) {
      const act = actionBtn.dataset.sosAction;
      if (act === "play-ayah") {
        toggleSOSAyahRecitation();
      } else if (act === "dhikr-tap") {
        const proto = HEART_SOS_PROTOCOLS[state.sosState.moodKey];
        if (!proto) return;
        const target = proto.dhikr.target;
        const prev = state.sosState.dhikrCount;
        const next = Math.min(target, prev + 1);
        state.sosState.dhikrCount = next;
        if (next === target && prev < target) {
          if (navigator.vibrate) try { navigator.vibrate([25, 40, 35]); } catch {}
          playDhikrCompletionChime();
        } else if (navigator.vibrate) {
          try { navigator.vibrate(15); } catch {}
        }
        renderHeartSOSStage();
      }
    }
  });

  // Modal Close Buttons & Backdrop Clicks & Escape Key
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop.id);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-backdrop:not(.hidden)").forEach((m) => closeModal(m.id));
      if (state.filtersDrawerOpen) setFiltersDrawerOpen(false);
      setHeaderMenuOpen(false);
      return;
    }

    // Left / Right keyboard navigation inside Story Mode deck
    const storyModal = document.getElementById("modal-story");
    if (storyModal && !storyModal.classList.contains("hidden")) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        advanceStoryDeck(1);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        advanceStoryDeck(-1);
        return;
      }
    }

    // Keyboard vertical snap navigation in Reels Mode
    const activeTag = document.activeElement?.tagName;
    const modalOpen = Boolean(document.querySelector(".modal-backdrop:not(.hidden)"));
    if (
      state.activeView === "home" &&
      state.prefs.feedMode === "reels" &&
      !modalOpen &&
      !state.filtersDrawerOpen &&
      activeTag !== "INPUT" &&
      activeTag !== "TEXTAREA" &&
      activeTag !== "SELECT"
    ) {
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "j") {
        e.preventDefault();
        scrollToReelIndex(state.activeReelIndex + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "k") {
        e.preventDefault();
        scrollToReelIndex(state.activeReelIndex - 1);
      }
    }
  });

  // Online reconnection listener
  window.addEventListener("online", () => {
    showToast(t("toastBackOnline"));
    flushPendingPosts().then(() => syncFromRemote(false));
  });

  window.addEventListener("offline", () => {
    setSyncStatus("offline");
  });
}

/* ==================== SERVICE WORKER REGISTRATION ==================== */
function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((err) => {
        console.warn("Service Worker registration skipped:", err);
      });
    });
  }
}

/* ==================== BOOTSTRAP ==================== */
document.addEventListener("DOMContentLoaded", () => {
  // Detect shareable direct card deep link (?card=HIK-042)
  const cardParam = new URLSearchParams(window.location.search).get("card");
  if (cardParam && cardParam.trim()) {
    state.pendingDeepLinkCardId = cardParam.trim().toUpperCase();
  }

  loadPersistedUserState();
  applyThemeAndPrefs();
  applyStaticTranslations();
  applyFeedModeUI();
  bindEvents();
  renderHijriAndHeader();
  renderAmalStreakHeader();
  startBarakahTimeTracker();
  startPrayerTimeCompanion();
  loadAudioManifest();
  if (supportsSpeech()) {
    window.speechSynthesis.getVoices();
    populateVoiceSelector();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
      populateVoiceSelector();
    };
  }
  bootCards();
  registerServiceWorker();
});
