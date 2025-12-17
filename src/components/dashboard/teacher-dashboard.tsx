"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Camera, CheckCircle, CircleDashed, MapPin, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

const SCHOOL_LOCATION = { lat: -6.9065985, lng: 107.5719418 };
const MAX_DISTANCE_METERS = 50;

// Haversine formula to calculate distance between two lat/lng points
function getDistance(
  loc1: { lat: number; lng: number },
  loc2: { lat: number; lng: number }
) {
  const R = 6371e3; // metres
  const φ1 = (loc1.lat * Math.PI) / 180;
  const φ2 = (loc2.lat * Math.PI) / 180;
  const Δφ = ((loc2.lat - loc1.lat) * Math.PI) / 180;
  const Δλ = ((loc2.lng - loc1.lng) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in metres
}

type GpsStatus = "idle" | "checking" | "in_range" | "out_of_range" | "error";

export function TeacherDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>("idle");
  const [distance, setDistance] = useState<number | null>(null);
  const [isLivenessCheckOpen, setLivenessCheckOpen] = useState(false);
  const [isSubmitting, setSubmitting] = useState(false);
  const [isCheckedIn, setCheckedIn] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCheckInClick = () => {
    setGpsStatus("checking");
    setDistance(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // To test, we can simulate being in range or out of range.
        // To simulate being in range:
        const userLocation = {
          lat: SCHOOL_LOCATION.lat + (Math.random() - 0.5) * 0.0001,
          lng: SCHOOL_LOCATION.lng + (Math.random() - 0.5) * 0.0001,
        };
        // To simulate being out of range, uncomment below:
        // const userLocation = { lat: -6.90, lng: 107.57 };

        const dist = getDistance(userLocation, SCHOOL_LOCATION);
        setDistance(dist);
        if (dist <= MAX_DISTANCE_METERS) {
          setGpsStatus("in_range");
          setLivenessCheckOpen(true);
        } else {
          setGpsStatus("out_of_range");
          toast({
            variant: "destructive",
            title: "Out of Range",
            description: `You are ${dist.toFixed(0)}m away. You must be within ${MAX_DISTANCE_METERS}m of the school to check in.`,
          });
        }
      },
      (error) => {
        setGpsStatus("error");
        toast({
          variant: "destructive",
          title: "GPS Error",
          description: "Could not get your location. Please enable location services and try again.",
        });
        console.error("Geolocation error:", error);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };
  
  const handleSubmitAttendance = () => {
    setSubmitting(true);
    setTimeout(() => {
        setSubmitting(false);
        setLivenessCheckOpen(false);
        setCheckedIn(true);
        toast({
            title: "Attendance Submitted!",
            description: "Your check-in has been recorded successfully.",
        });
    }, 2000);
  }

  const GpsStatusIndicator = () => {
    switch (gpsStatus) {
      case "checking":
        return <><CircleDashed className="animate-spin h-4 w-4 mr-2" />Checking location...</>;
      case "in_range":
        return <><CheckCircle className="h-4 w-4 mr-2 text-green-500" />In range ({distance?.toFixed(0)}m)</>;
      case "out_of_range":
        return <><XCircle className="h-4 w-4 mr-2 text-red-500" />Out of range ({distance?.toFixed(0)}m)</>;
      case "error":
        return <><XCircle className="h-4 w-4 mr-2 text-red-500" />GPS error</>;
      default:
        return <><MapPin className="h-4 w-4 mr-2" />GPS verification required</>;
    }
  };

  if (isCheckedIn) {
      return (
           <div className="flex items-center justify-center h-full min-h-[60vh]">
                <Card className="w-full max-w-md bg-background/80 backdrop-blur-sm border-border/20 shadow-lg">
                    <CardHeader className="items-center text-center">
                        <CheckCircle className="w-16 h-16 text-green-500" />
                        <CardTitle className="text-2xl font-bold font-headline mt-4">Successfully Checked In!</CardTitle>
                        <CardDescription>
                            Your attendance for today is confirmed. Have a great day!
                        </CardDescription>
                    </CardHeader>
                </Card>
           </div>
      );
  }


  return (
    <div className="container mx-auto">
      <Card className="w-full max-w-md mx-auto bg-background/80 backdrop-blur-sm border-border/20 shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Smart Check-In</CardTitle>
          <CardDescription>
            {currentTime.toLocaleDateString("en-GB", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center space-y-6">
          <div className="text-6xl font-bold font-mono text-primary">
            {currentTime.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit', hour12: false })}
          </div>
          <div className="flex items-center text-muted-foreground text-sm">
            <GpsStatusIndicator />
          </div>
          <Button 
            size="lg" 
            className="w-full"
            onClick={handleCheckInClick}
            disabled={gpsStatus === 'checking'}
          >
            {gpsStatus === 'checking' ? <CircleDashed className="animate-spin mr-2" /> : <Camera className="mr-2" />}
            Check In
          </Button>
        </CardContent>
      </Card>
      
      <Dialog open={isLivenessCheckOpen} onOpenChange={setLivenessCheckOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Liveness Check</DialogTitle>
            <DialogDescription>
              Please position your face within the frame to confirm attendance.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center p-4">
             <div className="w-full aspect-[4/3] bg-muted rounded-lg overflow-hidden relative">
                <Image src="https://picsum.photos/seed/liveness/400/300" layout="fill" objectFit="cover" alt="Liveness check camera view" data-ai-hint="webcam view" />
             </div>
          </div>
          {isSubmitting && <Progress value={100} className="w-full" />}
          <DialogFooter>
            <Button 
                type="submit" 
                className="w-full"
                onClick={handleSubmitAttendance}
                disabled={isSubmitting}
            >
                {isSubmitting ? <><CircleDashed className="animate-spin mr-2" />Submitting...</> : "Submit Attendance"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
