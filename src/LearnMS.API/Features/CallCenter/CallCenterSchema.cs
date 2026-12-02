using LearnMS.API.Data;
using Microsoft.EntityFrameworkCore;

namespace LearnMS.API.Features.CallCenter;

public static class CallCenterSchema
{
    public static Task EnsureAsync(AppDbContext db)
    {
        return db.Database.ExecuteSqlRawAsync("""
            ALTER TABLE "LectureStudentCallLogs"
            ADD COLUMN IF NOT EXISTS "NoAnswer" boolean NOT NULL DEFAULT FALSE;

            ALTER TABLE "LectureStudentCallLogs"
            ADD COLUMN IF NOT EXISTS "NoAnswerAt" timestamp with time zone NULL;
            """);
    }
}
