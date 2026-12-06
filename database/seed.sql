-- AzureLagoon Boating & Backwater Tourism Seed Data
-- Select the target database before importing this file.

-- 1. Admins (Password: Admin@123)
INSERT INTO admins (id, full_name, email, password_hash, role, status) VALUES
(1, 'Karthik Subramanian', 'admin@azurelagoon.in', '$2b$10$2Q7MkWDThaLCXbb6W/7Y6Oy52Cv8kn5ouxGTJkvJv.qq30h/ShB.y', 'super_admin', 'active'),
(2, 'Meera Ramanathan', 'manager@azurelagoon.in', '$2b$10$2Q7MkWDThaLCXbb6W/7Y6Oy52Cv8kn5ouxGTJkvJv.qq30h/ShB.y', 'manager', 'active');

-- 2. Users (Password: User@123)
INSERT INTO users (id, full_name, email, phone, password_hash, city, status) VALUES
(1, 'Arjun Venkatesh', 'arjun@example.com', '9840123456', '$2b$10$Y/mLBdp2QTXwmrKXcSlTDeuqAGN4YIHpNvcr3sygS5uq/kSjw5UlG', 'Chennai', 'active'),
(2, 'Priya Nair', 'priya@example.com', '9895123456', '$2b$10$Y/mLBdp2QTXwmrKXcSlTDeuqAGN4YIHpNvcr3sygS5uq/kSjw5UlG', 'Bengaluru', 'active'),
(3, 'Rohan Deshmukh', 'rohan@example.com', '9820123456', '$2b$10$Y/mLBdp2QTXwmrKXcSlTDeuqAGN4YIHpNvcr3sygS5uq/kSjw5UlG', 'Mumbai', 'active');

-- 3. Destinations
INSERT INTO destinations (id, name, slug, tagline, description, location_details, latitude, longitude, highlights, best_time, image_url, is_popular, display_order, status) VALUES
(1, 'Mangrove Forest', 'mangrove-forest', 'Emerald canopies & tranquil tidal trails',
 'Cruise silently beneath lush Avicennia and Rhizophora mangrove tunnels where kingfishers, herons, and mudskippers thrive along mirror-calm backwater creeks.',
 'Chunnambar Northern Backwater Creek, Ariyankuppam, Puducherry', 11.8845000, 79.8065000,
 '["Natural Mangrove Canopy Tunnels", "Migratory Bird Watching", "Zero-Wake Eco Zones", "Guided Ecology Commentary"]',
 '06:30 AM – 10:30 AM & 04:00 PM – 05:45 PM',
 '/uploads/seed/mangrove-forest-ride.jpg', 1, 1, 'active'),

(2, 'River Mouth', 'river-mouth', 'Where emerald backwaters meet the Bay of Bengal',
 'Witness the dramatic meeting of calm backwater currents and rolling coastal swells at the Chunnambar estuary sandbar, framed by coconut groves and ocean breezes.',
 'Chunnambar Estuary & Sandbar Channel, Puducherry Coast', 11.8789000, 79.8192000,
 '["Estuary Confluence View", "Dolphin Spotting Zone", "Golden Hour Reflections", "Panaromic Sandbar Spit"]',
 '07:00 AM – 11:00 AM & 04:15 PM – 06:00 PM',
 '/uploads/seed/scenic-river-mouth.jpg', 1, 2, 'active'),

(3, 'Fishing Harbour', 'fishing-harbour', 'Vibrant coastal heritage & colourful catamarans',
 'Glide past Puducherry''s traditional fishing harbour lined with hand-painted wooden trawlers, morning catch auctions, and timeless maritime camaraderie.',
 'Thengaithittu Fishing Harbour Basin, Puducherry', 11.9012000, 79.8248000,
 '["Traditional Painted Wooden Boats", "Lighthouse & Pier Views", "Authentic Maritime Culture", "Photography Hotspot"]',
 '07:00 AM – 10:00 AM',
 '/uploads/seed/fishing-harbour.jpg', 1, 3, 'active'),

(4, 'Arikamedu', 'arikamedu', '2,000-year-old Indo-Roman maritime trading port',
 'Sail upstream along the Ariyankuppam riverbanks toward the ancient archaeological ruins of Arikamedu, once a thriving maritime crossroads with Roman amphorae and bead workshops.',
 'Ariyankuppam Riverbank, Kakayanthope, Puducherry', 11.9038000, 79.8154000,
 '["Ancient Brick Ruins View", "Heritage River Bend", "Shaded Palm Bank Trails", "Cultural Storytelling"]',
 '08:00 AM – 11:30 AM & 03:30 PM – 05:30 PM',
 '/uploads/seed/green-mangrove-tunnel.jpg', 1, 4, 'active'),

(5, 'Paradise Beach', 'paradise-beach', 'Secluded golden sandbar island accessible by boat',
 'Arrive by boat at Puducherry''s iconic golden sandbar island — flanked by calm backwaters on one side and sparkling turquoise surf on the other, complete with beach shacks and palm huts.',
 'Plage Paradiso Sandbar Island, Chunnambar, Puducherry', 11.8742000, 79.8226000,
 '["Boat-Access Only Island", "Crystal Clear Shallows", "Palm Shacks & Beach Chairs", "Sunrise & Sunset Photography"]',
 '08:30 AM – 05:30 PM',
 '/uploads/seed/paradise-beach.jpg', 1, 5, 'active');

-- 4. Boats (All 5 required categories)
INSERT INTO boats (id, name, slug, category, capacity, base_price, price_type, description, features, safety_equipment, image_url, availability_status, status) VALUES
(1, 'Trident 240 Speedster', 'trident-240-speedster', 'Speed Boat', 6, 1800.00, 'per_boat',
 'Twin-outboard fiberglass speed boat built for exhilarating coastal runs, tight estuary turns, and crisp ocean spray thrills.',
 '["240 HP Outboard Engine", "Cushioned Sport Bucket Seats", "Bluetooth Marine Audio", "Sun Bimini Canopy"]',
 '["ISO Certified Life Jackets", "Throw Ring Buoy", "Marine VHF Radio", "First Aid Kit"]',
 '/uploads/seed/speed-boat-blue-water.jpg', 'available', 'active'),

(2, 'Coromandel Wave Runner', 'coromandel-wave-runner', 'Motor Boat', 10, 150.00, 'per_person',
 'Smooth-gliding diesel motor cruiser ideal for mangrove exploration, wildlife photography, and relaxed scenic river tours.',
 '["Quiet Low-Wake Engine", "Open-Air Panoramic Deck", "Shaded Hardtop Roof", "Trained Eco Guide"]',
 '["Adult & Child Life Jackets", "Fire Extinguisher", "Lifebuoy Ring", "First Aid Box"]',
 '/uploads/seed/mangrove-forest-ride.jpg', 'available', 'active'),

(3, 'Lagoon Crest Pontoon', 'lagoon-crest-pontoon', 'Family Boat', 12, 2400.00, 'per_boat',
 'Spacious teak-trimmed family pontoon featuring plush wraparound lounge seating, gentle stability, and child-friendly guardrails.',
 '["Wraparound Cushioned Lounge", "Teak Decking & Shade Roof", "Chilled Cooler Box", "Stroller & Senior Friendly Boarding"]',
 '["Child-Sized Life Vests", "Full Perimeter Guardrails", "Emergency First Aid", "Lifebuoy Rings"]',
 '/uploads/seed/premium-family-boat.jpg', 'available', 'active'),

(4, 'Azure Sovereign Yacht', 'azure-sovereign-yacht', 'Premium Boat', 8, 4200.00, 'per_boat',
 'Bespoke luxury day cruiser designed for sunset celebrations, intimate proposals, and VIP coastal hospitality with dedicated captain and steward.',
 '["Private Upper Sun Deck", "Welcome Refreshments & Mocktails", "Dedicated Captain & Steward", "Premium Acoustic Sound System"]',
 '["SOLAS Grade Life Jackets", "GPS Marine Tracker", "Comprehensive First Aid", "Life Raft"]',
 '/uploads/seed/sunset-boating.jpg', 'available', 'active'),

(5, 'Chunnambar Voyager 30', 'chunnambar-voyager-30', 'Group Boat', 28, 100.00, 'per_person',
 'High-capacity double-awning excursion vessel tailored for corporate offsites, college groups, family reunions, and Paradise Beach shuttles.',
 '["28 Ergonomic Bench Seats", "PA Tour Announcement System", "Full Sun Canopy", "Life Jacket Storage Racks"]',
 '["32 Life Jackets", "Dual Lifebuoy Rings", "Marine Fire Kit", "Certified 2-Crew Team"]',
 '/uploads/seed/happy-tourists-boat.jpg', 'available', 'active');

-- 5. Packages
INSERT INTO packages (id, name, slug, short_description, description, duration_minutes, base_price, min_passengers, max_passengers, included_facilities, safety_info, image_url, is_featured, status) VALUES
(1, 'Emerald Mangrove Tunnel Expedition', 'emerald-mangrove-tunnel-expedition',
 'Glide deep into serene mangrove forest corridors and spot vibrant kingfishers along calm tidal creeks.',
 'Set sail from our private Chunnambar jetty into the heart of Puducherry''s thriving mangrove ecosystem. Your certified captain navigates silently through arching green canopy tunnels while sharing insights on coastal ecology, estuarine birdlife, and conservation.',
 60, 499.00, 1, 20,
 '["Certified Captain & Eco Guide", "Life Jackets for All Ages", "Complimentary Bottled Water", "Jetty Boarding Assistance"]',
 'All guests must wear provided ISO-certified life jackets throughout the cruise. Standing on seats inside low-canopy tunnels is strictly prohibited.',
 '/uploads/seed/green-mangrove-tunnel.jpg', 1, 'active'),

(2, 'Paradise Island & River Mouth Escape', 'paradise-island-river-mouth-escape',
 'Scenic backwater cruise across the estuary river mouth with extended island drop-off at Paradise Beach.',
 'Combine calm backwater sightseeing with golden coastal sands. Cross the dramatic River Mouth confluence where emerald lagoon water meets the Bay of Bengal, followed by leisurely beach time at Paradise Beach.',
 120, 749.00, 1, 28,
 '["Round-Trip Boat Transfer", "Estuary Confluence Cruise", "Paradise Beach Access", "Safety Gear & Crew Support"]',
 'Swimming beyond marked flags at Paradise Beach is not permitted. Life jackets are mandatory during all boat transit legs.',
 '/uploads/seed/paradise-beach.jpg', 1, 'active'),

(3, 'Golden Sunset Backwater Soiree', 'golden-sunset-backwater-soiree',
 'Unwind on tranquil golden waters as pastel skies reflect across the mangroves and river mouth.',
 'Designed for couples, photographers, and families seeking magic hour serenity. Watch the sun dip behind palm silhouettes while enjoying gentle acoustic ambiance and cool ocean breezes.',
 90, 999.00, 2, 16,
 '["Golden Hour Departure", "Welcome Herbal Cooler", "Dedicated Photography Stops", "Life Jackets & Ambient Lighting"]',
 'Boats return cleanly before dusk navigation cutoff. Children under 12 must remain accompanied by an adult on open decks.',
 '/uploads/seed/sunset-boating.jpg', 1, 'active'),

(4, 'Arikamedu Heritage & Harbour Trail', 'arikamedu-heritage-harbour-trail',
 'Discover 2,000-year-old Roman trade ruins at Arikamedu paired with the colourful Fishing Harbour.',
 'A captivating blend of living coastal culture and ancient history. Cruise past vibrant painted wooden trawlers at the Fishing Harbour before heading upstream along tranquil palm-lined bends toward Arikamedu.',
 90, 649.00, 1, 20,
 '["Heritage Route Narration", "Harbour & River Confluence", "Bottled Refreshments", "Safety Briefing & Vests"]',
 'Guests are advised to wear sun hats and comfortable footwear. Life vests are mandatory while aboard.',
 '/uploads/seed/fishing-harbour.jpg', 1, 'active'),

(5, 'Thrill & Tide Speed Boat Adventure', 'thrill-tide-speed-boat-adventure',
 'High-adrenaline speed boat run from the River Mouth to the open coastal bay and back.',
 'Feel the rush of wind and turquoise sea spray aboard our twin-outboard speed boat. Built for adventure seekers wanting brisk acceleration, sweeping turns across the river mouth, and crisp coastal panoramas.',
 45, 1199.00, 2, 6,
 '["High-Power Speed Boat Ride", "Fitted Sport Life Vests", "Waterproof Pouch for Phones", "Experienced Marine Skipper"]',
 'Not recommended for pregnant guests or individuals with severe back/neck conditions. Secure all loose hats and sunglasses before departure.',
 '/uploads/seed/speed-boat-blue-water.jpg', 1, 'active');

-- 6. Package Destinations
INSERT INTO package_destinations (package_id, destination_id, stop_order) VALUES
(1, 1, 1),
(2, 2, 1),
(2, 5, 2),
(3, 1, 1),
(3, 2, 2),
(4, 3, 1),
(4, 4, 2),
(5, 2, 1),
(5, 5, 2);

-- 7. Boat Schedules (4 daily time slots per package)
INSERT INTO boat_schedules (id, package_id, boat_id, slot_label, start_time, end_time, max_slots_capacity, status) VALUES
(1,  1, NULL, 'Morning Mist (08:30 AM)',    '08:30:00', '09:30:00', 24, 'active'),
(2,  1, NULL, 'Mid-Morning (10:30 AM)',     '10:30:00', '11:30:00', 24, 'active'),
(3,  1, NULL, 'Afternoon Breeze (02:30 PM)','14:30:00', '15:30:00', 24, 'active'),
(4,  1, NULL, 'Evening Tide (04:30 PM)',    '16:30:00', '17:30:00', 24, 'active'),

(5,  2, NULL, 'Early Island (08:30 AM)',    '08:30:00', '10:30:00', 28, 'active'),
(6,  2, NULL, 'Coastal Noon (11:00 AM)',    '11:00:00', '13:00:00', 28, 'active'),
(7,  2, NULL, 'Lagoon Afternoon (02:00 PM)','14:00:00', '16:00:00', 28, 'active'),
(8,  2, NULL, 'Sunset Return (04:00 PM)',   '16:00:00', '18:00:00', 28, 'active'),

(9,  3, NULL, 'Late Afternoon (04:00 PM)',  '16:00:00', '17:30:00', 16, 'active'),
(10, 3, NULL, 'Golden Sunset (04:45 PM)',   '16:45:00', '18:15:00', 16, 'active'),

(11, 4, NULL, 'Harbour Morning (08:00 AM)', '08:00:00', '09:30:00', 20, 'active'),
(12, 4, NULL, 'Heritage Midday (10:30 AM)', '10:30:00', '12:00:00', 20, 'active'),
(13, 4, NULL, 'Evening Trail (03:30 PM)',   '15:30:00', '17:00:00', 20, 'active'),

(14, 5, NULL, 'Morning Thrill (09:00 AM)',  '09:00:00', '09:45:00', 12, 'active'),
(15, 5, NULL, 'Bay Dash (11:30 AM)',        '11:30:00', '12:15:00', 12, 'active'),
(16, 5, NULL, 'Afternoon Surge (03:00 PM)', '15:00:00', '15:45:00', 12, 'active'),
(17, 5, NULL, 'Sunset Run (04:45 PM)',      '16:45:00', '17:30:00', 12, 'active');

-- 8. Coupons
INSERT INTO coupons (id, code, title, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, used_count, valid_from, valid_until, status) VALUES
(1, 'LAGOON15', '15% Off First Backwater Cruise', 'Save 15% (up to INR 500) on all mangrove and island packages.', 'percentage', 15.00, 1000.00, 500.00, 500, 18, '2025-01-01', '2028-12-31', 'active'),
(2, 'FAMILY300', 'Flat INR 300 Off Family Boats', 'Instant INR 300 discount for group and family bookings above INR 2,000.', 'fixed', 300.00, 2000.00, NULL, 300, 9, '2025-01-01', '2028-12-31', 'active'),
(3, 'SUNSET20', '20% Off Sunset Soiree', 'Enjoy 20% off (up to INR 700) on twilight and premium boat cruises.', 'percentage', 20.00, 1800.00, 700.00, 200, 5, '2025-01-01', '2028-12-31', 'active');

-- 9. Sample Confirmed Bookings
INSERT INTO bookings (id, booking_code, user_id, destination_id, package_id, boat_id, schedule_id, booking_date, passenger_count, customer_name, customer_email, customer_phone, special_requests, coupon_id, coupon_code, base_amount, boat_amount, discount_amount, tax_amount, total_amount, payment_option, paid_amount, due_amount, booking_status, payment_status) VALUES
(1, 'AZL-261205-A1B2C3', 1, 1, 1, 2, 1, DATE_ADD(CURDATE(), INTERVAL 5 DAY), 4, 'Arjun Venkatesh', 'arjun@example.com', '9840123456', 'Window seats near front bow if available', 1, 'LAGOON15', 1996.00, 600.00, 389.40, 110.33, 2316.93, 'full', 2316.93, 0.00, 'confirmed', 'paid'),
(2, 'AZL-261208-D4E5F6', 2, 5, 2, 3, 6, DATE_ADD(CURDATE(), INTERVAL 8 DAY), 6, 'Priya Nair', 'priya@example.com', '9895123456', 'Travelling with 2 kids, need child vests', 2, 'FAMILY300', 4494.00, 2400.00, 300.00, 329.70, 6923.70, 'advance', 2077.11, 4846.59, 'confirmed', 'partial');

INSERT INTO booking_passengers (booking_id, full_name, age, gender) VALUES
(1, 'Arjun Venkatesh', 32, 'male'),
(1, 'Divya Arjun', 29, 'female'),
(1, 'Vikram S', 34, 'male'),
(1, 'Sneha V', 31, 'female'),
(2, 'Priya Nair', 35, 'female'),
(2, 'Rahul Nair', 37, 'male'),
(2, 'Aarav Nair', 8, 'male'),
(2, 'Diya Nair', 6, 'female'),
(2, 'Lakshmi Nair', 61, 'female'),
(2, 'Gopinath Nair', 64, 'male');

INSERT INTO payments (booking_id, user_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, payment_method, payment_type, amount, currency, status, paid_at) VALUES
(1, 1, 'order_seed_001', 'pay_seed_001', 'sig_seed_verified_001', 'upi', 'full', 2316.93, 'INR', 'captured', NOW()),
(2, 2, 'order_seed_002', 'pay_seed_002', 'sig_seed_verified_002', 'card', 'advance', 2077.11, 'INR', 'captured', NOW());

-- 10. Reviews
INSERT INTO reviews (user_id, package_id, customer_name, customer_location, rating, title, comment, is_featured, status) VALUES
(1, 1, 'Arjun Venkatesh', 'Chennai', 5, 'Serene mangrove tunnels & immaculate boats',
 'Our morning ride through the green mangrove canopy was unforgettable. The captain slowed down whenever kingfishers perched nearby and every life jacket was spotless.', 1, 'approved'),
(2, 2, 'Priya Nair', 'Bengaluru', 5, 'Best family outing in Puducherry',
 'Booked the Lagoon Crest Pontoon for 6 of us including grandparents and kids. Boarding was effortless, Paradise Beach looked surreal, and the PDF pass made check-in instant.', 1, 'approved'),
(3, 5, 'Rohan Deshmukh', 'Mumbai', 5, 'Pure coastal adrenaline on the Speed Boat!',
 'The Trident 240 Speedster across the River Mouth had our whole group cheering. Safety briefing was thorough and the ocean views were postcard perfect.', 1, 'approved'),
(NULL, 3, 'Ananya & Siddharth', 'Hyderabad', 5, 'Dreamy sunset cruise on calm waters',
 'Watching the sky turn coral-gold over the backwaters with cool sea breeze and zero crowds felt like a private luxury retreat.', 1, 'approved');

-- 11. Gallery
INSERT INTO gallery (title, caption, category, image_url, is_instagram, display_order, status) VALUES
('Aerial Backwater Confluence', 'Emerald backwaters curving toward the turquoise Bay of Bengal at golden hour.', 'Backwaters', '/uploads/seed/hero-backwater-aerial.jpg', 1, 1, 'active'),
('Mangrove Canopy Passage', 'Cruising gently beneath interlocking green mangrove arches in morning light.', 'Mangroves', '/uploads/seed/green-mangrove-tunnel.jpg', 1, 2, 'active'),
('Mangrove Wildlife Trail', 'Open-deck motor boat gliding past vibrant mangrove prop roots.', 'Mangroves', '/uploads/seed/mangrove-forest-ride.jpg', 1, 3, 'active'),
('Trident Speed Boat Wake', 'High-speed coastal adventure cutting crisp white wakes across deep blue waters.', 'Boats', '/uploads/seed/speed-boat-blue-water.jpg', 1, 4, 'active'),
('Luxury Family Pontoon', 'Teak-decked family boat moored at the jetty with cushioned lounge seating.', 'Boats', '/uploads/seed/premium-family-boat.jpg', 0, 5, 'active'),
('Chunnambar River Mouth', 'Dramatic estuary sandbar separating serene river water and rolling ocean waves.', 'Backwaters', '/uploads/seed/scenic-river-mouth.jpg', 1, 6, 'active'),
('Traditional Fishing Harbour', 'Colourful painted fishing vessels resting in golden morning harbour reflections.', 'Backwaters', '/uploads/seed/fishing-harbour.jpg', 0, 7, 'active'),
('Paradise Beach Sandbar', 'Powdery golden sandbar and palm umbrellas framed by crystal turquoise shallows.', 'Beaches', '/uploads/seed/paradise-beach.jpg', 1, 8, 'active'),
('Twilight Sunset Cruise', 'Warm coral and amber reflections during our signature Golden Sunset Soiree.', 'Sunset', '/uploads/seed/sunset-boating.jpg', 1, 9, 'active'),
('Certified Marine Safety Gear', 'ISO-certified life jackets, lifebuoy rings, and medical kits inspected daily.', 'Safety & Crew', '/uploads/seed/safety-life-jacket.jpg', 0, 10, 'active'),
('Joyful Guests on Deck', 'Happy travellers enjoying guided mangrove sightseeing in full safety gear.', 'Safety & Crew', '/uploads/seed/happy-tourists-boat.jpg', 1, 11, 'active'),
('Licensed Skippers & Crew', 'Our seasoned coastal captains bring decades of local tide and navigation expertise.', 'Safety & Crew', '/uploads/seed/boat-captain.jpg', 0, 12, 'active');

-- 12. Blogs
INSERT INTO blogs (id, title, slug, excerpt, content, cover_image_url, category, author_name, read_time_minutes, status, published_at) VALUES
(1, 'Inside Puducherry''s Secret Mangrove Tunnels: Best Times & Wildlife Guide', 'inside-puducherry-mangrove-tunnels-guide',
 'Discover why early morning low-wake cruises offer the clearest reflections, kingfisher sightings, and cool canopy shade.',
 'Tucked just south of Puducherry''s French Quarter lies one of the Coromandel Coast''s richest estuarine habitats. As the Chunnambar backwaters branch into narrow tidal creeks, dense Rhizophora and Avicennia mangroves weave natural green tunnels overhead.\n\nFor photography lovers and families alike, the 08:30 AM departure offers glassy water reflections and active birdlife — look out for pied kingfishers, pond herons, and brahminy kites perched along sunlit branches.\n\nOur electric-quiet and low-wake motor boats ensure wildlife remains undisturbed while giving guests unobstructed 360-degree views.',
 '/uploads/seed/green-mangrove-tunnel.jpg', 'Nature & Ecology', 'Meera Ramanathan', 4, 'published', DATE_SUB(NOW(), INTERVAL 12 DAY)),

(2, 'First-Timer''s Guide to Paradise Beach: What to Pack & How Boat Transfers Work', 'first-timers-guide-paradise-beach',
 'Everything you need to know before hopping aboard a shuttle or private boat to Plage Paradiso sandbar island.',
 'Accessible exclusively across the tranquil Chunnambar backwaters, Paradise Beach feels worlds away from busy city roads. A 15-minute scenic boat transfer brings you to a sweeping golden sandbar bordered by calm lagoon waters on one side and gentle surf on the other.\n\nWe recommend packing reef-safe sunscreen, polarized sunglasses, dry bags for electronics, and light linen cover-ups. Changing cabanas and shaded palm huts await on shore, and pre-booking your departure slot online guarantees zero jetty queue waiting.',
 '/uploads/seed/paradise-beach.jpg', 'Travel Guide', 'Karthik Subramanian', 5, 'published', DATE_SUB(NOW(), INTERVAL 7 DAY)),

(3, 'Arikamedu by Water: Sailing Past a 2,000-Year-Old Indo-Roman Harbour', 'arikamedu-by-water-indo-roman-harbour',
 'Trace ancient maritime trade routes along the Ariyankuppam river bend on our cultural heritage boat tour.',
 'Long before modern lighthouses dotted the Coromandel shoreline, Roman merchant ships anchored near Arikamedu to trade Mediterranean wine amphorae and glass for fine Indian textiles and semi-precious stone beads.\n\nApproaching Arikamedu by river reveals the exact geographic genius of the ancient port: protected from rough monsoons by winding sandbanks yet seamlessly connected to the Bay of Bengal. Pair your heritage cruise with the nearby Fishing Harbour to see two millennia of coastal seamanship side by side.',
 '/uploads/seed/fishing-harbour.jpg', 'Heritage & Culture', 'Dr. Kavitha Sundaram', 6, 'published', DATE_SUB(NOW(), INTERVAL 3 DAY)),

(4, 'Marine Safety First: How We Inspect Every Boat, Jacket & Tide Window', 'marine-safety-first-inspection-standards',
 'A behind-the-scenes look at AzureLagoon''s daily pre-launch checklists, ISO life vests, and licensed captain briefings.',
 'Every unforgettable voyage begins with uncompromising safety discipline. At AzureLagoon Boating, each vessel undergoes a 14-point morning hull, engine, bilge, and radio check before passengers ever step onto the jetty.\n\nEvery seat corresponds to a dedicated ISO-certified adult or child-sized life jacket, backed by lifebuoys and marine first-aid kits. Live tide and wind advisories are monitored continuously so families, seniors, and thrill-seekers alike can relax with total peace of mind.',
 '/uploads/seed/safety-life-jacket.jpg', 'Safety & Fleet', 'Capt. Selvamani R', 3, 'published', DATE_SUB(NOW(), INTERVAL 1 DAY));

-- 13. FAQs
INSERT INTO faqs (question, answer, category, display_order, status) VALUES
('How early should we arrive at the jetty before our booked slot?',
 'Please arrive at AzureLagoon Main Jetty 20 minutes prior to your scheduled departure time for check-in, digital pass scanning, and life-jacket fitting.',
 'Booking & Check-in', 1, 'active'),
('Are life jackets mandatory and do you have sizes for children?',
 'Yes, ISO-certified life jackets are mandatory for every guest on board. We stock dedicated infant, child, and adult sizes on every vessel.',
 'Safety', 2, 'active'),
('Can I book with a 30% advance payment and pay the rest at the jetty?',
 'Yes! At Step 3 of checkout, you can choose either 100% Full Payment or 30% Advance Payment online via Razorpay and settle the remaining 70% at the jetty before boarding.',
 'Payments', 3, 'active'),
('What happens if weather or rough tides cancel my boat trip?',
 'Guest safety comes first. If our harbour master cancels a slot due to inclement weather or high swells, you receive a 100% full refund or instant complimentary rescheduling.',
 'Cancellations & Weather', 4, 'active'),
('How do I download my booking invoice or boarding pass?',
 'Immediately after payment confirmation, a downloadable PDF invoice button appears on the Booking Confirmation page, and you can also download it anytime from My Bookings.',
 'Booking & Check-in', 5, 'active'),
('Are private boat charters available for families or corporate groups?',
 'Absolutely. Our Trident 240 Speedster, Lagoon Crest Pontoon, and Azure Sovereign Yacht can be reserved as private per-boat charters, while our Group Boat handles up to 28 guests.',
 'Fleet & Packages', 6, 'active');

-- 14. Sample Contact Message
INSERT INTO contact_messages (full_name, email, phone, subject, message, status) VALUES
('Vikramaditya Rao', 'vikram.rao@example.com', '9845011223', 'Corporate Offsite Group Booking Inquiry',
 'Hello team, we are planning a 24-person team outing next month and would love a custom morning mangrove cruise followed by Paradise Beach.', 'new');
