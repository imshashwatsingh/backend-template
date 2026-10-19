import ApiError from "../utils/api-error.js";

/**
 * Validation middleware.
 *
 * Accepts a DTO class, validates req.body against it, replaces req.body with
 * the sanitized value and forwards validation failures as ApiError.badRequest.
 */
const validate = (DtoClass) => {
  return (req, res, next) => {
    const { errors, value } = DtoClass.validate(req.body);

    if (errors) {
      return next(ApiError.badRequest(errors.join("; ")));
    }

    req.body = value;
    next();
  };
};

export default validate;
