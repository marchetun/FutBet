-- CreateTable
CREATE TABLE "CompetitionState" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "currentMatchday" INTEGER NOT NULL,

    CONSTRAINT "CompetitionState_pkey" PRIMARY KEY ("id")
);
