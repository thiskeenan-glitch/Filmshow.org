const baseUrl = (process.env.FILMSHOW_CRAWL_BASE_URL || "http://localhost:3000").replace(
  /\/$/,
  "",
);
const expectedGaId = process.env.FILMSHOW_CRAWL_EXPECT_GA_ID?.trim() || "";

const routes = ["/", "/tickets", "/submit", "/archive", "/archive/v1", "/archive/toy-gun-premiere"];
const canonicalOrigin = "https://www.filmshow.org";
const privateRoutes = ["/originals/success"];
const failures = [];
const titles = new Set();
const descriptions = new Set();

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function matchAll(regex, text) {
  return [...text.matchAll(regex)].map((match) => match[1]);
}

function getAttr(tag, attr) {
  return tag.match(new RegExp(`${attr}=["']([^"']+)["']`, "i"))?.[1] || "";
}

function getMeta(text, key) {
  const tag = text.match(new RegExp(`<meta[^>]+(?:name|property)=["']${key}["'][^>]*>`, "i"))?.[0] || "";
  return getAttr(tag, "content");
}

async function fetchText(path) {
  const response = await fetch(`${baseUrl}${path}`, { redirect: "manual" });
  const text = await response.text();

  return { response, text };
}

for (const route of routes) {
  const { response, text } = await fetchText(route);

  assert(response.status === 200, `${route} returned ${response.status}.`);

  const title = text.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim();
  const description = getMeta(text, "description");
  const canonicalTag = text.match(/<link[^>]+rel=["']canonical["'][^>]*>/i)?.[0] || "";
  const canonical = route === "/" ? canonicalOrigin : new URL(route, canonicalOrigin).href;
  const matchesCanonical = (url) => url === canonical || (route === "/" && url === `${canonical}/`);
  const h1s = matchAll(/<h1\b[^>]*>/gi, text);
  const jsonLdBlocks = matchAll(
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    text,
  );

  assert(Boolean(title), `${route} is missing a title.`);
  assert(Boolean(description), `${route} is missing a meta description.`);
  assert(!titles.has(title), `${route} has a duplicate title.`);
  assert(!descriptions.has(description), `${route} has a duplicate description.`);
  titles.add(title);
  descriptions.add(description);
  assert(matchesCanonical(getAttr(canonicalTag, "href")), `${route} has an invalid canonical.`);
  assert(h1s.length === 1, `${route} should have exactly one H1; found ${h1s.length}.`);
  assert(!/noindex|nofollow/i.test(`${getMeta(text, "robots")} ${response.headers.get("x-robots-tag") ?? ""}`), `${route} restricts indexing or link following.`);
  assert(matchesCanonical(getMeta(text, "og:url")), `${route} has an invalid Open Graph URL.`);
  for (const prefix of ["og", "twitter"]) {
    assert(getMeta(text, `${prefix}:title`) === title, `${route} has an invalid ${prefix} title.`);
    assert(getMeta(text, `${prefix}:description`) === description, `${route} has an invalid ${prefix} description.`);
    assert(getMeta(text, `${prefix}:image`).startsWith(`${canonicalOrigin}/images/`), `${route} has an invalid ${prefix} image.`);
  }
  assert(getMeta(text, "twitter:card") === "summary_large_image", `${route} has an invalid Twitter card.`);

  if (expectedGaId) {
    assert(text.includes(expectedGaId), `${route} is missing the expected GA measurement ID.`);
  }

  const structuredDataTypes = new Set();
  for (const block of jsonLdBlocks) {
    try {
      const data = JSON.parse(block);
      for (const entity of data["@graph"] ?? [data]) structuredDataTypes.add(entity["@type"]);
    } catch {
      failures.push(`${route} contains invalid JSON-LD.`);
    }
  }
  if (route === "/") {
    assert(structuredDataTypes.has("Organization") && structuredDataTypes.has("WebSite"), "Homepage is missing Organization or WebSite JSON-LD.");
  }
}

for (const route of privateRoutes) {
  const { response, text } = await fetchText(route);

  assert(response.status === 200 || response.status === 404, `${route} returned ${response.status}.`);
  assert(/name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(text), `${route} is missing noindex robots metadata.`);
}

const sitemap = await fetchText("/sitemap.xml");
assert(sitemap.response.status === 200, "/sitemap.xml did not return 200.");
const sitemapUrls = matchAll(/<loc>([^<]+)<\/loc>/g, sitemap.text).sort();
const canonicalUrls = routes.map((route) => new URL(route, canonicalOrigin).href).sort();
assert(JSON.stringify(sitemapUrls) === JSON.stringify(canonicalUrls), "Sitemap URLs do not match the public routes.");

const robots = await fetchText("/robots.txt");
assert(robots.response.status === 200, "/robots.txt did not return 200.");
assert(robots.text.includes("Sitemap: https://www.filmshow.org/sitemap.xml"), "robots.txt has an invalid sitemap URL.");
assert(/^Allow:\s*\/$/im.test(robots.text) && !/^Disallow:\s*\/$/im.test(robots.text), "Production robots.txt does not allow crawling.");

if (failures.length) {
  console.error(`SEO crawl failed against ${baseUrl}:`);
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log(`SEO crawl passed against ${baseUrl}.`);
