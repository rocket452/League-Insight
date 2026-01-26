const { RateLimiterMemory } = require('rate-limiter-flexible');

/**
 * Rate limiting middleware to prevent API abuse
 */
const setupRateLimiting = () => {
  const rateLimiter = new RateLimiterMemory({
    points: process.env.RATE_LIMIT_REQUESTS || 100,
    duration: (process.env.RATE_LIMIT_WINDOW_MS || 120000) / 1000,
  });

  return async (req, res, next) => {
    try {
      const key = req.ip;
      await rateLimiter.consume(key);
      next();
    } catch (error) {
      res.status(429).json({
        error: 'Too many requests',
        message: 'Please try again later'
      });
    }
  };
};

module.exports = {
  setupRateLimiting
};