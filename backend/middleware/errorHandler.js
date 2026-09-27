const errorHandler = (err, req, res, next) => {
  console.error('Error Details:', {
    message: err.message,
    code: err.code,
    status: err.status,
    path: req.path,
    method: req.method,
    origin: req.get('origin')
  });

  // CORS error handling
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      message: 'CORS policy violation. Origin not allowed.',
      origin: req.get('origin')
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation error',
      errors: err.errors
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      message: 'Duplicate entry',
      fields: err.errors.map(e => e.path)
    });
  }

  if (err.message?.includes('File type') || err.message?.includes('file')) {
    return res.status(400).json({
      message: err.message || 'File upload error'
    });
  }

  res.status(err.statusCode || err.status || 500).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
