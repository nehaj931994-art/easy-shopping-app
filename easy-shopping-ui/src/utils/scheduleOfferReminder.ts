/**
 * ── scheduleOfferReminder ────────────────────────────────────────────────────
 * MOCK UTILITY — simulates the backend logic of scheduling a push notification
 * for a specific upcoming offer.
 *
 * In production this function will:
 *   1. Register a local push notification via the OS notification API
 *      (e.g. Notification.requestPermission on web, or
 *       @capacitor/local-notifications on iOS/Android).
 *   2. Schedule the notification to fire at the exact `offerDate` start time
 *      so the user receives a tap-able alert on their device lock screen.
 *   3. Persist the scheduled notification ID to the backend so it survives
 *      app restarts and can be cancelled via the "Cancel Reminder" action.
 *
 * For now this mock simply logs the schedule to the console with a formatted
 * time-remaining message, confirming the "Remind Me" pipeline is wired correctly
 * end-to-end.
 *
 * @param offerDate  The exact start_date of the upcoming offer as a JS Date
 * @param offerDetails Metadata needed to compose the notification body
 *                     (id, title, brand, discount)
 */
export function scheduleOfferReminder(
  offerDate: Date,
  offerDetails: {
    id: string;
    title: string;
    brand: string;
    discount: string;
  },
): void {
  const now = new Date();
  const msUntilOffer = offerDate.getTime() - now.getTime();

  // Guard: don't schedule if the offer has already started
  if (msUntilOffer <= 0) {
    console.warn(
      '[scheduleOfferReminder] Offer already started — skipping notification',
      offerDetails,
    );
    return;
  }

  const daysUntil = Math.ceil(msUntilOffer / (1000 * 60 * 60 * 24));
  const hoursUntil = Math.ceil(msUntilOffer / (1000 * 60 * 60));
  const minutesUntil = Math.ceil(msUntilOffer / (1000 * 60));

  const timeLabel =
    minutesUntil < 60
      ? `${minutesUntil} minute(s)`
      : hoursUntil < 24
        ? `${hoursUntil} hour(s)`
        : `${daysUntil} day(s)`;

  // ── Mock notification payload ─────────────────────────────────────────
  // In production this would call:
  //   LocalNotifications.schedule({
  //     notifications: [{
  //       id: hash(offerDetails.id),
  //       title: `⚡ ${offerDetails.brand} Sale Starts!`,
  //       body: `${offerDetails.title} — ${offerDetails.discount} now live!`,
  //       schedule: { at: offerDate },
  //       sound: 'notification.wav',
  //       smallIcon: 'ic_notification_offer',
  //     }]
  //   });

  console.log(
    `%c[scheduleOfferReminder] 📲 Push notification scheduled`,
    'color: #f59e0b; font-weight: bold;',
    {
      offerId: offerDetails.id,
      title: offerDetails.title,
      brand: offerDetails.brand,
      discount: offerDetails.discount,
      scheduledFor: offerDate.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      timeUntil: timeLabel,
      message: `⚡ "${offerDetails.title}" from ${offerDetails.brand} will fire a local notification exactly at start time (${offerDate.toISOString()}).`,
    },
  );
}