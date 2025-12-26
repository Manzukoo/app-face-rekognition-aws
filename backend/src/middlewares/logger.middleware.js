const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  if (req.body) {
    console.log("Body:", req.body);
  }
  next();
};

export default logger;
