// Pasa a next() los errores de los handlers async. Express 5 ya lo hace solo; se mantiene
// para que el comportamiento no dependa de la versión.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
