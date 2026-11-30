using LearnMS.API.Data;
using Microsoft.EntityFrameworkCore;

namespace LearnMS.API.Features.AssistantTraces;

public static class AssistantTraceSchema
{
    public static Task EnsureAsync(AppDbContext db)
    {
        return db.Database.ExecuteSqlRawAsync("""
            CREATE TABLE IF NOT EXISTS "AssistantTraces" (
                "Id" uuid NOT NULL,
                "ActorId" uuid NOT NULL,
                "ActorRole" character varying(32) NOT NULL,
                "ActorName" character varying(256) NOT NULL,
                "Action" character varying(256) NOT NULL,
                "Detail" character varying(500),
                "Method" character varying(16) NOT NULL,
                "Path" character varying(512) NOT NULL,
                "CourseId" uuid,
                "CourseTitle" character varying(256),
                "LectureId" uuid,
                "LectureTitle" character varying(256),
                "StudentId" uuid,
                "StudentName" character varying(256),
                "StudentCode" character varying(64),
                "StudentEmail" character varying(256),
                "CreatedAt" timestamp with time zone NOT NULL,
                CONSTRAINT "PK_AssistantTraces" PRIMARY KEY ("Id")
            );

            ALTER TABLE "AssistantTraces" ADD COLUMN IF NOT EXISTS "StudentId" uuid;
            ALTER TABLE "AssistantTraces" ADD COLUMN IF NOT EXISTS "StudentName" character varying(256);
            ALTER TABLE "AssistantTraces" ADD COLUMN IF NOT EXISTS "StudentCode" character varying(64);
            ALTER TABLE "AssistantTraces" ADD COLUMN IF NOT EXISTS "StudentEmail" character varying(256);

            CREATE INDEX IF NOT EXISTS "IX_AssistantTraces_CreatedAt" ON "AssistantTraces" ("CreatedAt");
            CREATE INDEX IF NOT EXISTS "IX_AssistantTraces_ActorId" ON "AssistantTraces" ("ActorId");
            CREATE INDEX IF NOT EXISTS "IX_AssistantTraces_CourseId" ON "AssistantTraces" ("CourseId");
            CREATE INDEX IF NOT EXISTS "IX_AssistantTraces_LectureId" ON "AssistantTraces" ("LectureId");
            CREATE INDEX IF NOT EXISTS "IX_AssistantTraces_StudentId" ON "AssistantTraces" ("StudentId");
            CREATE INDEX IF NOT EXISTS "IX_AssistantTraces_StudentCode" ON "AssistantTraces" ("StudentCode");
            """);
    }
}
