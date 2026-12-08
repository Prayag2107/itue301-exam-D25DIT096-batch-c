import parcelEvents from "../events/parcelEvents.js";

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function sendBookingNotification(details) {
  let trackingId = "unknown";
  try {
    trackingId = details?.trackingId || trackingId;
    console.log(`[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} destination=${details?.destinationCity || "unknown"}`);
    await delay(2000);
    console.log(`[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId}`);
  } catch (error) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} trackingId=${trackingId}`, error);
  }
}

parcelEvents.on("parcel-booked", (details) => {
  void sendBookingNotification(details);
});
