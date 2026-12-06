-- AzureLagoon Boating & Backwater Tourism Platform
-- MySQL 8.0+ Relational Database Schema
-- Select/create the target database before importing this file.

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS faqs;
DROP TABLE IF EXISTS blogs;
DROP TABLE IF EXISTS gallery;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS booking_passengers;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS coupons;
DROP TABLE IF EXISTS boat_schedules;
DROP TABLE IF EXISTS package_destinations;
DROP TABLE IF EXISTS packages;
DROP TABLE IF EXISTS boats;
DROP TABLE IF EXISTS destinations;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(25) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(500) NULL,
  city VARCHAR(100) NULL,
  status ENUM('active', 'suspended') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_phone (phone),
  INDEX idx_users_status (status)
) ENGINE=InnoDB;

-- 2. Admins
CREATE TABLE admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'manager', 'operator') NOT NULL DEFAULT 'manager',
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  last_login_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_admins_email (email),
  INDEX idx_admins_status (status)
) ENGINE=InnoDB;

-- 3. Destinations
CREATE TABLE destinations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(180) NOT NULL,
  tagline VARCHAR(255) NULL,
  description TEXT NOT NULL,
  location_details VARCHAR(255) NOT NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  highlights JSON NULL,
  best_time VARCHAR(120) NULL,
  image_url VARCHAR(500) NOT NULL,
  is_popular TINYINT(1) NOT NULL DEFAULT 0,
  display_order INT NOT NULL DEFAULT 0,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_destinations_slug (slug),
  INDEX idx_destinations_status_popular (status, is_popular),
  INDEX idx_destinations_order (display_order)
) ENGINE=InnoDB;

-- 4. Boats
CREATE TABLE boats (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(180) NOT NULL,
  category ENUM('Speed Boat', 'Motor Boat', 'Family Boat', 'Premium Boat', 'Group Boat') NOT NULL,
  capacity INT UNSIGNED NOT NULL,
  base_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  price_type ENUM('per_person', 'per_boat') NOT NULL DEFAULT 'per_person',
  description TEXT NOT NULL,
  features JSON NULL,
  safety_equipment JSON NULL,
  image_url VARCHAR(500) NOT NULL,
  availability_status ENUM('available', 'maintenance', 'retired') NOT NULL DEFAULT 'available',
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_boats_slug (slug),
  INDEX idx_boats_category_status (category, status, availability_status)
) ENGINE=InnoDB;

-- 5. Packages
CREATE TABLE packages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  slug VARCHAR(200) NOT NULL,
  short_description VARCHAR(320) NOT NULL,
  description TEXT NOT NULL,
  duration_minutes INT UNSIGNED NOT NULL,
  base_price DECIMAL(10, 2) NOT NULL,
  min_passengers INT UNSIGNED NOT NULL DEFAULT 1,
  max_passengers INT UNSIGNED NOT NULL DEFAULT 20,
  included_facilities JSON NULL,
  safety_info TEXT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_packages_slug (slug),
  INDEX idx_packages_status_featured (status, is_featured)
) ENGINE=InnoDB;

-- 6. Package Destinations (M:N Mapping)
CREATE TABLE package_destinations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  package_id INT UNSIGNED NOT NULL,
  destination_id INT UNSIGNED NOT NULL,
  stop_order INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_pkg_dest (package_id, destination_id),
  INDEX idx_pkg_dest_destination (destination_id),
  CONSTRAINT fk_pkg_dest_package
    FOREIGN KEY (package_id) REFERENCES packages(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pkg_dest_destination
    FOREIGN KEY (destination_id) REFERENCES destinations(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 7. Boat Schedules (Time Slots)
CREATE TABLE boat_schedules (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  package_id INT UNSIGNED NOT NULL,
  boat_id INT UNSIGNED NULL,
  slot_label VARCHAR(100) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_slots_capacity INT UNSIGNED NOT NULL DEFAULT 20,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_schedules_package_status (package_id, status),
  INDEX idx_schedules_boat (boat_id),
  INDEX idx_schedules_time (start_time, end_time),
  CONSTRAINT fk_schedules_package
    FOREIGN KEY (package_id) REFERENCES packages(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_schedules_boat
    FOREIGN KEY (boat_id) REFERENCES boats(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 8. Coupons
CREATE TABLE coupons (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL,
  title VARCHAR(150) NOT NULL,
  description VARCHAR(300) NULL,
  discount_type ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
  discount_value DECIMAL(10, 2) NOT NULL,
  min_order_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  max_discount_amount DECIMAL(10, 2) NULL,
  usage_limit INT UNSIGNED NULL,
  used_count INT UNSIGNED NOT NULL DEFAULT 0,
  valid_from DATE NOT NULL,
  valid_until DATE NOT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_coupons_code (code),
  INDEX idx_coupons_status_dates (status, valid_from, valid_until)
) ENGINE=InnoDB;

-- 9. Bookings
CREATE TABLE bookings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_code VARCHAR(32) NOT NULL,
  user_id INT UNSIGNED NULL,
  destination_id INT UNSIGNED NOT NULL,
  package_id INT UNSIGNED NOT NULL,
  boat_id INT UNSIGNED NOT NULL,
  schedule_id INT UNSIGNED NOT NULL,
  booking_date DATE NOT NULL,
  passenger_count INT UNSIGNED NOT NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(160) NOT NULL,
  customer_phone VARCHAR(25) NOT NULL,
  special_requests TEXT NULL,
  coupon_id INT UNSIGNED NULL,
  coupon_code VARCHAR(50) NULL,
  base_amount DECIMAL(10, 2) NOT NULL,
  boat_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(10, 2) NOT NULL,
  payment_option ENUM('full', 'advance') NOT NULL DEFAULT 'full',
  paid_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  due_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  booking_status ENUM('pending', 'confirmed', 'cancelled', 'completed') NOT NULL DEFAULT 'pending',
  payment_status ENUM('unpaid', 'partial', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'unpaid',
  cancellation_reason VARCHAR(500) NULL,
  cancelled_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_bookings_code (booking_code),
  INDEX idx_bookings_user (user_id),
  INDEX idx_bookings_availability (booking_date, schedule_id, boat_id, booking_status),
  INDEX idx_bookings_status_date (booking_status, booking_date),
  INDEX idx_bookings_payment_status (payment_status),
  CONSTRAINT fk_bookings_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_destination
    FOREIGN KEY (destination_id) REFERENCES destinations(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_package
    FOREIGN KEY (package_id) REFERENCES packages(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_boat
    FOREIGN KEY (boat_id) REFERENCES boats(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_schedule
    FOREIGN KEY (schedule_id) REFERENCES boat_schedules(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_coupon
    FOREIGN KEY (coupon_id) REFERENCES coupons(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 10. Booking Passengers
CREATE TABLE booking_passengers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id INT UNSIGNED NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  age INT UNSIGNED NULL,
  gender ENUM('male', 'female', 'other') NULL,
  id_proof_type VARCHAR(60) NULL,
  id_proof_number VARCHAR(80) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_passengers_booking (booking_id),
  CONSTRAINT fk_passengers_booking
    FOREIGN KEY (booking_id) REFERENCES bookings(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 11. Payments
CREATE TABLE payments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  razorpay_order_id VARCHAR(120) NULL,
  razorpay_payment_id VARCHAR(120) NULL,
  razorpay_signature VARCHAR(255) NULL,
  payment_method VARCHAR(60) NOT NULL DEFAULT 'razorpay',
  payment_type ENUM('full', 'advance', 'balance') NOT NULL DEFAULT 'full',
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  status ENUM('created', 'authorized', 'captured', 'failed', 'refunded') NOT NULL DEFAULT 'created',
  raw_payload JSON NULL,
  paid_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_payments_rzp_order (razorpay_order_id),
  UNIQUE KEY uq_payments_rzp_payment (razorpay_payment_id),
  INDEX idx_payments_booking (booking_id),
  INDEX idx_payments_status (status),
  CONSTRAINT fk_payments_booking
    FOREIGN KEY (booking_id) REFERENCES bookings(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_payments_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 12. Reviews
CREATE TABLE reviews (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,
  booking_id INT UNSIGNED NULL,
  package_id INT UNSIGNED NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_location VARCHAR(120) NULL,
  rating TINYINT UNSIGNED NOT NULL,
  title VARCHAR(180) NULL,
  comment TEXT NOT NULL,
  avatar_url VARCHAR(500) NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_reviews_status_featured (status, is_featured),
  INDEX idx_reviews_package (package_id),
  CONSTRAINT fk_reviews_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_reviews_booking
    FOREIGN KEY (booking_id) REFERENCES bookings(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_reviews_package
    FOREIGN KEY (package_id) REFERENCES packages(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 13. Gallery
CREATE TABLE gallery (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  caption VARCHAR(320) NULL,
  category ENUM('Mangroves', 'Boats', 'Backwaters', 'Beaches', 'Sunset', 'Safety & Crew') NOT NULL DEFAULT 'Backwaters',
  image_url VARCHAR(500) NOT NULL,
  is_instagram TINYINT(1) NOT NULL DEFAULT 0,
  display_order INT NOT NULL DEFAULT 0,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_gallery_category_status (category, status),
  INDEX idx_gallery_instagram (is_instagram, status)
) ENGINE=InnoDB;

-- 14. Blogs
CREATE TABLE blogs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  slug VARCHAR(240) NOT NULL,
  excerpt VARCHAR(450) NOT NULL,
  content LONGTEXT NOT NULL,
  cover_image_url VARCHAR(500) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Travel Guide',
  author_name VARCHAR(120) NOT NULL DEFAULT 'AzureLagoon Editorial',
  read_time_minutes INT UNSIGNED NOT NULL DEFAULT 4,
  status ENUM('draft', 'published') NOT NULL DEFAULT 'published',
  published_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_blogs_slug (slug),
  INDEX idx_blogs_status_published (status, published_at)
) ENGINE=InnoDB;

-- 15. FAQs
CREATE TABLE faqs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  question VARCHAR(500) NOT NULL,
  answer TEXT NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'General',
  display_order INT NOT NULL DEFAULT 0,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_faqs_status_order (status, display_order)
) ENGINE=InnoDB;

-- 16. Contact Messages
CREATE TABLE contact_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(25) NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('new', 'in_progress', 'resolved') NOT NULL DEFAULT 'new',
  admin_notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_contact_status (status, created_at)
) ENGINE=InnoDB;
