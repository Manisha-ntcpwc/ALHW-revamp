// An error with an HTTP status. The app's error handler sends err.message to
// the client for these; any other error becomes a generic 500.
class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    if (details) this.details = details
  }
}

const badRequest = (message, details) => new HttpError(400, message, details)
const unauthorized = (message = 'Authentication required') => new HttpError(401, message)
const forbidden = (message = 'You do not have permission to do this') => new HttpError(403, message)
const notFound = (message = 'Not found') => new HttpError(404, message)
const conflict = (message) => new HttpError(409, message)

module.exports = { HttpError, badRequest, unauthorized, forbidden, notFound, conflict }
