// content.js - My Maps Modern Design

// ===== CONFIGURATION =====
const CONFIG = {
    checkboxes: {
        borderColor: '#1d458540',
        checkedColor: '#1d458540'
    },
    timing: {
        initialDelay: 2000,
        recheckDelay: 3000,
        sliderDelay: 100
    }
};
const sliderObservers = new WeakMap();

function syncCustomBranding(enabled) {
    const faviconId = 'my-maps-modern-design-favicon';
    const favicon = document.getElementById(faviconId);
    const watermarkStyleId = 'my-maps-modern-design-watermark-style';
    const watermarkStyle = document.getElementById(watermarkStyleId);

    if (!enabled) {
        globalThis.__myMapsFaviconObserver?.disconnect();
        globalThis.__myMapsFaviconObserver = null;
        document.querySelectorAll('link[data-mymaps-original-icon-rel]').forEach(link => {
            link.rel = link.dataset.mymapsOriginalIconRel;
            delete link.dataset.mymapsOriginalIconRel;
        });
        favicon?.remove();
        watermarkStyle?.remove();
        document.querySelectorAll("link[rel*='icon']").forEach(link => {
            if (link.href === chrome.runtime.getURL('icons/favicon.png')) link.remove();
        });
        return;
    }

    if (!document.head) return;

    const enforceCustomFavicon = () => {
        const currentIcons = document.querySelectorAll("link[rel*='icon']");
        currentIcons.forEach(link => {
            if (link.id !== faviconId) {
                if (!link.hasAttribute('data-mymaps-original-icon-rel')) {
                    link.dataset.mymapsOriginalIconRel = link.rel;
                }
                link.rel = 'alternate';
            }
        });

        const activeCustomFavicon = document.getElementById(faviconId);
        if (!activeCustomFavicon || activeCustomFavicon.parentNode !== document.head) {
            document.head.appendChild(activeCustomFavicon || customFavicon);
        }
    };

    const customFavicon = favicon || document.createElement('link');
    customFavicon.id = faviconId;
    customFavicon.rel = 'icon';
    customFavicon.type = 'image/png';
    customFavicon.href = chrome.runtime.getURL('icons/favicon.png');
    enforceCustomFavicon();

    if (!globalThis.__myMapsFaviconObserver) {
        globalThis.__myMapsFaviconObserver = new MutationObserver(() => {
            enforceCustomFavicon();
        });
        globalThis.__myMapsFaviconObserver.observe(document.head, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['rel', 'href']
        });
    }

    const style = watermarkStyle || document.createElement('style');
    style.id = watermarkStyleId;
    style.textContent = `
        #watermark,
        #map-renderer-container > div:last-child > div {
            background: url("${chrome.runtime.getURL('resources/GoogleMyMaps.png')}") left top / contain no-repeat !important;
        }
    `;
    if (!watermarkStyle) {
        document.head.appendChild(style);
    }
}

if (!globalThis.__myMapsBrandingPreferenceListener) {
    chrome.storage.local.get({ customBrandingEnabled: false }, result => {
        syncCustomBranding(result.customBrandingEnabled === true);
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName === 'local' && changes.customBrandingEnabled) {
            syncCustomBranding(changes.customBrandingEnabled.newValue === true);
        }
    });
    globalThis.__myMapsBrandingPreferenceListener = true;
}

// ===== DECORATIVE PATAKA IMAGE =====
function setPatakaLogo() {
    try {
        const pageType = getPageType();
        let style = document.getElementById('pataka-logo-style');
        if (!style) {
            style = document.createElement('style');
            style.id = 'pataka-logo-style';
            document.head.appendChild(style);
        }

        const patakaUrl = chrome.runtime.getURL('resources/pataka.png');
        const position = pageType === 'main'
            ? 'left: 20px; bottom: 20px;'
            : pageType === 'edit'
                ? 'right: 5px; bottom: 140px;'
                : 'right: 6px; bottom: 70px;';

        const css = `
            :root {
                --pataka-logo: url(${patakaUrl}) !important;
            }
            #pataka-logo-button {
                position: fixed;
                ${position}
                width: 48px;
                height: 48px;
                display: block;
                border: 0;
                border-radius: 50%;
                background: transparent var(--pataka-logo) center / contain no-repeat;
                cursor: pointer;
                z-index: 2147483647;
                text-decoration: none;
                transform: scale(1);
                transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
                            filter 0.25s ease;
                filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.16));
                outline: none;
                -webkit-tap-highlight-color: transparent;
            }
            #pataka-logo-button:hover,
            #pataka-logo-button:focus-visible {
                transform: scale(1.12);
                filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.24));
            }
            #pataka-logo-button.pataka-bubble {
                animation: pataka-bubble 0.55s cubic-bezier(0.22, 1, 0.36, 1);
            }
            @keyframes pataka-bubble {
                0% { transform: scale(1); }
                45% { transform: scale(1.28); }
                72% { transform: scale(0.94); }
                100% { transform: scale(1); }
            }
            @media (prefers-reduced-motion: reduce) {
                #pataka-logo-button {
                    transition: none;
                }
                #pataka-logo-button.pataka-bubble {
                    animation: none;
                }
            }
        `;

        style.textContent = css;

        let button = document.getElementById('pataka-logo-button');
        if (!button && document.body) {
            button = document.createElement('a');
            button.id = 'pataka-logo-button';
            button.href = 'https://t.me/patakyno';
            button.target = '_blank';
            button.rel = 'noopener noreferrer';
            button.setAttribute('aria-label', 'Open Patakyno on Telegram');
            button.title = 'Patakyno';
            button.addEventListener('click', (event) => {
                event.preventDefault();
                button.classList.remove('pataka-bubble');
                void button.offsetWidth;
                button.classList.add('pataka-bubble');
                button.addEventListener('animationend', () => {
                    button.classList.remove('pataka-bubble');
                }, { once: true });
                setTimeout(() => {
                    window.open(button.href, '_blank', 'noopener,noreferrer');
                }, 2000);
            });
            document.body.appendChild(button);
        }
        console.log(`Pataka applied for page: ${pageType}`);
    } catch (error) {
        console.warn('Failed to create Pataka:', error.message);
    }
}

// ===== UTILITIES =====
function getPageType() {
    const url = window.location.href;
    const path = window.location.pathname;

    // Home page: /maps/d/ or /maps/d/u/0/ and so on
    if (path === '/maps/d/' || path.match(/^\/maps\/d\/u\/\d+\/$/)) {
        return 'main';
    }

    if (url.includes('/viewer?') || url.includes('/viewer')) return 'viewer';
    if (url.includes('/edit?') || url.includes('/edit')) return 'edit';
    if (url.includes('/copy?') || url.includes('/copy')) return 'copy';
    return 'other';
}

function safeQuerySelector(selector) {
    try {
        return document.querySelectorAll(selector);
    } catch (e) {
        console.warn(`Invalid selector: ${selector}`, e.message);
        return [];
    }
}

// ===== CHECKBOX STYLING =====
function styleCheckboxesSafely() {
    try {
        const selectors = [
            '.HzV7m-pbTTYe-PGTmtf.N2RpBe',
            '.N2RpBe-HzV7m-Aql3ge',
            '.uVccjd.SMdMve-MPu53c',
            '.uVccjd.zSfaEd-MPu53c'
        ];

        selectors.forEach(selector => {
            const checkboxes = safeQuerySelector(selector);
            if (!checkboxes.length) return;

            checkboxes.forEach(checkbox => {
                if (!checkbox?.style) return;

                const isChecked = checkbox.getAttribute('aria-checked') === 'true' ||
                    checkbox.classList.contains('N2RpBe-HzV7m-Aql3ge');

                checkbox.style.borderColor = isChecked ?
                    CONFIG.checkboxes.checkedColor :
                    CONFIG.checkboxes.borderColor;
                checkbox.style.transition = 'border-color 0.2s ease';

                const innerCheck = checkbox.querySelector('.PkgjBf');
                if (innerCheck?.style) {
                    innerCheck.style.backgroundColor = isChecked ?
                        CONFIG.checkboxes.checkedColor : 'transparent';
                    innerCheck.style.transition = 'background-color 0.2s ease';
                }
            });
        });
    } catch (error) {
        console.warn('Checkbox styling error:', error.message);
    }
}

// ===== IMPROVED SLIDERS =====
function createSliderProgressBar(slider) {
    const track = slider.querySelector('.VIpgJd-SxecR-skjTt');
    if (!track) return null;

    // Remove the existing progress bar
    const oldBar = track.querySelector('.pataka-slider-progress');
    if (oldBar) oldBar.remove();

    const progressBar = document.createElement('div');
    progressBar.className = 'pataka-slider-progress';
    progressBar.style.cssText = `
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        background: linear-gradient(90deg, #848484ff, #5f5f5fff);
        border-radius: 2px;
        transition: width 0.15s ease;
        z-index: 1;
    `;
    track.appendChild(progressBar);

    return progressBar;
}

function createSliderValueDisplay(handle, value, unit = '%') {
    const oldDisplay = handle.querySelector('.pataka-slider-value');
    if (oldDisplay) oldDisplay.remove();

    const valueDisplay = document.createElement('div');
    valueDisplay.className = 'pataka-slider-value';
    valueDisplay.textContent = `${value} ${unit}`;
    valueDisplay.style.cssText = `
        position: absolute;
        top: -24px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(32, 33, 36, 0.95);
        color: white;
        padding: 3px 6px;
        border-radius: 3px;
        font-size: 10px;
        font-weight: 500;
        font-family: system-ui, -apple-system, sans-serif;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.1s linear;
        z-index: 1000;
        white-space: nowrap;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
        min-width: 36px;
        text-align: center;
        backdrop-filter: blur(4px);
    `;
    handle.appendChild(valueDisplay);

    return valueDisplay;
}

function setupSliderPointerHandlers() {
    if (globalThis.__myMapsSliderPointerHandlers) return;

    const releaseSlider = () => {
        document.querySelectorAll('.pataka-dragging').forEach(slider => {
            slider.classList.remove('pataka-dragging');
            const handle = slider.querySelector('.VIpgJd-SxecR-PFprWc');
            const display = handle?.querySelector('.pataka-slider-value');
            if (display) {
                display.classList.remove('pataka-dragging-active');
                setTimeout(() => {
                    if (!slider.classList.contains('pataka-dragging') &&
                        !handle.matches(':hover')) {
                        display.style.opacity = '0';
                    }
                }, 1000);
            }
        });
    };

    document.addEventListener('mouseup', releaseSlider);
    document.addEventListener('touchend', releaseSlider, { passive: true });
    document.addEventListener('pointercancel', releaseSlider, { passive: true });
    globalThis.__myMapsSliderPointerHandlers = true;
}

function enhanceSlidersWithProgress() {
    try {
        const sliders = safeQuerySelector('.VIpgJd-SxecR:not(.pataka-enhanced)');
        if (!sliders.length) return;

        sliders.forEach(slider => {
            try {
                slider.classList.add('pataka-enhanced');

                const currentValue = Number.parseInt(slider.getAttribute('aria-valuenow') || '0', 10);
                const maxValue = Number.parseInt(slider.getAttribute('aria-valuemax') || '100', 10);
                const minValue = Number.parseInt(slider.getAttribute('aria-valuemin') || '0', 10);

                const progress = maxValue > minValue ?
                    ((currentValue - minValue) / (maxValue - minValue)) * 100 : 0;

                slider.style.setProperty('--slider-progress', `${progress}%`);

                // Create the progress bar
                const progressBar = createSliderProgressBar(slider);
                if (progressBar) {
                    progressBar.style.width = `${progress}%`;
                }

                // Update the value displayed on the handle
                const handle = slider.querySelector('.VIpgJd-SxecR-PFprWc');
                if (handle) {
                    handle.style.left = `${progress}%`;

                    // Determine the value unit
                    let unit = '%';
                    if (slider.id === 'stylepopup-borderwidth' || slider.id === 'stylepopup-linewidth') {
                        const pixels = currentValue / (slider.id === 'stylepopup-borderwidth' ? 100 : 1000);
                        unit = 'px';
                        createSliderValueDisplay(handle, Math.round(pixels), unit);
                    } else {
                        createSliderValueDisplay(handle, currentValue, unit);
                    }

                    // Add handlers that show the value
                    handle.addEventListener('mouseenter', () => {
                        const display = handle.querySelector('.pataka-slider-value');
                        if (display) display.style.opacity = '1';
                    });

                    handle.addEventListener('mouseleave', () => {
                        const display = handle.querySelector('.pataka-slider-value');
                        if (display) {
                            // If the handle is moving, keep the value visible
                            if (!slider.classList.contains('pataka-dragging')) {
                                display.style.opacity = '0';
                            }
                        }
                    });

                    // Dragging: keep the value visible while moving
                    handle.addEventListener('mousedown', () => {
                        slider.classList.add('pataka-dragging');
                        const display = handle.querySelector('.pataka-slider-value');
                        if (display) {
                            display.style.opacity = '1';
                            display.classList.add('pataka-dragging-active');
                        }
                    });

                    // Touch-device support
                    handle.addEventListener('touchstart', () => {
                        slider.classList.add('pataka-dragging');
                        const display = handle.querySelector('.pataka-slider-value');
                        if (display) {
                            display.style.opacity = '1';
                            display.classList.add('pataka-dragging-active');
                        }
                    }, { passive: true });
                }

                // Observe changes to the slider value
                sliderObservers.get(slider)?.disconnect();
                const observer = new MutationObserver((mutations) => {
                    mutations.forEach((mutation) => {
                        if (mutation.attributeName === 'aria-valuenow') {
                            const newValue = Number.parseInt(slider.getAttribute('aria-valuenow'), 10);
                            if (!Number.isFinite(newValue)) return;
                            const newProgress = maxValue > minValue ?
                                ((newValue - minValue) / (maxValue - minValue)) * 100 : 0;

                            slider.style.setProperty('--slider-progress', `${newProgress}%`);

                            if (progressBar) progressBar.style.width = `${newProgress}%`;
                            if (handle) handle.style.left = `${newProgress}%`;

                            // Update the displayed value
                            const valueDisplay = handle?.querySelector('.pataka-slider-value');
                            if (valueDisplay) {
                                if (slider.id === 'stylepopup-borderwidth' || slider.id === 'stylepopup-linewidth') {
                                    const pixels = newValue / (slider.id === 'stylepopup-borderwidth' ? 100 : 1000);
                                    valueDisplay.textContent = `${Math.round(pixels)} px`;
                                } else {
                                    valueDisplay.textContent = `${newValue}%`;
                                }

                                // Show the value for 1.5 seconds after a change
                                if (!slider.classList.contains('pataka-dragging')) {
                                    valueDisplay.style.opacity = '1';
                                    clearTimeout(valueDisplay._hideTimeout);

                                    valueDisplay._hideTimeout = setTimeout(() => {
                                        if (!slider.classList.contains('pataka-dragging') &&
                                            !handle.matches(':hover')) {
                                            valueDisplay.style.opacity = '0';
                                        }
                                    }, 1500);
                                }
                            }
                        }
                    });
                });

                observer.observe(slider, {
                    attributes: true,
                    attributeFilter: ['aria-valuenow']
                });
                sliderObservers.set(slider, observer);

            } catch (sliderError) {
                console.warn('Slider improvement error:', sliderError.message);
            }
        });
    } catch (error) {
        console.warn('Error in enhanceSlidersWithProgress:', error.message);
    }
}

// ===== APPLY ALL STYLES =====
function applyAllStyles() {
    styleCheckboxesSafely();
    enhanceSlidersWithProgress();
}

// ===== DOM CHANGE OBSERVER =====
function createDOMObserver() {
    try {
        if (!document.body) return null;
        if (globalThis.__myMapsDOMObserver) {
            globalThis.__myMapsDOMObserver.disconnect();
        }
        let timeoutId;

        const observer = new MutationObserver(() => {
            const targetSelectors = [
                '.HzV7m-pbTTYe-PGTmtf',
                '.VIpgJd-SxecR'
            ];

            const hasChanges = targetSelectors.some(selector =>
                document.querySelector(selector)
            );

            if (hasChanges) {
                // Debounce frequent DOM changes
                clearTimeout(timeoutId);
                timeoutId = setTimeout(applyAllStyles, 300);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        globalThis.__myMapsDOMObserver = observer;

        return observer;
    } catch (error) {
        console.warn('Failed to create DOM observer:', error.message);
        return null;
    }
}

// ===== INITIALIZATION =====
function initialize() {
    try {
        const pageType = getPageType();
        console.log(`🚀 My Maps Modern Design launched (${pageType})`);

        setupSliderPointerHandlers();
        setPatakaLogo();
        applyAllStyles();
        createDOMObserver();

        setTimeout(applyAllStyles, CONFIG.timing.initialDelay);
        setTimeout(() => {
            enhanceSlidersWithProgress();
            styleCheckboxesSafely();
        }, CONFIG.timing.recheckDelay);

    } catch (error) {
        console.error('❌ Initialization error:', error);
    }
}

// ===== MESSAGE HANDLER =====
function setupMessageHandlers() {
    try {
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            try {
                if (request.action === "applyStyles") {
                    applyAllStyles();
                    sendResponse({
                        success: true,
                        pageType: getPageType(),
                        message: `Styles applied for the ${getPageType()} page`
                    });
                } else if (request.action === "getPageInfo") {
                    sendResponse({
                        pageType: getPageType(),
                        url: window.location.href
                    });
                }
            } catch (error) {
                console.warn('Message processing error:', error.message);
                sendResponse({ success: false, error: error.message });
            }
            return true;
        });
    } catch (error) {
        console.warn('Failed to configure message handlers:', error.message);
    }
}

// ===== MAIN ENTRY POINT =====
(function main() {
    if (globalThis.__myMapsModernDesignLoaded) {
        return;
    }
    globalThis.__myMapsModernDesignLoaded = true;

    // Wait for the DOM to load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initialize();
            setupMessageHandlers();
        });
    } else {
        initialize();
        setupMessageHandlers();
    }

    // Ignore image errors from Google-owned UI assets
    document.addEventListener('error', (e) => {
        if (e.target.tagName === 'IMG') {
            e.preventDefault();
        }
    }, true);
})();