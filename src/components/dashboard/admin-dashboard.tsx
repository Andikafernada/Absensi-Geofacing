"use client";

import * as React from "react";
import { format, subDays, startOfMonth } from "date-fns";
import { Calendar as CalendarIcon, Download } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { attendanceData } from "@/lib/data";
import type { AttendanceStatus } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

const StatusBadge = ({ status }: { status: AttendanceStatus }) => {
  const variant: "default" | "destructive" | "secondary" =
    status === "Present"
      ? "default"
      : status === "Late"
      ? "secondary" // Using secondary for 'Late' as yellow
      : "destructive";
  
  const colorClass = 
    status === "Present" ? "bg-green-500" :
    status === "Late" ? "bg-yellow-500" :
    "bg-red-500";


  return <Badge variant={variant} className={`text-white ${colorClass}`}>{status}</Badge>;
};

export function AdminDashboard() {
  const { toast } = useToast();
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });

  const filteredData = React.useMemo(() => {
    if (!date?.from || !date?.to) return [];
    return attendanceData.filter((record) => {
      const recordDate = new Date(record.date);
      return recordDate >= date.from! && recordDate <= date.to!;
    }).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [date]);

  const handleExport = () => {
    const headers = ["Name", "Date", "Status", "Check-in Time"];
    const csvContent = [
      headers.join(","),
      ...filteredData.map(item => [
        `"${item.userName}"`,
        item.date,
        item.status,
        format(item.timestamp, "HH:mm:ss")
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `attendance-recap-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Exported!", description: "Attendance data has been exported to CSV." });
  };

  return (
    <div className="container mx-auto">
      <Card className="bg-background/80 backdrop-blur-sm border-border/20 shadow-lg">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="font-headline text-2xl">Performance Recap</CardTitle>
              <CardDescription>Monthly attendance records for all teachers.</CardDescription>
            </div>
            <div className="flex items-center gap-2 mt-4 sm:mt-0">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                      "w-[300px] justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date?.from ? (
                      date.to ? (
                        <>
                          {format(date.from, "LLL dd, y")} -{" "}
                          {format(date.to, "LLL dd, y")}
                        </>
                      ) : (
                        format(date.from, "LLL dd, y")
                      )
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={setDate}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
              <Button onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                Export to CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Teacher Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Check-in Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.length > 0 ? (
                  filteredData.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.userName}</TableCell>
                      <TableCell>{record.date}</TableCell>
                      <TableCell>
                        <StatusBadge status={record.status} />
                      </TableCell>
                      <TableCell>{format(new Date(record.timestamp), "HH:mm:ss")}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No results found for the selected date range.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
