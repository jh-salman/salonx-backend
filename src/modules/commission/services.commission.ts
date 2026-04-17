/**
 * Commission — সার্ভিস / রিটেইল কমিশন রুল (Prisma: CommissionConfig, StylistServiceCommission, StylistProductCommission)
 *
 * TODO / ফিচার লিস্ট:
 * - [ ] salonId + userId দিয়ে CommissionConfig এক রো আনা / তৈরি / আপডেট (basis points: 1500 = 15%)
 * - [ ] defaultServiceCommissionBps, defaultRetailCommissionBps সেট ও ভ্যালিডেশন (0–10000 bps বা বিজনেস রুল)
 * - [ ] applySameRateToAllServices = true হলে সব সার্ভিসে ডিফল্ট % প্রয়োগ; false হলে StylistServiceCommission রো খোঁজা
 * - [ ] StylistServiceCommission: per (salonId, userId, serviceId) CRUD
 * - [ ] StylistProductCommission: per (salonId, userId, productId) CRUD
 * - [ ] রিজলভার: একটি সার্ভিস লাইনের জন্য কমিশন % — আগে ওভাররাইড, না থাকলে CommissionConfig ডিফল্ট
 * - [ ] রিজলভার: একটি প্রোডাক্ট লাইনের জন্য একই প্যাটার্ন
 * - [ ] optional membershipId দিয়ে SalonMembership-এর সাথে মিল আছে কিনা চেক (ইন্টেগ্রিটি)
 * - [ ] টেন্যান্ট আইসোলেশন: সব কোয়েরিতে salonId ফিল্টার (middleware বা সার্ভিস লেভেল)
 */
