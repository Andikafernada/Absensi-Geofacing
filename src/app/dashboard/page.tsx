import type { UserRole } from "@/lib/types";
import { Header } from "@/components/shared/header";
import { TeacherDashboard } from "@/components/dashboard/teacher-dashboard";
import { DutyOfficerDashboard } from "@/components/dashboard/duty-officer-dashboard";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { PrincipalDashboard } from "@/components/dashboard/principal-dashboard";

type DashboardPageProps = {
  searchParams: {
    role?: UserRole;
  };
};

const DashboardContent = ({ role }: { role: UserRole }) => {
  switch (role) {
    case "teacher":
      return <TeacherDashboard />;
    case "duty_officer":
      return <DutyOfficerDashboard />;
    case "admin":
      return <AdminDashboard />;
    case "principal":
      return <PrincipalDashboard />;
    default:
      return (
        <div className="text-center">
          <h2 className="text-2xl font-semibold">Invalid Role</h2>
          <p className="text-muted-foreground">Please select a valid role to view the dashboard.</p>
        </div>
      );
  }
};

export default function DashboardPage({ searchParams }: DashboardPageProps) {
  const { role = "teacher" } = searchParams;

  return (
    <div className="flex flex-col min-h-screen">
      <Header role={role} />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <DashboardContent role={role} />
      </main>
    </div>
  );
}
