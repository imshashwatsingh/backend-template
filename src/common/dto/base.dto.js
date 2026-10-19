import Joi from "joi";

/**
 * Base class for all DTOs.
 *
 * Inherit from this class and override the static `schema` to validate data.
 * `validate(data)` returns a normalized shape: { errors, value }.
 */
class BaseDto {
  static schema = Joi.object({});

  static validate(data) {
    const { error, value } = this.schema.validate(data, {
      abortEarly: false, // return all errors
      stripUnknown: true, // remove unknown keys
    });

    if (error) {
      const errors = error.details.map((detail) => detail.message);
      return { errors, value: null };
    }

    return { errors: null, value };
  }
}

export default BaseDto;
