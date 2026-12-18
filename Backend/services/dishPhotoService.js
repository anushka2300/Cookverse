/**
 * Finds a representative food photo for a dish name on Unsplash.
 * Unsplash's API terms require hotlinking their image URLs, crediting the photographer
 * and reporting a download when a photo is used, so photos are never copied to Cloudinary.
 */
const SEARCH_URL = "https://api.unsplash.com/search/photos";
const DOWNLOAD_LOCATION_PREFIX = "https://api.unsplash.com/photos/";
const IMAGE_HOST = "images.unsplash.com";
const REQUEST_TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 500;
const APP_NAME = "cookverse";

// Dish name -> { photo (or null when nothing matched), expiresAt }. Saves the free tier's 50 requests per hour.
const cache = new Map();

function getAccessKey() {
  return process.env.UNSPLASH_ACCESS_KEY;
}

function withReferral(url) {
  const link = new URL(url);
  link.searchParams.set("utm_source", APP_NAME);
  link.searchParams.set("utm_medium", "referral");
  return link.toString();
}

function toDishPhoto(result) {
  if (!result?.urls?.raw || !result.user?.links?.html || !result.links?.download_location) return null;
  const url = new URL(result.urls.raw);
  url.searchParams.set("w", "800");
  url.searchParams.set("q", "75");
  url.searchParams.set("fit", "max");
  url.searchParams.set("auto", "format");
  return {
    url: url.toString(),
    alt: typeof result.alt_description === "string" ? result.alt_description.slice(0, 200) : "",
    photographerName: String(result.user.name || "Unsplash photographer").slice(0, 100),
    photographerUrl: withReferral(result.user.links.html),
    sourceUrl: withReferral("https://unsplash.com/"),
    downloadLocation: result.links.download_location,
  };
}

function remember(key, photo) {
  if (cache.size >= MAX_CACHE_ENTRIES) cache.delete(cache.keys().next().value);
  cache.set(key, { photo, expiresAt: Date.now() + CACHE_TTL_MS });
}

/** Returns photo details, or null when Unsplash is not configured, has no match, or fails. */
async function findDishPhoto(dishName) {
  const accessKey = getAccessKey();
  const name = typeof dishName === "string" ? dishName.trim().slice(0, 120) : "";
  if (!accessKey || !name) return null;

  const key = name.toLowerCase();
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.photo;

  try {
    const query = new URLSearchParams({
      query: `${name} food`,
      per_page: "1",
      orientation: "landscape",
      content_filter: "high",
    });
    const response = await fetch(`${SEARCH_URL}?${query}`, {
      headers: { Authorization: `Client-ID ${accessKey}`, "Accept-Version": "v1" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      // Not cached, so the photo is retried once the rate limit or outage clears.
      console.error(`Unsplash search failed with status ${response.status}`);
      return null;
    }
    const body = await response.json();
    const photo = toDishPhoto(body?.results?.[0]);
    remember(key, photo);
    return photo;
  } catch (error) {
    console.error("Unsplash search failed:", error.message);
    return null;
  }
}

/** Adds a `photo` to each recipe without letting a photo failure break the recipes. */
async function attachDishPhotos(recipes) {
  const photos = await Promise.all(recipes.map((recipe) => findDishPhoto(recipe.name)));
  return recipes.map((recipe, index) => (photos[index] ? { ...recipe, photo: photos[index] } : recipe));
}

function isUnsplashImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === IMAGE_HOST;
  } catch {
    return false;
  }
}

function isUnsplashLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "unsplash.com";
  } catch {
    return false;
  }
}

/**
 * Validates photo details sent back by the browser when a recipe is saved.
 * Only Unsplash URLs are accepted, so the field cannot be used to store arbitrary links.
 */
function parseSavedDishPhoto(value) {
  if (typeof value !== "string" || !value) return null;
  let photo;
  try {
    photo = JSON.parse(value);
  } catch {
    return null;
  }
  if (!isUnsplashImageUrl(photo?.url) || !isUnsplashLink(photo?.photographerUrl)) return null;
  return {
    url: photo.url,
    credit: {
      photographerName: String(photo.photographerName || "Unsplash photographer").slice(0, 100),
      photographerUrl: photo.photographerUrl,
      sourceUrl: withReferral("https://unsplash.com/"),
    },
    downloadLocation: typeof photo.downloadLocation === "string"
      && photo.downloadLocation.startsWith(DOWNLOAD_LOCATION_PREFIX)
      ? photo.downloadLocation
      : null,
  };
}

/** Tells Unsplash a photo was used, as their API terms require. Never throws. */
async function reportPhotoDownload(downloadLocation) {
  const accessKey = getAccessKey();
  if (!accessKey || !downloadLocation?.startsWith(DOWNLOAD_LOCATION_PREFIX)) return;
  try {
    const response = await fetch(downloadLocation, {
      headers: { Authorization: `Client-ID ${accessKey}`, "Accept-Version": "v1" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) console.error(`Unsplash download report failed with status ${response.status}`);
  } catch (error) {
    console.error("Unsplash download report failed:", error.message);
  }
}

function clearDishPhotoCache() {
  cache.clear();
}

module.exports = {
  attachDishPhotos,
  clearDishPhotoCache,
  findDishPhoto,
  parseSavedDishPhoto,
  reportPhotoDownload,
};
