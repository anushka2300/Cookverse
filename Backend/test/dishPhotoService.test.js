const assert = require("node:assert/strict");
const { afterEach, mock, test } = require("node:test");
const {
  attachDishPhotos,
  clearDishPhotoCache,
  findDishPhoto,
  parseSavedDishPhoto,
  reportPhotoDownload,
} = require("../services/dishPhotoService");

const unsplashResult = {
  alt_description: "a bowl of curry",
  urls: { raw: "https://images.unsplash.com/photo-1?ixid=abc" },
  user: { name: "Asha Rao", links: { html: "https://unsplash.com/@asha" } },
  links: { download_location: "https://api.unsplash.com/photos/1/download?ixid=abc" },
};

function mockUnsplash(...responses) {
  return mock.method(global, "fetch", async () => responses.shift());
}
const okResponse = (results) => ({ ok: true, json: async () => ({ results }) });

afterEach(() => {
  mock.restoreAll();
  clearDishPhotoCache();
  delete process.env.UNSPLASH_ACCESS_KEY;
});

test("returns null without an access key and never calls Unsplash", async () => {
  const fetchMock = mockUnsplash();
  assert.equal(await findDishPhoto("Paneer curry"), null);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("finds, resizes and credits a photo, then serves repeats from the cache", async () => {
  process.env.UNSPLASH_ACCESS_KEY = "key";
  const fetchMock = mockUnsplash(okResponse([unsplashResult]));

  const photo = await findDishPhoto("Paneer Curry");
  assert.equal(await findDishPhoto("paneer curry"), photo);
  assert.equal(fetchMock.mock.callCount(), 1);

  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.match(url, /query=Paneer\+Curry\+food/);
  assert.equal(options.headers.Authorization, "Client-ID key");
  assert.equal(new URL(photo.url).searchParams.get("w"), "800");
  assert.equal(new URL(photo.url).searchParams.get("ixid"), "abc");
  assert.equal(photo.photographerName, "Asha Rao");
  assert.equal(photo.photographerUrl, "https://unsplash.com/@asha?utm_source=cookverse&utm_medium=referral");
});

test("caches a missing match but retries after an Unsplash error", async () => {
  process.env.UNSPLASH_ACCESS_KEY = "key";
  const fetchMock = mockUnsplash(okResponse([]), { ok: false, status: 429 }, okResponse([unsplashResult]));

  assert.equal(await findDishPhoto("Mystery dish"), null);
  assert.equal(await findDishPhoto("Mystery dish"), null);
  assert.equal(await findDishPhoto("Rate limited dish"), null);
  assert.ok(await findDishPhoto("Rate limited dish"));
  assert.equal(fetchMock.mock.callCount(), 3);
});

test("a failed photo lookup leaves the recipe unchanged", async () => {
  process.env.UNSPLASH_ACCESS_KEY = "key";
  mock.method(global, "fetch", async () => { throw new Error("network down"); });
  assert.deepEqual(await attachDishPhotos([{ name: "Soup" }]), [{ name: "Soup" }]);
});

test("accepts only Unsplash photo details when a recipe is saved", () => {
  const valid = {
    url: "https://images.unsplash.com/photo-1?w=800",
    photographerName: "Asha Rao",
    photographerUrl: "https://unsplash.com/@asha?utm_source=cookverse&utm_medium=referral",
    downloadLocation: "https://api.unsplash.com/photos/1/download",
  };
  const saved = parseSavedDishPhoto(JSON.stringify(valid));
  assert.equal(saved.url, valid.url);
  assert.equal(saved.credit.photographerName, "Asha Rao");
  assert.equal(saved.downloadLocation, valid.downloadLocation);

  assert.equal(parseSavedDishPhoto(JSON.stringify({ ...valid, url: "https://evil.example/x.jpg" })), null);
  assert.equal(parseSavedDishPhoto(JSON.stringify({ ...valid, photographerUrl: "javascript:alert(1)" })), null);
  assert.equal(parseSavedDishPhoto(JSON.stringify({ ...valid, downloadLocation: "https://evil.example" })).downloadLocation, null);
  assert.equal(parseSavedDishPhoto("not json"), null);
  assert.equal(parseSavedDishPhoto(undefined), null);
});

test("reports downloads only to Unsplash", async () => {
  process.env.UNSPLASH_ACCESS_KEY = "key";
  const fetchMock = mockUnsplash({ ok: true });
  await reportPhotoDownload("https://evil.example/track");
  await reportPhotoDownload("https://api.unsplash.com/photos/1/download");
  assert.equal(fetchMock.mock.callCount(), 1);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "https://api.unsplash.com/photos/1/download");
});
