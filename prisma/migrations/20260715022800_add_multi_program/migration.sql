-- CreateEnum
CREATE TYPE "SubjectType" AS ENUM ('COMPULSORY', 'ELECTIVE');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "programCode" TEXT;

-- CreateTable
CREATE TABLE "Program" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Program_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "ProgramSubject" (
    "id" TEXT NOT NULL,
    "programCode" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "type" "SubjectType" NOT NULL DEFAULT 'COMPULSORY',

    CONSTRAINT "ProgramSubject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ElectiveBasket" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "programCode" TEXT NOT NULL,
    "semesterId" TEXT NOT NULL,

    CONSTRAINT "ElectiveBasket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ElectiveBasketOption" (
    "id" TEXT NOT NULL,
    "basketId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,

    CONSTRAINT "ElectiveBasketOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserElectiveSelection" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "basketId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserElectiveSelection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProgramSubject_programCode_idx" ON "ProgramSubject"("programCode");

-- CreateIndex
CREATE INDEX "ProgramSubject_subjectId_idx" ON "ProgramSubject"("subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramSubject_programCode_subjectId_key" ON "ProgramSubject"("programCode", "subjectId");

-- CreateIndex
CREATE INDEX "ElectiveBasket_programCode_idx" ON "ElectiveBasket"("programCode");

-- CreateIndex
CREATE INDEX "ElectiveBasket_semesterId_idx" ON "ElectiveBasket"("semesterId");

-- CreateIndex
CREATE UNIQUE INDEX "ElectiveBasket_programCode_semesterId_code_key" ON "ElectiveBasket"("programCode", "semesterId", "code");

-- CreateIndex
CREATE INDEX "ElectiveBasketOption_basketId_idx" ON "ElectiveBasketOption"("basketId");

-- CreateIndex
CREATE INDEX "ElectiveBasketOption_subjectId_idx" ON "ElectiveBasketOption"("subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "ElectiveBasketOption_basketId_subjectId_key" ON "ElectiveBasketOption"("basketId", "subjectId");

-- CreateIndex
CREATE INDEX "UserElectiveSelection_userId_idx" ON "UserElectiveSelection"("userId");

-- CreateIndex
CREATE INDEX "UserElectiveSelection_basketId_idx" ON "UserElectiveSelection"("basketId");

-- CreateIndex
CREATE INDEX "UserElectiveSelection_subjectId_idx" ON "UserElectiveSelection"("subjectId");

-- CreateIndex
CREATE UNIQUE INDEX "UserElectiveSelection_userId_basketId_key" ON "UserElectiveSelection"("userId", "basketId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_programCode_fkey" FOREIGN KEY ("programCode") REFERENCES "Program"("code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramSubject" ADD CONSTRAINT "ProgramSubject_programCode_fkey" FOREIGN KEY ("programCode") REFERENCES "Program"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramSubject" ADD CONSTRAINT "ProgramSubject_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ElectiveBasket" ADD CONSTRAINT "ElectiveBasket_programCode_fkey" FOREIGN KEY ("programCode") REFERENCES "Program"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ElectiveBasket" ADD CONSTRAINT "ElectiveBasket_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "Semester"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ElectiveBasketOption" ADD CONSTRAINT "ElectiveBasketOption_basketId_fkey" FOREIGN KEY ("basketId") REFERENCES "ElectiveBasket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ElectiveBasketOption" ADD CONSTRAINT "ElectiveBasketOption_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserElectiveSelection" ADD CONSTRAINT "UserElectiveSelection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserElectiveSelection" ADD CONSTRAINT "UserElectiveSelection_basketId_fkey" FOREIGN KEY ("basketId") REFERENCES "ElectiveBasket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserElectiveSelection" ADD CONSTRAINT "UserElectiveSelection_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
