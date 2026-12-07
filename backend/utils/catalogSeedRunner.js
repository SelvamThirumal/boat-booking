const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { getConnectionConfig } = require('../config/db');

async function seedCatalog() {
  const config = getConnectionConfig();
  if (config.database !== 'azurelagoon_boating') {
    throw new Error('Catalog seeding is restricted to the azurelagoon_boating database.');
  }

  const connection = await mysql.createConnection({
    ...config,
    multipleStatements: true,
  });

  try {
    const seedPath = path.join(__dirname, '..', '..', 'database', 'seed_catalog.sql');
    const seedSql = fs.readFileSync(seedPath, 'utf8');
    await connection.query(seedSql);

    const [rows] = await connection.query(`
      SELECT
        (SELECT COUNT(*) FROM destinations WHERE slug IN (
          'mangrove-forest', 'river-mouth', 'fishing-harbour', 'arikamedu', 'paradise-beach'
        )) AS destinations,
        (SELECT COUNT(*) FROM boats WHERE slug IN (
          'trident-240-speedster', 'coromandel-wave-runner', 'lagoon-crest-pontoon',
          'azure-sovereign-yacht', 'chunnambar-voyager-30'
        )) AS boats,
        (SELECT COUNT(*) FROM packages WHERE slug IN (
          'emerald-mangrove-tunnel-expedition', 'paradise-island-river-mouth-escape',
          'golden-sunset-backwater-soiree', 'arikamedu-heritage-harbour-trail',
          'thrill-tide-speed-boat-adventure'
        )) AS packages,
        (SELECT COUNT(*) FROM package_destinations WHERE package_id IN (
          SELECT id FROM packages WHERE slug IN (
            'emerald-mangrove-tunnel-expedition', 'paradise-island-river-mouth-escape',
            'golden-sunset-backwater-soiree', 'arikamedu-heritage-harbour-trail',
            'thrill-tide-speed-boat-adventure'
          )
        )) AS package_routes,
        (SELECT COUNT(*) FROM boat_schedules WHERE package_id IN (
          SELECT id FROM packages WHERE slug IN (
            'emerald-mangrove-tunnel-expedition', 'paradise-island-river-mouth-escape',
            'golden-sunset-backwater-soiree', 'arikamedu-heritage-harbour-trail',
            'thrill-tide-speed-boat-adventure'
          )
        )) AS schedules,
        (SELECT COUNT(*) FROM gallery WHERE title IN (
          'Aerial Backwater Confluence', 'Mangrove Canopy Passage', 'Mangrove Wildlife Trail',
          'Trident Speed Boat Wake', 'Luxury Family Pontoon', 'Chunnambar River Mouth',
          'Traditional Fishing Harbour', 'Paradise Beach Sandbar', 'Twilight Sunset Cruise',
          'Certified Marine Safety Gear', 'Joyful Guests on Deck',
          'Licensed Skippers and Crew'
        )) AS gallery_images
    `);
    console.log(
      `Catalog seed verified: ${rows[0].destinations} destinations, ${rows[0].boats} boats, ${rows[0].packages} packages, ${rows[0].package_routes} package routes, ${rows[0].schedules} schedules, ${rows[0].gallery_images} gallery images.`
    );
  } finally {
    await connection.end();
  }
}

seedCatalog()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Catalog seed failed:', err.message);
    process.exit(1);
  });
