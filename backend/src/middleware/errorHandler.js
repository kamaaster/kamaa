'use strict';

/**
 * Maps Fabric chaincode errors to HTTP status codes
 */
function errorHandler(err, req, res, next) {
  console.error('Error:', err.message);

  // Fabric endorsement errors
  if (err.message && err.message.includes('endorsement failure')) {
    return res.status(403).json({
      success: false,
      error: 'Endorsement failed - insufficient permissions',
      details: err.message
    });
  }

  // Business rule violations from chaincode
  if (err.message && err.message.includes('already exists')) {
    return res.status(409).json({
      success: false,
      error: err.message
    });
  }

  if (err.message && err.message.includes('does not exist')) {
    return res.status(404).json({
      success: false,
      error: err.message
    });
  }

  if (err.message && err.message.includes('only Org')) {
    return res.status(403).json({
      success: false,
      error: err.message
    });
  }

  if (err.message && err.message.includes('not OPEN') ||
      err.message && err.message.includes('not ACTIVE') ||
      err.message && err.message.includes('not CERTIFIED') ||
      err.message && err.message.includes('not IN_TRANSIT') ||
      err.message && err.message.includes('not PROCESSING') ||
      err.message && err.message.includes('not GRADED') ||
      err.message && err.message.includes('not PURCHASED')) {
    return res.status(422).json({
      success: false,
      error: err.message
    });
  }

  if (err.message && err.message.includes('below floor price')) {
    return res.status(422).json({
      success: false,
      error: err.message
    });
  }

  if (err.message && err.message.includes('exceeds credit limit')) {
    return res.status(422).json({
      success: false,
      error: err.message
    });
  }

  if (err.message && err.message.includes('Invalid or expired token')) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized - invalid or expired token'
    });
  }

  // Default server error
  return res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
}

module.exports = errorHandler;
