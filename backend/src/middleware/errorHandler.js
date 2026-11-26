export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error(err);

  // Prisma Errors
  if (err.code === 'P2002') {
    const field = err.meta?.target?.[0] || 'Field';
    error.message = `${field} already exists.`;
    return res.status(400).json({ success: false, error: error.message });
  }

  if (err.code === 'P2025') {
    error.message = 'Record not found.';
    return res.status(404).json({ success: false, error: error.message });
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error'
  });
};
