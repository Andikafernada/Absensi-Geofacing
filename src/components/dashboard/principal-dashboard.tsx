"use client"

import * as React from "react"
import { Pie, PieChart, Cell } from "recharts"
import { BarChart, Smile, Frown } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { users, attendanceData } from "@/lib/data"
import { format } from "date-fns"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"

const todayStr = format(new Date(), 'yyyy-MM-dd')
const todayAttendance = attendanceData.filter(record => record.date === todayStr)
const totalTeachers = users.filter(u => u.role === 'teacher').length
const presentToday = todayAttendance.filter(r => r.status === 'Present' || r.status === 'Late').length
const absentToday = totalTeachers - presentToday

const chartData = [
  { status: "Present", count: presentToday, fill: "hsl(var(--chart-1))" },
  { status: "Absent", count: absentToday, fill: "hsl(var(--chart-2))" },
]

const chartConfig = {
  count: {
    label: "Teachers",
  },
  present: {
    label: "Present",
    color: "hsl(var(--chart-1))",
  },
  absent: {
    label: "Absent",
    color: "hsl(var(--chart-2))",
  },
}

const calculateTeacherStats = () => {
  const teacherStats: { [userId: string]: { present: number, late: number } } = {}

  attendanceData.forEach(record => {
    if (!teacherStats[record.userId]) {
      teacherStats[record.userId] = { present: 0, late: 0 }
    }
    if (record.status === 'Present') {
      teacherStats[record.userId].present++
    } else if (record.status === 'Late') {
      teacherStats[record.userId].late++
    }
  })
  
  const allTeachers = users.filter(u => u.role === 'teacher');
  
  const diligent = allTeachers.map(t => ({...t, count: teacherStats[t.id]?.present || 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  const late = allTeachers.map(t => ({...t, count: teacherStats[t.id]?.late || 0 }))
    .filter(t => t.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  return { diligent, late }
}

export function PrincipalDashboard() {
    const { diligent, late } = calculateTeacherStats()
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card className="lg:col-span-1 bg-background/80 backdrop-blur-sm border-border/20 shadow-lg">
        <CardHeader className="items-center pb-0">
          <CardTitle className="font-headline">Attendance Rate Today</CardTitle>
          <CardDescription>{format(new Date(), "MMMM dd, yyyy")}</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-0">
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[300px]"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="status"
                innerRadius={60}
                strokeWidth={5}
              >
                 {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
              </Pie>
            </PieChart>
          </ChartContainer>
        </CardContent>
         <CardContent className="flex flex-col gap-2 text-sm items-center justify-center pb-4">
            <div className="flex items-center">
                <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: 'hsl(var(--chart-1))' }}></div>
                Present: {presentToday}
            </div>
            <div className="flex items-center">
                <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: 'hsl(var(--chart-2))' }}></div>
                Absent: {absentToday}
            </div>
        </CardContent>
      </Card>

      <Card className="bg-background/80 backdrop-blur-sm border-border/20 shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><Smile className="text-green-500"/> Top Diligent Teachers</CardTitle>
          <CardDescription>Based on attendance in the last 30 days.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {diligent.map((teacher, index) => (
            <div key={teacher.id} className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src={teacher.photoUrl} alt={teacher.name} data-ai-hint="person portrait" />
                <AvatarFallback>{teacher.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  {teacher.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {teacher.email}
                </p>
              </div>
              <div className="ml-auto font-medium">{teacher.count} days</div>
            </div>
          ))}
        </CardContent>
      </Card>
      
      <Card className="bg-background/80 backdrop-blur-sm border-border/20 shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><Frown className="text-yellow-500" />Often Late Teachers</CardTitle>
          <CardDescription>Based on attendance in the last 30 days.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {late.length > 0 ? late.map((teacher, index) => (
            <div key={teacher.id} className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src={teacher.photoUrl} alt={teacher.name} data-ai-hint="person portrait" />
                <AvatarFallback>{teacher.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  {teacher.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {teacher.email}
                </p>
              </div>
              <div className="ml-auto font-medium">{teacher.count} times</div>
            </div>
          )) : (
            <div className="text-center text-muted-foreground py-8">
              No teachers were late in the last 30 days. Great work!
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
