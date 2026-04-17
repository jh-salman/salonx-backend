/**
 * Commission — HTTP হ্যান্ডলার
 *
 * TODO / ফিচার লিস্ট:
 * - [ ] GET /api/v1/salons/:salonId/commission-configs বা stylist-scoped: current user / :userId
 * - [ ] PUT/PATCH এক স্টাইলিস্টের CommissionConfig (অনুমতি: OWNER/ADMIN)
 * - [ ] GET/POST/PATCH/DELETE StylistServiceCommission ওভাররাইড (বাল্ক আপডেট ঐচ্ছিক)
 * - [ ] GET/POST/PATCH/DELETE StylistProductCommission ওভাররাইড
 * - [ ] POST /resolve?serviceId=... — প্রিভিউ: এই সার্ভিসে কত % লাগবে (UI টুলটিপ)
 * - [ ] রিকোয়েস্ট বডি ভ্যালিডেশন (zod বা ইতিমধ্যে যা আছে)
 * - [ ] 403 যদি মেম্বার না হয় বা রোল যথেষ্ট না হয়
 */
