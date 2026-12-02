import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Database,
  Download,
  FileSpreadsheet,
  Lock,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  Q1_CARDS,
  Q2_LEFT_ITEMS,
  Q3_CARDS,
  Q5_STATEMENTS,
  Q6_SENTENCES,
  WORKSHEET_INFO,
} from '../data/worksheet01Data';
import {
  DATABASE_STATUS,
  aggregateByStudent,
} from '../services/submissionStore';
import type { SubmissionRecord } from '../types/worksheet';
import {
  exportSubmissionsToCsv,
  formatComponentScore,
  formatDateTimeVi,
  formatTotalScore,
  getWordFromTokenId,
} from '../utils/grading';

interface TeacherDashboardProps {
  submissions: SubmissionRecord[];
  isAuthorizedInDemo: boolean;
  onUnlockDemoTeacherView: () => void;
  onLockDemoTeacherView: () => void;
  onLoadDemoSeed: () => void;
  onClearDemoSeed: () => void;
  onBackToWorksheet: () => void;
}

export function TeacherDashboard({
  submissions,
  isAuthorizedInDemo,
  onUnlockDemoTeacherView,
  onLockDemoTeacherView,
  onLoadDemoSeed,
  onClearDemoSeed,
  onBackToWorksheet,
}: TeacherDashboardProps) {
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedStudentKey, setExpandedStudentKey] = useState<string | null>(
    null
  );
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(
    null
  );

  const hasDemoSeeds = submissions.some((s) => s.isDemoSeed);

  const allClasses = useMemo(() => {
    const set = new Set<string>();
    for (const s of submissions) {
      if (s.studentClass.trim()) set.add(s.studentClass.trim().toUpperCase());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [submissions]);

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((s) => {
      const matchClass =
        selectedClass === 'ALL' ||
        s.studentClass.trim().toUpperCase() === selectedClass;
      const matchQuery =
        q.length === 0 ||
        s.studentName.toLowerCase().includes(q) ||
        s.studentClass.toLowerCase().includes(q);
      return matchClass && matchQuery;
    });
  }, [submissions, selectedClass, searchQuery]);

  const studentAggregates = useMemo(
    () => aggregateByStudent(filteredSubmissions),
    [filteredSubmissions]
  );

  const stats = useMemo(() => {
    const totalSubmissions = filteredSubmissions.length;
    const totalStudents = studentAggregates.length;
    const avgScore =
      totalSubmissions > 0
        ? filteredSubmissions.reduce((sum, s) => sum + s.totalScore, 0) /
          totalSubmissions
        : 0;
    const maxScore =
      totalSubmissions > 0
        ? Math.max(...filteredSubmissions.map((s) => s.totalScore))
        : 0;

    return {
      totalStudents,
      totalSubmissions,
      avgScore,
      maxScore,
    };
  }, [filteredSubmissions, studentAggregates]);

  /* ---------------- Teacher Authentication & RBAC Gate ---------------- */
  if (!isAuthorizedInDemo) {
    return (
      <section className="worksheet-paper overflow-hidden rounded-2xl border border-[#D4E3D9]">
        <div className="h-1.5 w-full bg-[#14452F]" aria-hidden="true" />

        <div className="px-6 py-8 sm:px-10 sm:py-10 max-w-2xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#CBE0D3] bg-[#EDF7F1] text-[#14452F]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1B5A3D]">
                Khu vực bảo vệ dành riêng cho giáo viên
              </p>
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#0E2C1D]">
                Quản lí kết quả học sinh · Địa lí 9
              </h1>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-[#F0DC9B] bg-[#FFFDF2] p-4 sm:p-5 text-sm leading-relaxed text-[#5E4209]">
            <p className="font-bold text-[#7C5308] mb-1">
              Trạng thái cơ sở dữ liệu: {DATABASE_STATUS.modeLabel}
            </p>
            <p>
              Ứng dụng hiện chưa kết nối cơ sở dữ liệu trực tuyến dùng chung nên
              kết quả chỉ lưu tạm trong phiên trình duyệt hiện tại (không sử
              dụng <code className="font-mono text-xs">localStorage</code> làm
              nguồn lưu chính thức). Khi kết nối{' '}
              <strong>Firebase Firestore &amp; Firebase Authentication</strong>{' '}
              ở bước tiếp theo, trang quản trị và dữ liệu học sinh sẽ được bảo
              vệ bắt buộc bằng đăng nhập tài khoản Google của giáo viên và quy
              tắc phân quyền máy chủ (Firestore Security Rules), không công khai
              kết quả cho học sinh hoặc người dùng khác.
            </p>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={onUnlockDemoTeacherView}
              className="interactive-transition inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#14452F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5A3D] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Mở bảng quản lí giáo viên (Chế độ Demo)</span>
            </button>

            <button
              type="button"
              onClick={onBackToWorksheet}
              className="interactive-transition inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#C6DACD] bg-white px-4 py-2.5 text-sm font-semibold text-[#18442F] hover:bg-[#F1F8F3] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Quay lại phiếu học tập</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* ---------------- Full Teacher Analytics Dashboard ---------------- */
  return (
    <div className="space-y-6">
      <section className="worksheet-paper overflow-hidden rounded-2xl border border-[#D4E3D9]">
        <div className="h-1.5 w-full bg-[#14452F]" aria-hidden="true" />

        {/* Header */}
        <div className="border-b border-[#DCE8E0] px-5 py-6 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-[#456152]">
                <span className="font-semibold text-[#14452F]">
                  Trang quản lí giáo viên
                </span>
                <span aria-hidden="true" className="text-[#9AB5A6]">
                  ·
                </span>
                <span className="font-mono tabular-nums text-[#1B5A3D]">
                  {WORKSHEET_INFO.worksheetCode}
                </span>
                <span aria-hidden="true" className="text-[#9AB5A6]">
                  ·
                </span>
                <span className="text-[#92400E] font-medium">
                  Chế độ Demo (lưu tạm trong phiên)
                </span>
              </div>

              <h1 className="mt-1.5 font-serif text-xl sm:text-2xl font-bold text-[#0E2C1D]">
                Thống kê kết quả · {WORKSHEET_INFO.worksheetName}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onLockDemoTeacherView}
                className="interactive-transition inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#C6DACD] bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#18442F] hover:bg-[#F1F8F3] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Khoá màn hình quản trị</span>
              </button>

              <button
                type="button"
                onClick={onBackToWorksheet}
                className="interactive-transition inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#14452F] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1B5A3D] cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Về phiếu học tập</span>
              </button>
            </div>
          </div>

          {/* Demo notice + optional test data loader */}
          <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-[#F0DC9B] bg-[#FFFDF2] px-4 py-3 text-xs sm:text-[13px] text-[#664709]">
            <p className="leading-relaxed">
              <strong>Chế độ Demo:</strong> Dữ liệu chỉ tồn tại trong phiên làm
              việc hiện tại (không dùng <code className="font-mono">localStorage</code>).
              Mỗi lần học sinh nhấn <strong>Xác nhận nộp bài</strong> thành công
              được tính đúng 1 lượt.
            </p>

            <div className="flex items-center gap-2 shrink-0">
              {!hasDemoSeeds ? (
                <button
                  type="button"
                  onClick={onLoadDemoSeed}
                  className="interactive-transition inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D8B968] bg-white px-3 py-1.5 text-xs font-semibold text-[#6F4C07] hover:bg-[#FEF8E2] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Thêm 3 lượt mẫu kiểm thử</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClearDemoSeed}
                  className="interactive-transition inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E6B8B8] bg-white px-3 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Xoá dữ liệu mẫu</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="border-b border-[#DCE8E0] bg-[#F6FBF7] px-5 py-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <div className="rounded-xl border border-[#D4E4D9] bg-white px-4 py-4">
              <p className="text-xs font-medium text-[#4D6A5B]">
                Tổng số học sinh tham gia
              </p>
              <p className="mt-1.5 font-mono text-2xl sm:text-[26px] font-bold tabular-nums text-[#11221A]">
                {stats.totalStudents}
                <span className="text-sm font-normal text-[#688475]"> HS</span>
              </p>
            </div>

            <div className="rounded-xl border border-[#D4E4D9] bg-white px-4 py-4">
              <p className="text-xs font-medium text-[#4D6A5B]">
                Tổng số lượt nộp bài
              </p>
              <p className="mt-1.5 font-mono text-2xl sm:text-[26px] font-bold tabular-nums text-[#14452F]">
                {stats.totalSubmissions}
                <span className="text-sm font-normal text-[#688475]"> lượt</span>
              </p>
            </div>

            <div className="rounded-xl border border-[#D4E4D9] bg-white px-4 py-4">
              <p className="text-xs font-medium text-[#4D6A5B]">
                Điểm trung bình
              </p>
              <p className="mt-1.5 font-mono text-2xl sm:text-[26px] font-bold tabular-nums text-[#1B5A3D]">
                {stats.totalSubmissions > 0
                  ? formatTotalScore(stats.avgScore)
                  : '—'}
                <span className="text-sm font-normal text-[#688475]"> / 10</span>
              </p>
            </div>

            <div className="rounded-xl border border-[#1B5A3D] bg-[#14452F] px-4 py-4 text-white">
              <p className="text-xs font-medium text-[#C8E6D3]">
                Điểm cao nhất
              </p>
              <p className="mt-1.5 font-mono text-2xl sm:text-[26px] font-bold tabular-nums">
                {stats.totalSubmissions > 0
                  ? formatTotalScore(stats.maxScore)
                  : '—'}
                <span className="text-sm font-normal text-[#B5DCC3]"> / 10</span>
              </p>
            </div>
          </div>
        </div>

        {/* Filter & Export Controls */}
        <div className="px-5 py-5 sm:px-8 lg:px-10">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
              {/* Search by name */}
              <div className="relative flex-1 max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B8677]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm họ tên học sinh hoặc lớp..."
                  aria-label="Tìm kiếm học sinh"
                  className="w-full min-h-[42px] rounded-lg border border-[#C6DBCE] bg-white pl-9 pr-3.5 py-2 text-sm text-[#11221A] placeholder:text-[#7D9788] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
                />
              </div>

              {/* Class filter */}
              <div className="flex items-center gap-2">
                <label
                  htmlFor="teacher-class-filter"
                  className="text-xs sm:text-[13px] font-semibold text-[#3C5B4B] whitespace-nowrap"
                >
                  Lọc theo lớp:
                </label>
                <select
                  id="teacher-class-filter"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-[#C6DBCE] bg-white px-3 py-2 text-sm font-medium text-[#11221A] focus:border-[#14452F] focus:outline-none focus:ring-2 focus:ring-[#14452F]/15"
                >
                  <option value="ALL">Tất cả các lớp ({allClasses.length})</option>
                  {allClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      Lớp {cls}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Export CSV/Excel */}
            <button
              type="button"
              disabled={filteredSubmissions.length === 0}
              onClick={() =>
                exportSubmissionsToCsv(
                  filteredSubmissions,
                  `ket-qua-${WORKSHEET_INFO.worksheetCode.toLowerCase()}${
                    selectedClass !== 'ALL' ? `-lop-${selectedClass.toLowerCase()}` : ''
                  }.csv`
                )
              }
              className="interactive-transition inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#14452F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1B5A3D] disabled:bg-[#DCE7E0] disabled:text-[#668173] disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Xuất CSV / Excel</span>
            </button>
          </div>

          {/* Student Summary Table */}
          <div className="mt-5 overflow-x-auto rounded-xl border border-[#D4E3D9] bg-white">
            {studentAggregates.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <FileSpreadsheet
                  className="mx-auto h-9 w-9 text-[#8AA897]"
                  aria-hidden="true"
                />
                <p className="mt-3 text-base font-semibold text-[#183E2B]">
                  Chưa có lượt nộp bài nào phù hợp
                </p>
                <p className="mt-1 text-sm text-[#567363] max-w-md mx-auto">
                  Hãy nộp thử một phiếu học tập ở màn hình học sinh hoặc nhấn{' '}
                  <strong>“Thêm 3 lượt mẫu kiểm thử”</strong> phía trên để xem
                  bảng thống kê và thử xuất tệp CSV/Excel.
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3EFE7] bg-[#F3F9F5] text-xs font-semibold text-[#335342]">
                    <th className="py-3 px-4">STT</th>
                    <th className="py-3 px-4">Họ và tên</th>
                    <th className="py-3 px-4">Lớp</th>
                    <th className="py-3 px-4">Số lượt</th>
                    <th className="py-3 px-4">Điểm từng lượt</th>
                    <th className="py-3 px-4">Cao nhất</th>
                    <th className="py-3 px-4">Gần nhất</th>
                    <th className="py-3 px-4 text-right">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF2EC] text-sm">
                  {studentAggregates.map((student, idx) => {
                    const isExpanded =
                      expandedStudentKey === student.studentKey;

                    return (
                      <FragmentRow
                        key={student.studentKey}
                        index={idx + 1}
                        student={student}
                        isExpanded={isExpanded}
                        expandedAttemptId={expandedAttemptId}
                        onToggleStudent={() =>
                          setExpandedStudentKey((prev) =>
                            prev === student.studentKey
                              ? null
                              : student.studentKey
                          )
                        }
                        onToggleAttempt={(id) =>
                          setExpandedAttemptId((prev) =>
                            prev === id ? null : id
                          )
                        }
                      />
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>

      {/* Guide to connect Firebase Firestore in next step */}
      <section className="worksheet-paper rounded-2xl border border-[#D4E3D9] px-5 py-6 sm:px-8 lg:px-10">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#CFE3D6] bg-[#EDF7F1] text-[#14452F]">
            <Database className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div className="space-y-2 text-sm leading-relaxed text-[#335141]">
            <h2 className="font-serif text-lg font-bold text-[#0F2A1D]">
              Hướng dẫn kết nối Firebase Firestore ở bước tiếp theo
            </h2>
            <p>
              Sau khi kiểm tra xong giao diện và logic chấm điểm của 6 câu hỏi
              trên bản Preview này, thầy/cô có thể yêu cầu{' '}
              <strong className="text-[#14452F]">
                “Kết nối Firebase Firestore và xác thực giáo viên”
              </strong>{' '}
              để kích hoạt lưu trữ trực tuyến dùng chung:
            </p>
            <ol className="list-decimal pl-5 space-y-1 text-[13px] sm:text-sm">
              <li>
                Khởi tạo cơ sở dữ liệu <strong>Firebase Firestore</strong> và{' '}
                <strong>Firebase Authentication (Đăng nhập Google)</strong> trực
                tiếp trong AI Studio.
              </li>
              <li>
                Thiết lập quy tắc bảo mật <strong>Firestore Security Rules</strong>{' '}
                cho phép học sinh gửi bài nộp mới nhưng chỉ tài khoản giáo viên
                được phân quyền mới được đọc, thống kê và xuất bảng điểm.
              </li>
              <li>
                Mọi lượt nộp bài của các lớp từ điện thoại, máy tính bảng và máy
                tính sẽ tự động đồng bộ về trang Quản lí giáo viên theo thời
                gian thực.
              </li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}

interface FragmentRowProps {
  index: number;
  student: ReturnType<typeof aggregateByStudent>[number];
  isExpanded: boolean;
  expandedAttemptId: string | null;
  onToggleStudent: () => void;
  onToggleAttempt: (attemptId: string) => void;
}

function FragmentRow({
  index,
  student,
  isExpanded,
  expandedAttemptId,
  onToggleStudent,
  onToggleAttempt,
}: FragmentRowProps) {
  return (
    <>
      <tr className="hover:bg-[#F9FCFA]">
        <td className="py-3 px-4 font-mono tabular-nums text-[#587464]">
          {index}
        </td>
        <td className="py-3 px-4 font-semibold text-[#11221A] min-w-[160px]">
          {student.studentName}
        </td>
        <td className="py-3 px-4 font-mono font-semibold text-[#14452F] whitespace-nowrap">
          {student.studentClass}
        </td>
        <td className="py-3 px-4 font-mono tabular-nums text-[#11221A] whitespace-nowrap">
          {student.attemptCount} lượt
        </td>
        <td className="py-3 px-4 font-mono text-xs sm:text-[13px] tabular-nums text-[#3D5A4B] min-w-[170px]">
          {student.attempts
            .map(
              (a) => `L${a.attemptNumber}: ${formatTotalScore(a.totalScore)}đ`
            )
            .join(' · ')}
        </td>
        <td className="py-3 px-4 font-mono font-bold tabular-nums text-[#15803D] whitespace-nowrap">
          {formatTotalScore(student.highestScore)}
        </td>
        <td className="py-3 px-4 font-mono font-semibold tabular-nums text-[#14452F] whitespace-nowrap">
          {formatTotalScore(student.latestScore)}
        </td>
        <td className="py-3 px-4 text-right whitespace-nowrap">
          <button
            type="button"
            onClick={onToggleStudent}
            className="inline-flex items-center gap-1 text-xs sm:text-[13px] font-semibold text-[#14452F] hover:underline underline-offset-4 cursor-pointer"
          >
            <span>{isExpanded ? 'Thu gọn' : 'Chi tiết'}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </td>
      </tr>

      {isExpanded && (
        <tr className="bg-[#F6FBF8]">
          <td colSpan={8} className="px-4 py-4 sm:px-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#3C5B4B]">
                Lịch sử nộp bài của {student.studentName} (Lớp{' '}
                {student.studentClass})
              </p>

              {student.attempts.map((attempt) => {
                const showAnswers = expandedAttemptId === attempt.id;

                return (
                  <div
                    key={attempt.id}
                    className="rounded-xl border border-[#D4E4D9] bg-white p-3.5 sm:p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="font-mono font-bold text-[#14452F]">
                          Lượt {attempt.attemptNumber}
                        </span>
                        <span aria-hidden="true" className="text-[#9AB5A6]">
                          ·
                        </span>
                        <span className="tabular-nums text-[#4E6B5B]">
                          {formatDateTimeVi(attempt.submittedAt)}
                        </span>
                        <span aria-hidden="true" className="text-[#9AB5A6]">
                          ·
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#15803D]">
                          Tổng: {formatTotalScore(attempt.totalScore)}/10đ
                        </span>
                        <span className="text-[#4E6B5B] tabular-nums">
                          ({attempt.correctItems}/{attempt.totalItems} ý đúng)
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleAttempt(attempt.id)}
                        className="font-semibold text-[#14452F] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                      >
                        {showAnswers
                          ? 'Ẩn chi tiết câu trả lời'
                          : 'Xem chi tiết câu trả lời'}
                      </button>
                    </div>

                    {/* Per-question scores row */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-[#355544]">
                      <span>C1: {formatComponentScore(attempt.questionScores.q1)}/1,5đ</span>
                      <span>C2: {formatComponentScore(attempt.questionScores.q2)}/1,5đ</span>
                      <span>C3: {formatComponentScore(attempt.questionScores.q3)}/2đ</span>
                      <span>C4: {formatComponentScore(attempt.questionScores.q4)}/1,5đ</span>
                      <span>C5: {formatComponentScore(attempt.questionScores.q5)}/2đ</span>
                      <span>C6: {formatComponentScore(attempt.questionScores.q6)}/1,5đ</span>
                    </div>

                    {showAnswers && (
                      <div className="mt-3 pt-3 border-t border-[#E6F0EA] grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed text-[#2D4A3B]">
                        <div>
                          <p className="font-bold text-[#14452F] mb-1">
                            Câu 1 (Kéo thả):
                          </p>
                          <ul className="space-y-0.5">
                            {Q1_CARDS.map((c) => {
                              const picked = attempt.answers.q1[c.id];
                              const label =
                                picked === 'natural'
                                  ? 'Nhân tố tự nhiên'
                                  : picked === 'socioeconomic'
                                    ? 'Nhân tố kinh tế – xã hội'
                                    : 'Chưa xếp';
                              return (
                                <li key={c.id}>
                                  {c.text} → <strong>{label}</strong>
                                </li>
                              );
                            })}
                          </ul>
                        </div>

                        <div>
                          <p className="font-bold text-[#14452F] mb-1">
                            Câu 2 (Nối cặp):
                          </p>
                          <p>
                            {Q2_LEFT_ITEMS.map(
                              (i) => `${i.id} – ${attempt.answers.q2[i.id] ?? '—'}`
                            ).join(' ; ')}
                          </p>

                          <p className="font-bold text-[#14452F] mt-2.5 mb-1">
                            Câu 3 (Xếp loại vùng):
                          </p>
                          <ul className="space-y-0.5">
                            {Q3_CARDS.map((c) => {
                              const picked = attempt.answers.q3[c.id];
                              const label =
                                picked === 'forestry'
                                  ? 'Nhóm Lâm nghiệp'
                                  : picked === 'fisheries'
                                    ? 'Nhóm Thuỷ sản'
                                    : 'Chưa xếp';
                              return (
                                <li key={c.id}>
                                  {c.text} → <strong>{label}</strong>
                                </li>
                              );
                            })}
                          </ul>
                        </div>

                        <div>
                          <p className="font-bold text-[#14452F] mb-1">
                            Câu 4 (Trắc nghiệm 2024):
                          </p>
                          <p>
                            Chọn phương án:{' '}
                            <strong>{attempt.answers.q4 ?? 'Chưa chọn'}</strong>
                          </p>

                          <p className="font-bold text-[#14452F] mt-2.5 mb-1">
                            Câu 5 (Đúng/Sai):
                          </p>
                          <p>
                            {Q5_STATEMENTS.map((s) => {
                              const val = attempt.answers.q5[s.id];
                              return `${s.id}) ${
                                val === true
                                  ? 'Đúng'
                                  : val === false
                                    ? 'Sai'
                                    : '—'
                              }`;
                            }).join(' ; ')}
                          </p>
                        </div>

                        <div>
                          <p className="font-bold text-[#14452F] mb-1">
                            Câu 6 (Điền khuyết):
                          </p>
                          <ul className="space-y-0.5">
                            {Q6_SENTENCES.map((s) => (
                              <li key={s.id}>
                                {s.label}:{' '}
                                <strong>
                                  {getWordFromTokenId(attempt.answers.q6[s.id]) ??
                                    'Chưa điền'}
                                </strong>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
