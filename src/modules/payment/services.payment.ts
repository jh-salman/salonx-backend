/**
 * Payment — লেজার (Prisma: PaymentLog)
 *
 * TODO / ফিচার লিস্ট:
 * - [ ] PaymentLog তৈরি: category (SERVICE, RETAIL, TIP, …), amountCents, isTip, source (STRIPE, CASH, MANUAL)
 * - [ ] appointmentId, checkoutId, checkoutLineItemId লিংক (অনুযায়ী optional)
 * - [ ] stylistId — কার কমিশন/স্প্লিট; commissionBpsApplied / commissionAmountCents স্ন্যাপশট স্টোর
 * - [ ] payoutPeriodId সেট (পিরিয়ড লক করার পর বা ম্যানুয়াল অ্যাসাইন)
 * - [ ] externalRef — Stripe charge/payment_intent id
 * - [ ] লিস্ট ফিল্টার: salonId, তারিখ রেঞ্জ, stylistId, appointmentId, category (pagination)
 * - [ ] রিপোর্ট অ্যাগ্রিগেট: সেলুন/স্টাইলিস্ট অনুযায়ী sum (পিরিয়ড লকের জন্য)
 * - [ ] টেন্যান্ট আইসোলেশন: সব অপারেশনে salonId
 */
