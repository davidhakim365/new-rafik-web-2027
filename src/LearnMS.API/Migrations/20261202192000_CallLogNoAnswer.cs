using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LearnMS.API.Migrations;

[DbContext(typeof(Data.AppDbContext))]
[Migration("20261202192000_CallLogNoAnswer")]
public partial class CallLogNoAnswer : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            ALTER TABLE "LectureStudentCallLogs"
            ADD COLUMN IF NOT EXISTS "NoAnswer" boolean NOT NULL DEFAULT FALSE;

            ALTER TABLE "LectureStudentCallLogs"
            ADD COLUMN IF NOT EXISTS "NoAnswerAt" timestamp with time zone NULL;
            """);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            ALTER TABLE "LectureStudentCallLogs"
            DROP COLUMN IF EXISTS "NoAnswerAt";

            ALTER TABLE "LectureStudentCallLogs"
            DROP COLUMN IF EXISTS "NoAnswer";
            """);
    }
}
