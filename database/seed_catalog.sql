-- Safe, repeatable catalog seed. Requires schema.sql to be imported first.
-- Adds destinations, boats, packages, schedules, mappings, and gallery images only.
-- Does not insert admins, users, bookings, payments, or demo credentials.
-- Image paths refer to bundled files in backend/uploads/seed.

START TRANSACTION;

INSERT INTO destinations
  (name, slug, tagline, description, location_details, latitude, longitude, highlights, best_time, image_url, is_popular, display_order, status)
VALUES
  ('Mangrove Forest', 'mangrove-forest', 'Emerald canopies and tranquil tidal trails',
   'Cruise beneath lush mangrove tunnels where kingfishers, herons, and mudskippers thrive along calm backwater creeks.',
   'Chunnambar Northern Backwater Creek, Ariyankuppam, Puducherry', 11.8845000, 79.8065000,
   '["Natural Mangrove Canopy Tunnels", "Migratory Bird Watching", "Zero-Wake Eco Zones", "Guided Ecology Commentary"]',
   '06:30 AM - 10:30 AM and 04:00 PM - 05:45 PM', '/uploads/seed/mangrove-forest-ride.jpg', 1, 1, 'active'),
  ('River Mouth', 'river-mouth', 'Where backwaters meet the Bay of Bengal',
   'See the meeting of calm backwater currents and coastal swells at the Chunnambar estuary sandbar.',
   'Chunnambar Estuary and Sandbar Channel, Puducherry Coast', 11.8789000, 79.8192000,
   '["Estuary Confluence View", "Golden Hour Reflections", "Sandbar Views"]',
   '07:00 AM - 11:00 AM and 04:15 PM - 06:00 PM', '/uploads/seed/scenic-river-mouth.jpg', 1, 2, 'active'),
  ('Fishing Harbour', 'fishing-harbour', 'Vibrant coastal heritage and colourful catamarans',
   'Glide past Puducherry''s traditional fishing harbour, wooden trawlers, and morning catch auctions.',
   'Thengaithittu Fishing Harbour Basin, Puducherry', 11.9012000, 79.8248000,
   '["Traditional Fishing Boats", "Lighthouse and Pier Views", "Maritime Culture"]',
   '07:00 AM - 10:00 AM', '/uploads/seed/fishing-harbour.jpg', 1, 3, 'active'),
  ('Arikamedu', 'arikamedu', 'An ancient Indo-Roman maritime trading port',
   'Sail along the Ariyankuppam riverbanks toward the ancient archaeological ruins of Arikamedu.',
   'Ariyankuppam Riverbank, Kakayanthope, Puducherry', 11.9038000, 79.8154000,
   '["Ancient Brick Ruins View", "Heritage River Bend", "Cultural Storytelling"]',
   '08:00 AM - 11:30 AM and 03:30 PM - 05:30 PM', '/uploads/seed/green-mangrove-tunnel.jpg', 1, 4, 'active'),
  ('Paradise Beach', 'paradise-beach', 'A secluded golden sandbar island',
   'Arrive by boat at a golden sandbar bordered by calm backwaters and the Bay of Bengal.',
   'Plage Paradiso Sandbar Island, Chunnambar, Puducherry', 11.8742000, 79.8226000,
   '["Boat-Access Island", "Golden Sandbar", "Palm Shacks and Beach Views"]',
   '08:30 AM - 05:30 PM', '/uploads/seed/paradise-beach.jpg', 1, 5, 'active')
ON DUPLICATE KEY UPDATE slug = VALUES(slug);

INSERT INTO boats
  (name, slug, category, capacity, base_price, price_type, description, features, safety_equipment, image_url, availability_status, status)
VALUES
  ('Trident 240 Speedster', 'trident-240-speedster', 'Speed Boat', 6, 1800.00, 'per_boat',
   'A twin-outboard speed boat for coastal runs and river-mouth views.',
   '["240 HP Outboard Engine", "Sport Seats", "Bluetooth Marine Audio", "Sun Canopy"]',
   '["Life Jackets", "Throw Ring Buoy", "Marine VHF Radio", "First Aid Kit"]',
   '/uploads/seed/speed-boat-blue-water.jpg', 'available', 'active'),
  ('Coromandel Wave Runner', 'coromandel-wave-runner', 'Motor Boat', 10, 150.00, 'per_person',
   'A motor cruiser for mangrove exploration, wildlife photography, and scenic river tours.',
   '["Quiet Low-Wake Engine", "Open-Air Deck", "Shaded Roof", "Eco Guide"]',
   '["Adult and Child Life Jackets", "Fire Extinguisher", "Lifebuoy", "First Aid Box"]',
   '/uploads/seed/mangrove-forest-ride.jpg', 'available', 'active'),
  ('Lagoon Crest Pontoon', 'lagoon-crest-pontoon', 'Family Boat', 12, 2400.00, 'per_boat',
   'A spacious family pontoon with lounge seating, shade, and child-friendly guardrails.',
   '["Wraparound Lounge", "Teak Deck and Shade Roof", "Cooler Box", "Assisted Boarding"]',
   '["Child Life Vests", "Perimeter Guardrails", "First Aid Kit", "Lifebuoys"]',
   '/uploads/seed/premium-family-boat.jpg', 'available', 'active'),
  ('Azure Sovereign Yacht', 'azure-sovereign-yacht', 'Premium Boat', 8, 4200.00, 'per_boat',
   'A private day cruiser for sunset celebrations and premium coastal trips.',
   '["Private Sun Deck", "Welcome Refreshments", "Captain and Steward", "Marine Audio"]',
   '["Life Jackets", "GPS Tracker", "First Aid Kit", "Life Raft"]',
   '/uploads/seed/sunset-boating.jpg', 'available', 'active'),
  ('Chunnambar Voyager 30', 'chunnambar-voyager-30', 'Group Boat', 28, 100.00, 'per_person',
   'A high-capacity excursion boat for groups, reunions, and beach transfers.',
   '["28 Bench Seats", "PA Announcement System", "Sun Canopy", "Life Jacket Storage"]',
   '["Life Jackets", "Lifebuoys", "Marine Fire Kit", "Crew Support"]',
   '/uploads/seed/happy-tourists-boat.jpg', 'available', 'active')
ON DUPLICATE KEY UPDATE slug = VALUES(slug);

INSERT INTO packages
  (name, slug, short_description, description, duration_minutes, base_price, min_passengers, max_passengers, included_facilities, safety_info, image_url, is_featured, status)
VALUES
  ('Emerald Mangrove Tunnel Expedition', 'emerald-mangrove-tunnel-expedition',
   'Explore calm mangrove corridors and spot local birdlife.',
   'A guided cruise through Chunnambar mangroves with a captain, ecology commentary, and scenic stops.',
   60, 499.00, 1, 20,
   '["Captain and Eco Guide", "Life Jackets", "Bottled Water", "Jetty Boarding Assistance"]',
   'Wear the provided life jacket throughout the cruise and follow crew instructions in low-canopy areas.',
   '/uploads/seed/green-mangrove-tunnel.jpg', 1, 'active'),
  ('Paradise Island and River Mouth Escape', 'paradise-island-river-mouth-escape',
   'Cruise the estuary and visit the Paradise Beach sandbar.',
   'A backwater sightseeing cruise with a beach transfer and time to enjoy the island shore.',
   120, 749.00, 1, 28,
   '["Round-Trip Boat Transfer", "Estuary Cruise", "Paradise Beach Access", "Safety Gear"]',
   'Follow beach safety notices. Life jackets are required during boat transfers.',
   '/uploads/seed/paradise-beach.jpg', 1, 'active'),
  ('Golden Sunset Backwater Soiree', 'golden-sunset-backwater-soiree',
   'Enjoy a quiet evening cruise across the backwaters.',
   'A golden-hour trip for couples, families, and photographers, with scenic stops and refreshments.',
   90, 999.00, 2, 16,
   '["Golden-Hour Departure", "Herbal Cooler", "Photography Stops", "Life Jackets"]',
   'Children must remain with an adult. The crew may adjust the route for weather or visibility.',
   '/uploads/seed/sunset-boating.jpg', 1, 'active'),
  ('Arikamedu Heritage and Harbour Trail', 'arikamedu-heritage-harbour-trail',
   'Visit the harbour and river views near historic Arikamedu.',
   'A heritage cruise past the fishing harbour and along the Ariyankuppam riverbank.',
   90, 649.00, 1, 20,
   '["Heritage Route Commentary", "Harbour Views", "Refreshments", "Safety Briefing"]',
   'Wear comfortable footwear and follow the crew safety briefing. Life jackets are required aboard.',
   '/uploads/seed/fishing-harbour.jpg', 1, 'active'),
  ('Thrill and Tide Speed Boat Adventure', 'thrill-tide-speed-boat-adventure',
   'Take a fast-paced speed boat ride along the river mouth.',
   'A short coastal adventure with an experienced skipper and views of the river mouth.',
   45, 1199.00, 2, 6,
   '["Speed Boat Ride", "Life Vests", "Waterproof Phone Pouch", "Experienced Skipper"]',
   'Not recommended for pregnant guests or people with severe back or neck conditions. Follow skipper instructions.',
   '/uploads/seed/speed-boat-blue-water.jpg', 1, 'active')
ON DUPLICATE KEY UPDATE slug = VALUES(slug);

INSERT IGNORE INTO package_destinations (package_id, destination_id, stop_order)
SELECT p.id, d.id, mapping.stop_order
FROM (
  SELECT 'emerald-mangrove-tunnel-expedition' AS package_slug, 'mangrove-forest' AS destination_slug, 1 AS stop_order
  UNION ALL SELECT 'paradise-island-river-mouth-escape', 'river-mouth', 1
  UNION ALL SELECT 'paradise-island-river-mouth-escape', 'paradise-beach', 2
  UNION ALL SELECT 'golden-sunset-backwater-soiree', 'mangrove-forest', 1
  UNION ALL SELECT 'golden-sunset-backwater-soiree', 'river-mouth', 2
  UNION ALL SELECT 'arikamedu-heritage-harbour-trail', 'fishing-harbour', 1
  UNION ALL SELECT 'arikamedu-heritage-harbour-trail', 'arikamedu', 2
  UNION ALL SELECT 'thrill-tide-speed-boat-adventure', 'river-mouth', 1
  UNION ALL SELECT 'thrill-tide-speed-boat-adventure', 'paradise-beach', 2
) AS mapping
JOIN packages p ON p.slug = mapping.package_slug
JOIN destinations d ON d.slug = mapping.destination_slug;

INSERT INTO boat_schedules
  (package_id, boat_id, slot_label, start_time, end_time, max_slots_capacity, status)
SELECT p.id, NULL, slot.slot_label, slot.start_time, slot.end_time, slot.max_slots_capacity, 'active'
FROM (
  SELECT 'emerald-mangrove-tunnel-expedition' AS package_slug, 'Morning Mist (08:30 AM)' AS slot_label, '08:30:00' AS start_time, '09:30:00' AS end_time, 24 AS max_slots_capacity
  UNION ALL SELECT 'emerald-mangrove-tunnel-expedition', 'Mid-Morning (10:30 AM)', '10:30:00', '11:30:00', 24
  UNION ALL SELECT 'emerald-mangrove-tunnel-expedition', 'Afternoon Breeze (02:30 PM)', '14:30:00', '15:30:00', 24
  UNION ALL SELECT 'emerald-mangrove-tunnel-expedition', 'Evening Tide (04:30 PM)', '16:30:00', '17:30:00', 24
  UNION ALL SELECT 'paradise-island-river-mouth-escape', 'Early Island (08:30 AM)', '08:30:00', '10:30:00', 28
  UNION ALL SELECT 'paradise-island-river-mouth-escape', 'Coastal Noon (11:00 AM)', '11:00:00', '13:00:00', 28
  UNION ALL SELECT 'paradise-island-river-mouth-escape', 'Lagoon Afternoon (02:00 PM)', '14:00:00', '16:00:00', 28
  UNION ALL SELECT 'paradise-island-river-mouth-escape', 'Sunset Return (04:00 PM)', '16:00:00', '18:00:00', 28
  UNION ALL SELECT 'golden-sunset-backwater-soiree', 'Late Afternoon (04:00 PM)', '16:00:00', '17:30:00', 16
  UNION ALL SELECT 'golden-sunset-backwater-soiree', 'Golden Sunset (04:45 PM)', '16:45:00', '18:15:00', 16
  UNION ALL SELECT 'arikamedu-heritage-harbour-trail', 'Harbour Morning (08:00 AM)', '08:00:00', '09:30:00', 20
  UNION ALL SELECT 'arikamedu-heritage-harbour-trail', 'Heritage Midday (10:30 AM)', '10:30:00', '12:00:00', 20
  UNION ALL SELECT 'arikamedu-heritage-harbour-trail', 'Evening Trail (03:30 PM)', '15:30:00', '17:00:00', 20
  UNION ALL SELECT 'thrill-tide-speed-boat-adventure', 'Morning Thrill (09:00 AM)', '09:00:00', '09:45:00', 12
  UNION ALL SELECT 'thrill-tide-speed-boat-adventure', 'Bay Dash (11:30 AM)', '11:30:00', '12:15:00', 12
  UNION ALL SELECT 'thrill-tide-speed-boat-adventure', 'Afternoon Surge (03:00 PM)', '15:00:00', '15:45:00', 12
  UNION ALL SELECT 'thrill-tide-speed-boat-adventure', 'Sunset Run (04:45 PM)', '16:45:00', '17:30:00', 12
) AS slot
JOIN packages p ON p.slug = slot.package_slug
WHERE NOT EXISTS (
  SELECT 1 FROM boat_schedules existing
  WHERE existing.package_id = p.id AND existing.slot_label = slot.slot_label
);

INSERT INTO gallery (title, caption, category, image_url, is_instagram, display_order, status)
SELECT image.title, image.caption, image.category, image.image_url, image.is_instagram, image.display_order, 'active'
FROM (
  SELECT 'Aerial Backwater Confluence' AS title, 'Backwaters curving toward the Bay of Bengal.' AS caption, 'Backwaters' AS category, '/uploads/seed/hero-backwater-aerial.jpg' AS image_url, 1 AS is_instagram, 1 AS display_order
  UNION ALL SELECT 'Mangrove Canopy Passage', 'A gentle ride beneath the mangrove canopy.', 'Mangroves', '/uploads/seed/green-mangrove-tunnel.jpg', 1, 2
  UNION ALL SELECT 'Mangrove Wildlife Trail', 'A motor boat beside the mangrove roots.', 'Mangroves', '/uploads/seed/mangrove-forest-ride.jpg', 1, 3
  UNION ALL SELECT 'Trident Speed Boat Wake', 'A speed boat ride across blue water.', 'Boats', '/uploads/seed/speed-boat-blue-water.jpg', 1, 4
  UNION ALL SELECT 'Luxury Family Pontoon', 'A family boat moored at the jetty.', 'Boats', '/uploads/seed/premium-family-boat.jpg', 0, 5
  UNION ALL SELECT 'Chunnambar River Mouth', 'The estuary and coastal sandbar.', 'Backwaters', '/uploads/seed/scenic-river-mouth.jpg', 1, 6
  UNION ALL SELECT 'Traditional Fishing Harbour', 'Fishing boats at the harbour.', 'Backwaters', '/uploads/seed/fishing-harbour.jpg', 0, 7
  UNION ALL SELECT 'Paradise Beach Sandbar', 'A golden sandbar and palm-lined shore.', 'Beaches', '/uploads/seed/paradise-beach.jpg', 1, 8
  UNION ALL SELECT 'Twilight Sunset Cruise', 'Sunset reflections across the backwaters.', 'Sunset', '/uploads/seed/sunset-boating.jpg', 1, 9
  UNION ALL SELECT 'Certified Marine Safety Gear', 'Life jackets and safety equipment.', 'Safety & Crew', '/uploads/seed/safety-life-jacket.jpg', 0, 10
  UNION ALL SELECT 'Joyful Guests on Deck', 'Guests enjoying a guided boat trip.', 'Safety & Crew', '/uploads/seed/happy-tourists-boat.jpg', 1, 11
  UNION ALL SELECT 'Licensed Skippers and Crew', 'Experienced captains and crew.', 'Safety & Crew', '/uploads/seed/boat-captain.jpg', 0, 12
) AS image
WHERE NOT EXISTS (
  SELECT 1 FROM gallery existing WHERE existing.title = image.title
);

COMMIT;
