using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LearnMS.API.Migrations;

[DbContext(typeof(Data.AppDbContext))]
[Migration("20261201020000_AssistantTraceStudent")]
public partial class AssistantTraceStudent : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            ALTER TABLE "AssistantTraces" ADD COLUMN IF NOT EXISTS "StudentId" uuid;
            ALTER TABLE "AssistantTraces" ADD COLUMN IF NOT EXISTS "StudentName" character varying(256);
            ALTER TABLE "AssistantTraces" ADD COLUMN IF NOT EXISTS "StudentCode" character varying(64);
            ALTER TABLE "AssistantTraces" ADD COLUMN IF NOT EXISTS "StudentEmail" character varying(256);

            CREATE INDEX IF NOT EXISTS "IX_AssistantTraces_StudentId" ON "AssistantTraces" ("StudentId");
            CREATE INDEX IF NOT EXISTS "IX_AssistantTraces_StudentCode" ON "AssistantTraces" ("StudentCode");
            """);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DROP INDEX IF EXISTS "IX_AssistantTraces_StudentCode";
            DROP INDEX IF EXISTS "IX_AssistantTraces_StudentId";
            ALTER TABLE "AssistantTraces" DROP COLUMN IF EXISTS "StudentEmail";
            ALTER TABLE "AssistantTraces" DROP COLUMN IF EXISTS "StudentCode";
            ALTER TABLE "AssistantTraces" DROP COLUMN IF EXISTS "StudentName";
            ALTER TABLE "AssistantTraces" DROP COLUMN IF EXISTS "StudentId";
            """);
    }
}
