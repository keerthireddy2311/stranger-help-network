class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

const notFound = (resourceName = 'Resource') => {
  throw new AppError(`${resourceName} not found`, 404);
};

const notAuthorized = () => {
  throw new AppError('Not authorized', 403);
};

const badRequest = (message) => {
  throw new AppError(message, 400);
};

module.exports = { AppError, notFound, notAuthorized, badRequest };
