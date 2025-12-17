export type UserRole = "teacher" | "duty_officer" | "admin" | "principal";

export type Shift = "Morning Shift" | "Day Shift";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  shift: Shift | null;
  nip: string;
  photoUrl: string;
}

export type AttendanceStatus = "Present" | "Late" | "Not Yet Arrived";

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  userPhotoUrl: string;
  timestamp: Date;
  location: { lat: number; lng: number };
  status: AttendanceStatus;
  photoProofUrl: string;
  date: string; // YYYY-MM-DD
}
