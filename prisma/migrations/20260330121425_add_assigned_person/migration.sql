-- AlterTable
ALTER TABLE "questions" ADD COLUMN     "assigned_person_id" TEXT;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_assigned_person_id_fkey" FOREIGN KEY ("assigned_person_id") REFERENCES "people"("id") ON DELETE SET NULL ON UPDATE CASCADE;
