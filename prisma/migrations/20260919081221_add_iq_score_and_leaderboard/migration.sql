-- AlterTable
ALTER TABLE "User" ADD COLUMN     "trovIqLastUpdated" TIMESTAMP(3),
ADD COLUMN     "trovIqScore" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "LeaderboardEntry" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "playerRole" TEXT,
    "state" TEXT,
    "iqScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "rank" INTEGER,
    "weekOf" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeaderboardEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LeaderboardEntry_userId_key" ON "LeaderboardEntry"("userId");

-- AddForeignKey
ALTER TABLE "LeaderboardEntry" ADD CONSTRAINT "LeaderboardEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
