const mongoose = require('mongoose');
const Url = require('../models/Url');
const generateShortCode = require('../utils/generateShortCode');
const validateUrl = require('../utils/validateUrl');
const renderStatusPage = require('../utils/renderStatusPage');

const getBaseUrl = (req) => {
  if (process.env.BASE_URL) {
    return process.env.BASE_URL.replace(/\/+$/, '');
  }
  return `${req.protocol}://${req.get('host')}`;
};

const formatUrl = (urlDoc, baseUrl) => ({
  id: urlDoc._id,
  originalUrl: urlDoc.originalUrl,
  shortCode: urlDoc.shortCode,
  shortUrl: `${baseUrl}/${urlDoc.shortCode}`,
  clicks: urlDoc.clicks,
  isActive: urlDoc.isActive,
  createdAt: urlDoc.createdAt,
});

// @desc    Create a shortened URL
// @route   POST /api/urls
// @access  Private
const createShortUrl = async (req, res, next) => {
  try {
    const { originalUrl } = req.body;
    const validation = validateUrl(originalUrl);

    if (!validation.valid) {
      return res.status(400).json({ message: validation.error });
    }

    let shortCode = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = generateShortCode(6);
      const exists = await Url.exists({ shortCode: candidate });
      if (!exists) {
        shortCode = candidate;
        break;
      }
    }

    if (!shortCode) {
      shortCode = generateShortCode(8);
    }

    const url = await Url.create({
      userId: req.user._id,
      originalUrl: validation.normalizedUrl,
      shortCode,
    });

    const baseUrl = getBaseUrl(req);
    return res.status(201).json({
      url: formatUrl(url, baseUrl),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all URLs belonging to logged-in user
// @route   GET /api/urls
// @access  Private
const getUserUrls = async (req, res, next) => {
  try {
    const urls = await Url.find({ userId: req.user._id }).sort({ createdAt: -1 });
    const baseUrl = getBaseUrl(req);

    return res.status(200).json({
      urls: urls.map((url) => formatUrl(url, baseUrl)),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard statistics for logged-in user
// @route   GET /api/urls/stats
// @access  Private
const getUrlStats = async (req, res, next) => {
  try {
    const [result] = await Url.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: null,
          totalUrls: { $sum: 1 },
          activeUrls: {
            $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] },
          },
          totalClicks: { $sum: '$clicks' },
        },
      },
    ]);

    const stats = result
      ? {
          totalUrls: result.totalUrls,
          activeUrls: result.activeUrls,
          totalClicks: result.totalClicks,
        }
      : {
          totalUrls: 0,
          activeUrls: 0,
          totalClicks: 0,
        };

    return res.status(200).json({ stats });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a URL owned by the logged-in user
// @route   DELETE /api/urls/:id
// @access  Private
const deleteUrl = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid URL ID' });
    }

    const url = await Url.findById(id);
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    if (url.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this URL' });
    }

    await url.deleteOne();

    return res.status(200).json({
      message: 'URL deleted successfully',
      id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Redirect to original URL and increment click count
// @route   GET /:shortCode
// @access  Public
const redirectToOriginalUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

    const url = await Url.findOne({ shortCode });

    if (!url) {
      if (req.accepts('html')) {
        return res.status(404).send(
          renderStatusPage({
            statusCode: 404,
            badge: '404 • Not Found',
            title: 'Short link not found',
            description:
              'This LinkOps URL does not exist or may have been deleted by its owner.',
            clientUrl,
          })
        );
      }
      return res.status(404).json({ message: 'Short URL not found' });
    }

    if (!url.isActive) {
      if (req.accepts('html')) {
        return res.status(410).send(
          renderStatusPage({
            statusCode: 410,
            badge: 'Inactive Link',
            title: 'This link is currently inactive',
            description:
              'The owner of this LinkOps URL has disabled redirection for this link.',
            clientUrl,
          })
        );
      }
      return res.status(410).json({ message: 'This short URL is inactive' });
    }

    await Url.updateOne({ _id: url._id }, { $inc: { clicks: 1 } });

    return res.redirect(302, url.originalUrl);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createShortUrl,
  getUserUrls,
  getUrlStats,
  deleteUrl,
  redirectToOriginalUrl,
};
