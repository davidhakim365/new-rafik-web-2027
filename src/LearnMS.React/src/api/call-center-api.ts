import { api } from "@/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type CallCenterStudent = {
  id: string;
  studentCode: string;
  /** online | offline — online IDs start with ONL- */
  studyMode?: "online" | "offline" | string;
  fullName: string;
  phoneNumber: string;
  parentPhoneNumber: string;
  attended: boolean;
  watchedOnline?: boolean;
  centerAttended?: boolean;
  homeworkScore?: number | null;
  chooseHomeworkScore?: number | null;
  quizScore?: number | null;
  comment?: string | null;
  called: boolean;
  calledAt?: string | null;
  noAnswer?: boolean;
  noAnswerAt?: string | null;
  isBlocked?: boolean;
};

export type CallCenterStudentsPage = {
  items: CallCenterStudent[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

type ApiSuccess<T> = {
  data: T;
  message?: string;
};

export type GetCallCenterStudentsParams = {
  courseId: string;
  lectureId: string;
  search?: string;
  attendance?: "all" | "present" | "absent";
  called?: "all" | "called" | "not-called";
  studyMode?: "all" | "online" | "offline";
  blocked?: "all" | "blocked" | "unblocked";
  page?: number;
  pageSize?: number;
};

export function getCallCenterStudentsQueryKey(params: GetCallCenterStudentsParams) {
  return ["call-center-students", params] as const;
}

export const getCallCenterStudents = (params: GetCallCenterStudentsParams) => {
  const searchParams = new URLSearchParams();
  if (params.search) searchParams.set("search", params.search);
  if (params.attendance && params.attendance !== "all") {
    searchParams.set("attendance", params.attendance);
  }
  if (params.called && params.called !== "all") {
    searchParams.set("called", params.called);
  }
  if (params.studyMode && params.studyMode !== "all") {
    searchParams.set("studyMode", params.studyMode);
  }
  if (params.blocked && params.blocked !== "all") {
    searchParams.set("blocked", params.blocked);
  }
  searchParams.set("page", String(params.page ?? 1));
  searchParams.set("pageSize", String(params.pageSize ?? 50));

  const qs = searchParams.toString();
  return api
    .get<ApiSuccess<CallCenterStudentsPage>>(
      `/api/call-center/courses/${params.courseId}/lectures/${params.lectureId}/students${
        qs ? `?${qs}` : ""
      }`
    )
    .then((res) => res.data);
};

export const upsertCallCenterStudent = (vars: {
  courseId: string;
  lectureId: string;
  studentId: string;
  comment?: string | null;
  called?: boolean;
  noAnswer?: boolean;
}) =>
  api
    .put<ApiSuccess<CallCenterStudent>>(
      `/api/call-center/courses/${vars.courseId}/lectures/${vars.lectureId}/students/${vars.studentId}`,
      {
        comment: vars.comment,
        called: vars.called,
        noAnswer: vars.noAnswer,
      }
    )
    .then((res) => res.data);

export function useCallCenterStudentsQuery(
  params: GetCallCenterStudentsParams | null
) {
  return useQuery({
    queryKey: params
      ? getCallCenterStudentsQueryKey(params)
      : ["call-center-students", "idle"],
    queryFn: () => getCallCenterStudents(params!),
    enabled: !!params?.courseId && !!params?.lectureId,
  });
}

export function useUpsertCallCenterStudentMutation() {
  const qc = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: upsertCallCenterStudent,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({
        queryKey: ["call-center-students"],
        predicate: (query) => {
          const key = query.queryKey[1] as GetCallCenterStudentsParams | undefined;
          return (
            !!key &&
            key.courseId === vars.courseId &&
            key.lectureId === vars.lectureId
          );
        },
      });
      qc.invalidateQueries({
        queryKey: [
          "call-center-history",
          vars.courseId,
          vars.lectureId,
          vars.studentId,
        ],
      });
    },
  });
}

export type CallCenterHistoryItem = {
  id: string;
  actionType: "Call" | "Notify" | string;
  comment?: string | null;
  actorId: string;
  actorName: string;
  createdAt: string;
};

export function getCallCenterHistoryQueryKey(vars: {
  courseId: string;
  lectureId: string;
  studentId: string;
}) {
  return [
    "call-center-history",
    vars.courseId,
    vars.lectureId,
    vars.studentId,
  ] as const;
}

export const getCallCenterHistory = (vars: {
  courseId: string;
  lectureId: string;
  studentId: string;
}) =>
  api
    .get<ApiSuccess<CallCenterHistoryItem[]>>(
      `/api/call-center/courses/${vars.courseId}/lectures/${vars.lectureId}/students/${vars.studentId}/history`
    )
    .then((res) => res.data);

export function useCallCenterHistoryQuery(
  vars: { courseId: string; lectureId: string; studentId: string } | null,
  enabled = false
) {
  return useQuery({
    queryKey: vars
      ? getCallCenterHistoryQueryKey(vars)
      : ["call-center-history", "idle"],
    queryFn: () => getCallCenterHistory(vars!),
    enabled: !!vars && enabled,
    throwOnError: false,
  });
}

export type CallCenterStudentLecture = {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  order: number;
  isCurrent: boolean;
  attended: boolean;
  watchedOnline?: boolean;
  centerAttended?: boolean;
  centerName?: string | null;
  homeworkScore?: number | null;
  homeworkFullMark?: number | null;
  chooseHomeworkScore?: number | null;
  chooseHomeworkFullMark?: number | null;
  quizScore?: number | null;
  quizFullMark?: number | null;
  studentQuizzesScore?: number | null;
  totalQuizzesScore?: number | null;
  enrollmentStatus?: string | null;
  called: boolean;
  noAnswer?: boolean;
  comment?: string | null;
};

export type CallCenterStudentLecturesResult = {
  items: CallCenterStudentLecture[];
  presentCount: number;
  absentCount: number;
  totalCount: number;
};

export function getCallCenterStudentLecturesQueryKey(vars: {
  courseId: string;
  lectureId: string;
  studentId: string;
}) {
  return [
    "call-center-student-lectures",
    vars.courseId,
    vars.lectureId,
    vars.studentId,
  ] as const;
}

export const getCallCenterStudentLectures = (vars: {
  courseId: string;
  lectureId: string;
  studentId: string;
}) =>
  api
    .get<ApiSuccess<CallCenterStudentLecturesResult>>(
      `/api/call-center/courses/${vars.courseId}/lectures/${vars.lectureId}/students/${vars.studentId}/lectures`
    )
    .then((res) => res.data);

export function useCallCenterStudentLecturesQuery(
  vars: { courseId: string; lectureId: string; studentId: string } | null,
  enabled = false
) {
  return useQuery({
    queryKey: vars
      ? getCallCenterStudentLecturesQueryKey(vars)
      : ["call-center-student-lectures", "idle"],
    queryFn: () => getCallCenterStudentLectures(vars!),
    enabled: !!vars && enabled,
    throwOnError: false,
  });
}

export const recordCallCenterNotify = (vars: {
  courseId: string;
  lectureId: string;
  studentId: string;
  comment?: string | null;
}) =>
  api
    .post<ApiSuccess<unknown>>(
      `/api/call-center/courses/${vars.courseId}/lectures/${vars.lectureId}/students/${vars.studentId}/notify`,
      { comment: vars.comment }
    )
    .then((res) => res.data);

export function useRecordCallCenterNotifyMutation() {
  const qc = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: recordCallCenterNotify,
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({
        queryKey: ["call-center-students"],
        predicate: (query) => {
          const key = query.queryKey[1] as GetCallCenterStudentsParams | undefined;
          return (
            !!key &&
            key.courseId === vars.courseId &&
            key.lectureId === vars.lectureId
          );
        },
      });
      qc.invalidateQueries({
        queryKey: [
          "call-center-history",
          vars.courseId,
          vars.lectureId,
          vars.studentId,
        ],
      });
    },
  });
}

export type SetCallCenterStudentBlockedResult = {
  id: string;
  fullName: string;
  studentCode: string;
  isBlocked: boolean;
};

export const setCallCenterStudentBlocked = (vars: {
  studentId: string;
  isBlocked: boolean;
}) =>
  api
    .put<ApiSuccess<SetCallCenterStudentBlockedResult>>(
      `/api/call-center/students/${vars.studentId}/block`,
      { isBlocked: vars.isBlocked }
    )
    .then((res) => res.data);

export function useSetCallCenterStudentBlockedMutation() {
  const qc = useQueryClient();
  return useMutation({
    throwOnError: false,
    mutationFn: setCallCenterStudentBlocked,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["call-center-students"] });
    },
  });
}

/** Build Egypt-friendly WhatsApp digits for wa.me */
export function toWhatsAppDigits(phone: string): string | null {
  let digits = phone.replace(/[^\d]/g, "");
  if (!digits) return null;

  if (digits.startsWith("0020")) digits = digits.slice(4);
  else if (digits.startsWith("20") && digits.length >= 12) digits = digits.slice(2);

  if (digits.startsWith("0")) digits = digits.slice(1);

  if (digits.length === 10) return `20${digits}`;
  if (digits.length >= 11 && digits.startsWith("20")) return digits;
  if (digits.length >= 9) return `20${digits}`;
  return null;
}

/** Online students have IDs that start with ONL- */
export function isOnlineStudentCode(studentCode?: string | null): boolean {
  return !!studentCode?.trim().toUpperCase().startsWith("ONL-");
}

export function resolveCallCenterStudyMode(
  student: Pick<CallCenterStudent, "studentCode" | "studyMode">
): "online" | "offline" {
  if (student.studyMode === "online" || student.studyMode === "offline") {
    return student.studyMode;
  }
  return isOnlineStudentCode(student.studentCode) ? "online" : "offline";
}

export type CallCenterAttendanceKind = "present" | "watched-online" | "absent";

/** Center scan wins over online watch when both happened. */
export function resolveCallCenterAttendance(item: {
  attended: boolean;
  watchedOnline?: boolean;
  centerAttended?: boolean;
  centerName?: string | null;
}): CallCenterAttendanceKind {
  const centerAttended =
    item.centerAttended === true || !!item.centerName?.trim();
  if (centerAttended) return "present";
  if (item.watchedOnline) return "watched-online";
  if (item.attended) return "present";
  return "absent";
}

export function callCenterAttendanceLabel(
  kind: CallCenterAttendanceKind,
  language: "ar" | "en" = "en"
): string {
  if (language === "ar") {
    if (kind === "present") return "حاضر";
    if (kind === "watched-online") return "شاهد أونلاين";
    return "غائب";
  }
  if (kind === "present") return "Present";
  if (kind === "watched-online") return "Watched online";
  return "Absent";
}

export function buildCallCenterWhatsAppMessage(
  student: CallCenterStudent,
  lectureTitle: string,
  language: "ar" | "en"
): string {
  const score = (value?: number | null) =>
    value == null ? (language === "ar" ? "غير مسجل" : "N/A") : String(value);
  const attendance = callCenterAttendanceLabel(
    resolveCallCenterAttendance(student),
    language
  );
  const studyMode = resolveCallCenterStudyMode(student);
  const studyModeLabel =
    language === "ar"
      ? studyMode === "online"
        ? "أونلاين (منصة)"
        : "أوفلاين (سنتر)"
      : studyMode === "online"
        ? "Online"
        : "Offline";
  const comment =
    student.comment?.trim() ||
    (language === "ar" ? "لا يوجد" : "None");

  if (language === "ar") {
    return [
      `مرحباً، متابعة للطالب/ة: ${student.fullName}`,
      `كود الطالب: ${student.studentCode}`,
      `نوع الدراسة: ${studyModeLabel}`,
      `المحاضرة: ${lectureTitle}`,
      `الحضور: ${attendance}`,
      `واجب المقال: ${score(student.homeworkScore)}`,
      `واجب الاختيار: ${score(student.chooseHomeworkScore)}`,
      `درجة الاختبار: ${score(student.quizScore)}`,
      `ملاحظة: ${comment}`,
    ].join("\n");
  }

  return [
    `Hello, follow-up for student: ${student.fullName}`,
    `Student code: ${student.studentCode}`,
    `Study mode: ${studyModeLabel}`,
    `Lecture: ${lectureTitle}`,
    `Attendance: ${attendance}`,
    `Essay homework: ${score(student.homeworkScore)}`,
    `Choose homework: ${score(student.chooseHomeworkScore)}`,
    `Quiz score: ${score(student.quizScore)}`,
    `Comment: ${comment}`,
  ].join("\n");
}

export function openWhatsApp(phone: string, message: string): boolean {
  const digits = toWhatsAppDigits(phone);
  if (!digits) return false;
  const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
  return true;
}
