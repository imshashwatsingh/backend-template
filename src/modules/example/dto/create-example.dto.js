import Joi from "joi";
import BaseDto from "../../../common/dto/base.dto.js";

class CreateExampleDto extends BaseDto {
  static schema = Joi.object({
    title: Joi.string().trim().min(1).max(120).required(),
    description: Joi.string().allow("").max(1000).optional(),
  });
}

export default CreateExampleDto;
