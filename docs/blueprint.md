# **App Name**: Pasundan Attendance Hub

## Core Features:

- Smart Check-In (Teacher): Teachers can check in within a 50-meter radius of the school using GPS verification and a liveness check with camera.
- Real-time Monitoring (Duty Officer): Displays a real-time list of teachers, indicating their attendance status (Present, Not Yet Arrived, Late) with manual override.
- Performance Recap (Admin Staff): Generates monthly attendance reports with date range filtering and CSV export for payroll.
- Executive Dashboard (Principal): Presents an overview of attendance rates, top diligent teachers, and frequently late teachers using pie charts.
- User Authentication: Secure user authentication with role-based access control (Teacher, Duty Officer, Admin Staff, Principal).
- Firestore Integration: Uses Firestore to store user data (users collection) and attendance records (attendance collection).

## Style Guidelines:

- Primary color: Deep indigo (#3F51B5) for a professional and trustworthy feel.
- Background color: Very light gray (#F0F2F5), almost white, to create a clean and uncluttered space.
- Accent color: Soft lavender (#C5CAE9) to highlight key actions and elements without overwhelming the interface.
- Body and headline font: 'Inter' sans-serif for a modern and neutral appearance, readable in both headers and body text.
- Note: currently only Google Fonts are supported.
- Use a consistent set of minimalistic icons from a library like Feather or Material Icons to represent actions and statuses.
- Emphasize a modern, clean 'Enterprise' look with strategic use of spacing and alignment to provide a professional and efficient user experience. Design with a mobile-first responsive approach, making effective use of screen real estate, ensuring cross-device compatibility.
- Subtle animations and transitions to enhance user experience, such as smooth loading indicators and button hover effects.