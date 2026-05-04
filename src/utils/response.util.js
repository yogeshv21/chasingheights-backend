export const successResponse = (message, data, statusCode = 200) => {
  return {
    success: true,
    message,
    data
  };
};
