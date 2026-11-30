using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;
using LearnMS.API.Common;
using LearnMS.API.Data;
using LearnMS.API.Entities;
using LearnMS.API.Features.Auth;
using LearnMS.API.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LearnMS.API.Features.AssistantTraces;

public sealed record AssistantTraceItem
{
    [Required] public required Guid Id { get; init; }
    [Required] public required Guid ActorId { get; init; }
    [Required] public required string ActorRole { get; init; }
    [Required] public required string ActorName { get; init; }
    [Required] public required string Action { get; init; }
    public string? Detail { get; init; }
    [Required] public required string Method { get; init; }
    [Required] public required string Path { get; init; }
    public Guid? CourseId { get; init; }
    public string? CourseTitle { get; init; }
    public Guid? LectureId { get; init; }
    public string? LectureTitle { get; init; }
    public Guid? StudentId { get; init; }
    public string? StudentName { get; init; }
    public string? StudentCode { get; init; }
    public string? StudentEmail { get; init; }
    [Required] public required DateTime CreatedAt { get; init; }
}

public sealed record AssistantTraceCourseOption
{
    [Required] public required Guid Id { get; init; }
    [Required] public required string Title { get; init; }
}

public sealed record AssistantTraceLectureOption
{
    [Required] public required Guid Id { get; init; }
    [Required] public required string Title { get; init; }
    [Required] public required Guid CourseId { get; init; }
    [Required] public required string CourseTitle { get; init; }
}

public sealed record AssistantTraceAssistantOption
{
    [Required] public required Guid Id { get; init; }
    [Required] public required string FullName { get; init; }
    [Required] public required string Email { get; init; }
}

public sealed record AssistantTraceOptions
{
    [Required] public required List<AssistantTraceCourseOption> Courses { get; init; }
    [Required] public required List<AssistantTraceLectureOption> Lectures { get; init; }
    [Required] public required List<AssistantTraceAssistantOption> Assistants { get; init; }
}

[Route("api/assistant-traces")]
[Tags("Assistant Traces")]
[ApiController]
[ApiAuthorize]
public sealed class AssistantTracesController(AppDbContext context) : ControllerBase
{
    [HttpGet("options")]
    public async Task<ApiWrapper.Success<AssistantTraceOptions>> Options()
    {
        RequireTeacher();

        var courses = await context.Courses.AsNoTracking()
            .OrderBy(item => item.Title)
            .Select(item => new AssistantTraceCourseOption
            {
                Id = item.Id,
                Title = item.Title
            })
            .ToListAsync();

        var lectures = await context.Lectures.AsNoTracking()
            .OrderBy(item => item.Course.Title)
            .ThenBy(item => item.Order)
            .ThenBy(item => item.Title)
            .Select(item => new AssistantTraceLectureOption
            {
                Id = item.Id,
                Title = item.Title,
                CourseId = item.CourseId,
                CourseTitle = item.Course.Title
            })
            .ToListAsync();

        var assistants = await context.Assistants.AsNoTracking()
            .Select(item => new AssistantTraceAssistantOption
            {
                Id = item.Id,
                FullName = item.FullName,
                Email = item.Accounts.Select(account => account.Email).FirstOrDefault() ?? ""
            })
            .ToListAsync();

        assistants = assistants
            .OrderBy(item => string.IsNullOrWhiteSpace(item.FullName) ? item.Email : item.FullName)
            .ToList();

        return new ApiWrapper.Success<AssistantTraceOptions>
        {
            Data = new AssistantTraceOptions
            {
                Courses = courses,
                Lectures = lectures,
                Assistants = assistants
            }
        };
    }

    [HttpGet]
    public async Task<ApiWrapper.Success<PageList<AssistantTraceItem>>> Get(
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        [FromQuery] string? search,
        [FromQuery] Guid? courseId,
        [FromQuery] Guid? lectureId,
        [FromQuery] string? actor)
    {
        var user = RequireTeacher();
        var pageNumber = page is null or < 1 ? 1 : page.Value;
        var size = pageSize is null or < 1 ? 20 : Math.Min(pageSize.Value, 100);

        var query = context.AssistantTraces.AsNoTracking().AsQueryable();

        if (courseId is not null)
            query = query.Where(item => item.CourseId == courseId);
        if (lectureId is not null)
            query = query.Where(item => item.LectureId == lectureId);

        if (string.Equals(actor, "me", StringComparison.OrdinalIgnoreCase))
            query = query.Where(item => item.ActorId == user.Id);
        else if (Guid.TryParse(actor, out var actorId))
            query = query.Where(item => item.ActorId == actorId);

        if (!string.IsNullOrWhiteSpace(search))
            query = await ApplyStudentSearchAsync(query, search.Trim());

        query = query.OrderByDescending(item => item.CreatedAt);

        var projected = query.Select(item => new AssistantTraceItem
        {
            Id = item.Id,
            ActorId = item.ActorId,
            ActorRole = item.ActorRole,
            ActorName = item.ActorName,
            Action = item.Action,
            Detail = item.Detail,
            Method = item.Method,
            Path = item.Path,
            CourseId = item.CourseId,
            CourseTitle = item.CourseTitle,
            LectureId = item.LectureId,
            LectureTitle = item.LectureTitle,
            StudentId = item.StudentId,
            StudentName = item.StudentName,
            StudentCode = item.StudentCode,
            StudentEmail = item.StudentEmail,
            CreatedAt = item.CreatedAt
        });

        var result = await PageList<AssistantTraceItem>.CreateAsync(projected, pageNumber, size);
        return new ApiWrapper.Success<PageList<AssistantTraceItem>>
        {
            Data = result
        };
    }

    private async Task<IQueryable<AssistantTrace>> ApplyStudentSearchAsync(IQueryable<AssistantTrace> query, string search)
    {
        var term = search.ToLower();
        Expression<Func<AssistantTrace, bool>> predicate = item =>
            item.Action.ToLower().Contains(term)
            || item.ActorName.ToLower().Contains(term)
            || (item.Detail != null && item.Detail.ToLower().Contains(term))
            || (item.CourseTitle != null && item.CourseTitle.ToLower().Contains(term))
            || (item.LectureTitle != null && item.LectureTitle.ToLower().Contains(term))
            || (item.StudentName != null && item.StudentName.ToLower().Contains(term))
            || (item.StudentCode != null && item.StudentCode.ToLower().Contains(term))
            || (item.StudentEmail != null && item.StudentEmail.ToLower().Contains(term));

        if (term.Length >= 2)
        {
            var matches = await context.Students.AsNoTracking()
                .Where(student =>
                    student.StudentCode.ToLower().Contains(term)
                    || student.FullName.ToLower().Contains(term)
                    || student.Accounts.Any(account => account.Email.ToLower().Contains(term)))
                .OrderBy(student => student.FullName)
                .Select(student => new { student.Id, student.StudentCode })
                .Take(40)
                .ToListAsync();

            Expression<Func<AssistantTrace, bool>>? studentPredicate = null;
            foreach (var match in matches)
            {
                var studentId = match.Id;
                var studentIdText = match.Id.ToString();
                studentPredicate = Or(studentPredicate, item =>
                    item.StudentId == studentId
                    || item.Path.ToLower().Contains(studentIdText));

                var code = match.StudentCode.Trim().ToLower();
                if (code.Length < 2)
                    continue;

                studentPredicate = Or(studentPredicate, item =>
                    (item.Detail != null && item.Detail.ToLower().Contains(code))
                    || (item.StudentCode != null && item.StudentCode.ToLower() == code)
                    || item.Path.ToLower().Contains(code));
            }

            if (studentPredicate is not null)
                predicate = Or(predicate, studentPredicate);
        }

        return query.Where(predicate);
    }

    private static Expression<Func<T, bool>> Or<T>(
        Expression<Func<T, bool>>? left,
        Expression<Func<T, bool>> right)
    {
        if (left is null)
            return right;

        var parameter = Expression.Parameter(typeof(T), "item");
        var leftBody = new ReplaceParameter(left.Parameters[0], parameter).Visit(left.Body)!;
        var rightBody = new ReplaceParameter(right.Parameters[0], parameter).Visit(right.Body)!;
        return Expression.Lambda<Func<T, bool>>(Expression.OrElse(leftBody, rightBody), parameter);
    }

    private sealed class ReplaceParameter(ParameterExpression from, ParameterExpression to) : ExpressionVisitor
    {
        protected override Expression VisitParameter(ParameterExpression node)
            => node == from ? to : base.VisitParameter(node);
    }

    private CurrentUser RequireTeacher()
    {
        var user = HttpContext.CurrentUser();
        if (user is null)
            throw new ApiException(AuthErrors.Unauthorized);
        if (user.Role != UserRole.Teacher)
            throw new ApiException(AuthErrors.Forbidden);
        return user;
    }
}
