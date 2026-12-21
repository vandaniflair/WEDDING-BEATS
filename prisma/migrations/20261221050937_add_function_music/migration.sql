-- CreateTable
CREATE TABLE "FunctionMusic" (
    "id" UUID NOT NULL,
    "functionId" UUID NOT NULL,
    "musicId" UUID NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FunctionMusic_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FunctionMusic_functionId_idx" ON "FunctionMusic"("functionId");

-- CreateIndex
CREATE INDEX "FunctionMusic_musicId_idx" ON "FunctionMusic"("musicId");

-- CreateIndex
CREATE UNIQUE INDEX "FunctionMusic_functionId_musicId_key" ON "FunctionMusic"("functionId", "musicId");

-- AddForeignKey
ALTER TABLE "FunctionMusic" ADD CONSTRAINT "FunctionMusic_functionId_fkey" FOREIGN KEY ("functionId") REFERENCES "ProjectFunction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FunctionMusic" ADD CONSTRAINT "FunctionMusic_musicId_fkey" FOREIGN KEY ("musicId") REFERENCES "Music"("id") ON DELETE CASCADE ON UPDATE CASCADE;
