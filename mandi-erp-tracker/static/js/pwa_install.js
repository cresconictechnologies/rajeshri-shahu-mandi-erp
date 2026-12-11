/**
 * Rajarshi Shahu Trading — OS-Aware Progressive Web App (PWA) Installer
 * Detects iOS (Safari/Chrome), Android (Chrome/Edge/Samsung), and Windows/macOS Desktop
 * to provide native 1-click install prompts or exact OS-specific installation guides.
 */
(function () {
    'use strict';

    let deferredPrompt = null;

    function detectPlatform() {
        const ua = navigator.userAgent || navigator.vendor || window.opera || '';
        const platform = navigator.platform || '';

        const isIOS = /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        const isAndroid = /Android/i.test(ua);
        const isWindows = /Win/i.test(ua) && !isIOS && !isAndroid;
        const isMac = /Mac/i.test(ua) && !isIOS;
        const isMobile = isIOS || isAndroid;

        const isEdge = /Edg|EdgA|EdgiOS/i.test(ua);
        const isSamsung = /SamsungBrowser/i.test(ua);
        const isOpera = /OPR|Opera/i.test(ua);
        const isFirefox = /Firefox|FxiOS/i.test(ua);
        const isChrome = (/Chrome|CriOS/i.test(ua)) && !isEdge && !isSamsung && !isOpera;
        const isSafari = /Safari/i.test(ua) && !isChrome && !isEdge && !isSamsung && !isOpera && !isFirefox;

        let osKey = 'desktop';
        let osLabel = 'Windows / Desktop';
        let osIcon = '💻';
        if (isIOS) {
            osKey = 'ios';
            osLabel = /iPad/.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'iPadOS' : 'iOS (iPhone)';
            osIcon = '📱';
        } else if (isAndroid) {
            osKey = 'android';
            osLabel = 'Android';
            osIcon = '📲';
        } else if (isMac) {
            osKey = 'desktop';
            osLabel = 'macOS';
            osIcon = '💻';
        }

        const isStandalone =
            (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
            window.navigator.standalone === true ||
            (document.referrer && document.referrer.startsWith('android-app://'));

        return {
            isIOS,
            isAndroid,
            isWindows,
            isMac,
            isMobile,
            isEdge,
            isChrome,
            isSafari,
            isSamsung,
            isFirefox,
            osKey,
            osLabel,
            osIcon,
            isStandalone
        };
    }

    function ensureModalExists() {
        if (document.getElementById('mandiPwaHelpModal')) return;

        const info = detectPlatform();
        const modal = document.createElement('div');
        modal.id = 'mandiPwaHelpModal';
        modal.style.cssText = 'display:none; position:fixed; inset:0; width:100%; height:100%; background:rgba(15,23,42,0.65); backdrop-filter:blur(3px); z-index:999999; align-items:center; justify-content:center; padding:16px; box-sizing:border-box; font-family:Inter,system-ui,-apple-system,sans-serif;';

        modal.innerHTML = `
            <div style="background:#ffffff; border-radius:16px; max-width:460px; width:100%; padding:22px; box-shadow:0 24px 48px rgba(0,0,0,0.28); position:relative; max-height:90vh; overflow-y:auto;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:12px; margin-bottom:14px;">
                    <div style="font-size:16px; font-weight:800; color:#0f172a; display:flex; align-items:center; gap:8px;">
                        <span id="mandiPwaModalIcon">${info.osIcon}</span>
                        <span id="mandiPwaModalTitle">Install Rajarshi ERP App</span>
                    </div>
                    <button type="button" id="mandiPwaModalClose" aria-label="Close" style="background:#f1f5f9; border:none; width:30px; height:30px; border-radius:8px; font-size:16px; cursor:pointer; color:#475569; display:flex; align-items:center; justify-content:center;">✕</button>
                </div>

                <div style="display:flex; align-items:center; justify-content:space-between; background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:8px 12px; margin-bottom:14px; font-size:12px; color:#334155;">
                    <span>Detected Device: <strong style="color:#0f172a;">${info.osLabel}</strong></span>
                    <span style="background:#dcfce7; color:#166534; font-weight:700; font-size:10.5px; padding:2px 8px; border-radius:999px;">PWA Ready</span>
                </div>

                <div style="display:flex; gap:6px; margin-bottom:14px;">
                    <button type="button" data-pwa-tab="ios" style="flex:1; padding:7px 8px; border-radius:8px; border:1px solid #cbd5e1; background:#ffffff; font-size:12px; font-weight:700; cursor:pointer; color:#334155;">📱 iPhone / iPad</button>
                    <button type="button" data-pwa-tab="android" style="flex:1; padding:7px 8px; border-radius:8px; border:1px solid #cbd5e1; background:#ffffff; font-size:12px; font-weight:700; cursor:pointer; color:#334155;">📲 Android</button>
                    <button type="button" data-pwa-tab="desktop" style="flex:1; padding:7px 8px; border-radius:8px; border:1px solid #cbd5e1; background:#ffffff; font-size:12px; font-weight:700; cursor:pointer; color:#334155;">💻 Windows / Mac</button>
                </div>

                <div id="mandiPwaTabIos" style="display:none;">
                    ${info.isIOS && !info.isSafari ? `
                    <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:10px; padding:10px 12px; margin-bottom:12px; font-size:12px; color:#92400e;">
                        <strong>Tip for iOS Browser:</strong> If "Add to Home Screen" is not in your Share menu, copy this link and open it in <strong>Safari</strong>.
                        <div style="margin-top:8px;">
                            <button type="button" id="mandiPwaCopyUrlBtn" style="padding:5px 10px; background:#0f172a; color:#ffffff; border:none; border-radius:6px; font-size:11.5px; font-weight:700; cursor:pointer;">📋 Copy Page Link</button>
                        </div>
                    </div>` : ''}
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; font-size:12.5px; color:#1e293b; line-height:1.6;">
                        <strong style="display:block; margin-bottom:6px; color:#0284c7;">🍏 Safari on iPhone / iPad:</strong>
                        1. Tap the <strong>Share icon (⎙ / square with ↑ arrow)</strong> at the bottom or top of Safari.<br>
                        2. Scroll down and tap <strong>"Add to Home Screen" (➕)</strong>.<br>
                        3. Tap <strong>"Add"</strong> in the top-right corner to install <strong>Rajarshi ERP</strong> on your Home Screen.
                    </div>
                </div>

                <div id="mandiPwaTabAndroid" style="display:none;">
                    <div id="mandiPwaAndroidNativeBox" style="display:none; background:#eff6ff; border:1px solid #bfdbfe; border-radius:10px; padding:12px 14px; margin-bottom:12px; text-align:center;">
                        <div style="font-size:12.5px; color:#1e3a8a; font-weight:700; margin-bottom:8px;">One-tap Android installation is ready!</div>
                        <button type="button" id="mandiPwaModalNativeBtn" style="padding:9px 16px; background:#2563eb; color:#ffffff; border:none; border-radius:8px; font-weight:800; font-size:13px; cursor:pointer;">📲 Install Android App Now</button>
                    </div>
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; margin-bottom:10px; font-size:12.5px; color:#1e293b; line-height:1.6;">
                        <strong style="display:block; margin-bottom:4px; color:#16a34a;">🤖 Chrome / Edge / Brave on Android:</strong>
                        1. Tap the <strong>Menu icon (⋮)</strong> in the top-right corner.<br>
                        2. Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.<br>
                        3. Tap <strong>"Install"</strong> to add <strong>Rajarshi ERP</strong> to your phone.
                    </div>
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:10px 14px; font-size:12px; color:#334155; line-height:1.5;">
                        <strong>Samsung Internet:</strong> Tap Menu (<strong>☰</strong>) → <strong>"Add page to"</strong> → <strong>"Home screen"</strong>.
                    </div>
                </div>

                <div id="mandiPwaTabDesktop" style="display:none;">
                    <div id="mandiPwaDesktopNativeBox" style="display:none; background:#eff6ff; border:1px solid #bfdbfe; border-radius:10px; padding:12px 14px; margin-bottom:12px; text-align:center;">
                        <div style="font-size:12.5px; color:#1e3a8a; font-weight:700; margin-bottom:8px;">One-click Desktop installation is ready!</div>
                        <button type="button" id="mandiPwaModalDesktopNativeBtn" style="padding:9px 16px; background:#2563eb; color:#ffffff; border:none; border-radius:8px; font-weight:800; font-size:13px; cursor:pointer;">💻 Install Desktop App Now</button>
                    </div>
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; margin-bottom:10px; font-size:12.5px; color:#1e293b; line-height:1.55;">
                        <strong style="display:block; margin-bottom:4px; color:#2563eb;">🌐 Google Chrome / Brave (Windows & Mac):</strong>
                        Click the <strong>Install icon (⊕)</strong> on the right of the address bar, or Menu (⋮) → <strong>"Install Rajarshi Shahu Trading..."</strong>
                    </div>
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px 14px; font-size:12.5px; color:#1e293b; line-height:1.55;">
                        <strong style="display:block; margin-bottom:4px; color:#0284c7;">🌐 Microsoft Edge / Mac Safari:</strong>
                        In Edge: Address bar <strong>App icon (⊞)</strong> or Menu (⋯) → <strong>Apps</strong> → <strong>"Install this site as an app"</strong>.<br>
                        In Mac Safari: <strong>File</strong> → <strong>"Add to Dock..."</strong>
                    </div>
                </div>

                <div style="display:flex; justify-content:flex-end; margin-top:16px;">
                    <button type="button" id="mandiPwaModalDone" style="padding:8px 18px; background:#0f172a; color:#ffffff; border:none; border-radius:8px; font-weight:700; font-size:13px; cursor:pointer;">Got it</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const closeModal = () => { modal.style.display = 'none'; };
        document.getElementById('mandiPwaModalClose').addEventListener('click', closeModal);
        document.getElementById('mandiPwaModalDone').addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        const copyBtn = document.getElementById('mandiPwaCopyUrlBtn');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(window.location.href).then(() => {
                        copyBtn.innerText = '✅ Link Copied! Paste in Safari';
                    });
                }
            });
        }

        const triggerNative = () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                deferredPrompt.userChoice.then(() => {
                    deferredPrompt = null;
                    closeModal();
                    refreshInstallUI();
                });
            }
        };
        const androidNativeBtn = document.getElementById('mandiPwaModalNativeBtn');
        if (androidNativeBtn) androidNativeBtn.addEventListener('click', triggerNative);
        const desktopNativeBtn = document.getElementById('mandiPwaModalDesktopNativeBtn');
        if (desktopNativeBtn) desktopNativeBtn.addEventListener('click', triggerNative);

        modal.querySelectorAll('[data-pwa-tab]').forEach((tabBtn) => {
            tabBtn.addEventListener('click', () => selectModalTab(tabBtn.getAttribute('data-pwa-tab')));
        });

        selectModalTab(info.osKey);
    }

    function selectModalTab(key) {
        const tabs = {
            ios: document.getElementById('mandiPwaTabIos'),
            android: document.getElementById('mandiPwaTabAndroid'),
            desktop: document.getElementById('mandiPwaTabDesktop')
        };
        Object.keys(tabs).forEach((k) => {
            if (tabs[k]) tabs[k].style.display = (k === key) ? 'block' : 'none';
        });
        const modal = document.getElementById('mandiPwaHelpModal');
        if (modal) {
            modal.querySelectorAll('[data-pwa-tab]').forEach((btn) => {
                const active = btn.getAttribute('data-pwa-tab') === key;
                btn.style.background = active ? '#0f172a' : '#ffffff';
                btn.style.color = active ? '#ffffff' : '#334155';
                btn.style.borderColor = active ? '#0f172a' : '#cbd5e1';
            });
        }
        const androidBox = document.getElementById('mandiPwaAndroidNativeBox');
        if (androidBox) androidBox.style.display = deferredPrompt ? 'block' : 'none';
        const desktopBox = document.getElementById('mandiPwaDesktopNativeBox');
        if (desktopBox) desktopBox.style.display = deferredPrompt ? 'block' : 'none';
    }

    function showHelpModal(tabOverride) {
        ensureModalExists();
        const info = detectPlatform();
        selectModalTab(tabOverride || info.osKey);
        const modal = document.getElementById('mandiPwaHelpModal');
        if (modal) modal.style.display = 'flex';
    }

    function promptInstall() {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((result) => {
                if (result && result.outcome === 'accepted') {
                    console.log('Rajarshi ERP PWA installation accepted');
                }
                deferredPrompt = null;
                refreshInstallUI();
            });
        } else {
            showHelpModal();
        }
    }

    function refreshInstallUI() {
        const info = detectPlatform();

        // 1. Update Login page banner (#pwaInstallBanner)
        const loginBanner = document.getElementById('pwaInstallBanner');
        if (loginBanner) {
            if (info.isStandalone) {
                loginBanner.innerHTML = '<div style="display:flex; align-items:center; gap:8px;"><span style="font-size:20px;">✅</span><span style="font-size:12.5px; font-weight:800; color:#059669;">Running as Installed ' + info.osLabel + ' App</span></div>';
                loginBanner.style.background = '#f0fdf4';
                loginBanner.style.borderColor = '#86efac';
            } else {
                const titleEl = document.getElementById('pwaBannerTitle');
                const descEl = document.getElementById('pwaBannerDesc');
                const iconEl = loginBanner.querySelector('span');
                const labelEl = document.getElementById('btnInstallPwaLabel');
                const btnEl = document.getElementById('btnInstallPwa');

                if (iconEl) iconEl.innerText = info.osIcon;
                if (info.isIOS) {
                    if (titleEl) titleEl.innerText = 'Install iPhone / iPad App';
                    if (descEl) descEl.innerText = 'Add to Home Screen for 1-tap full-screen ERP access';
                    if (labelEl) labelEl.innerText = 'Install on iOS';
                } else if (info.isAndroid) {
                    if (titleEl) titleEl.innerText = 'Install Android ERP App';
                    if (descEl) descEl.innerText = 'Install on your phone or tablet for 1-tap access';
                    if (labelEl) labelEl.innerText = deferredPrompt ? 'Install App' : 'Install Android';
                } else {
                    if (titleEl) titleEl.innerText = 'Install Desktop ERP App';
                    if (descEl) descEl.innerText = 'Download & pin to computer taskbar for 1-click access';
                    if (labelEl) labelEl.innerText = 'Install App';
                }
                if (btnEl && deferredPrompt) {
                    btnEl.style.background = '#2563eb';
                }
            }
        }

        // 2. Update Portal header button (#btnInstallPwaPortal)
        const portalBtn = document.getElementById('btnInstallPwaPortal');
        if (portalBtn) {
            if (info.isStandalone) {
                portalBtn.innerHTML = '<span>✅</span> Installed App';
                portalBtn.style.background = '#ecfdf5';
                portalBtn.style.color = '#065f46';
                portalBtn.style.borderColor = '#a7f3d0';
            } else {
                const lbl = document.getElementById('portalInstallBtnText');
                if (lbl) {
                    lbl.innerText = info.isIOS ? 'Install iOS App' : (info.isAndroid ? 'Install Android' : 'Install App');
                }
                if (deferredPrompt) {
                    portalBtn.style.display = 'inline-flex';
                    portalBtn.style.background = '#2563eb';
                    portalBtn.style.color = '#ffffff';
                    portalBtn.style.borderColor = '#1d4ed8';
                }
            }
        }

        // 3. Update App / Inspector install banner (#pwaBanner / #btnPwaInstall)
        const appBanner = document.getElementById('pwaBanner');
        const appBtn = document.getElementById('btnPwaInstall');
        if (appBanner && info.isStandalone) {
            appBanner.style.display = 'none';
        } else if (appBanner && info.isIOS) {
            appBanner.style.display = 'flex';
        }
        if (appBtn && !info.isStandalone && info.isIOS) {
            appBtn.classList.remove('hidden');
        }

        // 4. Inject subtle floating install pill on pages without any install button (e.g. /admin, /accounts)
        const hasNativeTrigger = !!(loginBanner || portalBtn || appBtn);
        if (!hasNativeTrigger && !info.isStandalone && !sessionStorage.getItem('mandi_pwa_pill_dismissed')) {
            let pill = document.getElementById('mandiPwaFloatingPill');
            if (!pill) {
                pill = document.createElement('div');
                pill.id = 'mandiPwaFloatingPill';
                pill.style.cssText = 'position:fixed; bottom:16px; right:16px; z-index:99990; display:inline-flex; align-items:center; gap:6px; background:#0f172a; color:#ffffff; border:1px solid #334155; border-radius:999px; padding:6px 10px 6px 14px; box-shadow:0 8px 24px rgba(15,23,42,0.28); font-family:Inter,system-ui,sans-serif; font-size:12px; font-weight:700;';
                const actionBtn = document.createElement('button');
                actionBtn.type = 'button';
                actionBtn.id = 'mandiPwaFloatingBtn';
                actionBtn.style.cssText = 'background:none; border:none; color:#ffffff; font-size:12px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:0;';
                actionBtn.addEventListener('click', promptInstall);

                const dismissBtn = document.createElement('button');
                dismissBtn.type = 'button';
                dismissBtn.setAttribute('aria-label', 'Dismiss install prompt');
                dismissBtn.innerText = '✕';
                dismissBtn.style.cssText = 'background:rgba(255,255,255,0.14); border:none; color:#cbd5e1; width:20px; height:20px; border-radius:50%; font-size:11px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; margin-left:2px;';
                dismissBtn.addEventListener('click', () => {
                    sessionStorage.setItem('mandi_pwa_pill_dismissed', '1');
                    pill.remove();
                });

                pill.appendChild(actionBtn);
                pill.appendChild(dismissBtn);
                document.body.appendChild(pill);
            }
            const btnText = info.isIOS ? '📱 Install iOS App' : (info.isAndroid ? '📲 Install Android App' : '💻 Install App');
            const fBtn = document.getElementById('mandiPwaFloatingBtn');
            if (fBtn) fBtn.innerText = btnText;
            if (deferredPrompt) {
                pill.style.background = '#2563eb';
                pill.style.borderColor = '#1d4ed8';
            }
        }
    }

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        refreshInstallUI();
    });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        const pill = document.getElementById('mandiPwaFloatingPill');
        if (pill) pill.remove();
        refreshInstallUI();
    });

    // Global exports for existing onclick handlers
    window.MandiPWA = {
        detectPlatform,
        promptInstall,
        showHelpModal
    };
    window.handlePwaInstallClick = promptInstall;
    window.promptPwaInstall = promptInstall;

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js').catch((err) => {
                console.warn('SW register notice:', err);
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', refreshInstallUI);
    } else {
        refreshInstallUI();
    }
})();
