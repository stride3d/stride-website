// Description: Eleventy configuration file for the Stride website

// Import dependencies from node_modules / package.json
import * as sass from 'sass';
import syntaxHighlight from '@11ty/eleventy-plugin-syntaxhighlight'
import path from 'node:path'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import markdownIt from 'markdown-it'
import markdownItAnchor from 'markdown-it-anchor'
import markdownItToc from 'markdown-it-table-of-contents'
import pluginRss from '@11ty/eleventy-plugin-rss'
import eleventyFetch from '@11ty/eleventy-fetch'
import { DateTime } from 'luxon';

export default function (eleventyConfig) {

    // Add plugins
    eleventyConfig.addPlugin(syntaxHighlight);
    eleventyConfig.addPlugin(pluginRss);

    // Add custom files and folders
    eleventyConfig.addPassthroughCopy("images");
    eleventyConfig.addPassthroughCopy("scripts");
    eleventyConfig.addPassthroughCopy("favicon.ico");
    eleventyConfig.addPassthroughCopy("favicon.png");
    eleventyConfig.addPassthroughCopy("funding.json"); // Funding manifest (fundingjson.org), read by FLOSS/fund
    eleventyConfig.addPassthroughCopy("CNAME"); // For GitHub Pages
    eleventyConfig.addPassthroughCopy("blog/web.config");
    eleventyConfig.addPassthroughCopy("web.config");
    // Files copied from node_modules, from their path there to their path in the site
    const nodeModulesFiles = {
        "node_modules/lunr/lunr.min.js": "scripts/lunr.min.js",
        "node_modules/bootstrap/dist/js/bootstrap.bundle.min.js": "scripts/bootstrap.bundle.min.js",
        "node_modules/bootstrap/dist/js/bootstrap.bundle.min.js.map": "scripts/bootstrap.bundle.min.js.map",
        "node_modules/@fortawesome/fontawesome-free/css/all.min.css": "css/all.min.css",
        "node_modules/@fortawesome/fontawesome-free/webfonts": "webfonts/",
    };
    eleventyConfig.addPassthroughCopy(nodeModulesFiles);

    // Reload the page on each change: patching it in place copies the <html> attributes of the new HTML,
    // which removes the data-bs-theme that scripts/theme-selector.js sets, so the page turned light
    eleventyConfig.setServerOptions({
        domDiff: false
    });

    eleventyConfig.setLiquidOptions({
        dynamicPartials: false,
        strictFilters: false
    });

    // Compiled once per build: the scss extension writes this CSS, and the hashed filter hashes the same CSS
    const compiledScss = new Map();
    const compileScss = (inputPath) => {
        const key = path.resolve(inputPath);
        if (!compiledScss.has(key)) {
            compiledScss.set(key, sass.compileString(fs.readFileSync(inputPath, "utf8"), {
                loadPaths: [
                    path.dirname(inputPath),
                    eleventyConfig.directories.includes
                ], style: "compressed"
            }).css);
        }
        return compiledScss.get(key);
    };

    eleventyConfig.addTemplateFormats("scss");

    eleventyConfig.addExtension("scss", {
        outputFileExtension: "css",
        compileOptions: {
            cache: false,
        },
        compile: async function (inputContent, inputPath) {
            const css = compileScss(inputPath);

            return async (data) => {
                return css;
            };
        }
    });

    // The content of a file of the site, from its source: a copied file, or the CSS that a .scss file compiles to
    const assetContent = (url) => {
        const sitePath = url.replace(/^\//, "");
        const nodeModulesPath = Object.keys(nodeModulesFiles).find(source => nodeModulesFiles[source] === sitePath);
        if (nodeModulesPath) {
            return fs.readFileSync(nodeModulesPath);
        }
        const inputPath = path.join(eleventyConfig.directories.input, sitePath);
        const scssPath = inputPath.replace(/\.css$/, ".scss");
        if (scssPath !== inputPath && fs.existsSync(scssPath)) {
            return compileScss(scssPath);
        }
        return fs.readFileSync(inputPath);
    };

    // Adds a hash of the file's content to an asset URL: web.config lets browsers keep CSS and JS for a year,
    // so a changed file needs a new URL
    const hashedUrls = new Map();
    eleventyConfig.addFilter("hashed", function (url) {
        if (!hashedUrls.has(url)) {
            const hash = createHash("sha256").update(assetContent(url)).digest("hex").slice(0, 10);
            hashedUrls.set(url, `${url}?v=${hash}`);
        }
        return hashedUrls.get(url);
    });

    eleventyConfig.on("eleventy.before", () => {
        compiledScss.clear();
        hashedUrls.clear();
    });

    eleventyConfig.setFrontMatterParsingOptions({
        excerpt: true,
    });

    // Add tagList collection used in the /tags/ page
    eleventyConfig.addCollection('tagList', (collections) => {
        const uniqueTags = collections
            .getFilteredByTag('blog')
            .reduce((tags, item) => tags.concat(item.data.tags), [])
            .filter((tag) => !!tag)
            .filter((tag) => !!tag && !['page', 'blog', 'search'].includes(tag))
            .sort();
        return Array.from(new Set(uniqueTags));
    });

    // Add yearList collection used in the /archive/ page
    eleventyConfig.addCollection('yearList', (collections) => {
        const uniqueyears = collections
            .getFilteredByTag('blog')
            .map((post) => post.date.getFullYear())
            .reverse();
        return Array.from(new Set(uniqueyears));
    });

    eleventyConfig.addFilter('jsonify', function (variable) {
        return JSON.stringify(variable);
    });

    eleventyConfig.addFilter('normalize_whitespace', function (text) {

        //Remove tabs
        text = text.replace(/\t/g, '');

        text = text.replace(/\r/g, '');

        //Remove big spaces and punctuation
        text = text.replace(/\n/g, ' ');

        //remove repeated spaces
        text = text.replace(/ +(?= )/g, '');

        return text;
    });

    eleventyConfig.addFilter("md", function (content = "") {
        return markdownIt({ html: true }).render(content);
    });

    eleventyConfig.addFilter("customDateToRfc822", (dateObj) => {
        const dt = DateTime.fromJSDate(dateObj, { zone: 'utc' });
        const formattedDate = dt.toFormat("EEE, dd MMM yyyy HH:mm:ss");
        const offset = dt.toFormat("ZZ").replace(":", "");
        return `${formattedDate} ${offset}`;
    });

    eleventyConfig.addShortcode("img", function (title, url) {
        return `<img alt="${title}" src="${url}" class="img-fluid mb-3" loading="lazy" data-src="${url}">`;
    });

    eleventyConfig.addShortcode("img-click", function (title, url, destinationUrl) {
        return `<a href="${destinationUrl ?? url}" title="${title}" class="mb-3"><img alt="${title}" src="${url}" class="img-fluid" loading="lazy" data-src="${url}"></a>`;
    });

    eleventyConfig.addShortcode("youtube", function (id) {
        return `<div class="ratio ratio-16x9 mb-3"><iframe src="https://www.youtube.com/embed/${id}" title="YouTube video" allowfullscreen></iframe></div>`;
    });

    eleventyConfig.addShortcode("youtube-playlist", function (id) {
        return `<div class="ratio ratio-16x9 mb-3"><iframe src="https://www.youtube.com/embed/videoseries?list=${id}" title="YouTube video" allowfullscreen></iframe></div>`;
    });

    eleventyConfig.addShortcode("video", function (url) {
        return `<div class="ratio ratio-16x9 mb-3"><video autoplay controls loop preload="none" poster="${url.replace(".mp4", ".jpg") }"><source src="${url}" type="video/mp4"></video></div>`;
    });

    eleventyConfig.addShortcode("video-fluid", function (url) {
        return `<video class="mb-3 img-fluid" autoplay controls loop preload="none" poster="${url.replace(".mp4", ".jpg")}"><source src="${url}" type="video/mp4"></video>`;
    });

    let markdownLibrary = markdownIt({
        html: true,
        breaks: true,
        linkify: true
    }).use(markdownItAnchor, {
        permalink: markdownItAnchor.permalink.linkInsideHeader({
            symbol: "🔗",
            class: "direct-link"
        })
    }).use(markdownItToc, { includeLevel: [2, 3] });

    eleventyConfig.setLibrary("md", markdownLibrary);

    eleventyConfig.addAsyncShortcode("remote_include", async function (url) {

        const sample = await eleventyFetch(url, {
            duration: "1d"
        });

        return sample;
    });

    // ToDo for fetching external code files
    //eleventyConfig.addAsyncShortcode("remote_include2", async function (urlPath) {
    //    const DOMAIN = "https://raw.githubusercontent.com/stride3d/stride/"
    //    if (urlPath.startsWith("/")) {
    //        // Make sure the `urlPath` doesn't start with `/` otherwise it will remove
    //        // the GitHub repo org/name from the path.
    //        urlPath = urlPath.slice(1);
    //    }
    //    const url = new URL(urlPath, DOMAIN).href;
    //    const sample = await eleventyFetch(url, {
    //        duration: "1d",
    //        type: "cs",
    //    });

    //    return sample;
    //});

    return {
        dir: {
            layouts: "_layouts"
        }
    };
}