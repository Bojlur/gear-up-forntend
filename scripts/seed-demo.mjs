/**
 * Fills the backend with demo gear and working photos, through its public API.
 *
 *   node --env-file=.env.local scripts/seed-demo.mjs
 *
 * Needs BACKEND_URL, PROVIDER_EMAIL, PROVIDER_PASSWORD, ADMIN_EMAIL and
 * ADMIN_PASSWORD. Safe to run again: gear that already exists is skipped.
 * The provider's old listings that only have example.com placeholder images
 * are turned into demo tents. Nothing is deleted.
 */

const photo = (id) => `https://images.unsplash.com/photo-${id}?w=1600&q=80`;

const CATEGORIES = {
  Camping: "Tents, sleeping bags, camp stoves, and outdoor essentials",
  Cycling: "Bicycles and cycling equipment",
  Hiking: "Packs and kit for day walks and long treks",
  "Water sports": "Boards and diving equipment",
  Climbing: "Harnesses, ropes and hardware",
  "Winter sports": "Skis and snow equipment",
};

// category, name, price per day, stock, photo ids, description, specifications
const GEAR = [
  ["Camping", "Canyon 3-Person Tent", 22, 4, ["1504280390367-361c6d9f38f4", "1478131143081-80f7f84ca84d"], "Roomy three-person tent with a wide door and a mesh inner for warm nights. Pegs, poles and groundsheet included.", { capacity: "3 people", weight: "3.4 kg", waterproof: true }],
  ["Camping", "Forest 2-Person Dome Tent", 18, 5, ["1487730116645-74489c95b41b"], "Quick-pitch dome tent for two. Bright flysheet that is easy to find after dark.", { capacity: "2 people", weight: "2.2 kg", waterproof: true }],
  ["Camping", "Desert Basecamp Tent", 26, 3, ["1445308394109-4ec2920981b1"], "Sturdy tent for dry, windy sites, with full-coverage flysheet and extra guy lines.", { capacity: "3 people", weight: "3.9 kg", waterproof: true }],
  ["Camping", "Ridgeline Trekking Tent", 24, 3, ["1510312305653-8ed496efae75"], "Low-profile tent that packs small for overnight walks above the tree line.", { capacity: "2 people", weight: "1.8 kg", waterproof: true }],
  ["Cycling", "Heritage City Bike", 16, 4, ["1485965120184-e220f721d03e"], "Steel city bike with a leather saddle and grips. Comfortable for a full day around town.", { frame: "Steel", gears: "Single speed", helmetIncluded: true }],
  ["Cycling", "Stealth Road Bike", 42, 2, ["1532298229144-0ec0c57515c7"], "Light road bike with drop bars and deep rims, tuned before every rental.", { frame: "Carbon", gears: 22, helmetIncluded: true }],
  ["Cycling", "All-Road Disc Bike", 46, 2, ["1576435728678-68d0fbf94e91"], "Fast on tarmac and steady on gravel, with disc brakes for wet descents.", { frame: "Carbon", gears: 22, discBrakes: true }],
  ["Cycling", "Silver Commuter Bike", 14, 6, ["1571068316344-75bc76f77890"], "Simple, light commuter that needs no fuss. Lock and lights included.", { frame: "Aluminium", gears: "Single speed", lockIncluded: true }],
  ["Cycling", "Orange-Rim Street Bike", 15, 3, ["1507035895480-2b3156c31fc8"], "Playful single-speed for flat city riding.", { frame: "Steel", gears: "Single speed" }],
  ["Hiking", "Everyday Daypack", 6, 8, ["1553062407-98eeb64c6a62"], "Clean daypack with a padded sleeve and a hidden back pocket.", { volume: "22 L", weight: "0.8 kg" }],
  ["Hiking", "Alpine Trekking Pack", 12, 5, ["1501555088652-021faa106b9b"], "Supportive pack for multi-day treks, with a hip belt and rain cover.", { volume: "55 L", weight: "1.7 kg", rainCover: true }],
  ["Water sports", "Classic Longboard Surfboard", 28, 3, ["1531722569936-825d3dd91b15"], "Stable longboard that suits first-timers and mellow days. Leash and wax included.", { length: "9 ft", leashIncluded: true }],
  ["Water sports", "Scuba Diving Set", 65, 2, ["1544551763-46a013bb70d5"], "Buoyancy vest, regulator, mask and fins. A diving certificate is required at pickup.", { certificateRequired: true, sizes: "S to XL" }],
  ["Climbing", "Sport Climbing Set", 19, 4, ["1522163182402-834f871fd851"], "Harness, 60 m rope, belay device and ten quickdraws. Inspected after every rental.", { ropeLength: "60 m", harnessSizes: "S to L" }],
  ["Winter sports", "Alpine Ski Set", 38, 5, ["1551698618-1dfe5d97d256"], "All-mountain skis with poles and boots, waxed and edged before each rental.", { bootsIncluded: true, polesIncluded: true }],
  ["Winter sports", "Snow Touring Ski Set", 44, 3, ["1605540436563-5bca919ae766"], "Skis and poles for groups heading out to wide, open slopes.", { polesIncluded: true }],
];

// Invented names, so no real company is credited with this gear.
const BRANDS = {
  Camping: "Northfold",
  Cycling: "Velotrail",
  Hiking: "Northfold",
  "Water sports": "Tidebreak",
  Climbing: "Granite & Co",
  "Winter sports": "Frostline",
};

const env = (name) => {
  const value = process.env[name];
  if (!value) {
    console.error(`${name} is missing. Add it to .env.local first.`);
    process.exit(1);
  }
  return value;
};

const API = `${env("BACKEND_URL").replace(/\/+$/, "")}/api`;

async function call(method, path, { token, body } = {}) {
  const response = await fetch(API + path, {
    method,
    headers: { "content-type": "application/json", ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`${method} ${path}: ${json?.message ?? response.status}`);
  return json.data;
}

const login = async (email, password) =>
  (await call("POST", "/auth/login", { body: { email, password } })).accessToken;

async function main() {
  const provider = await login(env("PROVIDER_EMAIL"), env("PROVIDER_PASSWORD"));
  const admin = await login(env("ADMIN_EMAIL"), env("ADMIN_PASSWORD"));
  console.log(`Seeding ${API}`);

  const existing = new Set((await call("GET", "/categories")).map((category) => category.name));
  for (const [name, description] of Object.entries(CATEGORIES)) {
    if (existing.has(name)) continue;
    await call("POST", "/admin/categories", { token: admin, body: { name, description } });
    console.log(`+ category ${name}`);
  }
  const categoryId = Object.fromEntries((await call("GET", "/categories")).map(({ name, id }) => [name, id]));

  const owned = await call("GET", "/provider/gear", { token: provider });
  const names = new Set(owned.map((gear) => gear.name));
  const placeholders = owned.filter(
    (gear) => gear.images.length > 0 && gear.images.every((url) => url.startsWith("https://example.com/")),
  );

  for (const [category, name, pricePerDay, stock, photos, description, specifications] of GEAR) {
    if (names.has(name)) {
      console.log(`= ${name} (already there)`);
      continue;
    }
    const body = { name, brand: BRANDS[category], description, specifications, pricePerDay, images: photos.map(photo), categoryId: categoryId[category] };
    const old = category === "Camping" ? placeholders.shift() : undefined;
    if (old) {
      // Stock is left alone, because some units may be out on active orders.
      await call("PUT", `/provider/gear/${old.id}`, { token: provider, body });
      console.log(`~ ${old.name} -> ${name}`);
    } else {
      await call("POST", "/provider/gear", { token: provider, body: { ...body, stock } });
      console.log(`+ ${name}`);
    }
  }
  console.log("Done.");
}

main().catch((error) => {
  console.error(`Stopped: ${error.message}`);
  process.exit(1);
});
