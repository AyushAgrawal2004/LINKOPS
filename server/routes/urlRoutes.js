const express = require('express');
const {
  createShortUrl,
  getUserUrls,
  getUrlStats,
  deleteUrl,
} = require('../controllers/urlController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/stats', getUrlStats);
router.route('/').get(getUserUrls).post(createShortUrl);
router.delete('/:id', deleteUrl);

module.exports = router;
