function success(
  response,
  { status = 200, message = "Operation completed successfully", data = {} } = {},
) {
  return response.status(status).json({
    success: true,
    message,
    data,
  });
}

function noContent(response) {
  return response.status(204).send();
}

module.exports = { success, noContent };
