-- Appointment flow demo tables (media, care feedback, ramp post) + next booking pointer.

-- AlterTable
ALTER TABLE "AppointmentNextVisitPlan" ADD COLUMN     "bookedAppointmentId" TEXT;

-- CreateTable
CREATE TABLE "AppointmentMedia" (
    "appointmentId" TEXT NOT NULL,
    "beforeUrl" TEXT,
    "afterUrl" TEXT,
    "beforeCapturedAt" TIMESTAMP(3),
    "afterCapturedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppointmentMedia_pkey" PRIMARY KEY ("appointmentId")
);

-- CreateTable
CREATE TABLE "AppointmentCareCardFeedback" (
    "appointmentId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "ratedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppointmentCareCardFeedback_pkey" PRIMARY KEY ("appointmentId")
);

-- CreateTable
CREATE TABLE "AppointmentRampPost" (
    "appointmentId" TEXT NOT NULL,
    "caption" TEXT NOT NULL,
    "referralUrl" TEXT NOT NULL,
    "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "copiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppointmentRampPost_pkey" PRIMARY KEY ("appointmentId")
);

-- CreateIndex
CREATE INDEX "AppointmentNextVisitPlan_bookedAppointmentId_idx" ON "AppointmentNextVisitPlan"("bookedAppointmentId");

-- AddForeignKey
ALTER TABLE "AppointmentNextVisitPlan" ADD CONSTRAINT "AppointmentNextVisitPlan_bookedAppointmentId_fkey" FOREIGN KEY ("bookedAppointmentId") REFERENCES "Appointment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppointmentMedia" ADD CONSTRAINT "AppointmentMedia_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppointmentCareCardFeedback" ADD CONSTRAINT "AppointmentCareCardFeedback_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppointmentRampPost" ADD CONSTRAINT "AppointmentRampPost_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "Appointment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

