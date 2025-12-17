import type { User, UserRole, AttendanceRecord, AttendanceStatus, Shift } from "@/lib/types";
import { subDays, format } from 'date-fns';

const placeholderUserPhotos = [
  "https://picsum.photos/seed/1/100/100",
  "https://picsum.photos/seed/2/100/100",
  "https://picsum.photos/seed/3/100/100",
  "https://picsum.photos/seed/4/100/100",
  "https://picsum.photos/seed/5/100/100",
  "https://picsum.photos/seed/6/100/100",
  "https://picsum.photos/seed/7/100/100",
  "https://picsum.photos/seed/8/100/100",
  "https://picsum.photos/seed/9/100/100",
  "https://picsum.photos/seed/10/100/100",
];

export const users: User[] = [
  { id: '1', name: 'Dr. Asep Sunandar', email: 'asep@sekolah.id', role: 'principal', shift: null, nip: '197001011995031001', photoUrl: placeholderUserPhotos[0] },
  { id: '2', name: 'Budi Hartono, S.Kom', email: 'budi@sekolah.id', role: 'duty_officer', shift: null, nip: '198205102008011002', photoUrl: placeholderUserPhotos[1] },
  { id: '3', name: 'Siti Aminah, S.Pd', email: 'siti@sekolah.id', role: 'admin', shift: null, nip: '198503152010122003', photoUrl: placeholderUserPhotos[2] },
  { id: '4', name: 'Rina Marlina, M.Pd', email: 'rina@sekolah.id', role: 'teacher', shift: 'Morning Shift', nip: '199008202015032001', photoUrl: placeholderUserPhotos[3] },
  { id: '5', name: 'Agus Setiawan, S.T', email: 'agus@sekolah.id', role: 'teacher', shift: 'Morning Shift', nip: '198811052014021004', photoUrl: placeholderUserPhotos[4] },
  { id: '6', name: 'Dewi Lestari, S.S', email: 'dewi@sekolah.id', role: 'teacher', shift: 'Morning Shift', nip: '199202182018012005', photoUrl: placeholderUserPhotos[5] },
  { id: '7', name: 'Eko Prasetyo, S.Pd', email: 'eko@sekolah.id', role: 'teacher', shift: 'Day Shift', nip: '198907252016051002', photoUrl: placeholderUserPhotos[6] },
  { id: '8', name: 'Fitriani, S.Kom', email: 'fitriani@sekolah.id', role: 'teacher', shift: 'Day Shift', nip: '199304122019032007', photoUrl: placeholderUserPhotos[7] },
  { id: '9', name: 'Hendro Wijoyo, M.Kom', email: 'hendro@sekolah.id', role: 'teacher', shift: 'Day Shift', nip: '198709302013111003', photoUrl: placeholderUserPhotos[8] },
  { id: '10', name: 'Indah Permatasari, S.Pd', email: 'indah@sekolah.id', role: 'teacher', shift: 'Morning Shift', nip: '199112012017092006', photoUrl: placeholderUserPhotos[9] },
];

export const getMockUser = (role: UserRole): User => {
  const user = users.find(u => u.role === role);
  if (!user) {
    // Fallback to teacher if role not found
    return users.find(u => u.role === 'teacher')!;
  }
  return user;
};

const morningShiftTeachers = users.filter(u => u.shift === 'Morning Shift');
const dayShiftTeachers = users.filter(u => u.shift === 'Day Shift');

const generateAttendance = (teacher: User, date: Date, status: AttendanceStatus): AttendanceRecord => {
  const checkInHour = teacher.shift === 'Morning Shift' ? 7 : 13;
  let checkInTime = new Date(date);
  checkInTime.setHours(checkInHour, 0, 0, 0);

  if (status === 'Present') {
    checkInTime.setMinutes(Math.floor(Math.random() * -15)); // Arrive up to 15 mins early
  } else if (status === 'Late') {
    checkInTime.setMinutes(Math.floor(Math.random() * 30) + 1); // Arrive 1 to 30 mins late
  }

  return {
    id: `${teacher.id}-${format(date, 'yyyy-MM-dd')}`,
    userId: teacher.id,
    userName: teacher.name,
    userPhotoUrl: teacher.photoUrl,
    timestamp: checkInTime,
    location: { lat: -6.9065, lng: 107.5719 },
    status,
    photoProofUrl: `https://picsum.photos/seed/${teacher.id}${format(date, 'T')}/400/600`,
    date: format(date, 'yyyy-MM-dd'),
  };
};

export const attendanceData: AttendanceRecord[] = [];

const today = new Date();
// Today's data
morningShiftTeachers.forEach((teacher, index) => {
  if (index === 0) { // One late
    attendanceData.push(generateAttendance(teacher, today, 'Late'));
  } else if (index < morningShiftTeachers.length -1) { // Most present
    attendanceData.push(generateAttendance(teacher, today, 'Present'));
  }
  // One absent
});

dayShiftTeachers.forEach((teacher, index) => {
  // Let's assume day shift hasn't started yet
});


// Past 30 days data
for (let i = 1; i <= 30; i++) {
  const date = subDays(today, i);
  users.filter(u => u.role === 'teacher').forEach(teacher => {
    const random = Math.random();
    let status: AttendanceStatus;
    if (random < 0.85) status = 'Present'; // 85% present
    else if (random < 0.95) status = 'Late'; // 10% late
    else return; // 5% absent

    attendanceData.push(generateAttendance(teacher, date, status));
  });
}

export const getTeachersByShift = (shift: Shift): User[] => {
    return users.filter(u => u.role === 'teacher' && u.shift === shift);
}

export const getCurrentShift = (): Shift => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Morning Shift' : 'Day Shift';
}
