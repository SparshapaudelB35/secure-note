const ApiError = require("../utils/apiError");

const validationMiddleware = (schemas) => (request, _response, next) => {
  for (const property of ["body", "params", "query"]) {
    if (!schemas[property]) continue;
    const result = schemas[property].safeParse(request[property]);
    if (!result.success) {
      return next(
        new ApiError(
          422,
          "Request validation failed",
          result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        ),
      );
    }
    request[property] = result.data;
  }
  next();
};

module.exports = validationMiddleware;
