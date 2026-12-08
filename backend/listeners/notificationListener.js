import parcelEvents from '../events/parcelEvents.js';

function simulateSmsNotification({ trackingId, destinationCity, email }) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ trackingId, destinationCity, email });
    }, 2000);
  });
}

parcelEvents.on('parcel-booked', async (payload = {}) => {
  try {
    const { trackingId, destinationCity, email } = payload;
    console.log(
      `[NOTIFY] start [${new Date().toISOString()}] trackingId=${trackingId} email=${email || 'unknown'} destination=${destinationCity}`
    );

    await simulateSmsNotification({ trackingId, destinationCity, email });

    console.log(
      `[NOTIFY] done [${new Date().toISOString()}] trackingId=${trackingId} email=${email || 'unknown'} destination=${destinationCity}`
    );
  } catch (err) {
    console.error('[NOTIFY] error:', err);
  }
});
