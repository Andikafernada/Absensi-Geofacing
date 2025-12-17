import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { attendanceData, getCurrentShift, getTeachersByShift } from "@/lib/data";
import type { AttendanceStatus } from "@/lib/types";
import { format } from "date-fns";

const StatusBadge = ({ status }: { status: AttendanceStatus }) => {
  const variant: "default" | "destructive" | "secondary" =
    status === "Present"
      ? "default"
      : status === "Late"
      ? "destructive"
      : "secondary";
  
  const colorClass = 
    status === "Present" ? "bg-green-500" :
    status === "Late" ? "bg-yellow-500" :
    "bg-red-500";

  return <Badge variant={variant} className={`text-white ${colorClass}`}>{status}</Badge>;
};

export function DutyOfficerDashboard() {
  const currentShift = getCurrentShift();
  const teachersInShift = getTeachersByShift(currentShift);
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayAttendance = attendanceData.filter(a => a.date === todayStr);

  const teacherStatuses = teachersInShift.map(teacher => {
    const attendanceRecord = todayAttendance.find(a => a.userId === teacher.id);
    return {
      ...teacher,
      status: attendanceRecord?.status ?? 'Not Yet Arrived',
      checkInTime: attendanceRecord?.timestamp,
    };
  });
  
  return (
    <div className="container mx-auto">
      <Card className="bg-background/80 backdrop-blur-sm border-border/20 shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Real-time Monitoring</CardTitle>
          <CardDescription>
            Attendance status for teachers on the <span className="font-semibold text-primary">{currentShift}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px]"></TableHead>
                  <TableHead>Teacher</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Check-in Time</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teacherStatuses.map((teacher) => (
                  <TableRow key={teacher.id}>
                    <TableCell>
                      <Avatar>
                        <AvatarImage src={teacher.photoUrl} alt={teacher.name} data-ai-hint="person portrait" />
                        <AvatarFallback>{teacher.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{teacher.name}</div>
                      <div className="text-sm text-muted-foreground">NIP: {teacher.nip}</div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={teacher.status} />
                    </TableCell>
                    <TableCell>
                      {teacher.checkInTime ? format(new Date(teacher.checkInTime), "HH:mm:ss") : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" disabled={teacher.status !== 'Not Yet Arrived'}>
                        Verify
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
