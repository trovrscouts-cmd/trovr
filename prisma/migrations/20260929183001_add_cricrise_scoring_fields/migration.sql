-- AlterTable
ALTER TABLE "LeaderboardEntry" ADD COLUMN     "battingRating" DOUBLE PRECISION,
ADD COLUMN     "bowlingRating" DOUBLE PRECISION,
ADD COLUMN     "fieldingRating" DOUBLE PRECISION,
ADD COLUMN     "isProvisional" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "academyRanking" DOUBLE PRECISION,
ADD COLUMN     "academyRankingLastUpdated" TIMESTAMP(3),
ADD COLUMN     "coachRating" DOUBLE PRECISION,
ADD COLUMN     "coachRatingLastUpdated" TIMESTAMP(3),
ADD COLUMN     "trovIqBattingRating" DOUBLE PRECISION,
ADD COLUMN     "trovIqBowlingRating" DOUBLE PRECISION,
ADD COLUMN     "trovIqFieldingRating" DOUBLE PRECISION,
ADD COLUMN     "trovIqIsProvisional" BOOLEAN NOT NULL DEFAULT true;
