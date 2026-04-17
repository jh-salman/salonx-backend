-- CreateEnum
CREATE TYPE "PayoutPeriodStatus" AS ENUM ('OPEN', 'LOCKED', 'PAID');

-- CreateEnum
CREATE TYPE "CheckoutLineKind" AS ENUM ('SERVICE', 'PRODUCT', 'FEE', 'TIP', 'OTHER');

-- CreateEnum
CREATE TYPE "PaymentCategory" AS ENUM ('SERVICE', 'RETAIL', 'TIP', 'CASH_SERVICE', 'OTHER_DIGITAL', 'OTHER');

-- CreateEnum
CREATE TYPE "PaymentLineSource" AS ENUM ('STRIPE', 'CASH', 'MANUAL', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "WaitlistStatus" AS ENUM ('PENDING', 'CONTACTED', 'CONVERTED', 'CANCELLED');

-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "primaryStylistId" TEXT;

-- AlterTable
ALTER TABLE "Checkout" ADD COLUMN     "stripeChargeId" TEXT,
ADD COLUMN     "stripePaymentIntentId" TEXT;

-- AlterTable
ALTER TABLE "Client" ADD COLUMN     "stripeCustomerId" TEXT;

-- AlterTable
ALTER TABLE "Salon" ADD COLUMN     "stripeConnectAccountId" TEXT;

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "stripeConnectAccountId" TEXT;

-- CreateTable
CREATE TABLE "CommissionConfig" (
    "id" TEXT NOT NULL,
    "salonId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "membershipId" TEXT,
    "defaultServiceCommissionBps" INTEGER NOT NULL,
    "defaultRetailCommissionBps" INTEGER,
    "applySameRateToAllServices" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommissionConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StylistServiceCommission" (
    "id" TEXT NOT NULL,
    "salonId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "commissionBps" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StylistServiceCommission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StylistProductCommission" (
    "id" TEXT NOT NULL,
    "salonId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "commissionBps" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StylistProductCommission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayoutPeriod" (
    "id" TEXT NOT NULL,
    "salonId" TEXT NOT NULL,
    "label" TEXT,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "status" "PayoutPeriodStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PayoutPeriod_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CheckoutLineItem" (
    "id" TEXT NOT NULL,
    "checkoutId" TEXT NOT NULL,
    "kind" "CheckoutLineKind" NOT NULL,
    "serviceId" TEXT,
    "productId" TEXT,
    "nameSnapshot" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitAmountCents" INTEGER NOT NULL,
    "lineTotalCents" INTEGER NOT NULL,
    "assignedStylistId" TEXT,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CheckoutLineItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentLog" (
    "id" TEXT NOT NULL,
    "salonId" TEXT NOT NULL,
    "appointmentId" TEXT,
    "checkoutId" TEXT,
    "checkoutLineItemId" TEXT,
    "category" "PaymentCategory" NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "isTip" BOOLEAN NOT NULL DEFAULT false,
    "currency" TEXT NOT NULL DEFAULT 'usd',
    "stylistId" TEXT,
    "commissionBpsApplied" INTEGER,
    "commissionAmountCents" INTEGER,
    "payoutPeriodId" TEXT,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" "PaymentLineSource" NOT NULL,
    "externalRef" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PaymentLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcessedStripeEvent" (
    "id" TEXT NOT NULL,
    "stripeEventId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "payloadHash" TEXT,

    CONSTRAINT "ProcessedStripeEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WaitlistEntry" (
    "id" TEXT NOT NULL,
    "salonId" TEXT NOT NULL,
    "clientId" TEXT,
    "serviceId" TEXT,
    "preferredStylistId" TEXT,
    "status" "WaitlistStatus" NOT NULL DEFAULT 'PENDING',
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WaitlistEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CommissionConfig_membershipId_idx" ON "CommissionConfig"("membershipId");

-- CreateIndex
CREATE UNIQUE INDEX "CommissionConfig_salonId_userId_key" ON "CommissionConfig"("salonId", "userId");

-- CreateIndex
CREATE INDEX "StylistServiceCommission_salonId_userId_idx" ON "StylistServiceCommission"("salonId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "StylistServiceCommission_salonId_userId_serviceId_key" ON "StylistServiceCommission"("salonId", "userId", "serviceId");

-- CreateIndex
CREATE INDEX "StylistProductCommission_salonId_userId_idx" ON "StylistProductCommission"("salonId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "StylistProductCommission_salonId_userId_productId_key" ON "StylistProductCommission"("salonId", "userId", "productId");

-- CreateIndex
CREATE INDEX "PayoutPeriod_salonId_startsAt_idx" ON "PayoutPeriod"("salonId", "startsAt");

-- CreateIndex
CREATE INDEX "CheckoutLineItem_checkoutId_orderIndex_idx" ON "CheckoutLineItem"("checkoutId", "orderIndex");

-- CreateIndex
CREATE INDEX "PaymentLog_salonId_recordedAt_idx" ON "PaymentLog"("salonId", "recordedAt");

-- CreateIndex
CREATE INDEX "PaymentLog_appointmentId_idx" ON "PaymentLog"("appointmentId");

-- CreateIndex
CREATE INDEX "PaymentLog_checkoutId_idx" ON "PaymentLog"("checkoutId");

-- CreateIndex
CREATE INDEX "PaymentLog_stylistId_salonId_idx" ON "PaymentLog"("stylistId", "salonId");

-- CreateIndex
CREATE INDEX "PaymentLog_payoutPeriodId_idx" ON "PaymentLog"("payoutPeriodId");

-- CreateIndex
CREATE UNIQUE INDEX "ProcessedStripeEvent_stripeEventId_key" ON "ProcessedStripeEvent"("stripeEventId");

-- CreateIndex
CREATE INDEX "WaitlistEntry_salonId_status_idx" ON "WaitlistEntry"("salonId", "status");

-- CreateIndex
CREATE INDEX "WaitlistEntry_clientId_idx" ON "WaitlistEntry"("clientId");

-- CreateIndex
CREATE INDEX "Appointment_primaryStylistId_idx" ON "Appointment"("primaryStylistId");

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_primaryStylistId_fkey" FOREIGN KEY ("primaryStylistId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionConfig" ADD CONSTRAINT "CommissionConfig_salonId_fkey" FOREIGN KEY ("salonId") REFERENCES "Salon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionConfig" ADD CONSTRAINT "CommissionConfig_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionConfig" ADD CONSTRAINT "CommissionConfig_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "SalonMembership"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StylistServiceCommission" ADD CONSTRAINT "StylistServiceCommission_salonId_fkey" FOREIGN KEY ("salonId") REFERENCES "Salon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StylistServiceCommission" ADD CONSTRAINT "StylistServiceCommission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StylistServiceCommission" ADD CONSTRAINT "StylistServiceCommission_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StylistProductCommission" ADD CONSTRAINT "StylistProductCommission_salonId_fkey" FOREIGN KEY ("salonId") REFERENCES "Salon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StylistProductCommission" ADD CONSTRAINT "StylistProductCommission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StylistProductCommission" ADD CONSTRAINT "StylistProductCommission_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayoutPeriod" ADD CONSTRAINT "PayoutPeriod_salonId_fkey" FOREIGN KEY ("salonId") REFERENCES "Salon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckoutLineItem" ADD CONSTRAINT "CheckoutLineItem_checkoutId_fkey" FOREIGN KEY ("checkoutId") REFERENCES "Checkout"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckoutLineItem" ADD CONSTRAINT "CheckoutLineItem_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckoutLineItem" ADD CONSTRAINT "CheckoutLineItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckoutLineItem" ADD CONSTRAINT "CheckoutLineItem_assignedStylistId_fkey" FOREIGN KEY ("assignedStylistId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentLog" ADD CONSTRAINT "PaymentLog_salonId_fkey" FOREIGN KEY ("salonId") REFERENCES "Salon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentLog" ADD CONSTRAINT "PaymentLog_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentLog" ADD CONSTRAINT "PaymentLog_checkoutId_fkey" FOREIGN KEY ("checkoutId") REFERENCES "Checkout"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentLog" ADD CONSTRAINT "PaymentLog_checkoutLineItemId_fkey" FOREIGN KEY ("checkoutLineItemId") REFERENCES "CheckoutLineItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentLog" ADD CONSTRAINT "PaymentLog_stylistId_fkey" FOREIGN KEY ("stylistId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentLog" ADD CONSTRAINT "PaymentLog_payoutPeriodId_fkey" FOREIGN KEY ("payoutPeriodId") REFERENCES "PayoutPeriod"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WaitlistEntry" ADD CONSTRAINT "WaitlistEntry_salonId_fkey" FOREIGN KEY ("salonId") REFERENCES "Salon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WaitlistEntry" ADD CONSTRAINT "WaitlistEntry_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WaitlistEntry" ADD CONSTRAINT "WaitlistEntry_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WaitlistEntry" ADD CONSTRAINT "WaitlistEntry_preferredStylistId_fkey" FOREIGN KEY ("preferredStylistId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
