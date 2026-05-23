const createErrorObject = (e,s,next) => {
    const error = new Error(e);
    error.name = s;
    next(error)
}
module.exports = createErrorObject