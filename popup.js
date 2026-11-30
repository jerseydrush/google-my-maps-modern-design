document.addEventListener('DOMContentLoaded', function () {
    const refreshBtn = document.getElementById('refreshStyles');
    const status = document.getElementById('status');
    const pageInfo = document.getElementById('pageInfo');
    const featuresTitle = document.getElementById('featuresTitle');
    const featuresList = document.getElementById('featuresList');
    const refreshText = document.getElementById('refreshText');
    const customBrandingToggle = document.getElementById('customBrandingToggle');
    const brandingSettingTitle = document.getElementById('brandingSettingTitle');
    const brandingSettingNotice = document.getElementById('brandingSettingNotice');
    const langButtons = document.querySelectorAll('.lang-btn');
    const githubLink = document.getElementById('githubLink');
    let statusHideTimeout = null;

    // Text for each supported language
    const translations = {
        en: {
            title: "🎨 My Maps Modern Design",
            loading: "Loading page information...",
            unknownPage: "Page information unavailable",
            notActivated: "Extension not activated on this page",
            notMyMaps: "❌ This is not a Google My Maps page",
            pageTypes: {
                'viewer': 'view',
                'edit': 'edit',
                'copy': 'copy',
                'main': 'main (maps list)'
            },
            featuresTitle: "Applied improvements:",
            brandingSettingTitle: "Custom tab icon and watermark",
            brandingSettingNotice: "Unofficial visual customization; not affiliated with Google. Disabled by default.",
            brandingSaveError: "Could not save this visual customization preference.",
            features: [
                ["Updated windows:", "Added rounding, improved design"],
                ["Modern shadows:", "Depth and volume"],
                ["Smooth animations:", "Hover effects"],
                ["Improved panels:", "Search, tools, zoom and others"],
                ["Block design:", "Stylish blocks"]
            ],
            refreshText: "Refresh styles",
            statusMessages: {
                success: "✅ Styles applied successfully",
                contentSuccess: "Styles reloaded successfully",
                error: "❌ Failed to apply styles. Reload the page.",
                noTab: "❌ Could not find active tab",
                injectSuccess: "✅ Styles injected and applied",
                wrongPage: "❌ This is not a Google My Maps page"
            }
        },
        ru: {
            title: "🎨 My Maps Modern Design",
            loading: "Загрузка информации о странице...",
            unknownPage: "Информация о странице недоступна",
            notActivated: "Расширение не активировано на этой странице",
            notMyMaps: "❌ Это не страница Google My Maps",
            pageTypes: {
                'viewer': 'просмотра',
                'edit': 'редактирования',
                'copy': 'копирования',
                'main': 'главная (список карт)'
            },
            featuresTitle: "Применённые улучшения:",
            brandingSettingTitle: "Своя иконка вкладки и вотермарка",
            brandingSettingNotice: "Неофициальное оформление; расширение не связано с Google. По умолчанию выключено.",
            brandingSaveError: "Не удалось сохранить настройку оформления.",
            features: [
                ["Обновление окон:", "Добавлены скругления, улучшен дизайн"],
                ["Современные тени:", "Глубина и объём"],
                ["Плавные анимации:", "Эффекты при наведении"],
                ["Улучшенные панели:", "Поиск, инструменты, зум и другие"],
                ["Блочный дизайн:", "Стильные блоки"]
            ],
            refreshText: "Обновить стили",
            statusMessages: {
                success: "✅ Стили успешно применены",
                contentSuccess: "Стили перезагружены успешно",
                error: "❌ Не удалось применить стили. Перезагрузите страницу.",
                noTab: "❌ Не удалось найти активную вкладку",
                injectSuccess: "✅ Стили успешно применены",
                wrongPage: "❌ Это не страница Google My Maps"
            }
        },
        uk: {
            title: "🎨 My Maps Modern Design",
            loading: "Завантаження інформації про сторінку...",
            unknownPage: "Інформація про сторінку недоступна",
            notActivated: "Розширення не активовано на цій сторінці",
            notMyMaps: "❌ Це не сторінка Google My Maps",
            pageTypes: {
                'viewer': 'перегляду',
                'edit': 'редагування',
                'copy': 'копіювання',
                'main': 'головна (список карт)'
            },
            featuresTitle: "Застосовані покращення:",
            brandingSettingTitle: "Власна іконка вкладки та вотермарка",
            brandingSettingNotice: "Неофіційне оформлення; розширення не пов’язане з Google. За замовчуванням вимкнене.",
            brandingSaveError: "Не вдалося зберегти налаштування оформлення.",
            features: [
                ["Оновлення вікон:", "Додано заокруглення та покращено дизайн"],
                ["Сучасні тіні:", "Глибина та обʼєм"],
                ["Плавні анімації:", "Ефекти при наведенні"],
                ["Покращені панелі:", "Пошук, інструменти, масштабування та інше"],
                ["Блочний дизайн:", "Стильні блоки"]
            ],
            refreshText: "Оновити стилі",
            statusMessages: {
                success: "✅ Стилі успішно застосовано",
                contentSuccess: "Стилі успішно перезавантажено",
                error: "❌ Не вдалося застосувати стилі. Перезавантажте сторінку.",
                noTab: "❌ Не вдалося знайти активну вкладку",
                injectSuccess: "✅ Стилі введено та застосовано",
                wrongPage: "❌ Це не сторінка Google My Maps"
            }
        }
    };

    // Current language
    let currentLang = 'en';

    // Check whether the URL belongs to Google My Maps
    function isGoogleMyMapsUrl(url) {
        if (!url) return false;

        try {
            const urlObj = new URL(url);
            const hostname = urlObj.hostname.toLowerCase();

            // Supported Google domains
            const supportedDomains = [
                'www.google.ca',
                'www.google.co.uk',
                'www.google.com',
                'www.google.com.tr',
                'www.google.com.ua',
                'www.google.de',
                'www.google.es',
                'www.google.fr',
                'www.google.it',
                'www.google.nl',
                'www.google.pl',
                'www.google.ru'
            ];

            // Match an exact supported domain or another Google country domain
            const isGoogleDomain = supportedDomains.includes(hostname) ||
                /^www\.google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(hostname);

            // Verify the Google My Maps path
            return isGoogleDomain && urlObj.pathname.startsWith('/maps/d/');
        } catch (e) {
            return false;
        }
    }

    // Initialize the language
    async function initLanguage() {
        try {
            // Read the saved language
            const result = await new Promise(resolve => {
                chrome.storage.local.get(['language'], resolve);
            });

            if (result.language && ['en', 'uk', 'ru'].includes(result.language)) {
                currentLang = result.language;
            } else {
                // English is the default
                currentLang = 'en';
                await new Promise(resolve => {
                    chrome.storage.local.set({ language: 'en' }, resolve);
                });
            }

            updateLanguageUI();
            applyTranslations();

            // Load page information after applying translations
            await loadPageInfo();

        } catch (error) {
            console.error('Language initialization error:', error);
            // Fall back to English if storage initialization fails
            currentLang = 'en';
            applyTranslations();
            loadPageInfo();
        }
    }

    // Update the language switcher UI
    function updateLanguageUI() {
        const buttons = document.querySelectorAll('.lang-btn');
        const switcher = document.querySelector('.lang-switcher');

        buttons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === currentLang);
        });

        if (switcher) {
            switcher.setAttribute('data-lang', currentLang);
        }
    }

    // Apply translations
    function applyTranslations() {
        const t = translations[currentLang];

        // Update text
        document.querySelector('h3').textContent = t.title;
        pageInfo.textContent = t.loading;
        featuresTitle.textContent = t.featuresTitle;
        refreshText.textContent = t.refreshText;
        brandingSettingTitle.textContent = t.brandingSettingTitle;
        brandingSettingNotice.textContent = t.brandingSettingNotice;

        // Rebuild the feature list without HTML injection
        featuresList.replaceChildren();
        t.features.forEach(([title, description]) => {
            const item = document.createElement('li');
            const strong = document.createElement('strong');
            strong.textContent = `${title} `;
            item.append(strong, document.createTextNode(description));
            featuresList.appendChild(item);
        });

        // Keep the GitHub link label stable across languages
        if (githubLink) {
            githubLink.textContent = currentLang === 'en' ? 'GitHub' : 'GitHub';
        }
    }

    // Handle language switching
    langButtons.forEach(btn => {
        btn.addEventListener('click', async function () {
            const newLang = this.dataset.lang;
            if (newLang !== currentLang) {
                currentLang = newLang;

                // Save the language
                await new Promise(resolve => {
                    chrome.storage.local.set({ language: currentLang }, resolve);
                });

                updateLanguageUI();
                applyTranslations();

                // Refresh page information after a language change
                await loadPageInfo();
            }
        });
    });

    chrome.storage.local.get({ customBrandingEnabled: false }, result => {
        if (chrome.runtime.lastError) {
            console.error('Visual customization preference load failed:', chrome.runtime.lastError.message);
            return;
        }
        customBrandingToggle.checked = result.customBrandingEnabled === true;
    });

    customBrandingToggle.addEventListener('change', function () {
        const enabled = customBrandingToggle.checked;
        chrome.storage.local.set({ customBrandingEnabled: enabled }, () => {
            if (chrome.runtime.lastError) {
                customBrandingToggle.checked = !enabled;
                console.error('Visual customization preference save failed:', chrome.runtime.lastError.message);
                showStatus(translations[currentLang].brandingSaveError, 'error');
            }
        });
    });

    // Open the GitHub link in a separate tab
    if (githubLink) {
        githubLink.addEventListener('click', function (e) {
            // The target is already declared in HTML
            this.target = '_blank';
        });
    }

    refreshBtn.addEventListener('click', async function () {
        const t = translations[currentLang];
        let tabs;
        try {
            tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        } catch (error) {
            console.error('Active tab lookup failed:', error);
            showStatus(t.statusMessages.noTab, 'error');
            return;
        }

        if (!tabs || !tabs[0]) {
            showStatus(t.statusMessages.noTab, 'error');
            return;
        }

        const currentUrl = tabs[0].url;

        // Verify that this is a Google My Maps page
        if (!isGoogleMyMapsUrl(currentUrl)) {
            showStatus(t.statusMessages.wrongPage, 'error');
            pageInfo.textContent = t.notMyMaps;
            return;
        }

        try {
            // Try the existing content script first
            const response = await chrome.tabs.sendMessage(tabs[0].id, {
                action: "applyStyles"
            });

            if (response && response.success) {
                // Use a translated success message
                const successMessage = t.statusMessages.contentSuccess;
                showStatus(`✅ ${successMessage}`, 'success');
                await loadPageInfo();
            } else {
                showStatus(t.statusMessages.error, 'error');
            }

        } catch (error) {
            // If the content script is missing, inject it explicitly
            // Recheck the URL before injection
            if (!isGoogleMyMapsUrl(currentUrl)) {
                showStatus(t.statusMessages.wrongPage, 'error');
                return;
            }

            try {
                // Inject the styles and script
                await injectStylesAndScript(tabs[0].id);
                showStatus(t.statusMessages.injectSuccess, 'success');
                await loadPageInfo();
            } catch (injectError) {
                console.error('Injection error:', injectError);
                showStatus(t.statusMessages.error, 'error');
            }
        }
    });

    async function injectStylesAndScript(tabId) {
        // Inject CSS
        await chrome.scripting.insertCSS({
            target: { tabId: tabId },
            files: ['styles.css']
        });

        // Inject JavaScript
        await chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: ['content.js']
        });

        // Allow the injected script time to initialize
        await new Promise(resolve => setTimeout(resolve, 500));

        // Ask the injected script to apply styles
        return chrome.tabs.sendMessage(tabId, { action: "applyStyles" });
    }

    async function loadPageInfo() {
        const t = translations[currentLang];
        let tabs;
        try {
            tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        } catch (error) {
            pageInfo.textContent = t.unknownPage;
            return;
        }

        if (!tabs || !tabs[0]) {
            pageInfo.textContent = t.unknownPage;
            return;
        }

        const currentUrl = tabs[0].url;

        // Verify that this is a Google My Maps page
        if (!isGoogleMyMapsUrl(currentUrl)) {
            pageInfo.textContent = t.notMyMaps;
            return;
        }

        try {
            const response = await chrome.tabs.sendMessage(tabs[0].id, {
                action: "getPageInfo"
            });

            if (response) {
                const pageTypeText = t.pageTypes[response.pageType] || 'unknown';
                if (currentLang === 'en') {
                    pageInfo.textContent = `Current page: ${pageTypeText}`;
                } else if (currentLang === 'uk') {
                    pageInfo.textContent = `Поточна сторінка: ${pageTypeText}`;
                } else {
                    pageInfo.textContent = `Текущая страница: ${pageTypeText}`;
                }
            } else {
                pageInfo.textContent = t.unknownPage;
            }
        } catch (error) {
            pageInfo.textContent = t.notActivated;
        }
    }

    function showStatus(message, type = 'success') {
        if (!status) return;

        if (statusHideTimeout) {
            clearTimeout(statusHideTimeout);
        }
        status.textContent = message;
        status.className = `status show ${type === 'error' ? 'error' : ''}`;

        statusHideTimeout = setTimeout(() => {
            status.classList.remove('show');
            statusHideTimeout = null;
        }, 3000);
    }

    // Initialize the language when the popup opens
    initLanguage();
});