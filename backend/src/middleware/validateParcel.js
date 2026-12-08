import mongoose from "mongoose";

function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body || {};
  const validDestination = typeof destinationCity === "string" && destinationCity.trim().length > 0;
  const parcelServiceType = serviceType ?? "standard";
  const validWeight = typeof weightKg === "number"
    && Number.isFinite(weightKg)
    && weightKg >= 0.1
    && weightKg <= 30;
  const validService = ["standard", "express"].includes(parcelServiceType);
  const validHubId = typeof originHubId === "string" && mongoose.isObjectIdOrHexString(originHubId);

  if (!validDestination || !validWeight || !validService || !validHubId) {
    return res.status(400).json({
      success: false,
      message: "Provide a destination city, a weight from 0.1 to 30 kg, a valid service type, and an origin hub ID.",
    });
  }

  req.body.destinationCity = destinationCity.trim();
  req.body.serviceType = parcelServiceType;
  return next();
}

export default validateParcel;
