import * as authService from "./auth.service.js";
import ApiResponse from "../../common/utils/api-response.js";

/**
 * Register a new user
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const result = await authService.register({ name, email, password });

    return ApiResponse.created(res, "User registered successfully", result);
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await authService.login({ email, password });

    return ApiResponse.ok(res, "Login successful", result);
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token
 */
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;

    const result = await authService.refreshToken(token);

    return ApiResponse.ok(res, "Access token refreshed", result);
  } catch (error) {
    next(error);
  }
};

/**
 * Logout user
 */
const logout = async (req, res, next) => {
  try {
    await authService.logout(req.user.id);

    return ApiResponse.ok(res, "Logout successful");
  } catch (error) {
    next(error);
  }
};

/**
 * Get the signed-in user
 */
const getMe = async (req, res, next) => {
  try {
    return ApiResponse.ok(res, "User data retrieved", req.user);
  } catch (error) {
    next(error);
  }
};

export { register, login, refreshToken, logout, getMe };
