import { load as parseYaml } from "js-yaml";
import markdownIt from "markdown-it";
// @vscode/markdown-it-katex ships a doubly-nested CJS/ESM interop default.
import * as katexModule from "@vscode/markdown-it-katex";
const katexPlugin = katexModule.default?.default ?? katexModule.default ?? katexModule;

export default function (eleventyConfig) {
  // YAML data files in src/_data — the content layer for projects, talks and CV.
  eleventyConfig.addDataExtension("yaml,yml", (contents) => parseYaml(contents));

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addWatchTarget("src/assets/css/");

  // Math is rendered at build time, so pages carry no client-side KaTeX.
  const md = markdownIt({ html: true, linkify: true, typographer: true }).use(katexPlugin);
  eleventyConfig.setLibrary("md", md);

  // For short Markdown fragments held in the YAML data files.
  eleventyConfig.addFilter("markdown", (value) =>
    md.renderInline(String(value ?? "")),
  );

  eleventyConfig.addCollection("notes", (api) =>
    api.getFilteredByGlob("src/notes/*.md").sort((a, b) => b.date - a.date),
  );

  const MONTHS = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  eleventyConfig.addFilter("readableDate", (value) => {
    const d = value instanceof Date ? value : new Date(value);
    return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  });

  eleventyConfig.addFilter("rfc3339", (value) => {
    const d = value instanceof Date ? value : new Date(value);
    return d.toISOString();
  });

  // Slide images are numbered 01, 02, ... so they sort correctly on disk.
  eleventyConfig.addFilter("pad2", (n) => String(n).padStart(2, "0"));

  eleventyConfig.addFilter("isoDate", (value) => {
    const d = value instanceof Date ? value : new Date(value);
    return d.toISOString().slice(0, 10);
  });

  // Drops null/empty entries so a profile Abhiram doesn't have yet renders as
  // nothing at all rather than a dead link.
  eleventyConfig.addFilter("present", (obj) =>
    Object.entries(obj || {}).filter(([, v]) => v),
  );

  eleventyConfig.addShortcode("personJsonLd", function () {
    const site = this.ctx?.site ?? this.page?.site ?? {};
    return JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Person",
      name: site.name,
      url: site.url,
      email: `mailto:${site.email}`,
      jobTitle: "Master's student in mathematical physics",
      description: site.description,
      affiliation: (site.affiliations || []).map((n) => ({
        "@type": "CollegeOrUniversity",
        name: n,
      })),
      sameAs: Object.values(site.profiles || {}).filter(Boolean),
    });
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    templateFormats: ["njk", "md", "html"],
  };
}
