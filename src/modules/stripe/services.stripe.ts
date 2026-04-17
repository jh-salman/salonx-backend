/**
 * Stripe — ইন্টিগ্রেশন + ওয়েবহুক সহায়তা (Prisma: ProcessedStripeEvent; User/Salon/Client stripe ফিল্ড)
 *
 * TODO / ফিচার লিস্ট:
 * - [ ] Stripe SDK init (env: STRIPE_SECRET_KEY)
 * - [ ] Connect: Onboarding link তৈরি; salon বা user এ stripeConnectAccountId সেভ
 * - [ ] PaymentIntent তৈরি করার হেল্পার (চেকআউট ফ্লোর সাথে)
 * - [ ] ওয়েবহুক: raw body দিয়ে সিগনেচার ভেরিফাই (STRIPE_WEBHOOK_SECRET)
 * - [ ] ProcessedStripeEvent: `stripeEventId` দিয়ে ডুপ্লিকেট স্কিপ (idempotency)
 * - [ ] ইভেন্ট হ্যান্ডলার: payment_intent.succeeded → Checkout PAID, PaymentLog লাইন, checkout stripe fields আপডেট
 * - [ ] charge.refunded / dispute — বিজনেস রুল অনুযায়ী লগ বা স্ট্যাটাস
 * - [ ] Client stripeCustomerId যখন কার্ড অন ফাইল
 */
