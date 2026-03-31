-- CreateEnum
CREATE TYPE "PoolStatus" AS ENUM ('UNSOLVED', 'EXPLAINED_PENDING', 'SOLVED');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateEnum
CREATE TYPE "GenerationSource" AS ENUM ('CRON', 'MANUAL_RECOVERY');

-- CreateEnum
CREATE TYPE "TaskType" AS ENUM ('REVIEW', 'EXPLAIN');

-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('PENDING', 'DONE', 'MISSED');

-- CreateTable
CREATE TABLE "people" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "left_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "people_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questions" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "source_order" INTEGER,
    "difficulty" "Difficulty",
    "owner_person_id" TEXT,
    "pool_status" "PoolStatus" NOT NULL DEFAULT 'UNSOLVED',
    "explained_on" DATE,
    "solved_on" DATE,
    "last_reviewed_on" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "day_plans" (
    "id" TEXT NOT NULL,
    "plan_date" DATE NOT NULL,
    "review_question_id" TEXT,
    "generation_source" "GenerationSource" NOT NULL DEFAULT 'MANUAL_RECOVERY',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "day_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "day_tasks" (
    "id" TEXT NOT NULL,
    "day_plan_id" TEXT NOT NULL,
    "task_type" "TaskType" NOT NULL,
    "question_id" TEXT NOT NULL,
    "assignee_person_id" TEXT,
    "status" "TaskStatus" NOT NULL DEFAULT 'PENDING',
    "completed_at" TIMESTAMP(3),
    "notes" TEXT,

    CONSTRAINT "day_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review_completions" (
    "id" TEXT NOT NULL,
    "day_plan_id" TEXT NOT NULL,
    "question_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "is_done" BOOLEAN NOT NULL DEFAULT false,
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "review_completions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "penalties" (
    "id" TEXT NOT NULL,
    "day_plan_id" TEXT NOT NULL,
    "question_id" TEXT NOT NULL,
    "defaulter_person_id" TEXT NOT NULL,
    "recipient_person_id" TEXT,
    "reason" TEXT NOT NULL DEFAULT 'Missed explanation',
    "is_settled" BOOLEAN NOT NULL DEFAULT false,
    "settled_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "penalties_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "people_name_key" ON "people"("name");

-- CreateIndex
CREATE UNIQUE INDEX "questions_url_key" ON "questions"("url");

-- CreateIndex
CREATE UNIQUE INDEX "day_plans_plan_date_key" ON "day_plans"("plan_date");

-- CreateIndex
CREATE UNIQUE INDEX "day_tasks_day_plan_id_task_type_question_id_key" ON "day_tasks"("day_plan_id", "task_type", "question_id");

-- CreateIndex
CREATE UNIQUE INDEX "review_completions_day_plan_id_question_id_person_id_key" ON "review_completions"("day_plan_id", "question_id", "person_id");

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_owner_person_id_fkey" FOREIGN KEY ("owner_person_id") REFERENCES "people"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_plans" ADD CONSTRAINT "day_plans_review_question_id_fkey" FOREIGN KEY ("review_question_id") REFERENCES "questions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_tasks" ADD CONSTRAINT "day_tasks_day_plan_id_fkey" FOREIGN KEY ("day_plan_id") REFERENCES "day_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_tasks" ADD CONSTRAINT "day_tasks_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "day_tasks" ADD CONSTRAINT "day_tasks_assignee_person_id_fkey" FOREIGN KEY ("assignee_person_id") REFERENCES "people"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_completions" ADD CONSTRAINT "review_completions_day_plan_id_fkey" FOREIGN KEY ("day_plan_id") REFERENCES "day_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_completions" ADD CONSTRAINT "review_completions_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_completions" ADD CONSTRAINT "review_completions_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "people"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penalties" ADD CONSTRAINT "penalties_day_plan_id_fkey" FOREIGN KEY ("day_plan_id") REFERENCES "day_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penalties" ADD CONSTRAINT "penalties_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penalties" ADD CONSTRAINT "penalties_defaulter_person_id_fkey" FOREIGN KEY ("defaulter_person_id") REFERENCES "people"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penalties" ADD CONSTRAINT "penalties_recipient_person_id_fkey" FOREIGN KEY ("recipient_person_id") REFERENCES "people"("id") ON DELETE SET NULL ON UPDATE CASCADE;
