/*
  Warnings:

  - You are about to drop the column `bowlingSpeed` on the `PlayerStat` table. All the data in the column will be lost.
  - You are about to drop the column `extras` on the `PlayerStat` table. All the data in the column will be lost.
  - You are about to drop the column `innings` on the `PlayerStat` table. All the data in the column will be lost.
  - You are about to drop the `AdminAction` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `CommentLike` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "AcademyRoster" DROP CONSTRAINT "AcademyRoster_playerId_fkey";

-- DropForeignKey
ALTER TABLE "CommentLike" DROP CONSTRAINT "CommentLike_commentId_fkey";

-- DropForeignKey
ALTER TABLE "CommentLike" DROP CONSTRAINT "CommentLike_userId_fkey";

-- DropForeignKey
ALTER TABLE "Profile" DROP CONSTRAINT "Profile_parentId_fkey";

-- DropForeignKey
ALTER TABLE "ScoutNote" DROP CONSTRAINT "ScoutNote_playerId_fkey";

-- DropIndex
DROP INDEX "Profile_parentId_key";

-- AlterTable
ALTER TABLE "PlayerStat" DROP COLUMN "bowlingSpeed",
DROP COLUMN "extras",
DROP COLUMN "innings",
ADD COLUMN     "innings1Dots" INTEGER,
ADD COLUMN     "innings1Maidens" INTEGER,
ADD COLUMN     "innings1NoBalls" INTEGER,
ADD COLUMN     "innings1Overs" DOUBLE PRECISION,
ADD COLUMN     "innings1RC" INTEGER,
ADD COLUMN     "innings1Wickets" INTEGER,
ADD COLUMN     "innings1Wides" INTEGER,
ADD COLUMN     "innings2Dots" INTEGER,
ADD COLUMN     "innings2Maidens" INTEGER,
ADD COLUMN     "innings2NoBalls" INTEGER,
ADD COLUMN     "innings2Overs" DOUBLE PRECISION,
ADD COLUMN     "innings2RC" INTEGER,
ADD COLUMN     "innings2Wickets" INTEGER,
ADD COLUMN     "innings2Wides" INTEGER;

-- DropTable
DROP TABLE "AdminAction";

-- DropTable
DROP TABLE "CommentLike";
