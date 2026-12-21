import eleventyFetch from "@11ty/eleventy-fetch";

// The newest Stride release, and the newest beta while it is ahead of it, written into the version line of the home and
// download pages (_includes/stride-version.html). scripts/latest-release.js refreshes the line in the browser with the
// same rules, for the releases published after the last deploy of the website.
// NuGet, not the GitHub API: no rate limit, and the browser can read it from another site.
const PACKAGE_URL = "https://api.nuget.org/v3-flatcontainer/stride.engine/index.json";
const LEAF_URL = (version) => `https://api.nuget.org/v3/registration5-gz-semver2/stride.engine/${version}.json`;
const RELEASE_URL = (version) => `https://github.com/stride3d/stride/releases/tag/releases/${version}`;

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

// 4.5.12-beta -> [4, 5, 12]
const numbers = (version) => version.split("-")[0].split(".").map(Number);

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

async function release(version) {
	const leaf = await eleventyFetch(LEAF_URL(version), { duration: "1h", type: "json" });
	return leaf.listed === false ? null : { version, date: dateFormat.format(new Date(leaf.published)), htmlUrl: RELEASE_URL(version) };
}

export default async function fetchStrideReleases() {
	try {
		let { versions } = await eleventyFetch(PACKAGE_URL, { duration: "1h", type: "json" });
		const pick = async (filter) => {
			// An unlisted version is skipped
			for (let v = newest(versions, filter); v; v = newest(versions, filter)) {
				const found = await release(v);
				if (found) return found;
				versions = versions.filter(x => x !== v);
			}
			return null;
		};
		const stable = await pick(v => !v.includes("-"));
		const beta = await pick(v => v.includes("-") && (!stable || compareNumbers(v, stable.version) > 0));
		return { stable, beta };
	} catch (e) {
		// The pages still build: scripts/latest-release.js fills the line in the browser
		console.warn("stride_releases: NuGet unreachable, the version line is left empty", e.message);
		return { stable: null, beta: null };
	}
}
