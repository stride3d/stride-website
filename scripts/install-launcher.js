/* install-launcher.js
 * The install card of the download page (_includes/install-launcher.html): selects the tab of the visitor's OS, makes the
 * arm64 installer the main button on Windows on Arm, and copies the commands.
 * Fails silently: without it, the Windows tab and the x64 installer show, and the commands can still be selected.
 */
(() => {
    'use strict';

    const card = document.getElementById('install-launcher');

    if (!card) return;

    function detectOs() {
        const platform = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '').toLowerCase();

        if (/mac/.test(platform)) return 'macos';
        if (/linux|x11|cros/.test(platform) && !/android/.test(navigator.userAgent.toLowerCase())) return 'linux';

        return 'windows';
    }

    function showTab(os) {
        const tab = card.querySelector(`[data-os="${os}"]`);

        if (!tab || os === 'windows') return;

        // bootstrap.bundle.min.js loads after the page content
        const show = () => window.bootstrap?.Tab.getOrCreateInstance(tab).show();

        if (window.bootstrap) show(); else window.addEventListener('DOMContentLoaded', show);
    }

    // Only Chromium browsers tell the CPU architecture; the others keep x64 as the main button
    async function preferArm64() {
        try {
            const values = await navigator.userAgentData?.getHighEntropyValues(['architecture']);

            if (values?.architecture !== 'arm') return;

            const primary = card.querySelector('[data-arch-primary]');
            const other = card.querySelector('[data-arch-other]');
            const x64 = primary.href;

            primary.href = other.href;
            other.href = x64;
            other.textContent = 'Download the x64 installer';
            card.querySelector('[data-arch-other-text]').textContent = 'Not on Windows on Arm?';
            card.querySelector('[data-arch-label]').textContent = card.querySelector('[data-arch-label]').textContent.replace('x64', 'arm64');
        } catch (error) {
            console.warn('install-launcher: no architecture', error);
        }
    }

    // On the whole page: the Stride CLI card (_includes/install-cli.html) has commands too
    document.addEventListener('click', async (event) => {
        const button = event.target.closest('[data-copy]');

        if (!button) return;

        const icon = button.querySelector('i');

        try {
            await navigator.clipboard.writeText(button.dataset.copy);
            icon.className = 'fa-solid fa-check';
            button.title = 'Copied';
        } catch (error) {
            console.warn('install-launcher: copy failed', error);
            return;
        }

        setTimeout(() => {
            icon.className = 'fa-regular fa-copy';
            button.title = 'Copy';
        }, 1500);
    });

    const os = detectOs();

    showTab(os);

    if (os === 'windows') preferArm64();
})();
