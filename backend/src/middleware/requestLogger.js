function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    const path = req.originalUrl.split("?")[0];
    console.log(`[${req.method}] [${path}] [${res.statusCode}] [${elapsedMs.toFixed(1)} ms]`);
  });

  next();
}

export default requestLogger;
