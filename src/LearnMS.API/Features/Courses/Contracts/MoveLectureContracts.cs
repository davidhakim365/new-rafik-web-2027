using System.ComponentModel.DataAnnotations;

namespace LearnMS.API.Features.Courses.Contracts;

public sealed record MoveLectureRequest
{
    [Required]
    public required Guid TargetCourseId { get; init; }
}

public sealed record MoveLectureResult
{
    public required Guid CourseId { get; init; }
    public required Guid LectureId { get; init; }
}
