function notFoundHandler(_req, res) {
  return res.status(404).json({ success: false, message: "Route not found." });
}

export default notFoundHandler;
