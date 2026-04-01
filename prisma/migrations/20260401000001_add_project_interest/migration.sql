CREATE TABLE "project_interests" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "developerId" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_interests_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "project_interests_projectId_developerId_key" ON "project_interests"("projectId", "developerId");

ALTER TABLE "project_interests" ADD CONSTRAINT "project_interests_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "project_interests" ADD CONSTRAINT "project_interests_developerId_fkey" FOREIGN KEY ("developerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
