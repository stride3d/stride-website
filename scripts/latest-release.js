/* latest-release.js
 * Refresh the line of the latest Stride versions, in an element with id="stride-version", from NuGet: the build wrote
 * it (_data/stride_releases.js, with the same rules), and a release published since the last deploy shows up here.
 * The result is cached in localStorage for 1 hour. On a failure, the line the build wrote stays; only console
 * warnings are emitted.
 */
(() => {
    'use strict';

    const el = document.getElementById('stride-version');

    if (!el) return; // Only run on pages that have the placeholder

    // NuGet, not the GitHub API: no rate limit for each visitor's IP address
    const PACKAGE_URL = 'https://api.nuget.org/v3-flatcontainer/stride.engine/index.json';
    const LEAF_URL = (version) => `https://api.nuget.org/v3/registration5-gz-semver2/stride.engine/${version}.json`;
    const RELEASE_URL = (version) => `https://github.com/stride3d/stride/releases/tag/releases/${version}`;
    const CACHE_KEY = 'stride_latest_release_v3';
    const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

    // Example: 20 Feb 2024
    const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

    // 4.5.12-beta -> [4, 5, 12]
    const numbers = (version) => version.split('-')[0].split('.').map(Number);

    function compareNumbers(a, b) {
        const [x, y] = [numbers(a), numbers(b)];

        for (let i = 0; i < Math.max(x.length, y.length); i++) {
            const diff = (x[i] || 0) - (y[i] || 0);

            if (diff) return diff;
        }

        return 0;
    }

    // The newest version that passes the filter. NuGet lists the versions oldest first: of two with the same numbers
    // (4.4.0-beta9, 4.4.0-beta10), the later one wins.
    const newest = (versions, filter) => versions.filter(filter).reduce((best, v) => !best || compareNumbers(v, best) >= 0 ? v : best, null);

    // Builds: "Label: <a ...>version</a> · date"
    function line(label, { version, publishedAt, htmlUrl }) {
        const link = Object.assign(document.createElement('a'), {
            href: htmlUrl, target: '_blank', rel: 'noopener noreferrer', textContent: version
        });

        return [`${label}: `, link, ` · ${dateFormat.format(new Date(publishedAt))}`];
    }

    function display({ stable, beta }) {
        const lines = [];

        if (stable) lines.push(line('Latest', stable));
        if (beta) lines.push(line('Beta', beta));

        el.replaceChildren(...lines.flatMap((parts, i) => i ? [document.createElement('br'), ...parts] : parts));
    }

    function readCache() {
        try {
            const cached = JSON.parse(localStorage.getItem(CACHE_KEY));

            return cached?.ts && Date.now() - cached.ts <= CACHE_TTL_MS && (cached.stable || cached.beta) ? cached : null;
        } catch (e) {
            console.warn('latest-release: cache read failed', e);
            return null;
        }
    }

    function writeCache(releases) {
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ ...releases, ts: Date.now() }));
        } catch (e) {
            console.warn('latest-release: cache write failed', e);
        }
    }

    async function fetchJson(url) {
        const resp = await fetch(url, { cache: 'no-store' });

        if (!resp.ok) throw new Error(`${url}: ${resp.status}`);

        return resp.json();
    }

    // The newest listed version that passes the filter, with its date. An unlisted version is skipped
    async function pick(versions, filter) {
        for (let v = newest(versions, filter); v; v = newest(versions, filter)) {
            const leaf = await fetchJson(LEAF_URL(v));

            if (leaf.listed !== false) return { version: v, publishedAt: leaf.published, htmlUrl: RELEASE_URL(v) };

            versions = versions.filter(x => x !== v);
        }

        return null;
    }

    async function fetchLatest() {
        try {
            const { versions } = await fetchJson(PACKAGE_URL);
            const stable = await pick(versions, v => !v.includes('-'));
            // The beta only while it is ahead of the release: 4.5.12-beta after 4.4.4, but not 4.5.0-beta1 after 4.5.0
            const beta = await pick(versions, v => v.includes('-') && (!stable || compareNumbers(v, stable.version) > 0));

            if (!stable && !beta) return null;

            const releases = { stable, beta };
            writeCache(releases);

            return releases;
        } catch (e) {
            console.warn('latest-release: fetch failed', e);
            return null;
        }
    }

    async function init() {
        const releases = readCache() ?? await fetchLatest();

        if (releases) display(releases);
    }

    init();
})();
