import * as exampleService from "./example.service.js";
import ApiResponse from "../../common/utils/api-response.js";
import ApiError from "../../common/utils/api-error.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const parseId = (value) => {
  if (!UUID_REGEX.test(value)) {
    throw ApiError.badRequest("Invalid example ID");
  }
  return value;
};

const createExample = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { title, description } = req.body;

    const result = await exampleService.createExample({
      userId,
      title,
      description,
    });

    return ApiResponse.created(res, "Example created successfully", result);
  } catch (error) {
    next(error);
  }
};

const getExamples = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const result = await exampleService.getExamples({ userId });

    return ApiResponse.ok(res, "Examples retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};

const getExampleById = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const exampleId = parseId(req.params.id);

    const result = await exampleService.getExampleById({ userId, exampleId });

    return ApiResponse.ok(res, "Example retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};

const updateExample = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const exampleId = parseId(req.params.id);
    const { title, description } = req.body;

    const result = await exampleService.updateExample({
      userId,
      exampleId,
      title,
      description,
    });

    return ApiResponse.ok(res, "Example updated successfully", result);
  } catch (error) {
    next(error);
  }
};

const deleteExample = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const exampleId = parseId(req.params.id);

    const result = await exampleService.deleteExample({ userId, exampleId });

    return ApiResponse.ok(res, "Example deleted successfully", result);
  } catch (error) {
    next(error);
  }
};

export {
  createExample,
  getExamples,
  getExampleById,
  updateExample,
  deleteExample,
};
