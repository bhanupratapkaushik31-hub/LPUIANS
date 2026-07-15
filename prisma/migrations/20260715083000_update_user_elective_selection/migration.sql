DELETE FROM "UserElectiveSelection";

-- AlterTable
ALTER TABLE "UserElectiveSelection" ADD COLUMN     "isAutoResolved" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "programCode" TEXT NOT NULL,
ADD COLUMN     "semesterId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "UserElectiveSelection_programCode_idx" ON "UserElectiveSelection"("programCode");

-- CreateIndex
CREATE INDEX "UserElectiveSelection_semesterId_idx" ON "UserElectiveSelection"("semesterId");

-- AddForeignKey
ALTER TABLE "UserElectiveSelection" ADD CONSTRAINT "UserElectiveSelection_programCode_fkey" FOREIGN KEY ("programCode") REFERENCES "Program"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserElectiveSelection" ADD CONSTRAINT "UserElectiveSelection_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "Semester"("id") ON DELETE CASCADE ON UPDATE CASCADE;
