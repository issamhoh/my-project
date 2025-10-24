// ==================== Data ====================
// تم الاحتفاظ بقاعدة بيانات الأذكار كما هي.
const zikrDatabase = [
  // ... (احتفظ بكامل محتوى zikrDatabase الأصلي هنا)
  {
    id: 'morning',
    title: 'أذكار الصباح',
    icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707',
    azkar: [
      { text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', repeat: 1 },
      // ... (بقية الأذكار)
    ]
  },
  // ... (بقية الأقسام)
];

// App state
const state = {
    currentZikr: null,
    currentZikrIndex: 0,
    counter: 0,
    stats: loadStats(),
    settings: loadSettings(),
    isAboutModalOpen: false,
    isSettingsModalOpen: false,
    version: '2.0.0 (Web App)', // تحديث إصدار الويب
};

// ==================== DOM Elements & Storage ====================
const elements = {
    app: document.querySelector('.app'),
    // ... (احتفظ ببقية تعريف العناصر)
    counterButton: document.getElementById('counterButton'),
    settingsModal: document.getElementById('settingsModal'),
    aboutModal: document.getElementById('aboutModal'),
    statsModal: document.getElementById('statsModal'),
    exportButton: document.getElementById('exportButton'),
    importButton: document.getElementById('importButton'),
    resetStatsButton: document.getElementById('resetStatsButton'),
    darkModeToggle: document.getElementById('darkModeToggle'),
    fontSizeSlider: document.getElementById('fontSizeSlider'),
    fontSizeValue: document.getElementById('fontSizeValue'),
    soundToggle: document.getElementById('soundToggle'),
    vibrationToggle: document.getElementById('vibrationToggle'),
    toast: document.getElementById('toast'),
    statsTotalZikr: document.getElementById('statsTotalZikr'),
    statsLastReset: document.getElementById('statsLastReset'),
    appVersion: document.getElementById('appVersion'),
    // العناصر المضافة في index.html لـ header
    headerSettingsButton: document.getElementById('headerSettingsButton'),
    headerAboutButton: document.getElementById('headerAboutButton'),
    headerStatsButton: document.getElementById('headerStatsButton'),
};

function loadStats() {
    const saved = localStorage.getItem('husnMuslimStats');
    return saved ? JSON.parse(saved) : { totalZikr: 0, lastReset: null };
}

function saveStats() {
    localStorage.setItem('husnMuslimStats', JSON.stringify(state.stats));
}

function loadSettings() {
    const saved = localStorage.getItem('husnMuslimSettings');
    return saved ? JSON.parse(saved) : {
        darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
        fontSize: 16,
        sound: true,
        vibration: true,
    };
}

function saveSettings() {
    localStorage.setItem('husnMuslimSettings', JSON.stringify(state.settings));
}

// ... (بقية دوال UI Updates مثل applyTheme, applyFontSize, showToast)

// ==================== Audio & Vibration (Web Compatible) ====================
function playNotificationSound() {
    if (!state.settings.sound) return;
    // تم افتراض أن الملفات الصوتية موجودة في مجلد assets في الجذر
    const audio = new Audio('/assets/notification.mp3');
    audio.play().catch(e => console.error('Audio play failed:', e));
}

function playCompletionSound() {
    if (!state.settings.sound) return;
    const audio = new Audio('/assets/completion.mp3');
    audio.play().catch(e => console.error('Audio play failed:', e));
}

function vibrate() {
    if (state.settings.vibration && 'vibrate' in navigator) {
        navigator.vibrate(200);
    }
}

// ... (بقية دوال Zikr Logic مثل selectZikr, renderZikr, incrementCounter)
// ... (بقية دوال Modals مثل openModal, closeModals, toggleDarkMode, updateFontSize)


// -------------------- About (Web Compatible) --------------------
function showAboutModal() {
    // إزالة اعتماد electronAPI
    elements.appVersion.textContent = state.version;
    openModal(elements.aboutModal);
}

// -------------------- Stats --------------------
function showStatsModal() {
    updateStats();
    openModal(elements.statsModal);
}


// ==================== Web File Handling (Replacement for Electron Dialogs) ====================

/**
 * تصدير البيانات كملف JSON يتم تنزيله (استبدال exportData في Electron)
 * @param {object} data - البيانات المراد تصديرها
 */
function exportDataWeb(data) {
    try {
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `husn-muslim-backup-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast('✅ تم تصدير البيانات بنجاح.');
    } catch (e) {
        console.error('Export failed:', e);
        showToast('❌ فشل تصدير البيانات.');
    }
}

/**
 * استيراد البيانات من ملف JSON يختاره المستخدم (استبدال importData في Electron)
 * @returns {Promise<object | null>} - وعد بالبيانات المستوردة أو null إذا فشل
 */
function importDataWeb() {
    return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) {
                showToast('لم يتم اختيار ملف.');
                return resolve(null);
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    if (data && data.stats && data.settings) {
                        localStorage.setItem('husnMuslimStats', JSON.stringify(data.stats));
                        localStorage.setItem('husnMuslimSettings', JSON.stringify(data.settings));
                        
                        // إعادة تحميل الإعدادات وتطبيقها
                        state.stats = loadStats();
                        state.settings = loadSettings();
                        applyTheme();
                        applyFontSize();
                        updateStats();
                        
                        showToast('✅ تم استيراد البيانات بنجاح.');
                        resolve(data);
                    } else {
                        showToast('❌ صيغة ملف الاستيراد غير صالحة.');
                        resolve(null);
                    }
                } catch (err) {
                    showToast('❌ فشل قراءة أو تحليل ملف JSON.');
                    resolve(null);
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    });
}


// ==================== UI Rendering ====================
// ... (دالة renderIconGrid كما هي)

// ==================== Event Listeners (Web Compatible) ====================
function initEventListeners() {
    // ... (بقية الـ listeners)
    
    // --- Header Menu (تم ربط الأزرار مباشرة بدوال الويب) ---
    // (يجب أن يكون لديك الأزرار بالـ IDs التالية في index.html)
    if (elements.headerSettingsButton) {
        elements.headerSettingsButton.addEventListener('click', () => openModal(elements.settingsModal));
    }
    if (elements.headerAboutButton) {
        elements.headerAboutButton.addEventListener('click', showAboutModal);
    }
    if (elements.headerStatsButton) {
        elements.headerStatsButton.addEventListener('click', showStatsModal);
    }
    
    // ... (بقية الـ listeners للإغلاق)

    // --- Data Management (Web) ---
    if (elements.exportButton) {
        elements.exportButton.addEventListener('click', () => {
            exportDataWeb({ 
                stats: state.stats, 
                settings: state.settings 
            });
        });
    }

    if (elements.importButton) {
        elements.importButton.addEventListener('click', importDataWeb);
    }
    
    // ... (بقية الـ listeners)
}

// ==================== Initialization ====================
function init() {
    // ... (بقية دالة init كما هي)
    
    console.log('✨ حصن المسلم - التطبيق جاهز للعمل على الويب');
}

// ==================== Start App ====================
document.addEventListener('DOMContentLoaded', init);

// ==================== Service Worker (Web Compatible Registration) ====================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // تم تعديل المسار ليعمل من جذر الموقع (/)
        navigator.serviceWorker.register('/sw.js').catch(() => { 
            console.log('Service Worker registration failed');
        });
    });
}