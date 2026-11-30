import { useCoursesQuery } from "@/api/courses-api";
import { useMoveLectureMutation } from "@/api/lectures-api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import { useDashboardPermissions } from "@/hooks/use-dashboard-permissions";
import { ArrowRightLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const LEVEL_LABELS: Record<string, string> = {
  Level0: "3rd Prep",
  Level1: "1st Secondary",
  Level2: "2nd Secondary",
  Level3: "3rd Secondary",
  Level4: "3rd Secondary Adby",
};

type MoveLectureButtonProps = {
  courseId: string;
  lectureId: string;
  lectureTitle?: string;
  compact?: boolean;
};

export function MoveLectureButton({
  courseId,
  lectureId,
  lectureTitle,
  compact = false,
}: MoveLectureButtonProps) {
  const { isTeacher } = useDashboardPermissions();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [targetCourseId, setTargetCourseId] = useState("");
  const { data, isLoading } = useCoursesQuery();
  const moveLecture = useMoveLectureMutation();

  if (!isTeacher) return null;

  const courses = (data?.data?.items ?? []).filter((course) => course.id !== courseId);
  const selected = courses.find((course) => course.id === targetCourseId);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setTargetCourseId("");
  };

  const onMove = () => {
    if (!targetCourseId) return;
    moveLecture.mutate(
      { courseId, lectureId, targetCourseId },
      {
        onSuccess: (result) => {
          const nextCourseId = result.data?.courseId ?? targetCourseId;
          toast({
            title: "Session moved",
            description: selected
              ? `Moved to ${selected.title}. Attendance and session details stayed with it.`
              : "Attendance and session details stayed with it.",
          });
          setOpen(false);
          navigate(
            `/dashboard/courses/${nextCourseId}/lectures/${lectureId}`,
            { replace: true }
          );
        },
      }
    );
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size={compact ? "sm" : "default"}
        className="gap-2"
        onClick={() => setOpen(true)}
      >
        <ArrowRightLeft className="h-4 w-4" />
        {compact ? "Move" : "Move session"}
      </Button>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Move session</DialogTitle>
            <DialogDescription>
              {lectureTitle ? `"${lectureTitle}" moves` : "This session moves"} to
              another course with its attendance, scores, videos, quizzes, and files.
            </DialogDescription>
          </DialogHeader>
          <Select
            value={targetCourseId}
            onValueChange={setTargetCourseId}
            disabled={isLoading || moveLecture.isPending || courses.length === 0}
          >
            <SelectTrigger>
              <SelectValue
                placeholder={isLoading ? "Loading courses..." : "Choose a course"}
              />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.title}
                  {course.level ? ` · ${LEVEL_LABELS[course.level] ?? course.level}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {courses.length === 0 && !isLoading && (
            <p className="text-sm text-muted-foreground">
              There is no other course to move this session into.
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={moveLecture.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={onMove}
              disabled={!targetCourseId || moveLecture.isPending}
            >
              {moveLecture.isPending ? "Moving..." : "Move session"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
