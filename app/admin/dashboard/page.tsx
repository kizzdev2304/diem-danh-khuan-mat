'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { formatDate } from '@/lib/utils';
import { AppLayout } from '@/components/layout';
import { Header } from '@/components/layout/Header';
import {
  Card,
  Button,
  Badge,
  Alert,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Select,
  Loading,
} from '@/components/ui';
import { StatsCard } from '@/components/dashboard';
import {
  AttendanceChart,
  MethodPieChart,
  UserStatsChart,
} from '@/components/charts';

interface User {
  id: string;
  name: string;
  email: string;
  studentId?: string;
  status: 'pending' | 'approved' | 'rejected';
  role?: 'user' | 'admin' | 'instructor';
  createdAt: string;
}

interface Class {
  id: string;
  name: string;
  code: string;
  description?: string;
  instructorId: string;
  instructorName: string;
  studentCount?: number;
  schedule?: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    room?: string;
  };
  createdAt: string;
}

interface Attendance {
  id: string;
  userId: string;
  userName: string;
  method: 'face' | 'qr';
  timestamp: string;
  date: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [instructors, setInstructors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    const token = Cookies.get('adminToken');
    if (!token) {
      router.push('/admin/login');
      return;
    }
    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      const [usersRes, attendanceRes, classesRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/attendance'),
        fetch('/api/admin/classes'),
      ]);

      const usersData = await usersRes.json();
      const attendanceData = await attendanceRes.json();
      const classesData = await classesRes.json();

      if (usersData.success) {
        setUsers(usersData.users);
        setInstructors(
          usersData.users.filter(
            (u: User) => u.role === 'instructor' || u.role === 'admin'
          )
        );
      }
      if (attendanceData.success) setAttendance(attendanceData.attendance);
      if (classesData.success) setClasses(classesData.classes);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return;

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      if (data.success) {
        setUsers(users.filter((u) => u.id !== userId));
        setMessage({ type: 'success', text: 'Đã xóa người dùng thành công' });
      } else {
        setMessage({ type: 'error', text: data.message || 'Lỗi khi xóa người dùng' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Lỗi kết nối' });
    }
  };

  const handleApproveUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/approve`, {
        method: 'POST',
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        setMessage({ type: 'success', text: 'Đã phê duyệt tài khoản thành công' });
      } else {
        setMessage({ type: 'error', text: data.message || 'Lỗi khi phê duyệt' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Lỗi kết nối' });
    }
  };

  const handleRejectUser = async (userId: string) => {
    if (!confirm('Bạn có chắc chắn muốn từ chối tài khoản này?')) return;

    try {
      const response = await fetch(`/api/admin/users/${userId}/reject`, {
        method: 'POST',
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        setMessage({ type: 'success', text: 'Đã từ chối tài khoản' });
      } else {
        setMessage({ type: 'error', text: data.message || 'Lỗi khi từ chối' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Lỗi kết nối' });
    }
  };

  const handleDeleteClass = async (classId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa lớp học này?')) return;

    try {
      const response = await fetch(`/api/admin/classes/${classId}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        setMessage({ type: 'success', text: 'Đã xóa lớp học thành công' });
      } else {
        setMessage({ type: 'error', text: data.message || 'Lỗi khi xóa lớp học' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Lỗi kết nối' });
    }
  };

  const handleChangeRole = async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        setMessage({ type: 'success', text: 'Đã cập nhật vai trò thành công' });
      } else {
        setMessage({ type: 'error', text: data.message || 'Lỗi khi cập nhật vai trò' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Lỗi kết nối' });
    }
  };

  const handleAssignInstructor = async (
    classId: string,
    instructorId: string
  ) => {
    try {
      const response = await fetch(`/api/admin/classes/${classId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instructorId }),
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        setMessage({
          type: 'success',
          text: 'Đã giao lớp học cho giảng viên thành công',
        });
      } else {
        setMessage({ type: 'error', text: data.message || 'Lỗi khi giao lớp học' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Lỗi kết nối' });
    }
  };

  const pendingUsers = users.filter((u) => u.status === 'pending');
  const approvedUsers = users.filter((u) => u.status === 'approved');

  // Prepare chart data
  const attendanceChartData = React.useMemo(() => {
    // Group attendance by date
    const dateMap = new Map<string, number>();
    attendance.forEach((record) => {
      const date = formatDate(record.date);
      dateMap.set(date, (dateMap.get(date) || 0) + 1);
    });

    // Convert to array and sort by date
    return Array.from(dateMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-7); // Last 7 days
  }, [attendance]);

  const methodChartData = React.useMemo(() => {
    const faceCount = attendance.filter((a) => a.method === 'face').length;
    const qrCount = attendance.filter((a) => a.method === 'qr').length;
    return [
      { name: 'Khuôn mặt', value: faceCount },
      { name: 'QR Code', value: qrCount },
    ];
  }, [attendance]);

  const userStatsData = React.useMemo(() => {
    const adminCount = approvedUsers.filter((u) => u.role === 'admin').length;
    const instructorCount = approvedUsers.filter(
      (u) => u.role === 'instructor'
    ).length;
    const studentCount = approvedUsers.filter(
      (u) => !u.role || u.role === 'user'
    ).length;
    return [
      { role: 'Admin', count: adminCount },
      { role: 'Giảng viên', count: instructorCount },
      { role: 'Sinh viên', count: studentCount },
    ];
  }, [approvedUsers]);

  if (loading) {
    return <Loading.PageLoader />;
  }

  return (
    <AppLayout role="admin">
      <div className="space-y-6">
        <Header
          title="Quản lý hệ thống"
          subtitle="Tổng quan và quản lý người dùng, lớp học"
        />

        {message && (
          <Alert
            type={message.type}
            message={message.text}
            dismissible
            onClose={() => setMessage(null)}
          />
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Tổng người dùng"
            value={approvedUsers.length}
            color="primary"
            icon={
              <svg
                className="w-full h-full"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            }
          />
          <StatsCard
            title="Tổng lớp học"
            value={classes.length}
            color="success"
            icon={
              <svg
                className="w-full h-full"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 14l9-5-9-5-9 5 9 5z" />
                <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222"
                />
              </svg>
            }
          />
          <StatsCard
            title="Lượt điểm danh"
            value={attendance.length}
            color="info"
            icon={
              <svg
                className="w-full h-full"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            }
          />
          <StatsCard
            title="Chờ phê duyệt"
            value={pendingUsers.length}
            color={pendingUsers.length > 0 ? 'warning' : 'success'}
            icon={
              <svg
                className="w-full h-full"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
          />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="attendance">
              <span className="mr-2">📊</span>
              Lịch sử điểm danh
            </TabsTrigger>
            <TabsTrigger value="pending">
              <span className="mr-2">✅</span>
              Phê duyệt tài khoản
              {pendingUsers.length > 0 && (
                <Badge variant="danger" size="sm" className="ml-2">
                  {pendingUsers.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="classes">
              <span className="mr-2">📚</span>
              Quản lý lớp học
            </TabsTrigger>
            <TabsTrigger value="users">
              <span className="mr-2">👥</span>
              Quản lý người dùng
            </TabsTrigger>
          </TabsList>

          {/* Attendance History Tab */}
          <TabsContent value="attendance">
            <div className="space-y-6">
              {/* Charts Row */}
              {attendance.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
                        Xu hướng điểm danh (7 ngày gần nhất)
                      </h3>
                      <AttendanceChart
                        data={attendanceChartData}
                        type="area"
                        height={300}
                      />
                    </div>
                  </Card>

                  <Card>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
                        Phương thức điểm danh
                      </h3>
                      <MethodPieChart data={methodChartData} height={300} />
                    </div>
                  </Card>
                </div>
              )}

              {/* Attendance Table */}
              <Card>
                <div className="p-6">
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
                    Lịch sử điểm danh
                  </h2>
                  {attendance.length === 0 ? (
                    <p className="text-center text-slate-600 dark:text-slate-400 py-8">
                      Chưa có lịch sử điểm danh
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>STT</TableHead>
                          <TableHead>Tên người dùng</TableHead>
                          <TableHead>Phương thức</TableHead>
                          <TableHead>Thời gian</TableHead>
                          <TableHead>Ngày</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {attendance.map((record, index) => (
                          <TableRow key={record.id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">
                              {record.userName}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  record.method === 'face' ? 'success' : 'primary'
                                }
                              >
                                {record.method === 'face'
                                  ? 'Face Recognition'
                                  : 'QR Code'}
                              </Badge>
                            </TableCell>
                            <TableCell>{record.timestamp}</TableCell>
                            <TableCell>{formatDate(record.date)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Pending Approvals Tab */}
          <TabsContent value="pending">
            <Card>
              <div className="p-6">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
                  Phê duyệt tài khoản đăng ký
                </h2>
                {pendingUsers.length === 0 ? (
                  <p className="text-center text-slate-600 dark:text-slate-400 py-8">
                    Không có tài khoản chờ phê duyệt
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>STT</TableHead>
                        <TableHead>Tên</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Mã sinh viên</TableHead>
                        <TableHead>Ngày đăng ký</TableHead>
                        <TableHead>Thao tác</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingUsers.map((user, index) => (
                        <TableRow key={user.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell className="font-medium">
                            {user.name}
                          </TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.studentId || 'N/A'}</TableCell>
                          <TableCell>{formatDate(user.createdAt)}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="success"
                                onClick={() => handleApproveUser(user.id)}
                              >
                                Phê duyệt
                              </Button>
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => handleRejectUser(user.id)}
                              >
                                Từ chối
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Classes Tab */}
          <TabsContent value="classes">
            <Card>
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                    Quản lý lớp học
                  </h2>
                  <Link href="/admin/classes/add">
                    <Button variant="primary">
                      <span className="mr-2">+</span>
                      Tạo lớp học
                    </Button>
                  </Link>
                </div>
                {classes.length === 0 ? (
                  <p className="text-center text-slate-600 dark:text-slate-400 py-8">
                    Chưa có lớp học nào
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>STT</TableHead>
                        <TableHead>Mã lớp</TableHead>
                        <TableHead>Tên lớp</TableHead>
                        <TableHead>Giảng viên</TableHead>
                        <TableHead>Số sinh viên</TableHead>
                        <TableHead>Thao tác</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {classes.map((cls, index) => (
                        <TableRow key={cls.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell className="font-mono font-semibold">
                            {cls.code}
                          </TableCell>
                          <TableCell className="font-medium">
                            {cls.name}
                          </TableCell>
                          <TableCell>
                            <Select
                              options={[
                                {
                                  value: '',
                                  label: 'Chưa giao',
                                },
                                ...instructors.map((inst) => ({
                                  value: inst.id,
                                  label: inst.name,
                                })),
                              ]}
                              value={cls.instructorId || ''}
                              onChange={(e) =>
                                handleAssignInstructor(cls.id, e.target.value)
                              }
                            />
                          </TableCell>
                          <TableCell>{cls.studentCount || 0}</TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteClass(cls.id)}
                            >
                              Xóa
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <div className="space-y-6">
              {/* User Stats Chart */}
              {approvedUsers.length > 0 && (
                <Card>
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
                      Thống kê người dùng theo vai trò
                    </h3>
                    <UserStatsChart data={userStatsData} height={300} />
                  </div>
                </Card>
              )}

              {/* Users Table */}
              <Card>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                      Quản lý người dùng
                    </h2>
                    <Link href="/admin/users/add">
                      <Button variant="primary">
                        <span className="mr-2">+</span>
                        Thêm người dùng
                      </Button>
                    </Link>
                  </div>
                  {approvedUsers.length === 0 ? (
                    <p className="text-center text-slate-600 dark:text-slate-400 py-8">
                      Chưa có người dùng nào
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>STT</TableHead>
                          <TableHead>Tên</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Mã SV</TableHead>
                          <TableHead>Vai trò</TableHead>
                          <TableHead>Trạng thái</TableHead>
                          <TableHead>Thao tác</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {approvedUsers.map((user, index) => (
                          <TableRow key={user.id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">
                              {user.name}
                            </TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{user.studentId || 'N/A'}</TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  user.role === 'admin'
                                    ? 'primary'
                                    : user.role === 'instructor'
                                    ? 'success'
                                    : 'default'
                                }
                              >
                                {user.role === 'admin'
                                  ? 'Admin'
                                  : user.role === 'instructor'
                                  ? 'Giảng viên'
                                  : 'Sinh viên'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="success">Đã duyệt</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Select
                                  options={[
                                    { value: 'user', label: 'Sinh viên' },
                                    { value: 'instructor', label: 'Giảng viên' },
                                    { value: 'admin', label: 'Admin' },
                                  ]}
                                  value={user.role || 'user'}
                                  onChange={(e) =>
                                    handleChangeRole(user.id, e.target.value)
                                  }
                                />
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => handleDeleteUser(user.id)}
                                >
                                  Xóa
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
