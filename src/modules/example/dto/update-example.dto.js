import Joi from "joi";
import BaseDto from "../../../common/dto/base.dto.js";

class UpdateExampleDto extends BaseDto {
  static schema = Joi.object({
    title: Joi.string().trim().min(1).max(120),
    description: Joi.string().allow("").max(1000),
  }).min(1);
}

export default UpdateExampleDto;
