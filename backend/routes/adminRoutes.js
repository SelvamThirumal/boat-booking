const express = require('express');
const router = express.Router();
const { authenticateAdmin } = require('../middleware/authMiddleware');
const { uploadImage, withFolder } = require('../middleware/uploadMiddleware');

const adminController = require('../controllers/adminController');
const destController = require('../controllers/destinationController');
const pkgController = require('../controllers/packageController');
const boatController = require('../controllers/boatController');
const scheduleController = require('../controllers/scheduleController');
const couponController = require('../controllers/couponController');
const reviewController = require('../controllers/reviewController');
const galleryController = require('../controllers/galleryController');
const blogController = require('../controllers/blogController');
const faqController = require('../controllers/faqController');
const contactController = require('../controllers/contactController');

router.use(authenticateAdmin);

// Dashboard stats
router.get('/stats', adminController.getDashboardStats);

// Users
router.get('/users', adminController.listUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);

// Bookings & Payments
router.get('/bookings', adminController.listBookings);
router.patch('/bookings/:id', adminController.updateBookingStatus);
router.get('/payments', adminController.listPayments);

// Destinations
router.get('/destinations', (req, res, next) => {
  req.query.includeInactive = 'true';
  destController.listDestinations(req, res, next);
});
router.post('/destinations', withFolder('destinations'), uploadImage.single('image'), destController.createDestination);
router.put('/destinations/:id', withFolder('destinations'), uploadImage.single('image'), destController.updateDestination);
router.delete('/destinations/:id', destController.deleteDestination);

// Packages
router.get('/packages', (req, res, next) => {
  req.query.includeInactive = 'true';
  pkgController.listPackages(req, res, next);
});
router.post('/packages', withFolder('packages'), uploadImage.single('image'), pkgController.createPackage);
router.put('/packages/:id', withFolder('packages'), uploadImage.single('image'), pkgController.updatePackage);
router.delete('/packages/:id', pkgController.deletePackage);

// Boats
router.get('/boats', (req, res, next) => {
  req.query.includeInactive = 'true';
  boatController.listBoats(req, res, next);
});
router.post('/boats', withFolder('boats'), uploadImage.single('image'), boatController.createBoat);
router.put('/boats/:id', withFolder('boats'), uploadImage.single('image'), boatController.updateBoat);
router.delete('/boats/:id', boatController.deleteBoat);

// Schedules / Time Slots
router.get('/schedules', scheduleController.listAllSchedules);
router.post('/schedules', scheduleController.createSchedule);
router.put('/schedules/:id', scheduleController.updateSchedule);
router.delete('/schedules/:id', scheduleController.deleteSchedule);

// Coupons
router.get('/coupons', couponController.listAdminCoupons);
router.post('/coupons', couponController.createCoupon);
router.put('/coupons/:id', couponController.updateCoupon);
router.delete('/coupons/:id', couponController.deleteCoupon);

// Reviews
router.get('/reviews', reviewController.listAdminReviews);
router.patch('/reviews/:id', reviewController.updateReview);
router.delete('/reviews/:id', reviewController.deleteReview);

// Gallery
router.get('/gallery', (req, res, next) => {
  req.query.includeInactive = 'true';
  galleryController.listGallery(req, res, next);
});
router.post('/gallery', withFolder('gallery'), uploadImage.single('image'), galleryController.createGalleryItem);
router.put('/gallery/:id', withFolder('gallery'), uploadImage.single('image'), galleryController.updateGalleryItem);
router.delete('/gallery/:id', galleryController.deleteGalleryItem);

// Blogs
router.get('/blogs', (req, res, next) => {
  req.query.includeAll = 'true';
  blogController.listBlogs(req, res, next);
});
router.post('/blogs', withFolder('blogs'), uploadImage.single('image'), blogController.createBlog);
router.put('/blogs/:id', withFolder('blogs'), uploadImage.single('image'), blogController.updateBlog);
router.delete('/blogs/:id', blogController.deleteBlog);

// FAQs
router.get('/faqs', (req, res, next) => {
  req.query.includeInactive = 'true';
  faqController.listFaqs(req, res, next);
});
router.post('/faqs', faqController.createFaq);
router.put('/faqs/:id', faqController.updateFaq);
router.delete('/faqs/:id', faqController.deleteFaq);

// Contact Messages
router.get('/messages', contactController.listContactMessages);
router.patch('/messages/:id', contactController.updateContactMessage);
router.delete('/messages/:id', contactController.deleteContactMessage);

module.exports = router;
