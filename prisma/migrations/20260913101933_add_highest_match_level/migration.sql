-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "highestLevelProofUrl" TEXT,
ADD COLUMN     "highestLevelVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "highestLevelVerifiedAt" TIMESTAMP(3),
ADD COLUMN     "highestMatchLevel" TEXT;
