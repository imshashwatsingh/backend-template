import * as healthService from "./health.service.js";
import ApiResponse from "../../common/utils/api-response.js";

const getHealth = (req, res, next) => {
  try {
    const result = healthService.getHealth();

    return ApiResponse.ok(res, "Service is healthy", result);
  } catch (error) {
    next(error);
  }
};

export { getHealth };
