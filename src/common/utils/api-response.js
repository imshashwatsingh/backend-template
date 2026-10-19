/**
 * Shared response helpers so controllers do not repeat the response envelope.
 */

/*
  Sample Response JSON:
  {
    "status": 200, // this will be added by the controller
    "success": true,
    "message": "Success",
    "data": null
  }
*/ 
class ApiResponse {
  static ok(res, message = "Success", data = null) {
    return res.status(200).json({
      success: true,
      message,
      data,
    });
  }

  static created(res, message = "Resource created", data = null) {
    return res.status(201).json({
      success: true,
      message,
      data,
    });
  }
}

export default ApiResponse;
