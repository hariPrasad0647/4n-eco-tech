import { useState, useMemo } from "react";
import { useApp } from "@/app/hooks/useAppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle, ChevronLeft, ChevronRight, Clock } from "lucide-react";

function generateDates(year: number, month: number): Date[] {
  const dates: Date[] = [];
  const d = new Date(year, month, 1);
  while (d.getMonth() === month) {
    dates.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return dates;
}

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

export default function PublicBookingPage() {
  const { eventTypes, addBooking } = useApp();
  const [step, setStep] = useState<"type" | "datetime" | "info" | "done">("type");
  const [selectedType, setSelectedType] = useState(eventTypes[0] || null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const now = new Date();
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewYear, setViewYear] = useState(now.getFullYear());

  const dates = useMemo(() => generateDates(viewYear, viewMonth), [viewYear, viewMonth]);
  const firstDayOffset = (dates[0]?.getDay() + 6) % 7; // Mon = 0

  const monthLabel = new Date(viewYear, viewMonth).toLocaleString("default", { month: "long", year: "numeric" });

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(viewYear - 1); setViewMonth(11); }
    else setViewMonth(viewMonth - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(viewYear + 1); setViewMonth(0); }
    else setViewMonth(viewMonth + 1);
  };

  const isToday = (d: Date) => d.toDateString() === now.toDateString();
  const isPast = (d: Date) => d < new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

  const handleBook = () => {
    setError("");
    if (!name.trim() || !email.trim()) { setError("Name and email are required."); return; }
    if (!email.includes("@")) { setError("Enter a valid email."); return; }
    addBooking({
      name,
      email,
      date: selectedDate!.toISOString().split("T")[0],
      time: selectedTime,
      eventType: selectedType?.title || "",
    });
    setStep("done");
  };

  return (
    <div className="min-h-screen bg-muted/40 flex items-center justify-center px-4 py-10">
      <Card className="w-full max-w-lg">
        {step === "done" ? (
          <CardContent className="pt-10 pb-10 text-center space-y-3">
            <CheckCircle className="h-12 w-12 text-success mx-auto" />
            <h2 className="text-xl font-bold text-foreground">Booking Confirmed!</h2>
            <p className="text-muted-foreground text-sm">
              {selectedDate?.toLocaleDateString()} at {selectedTime} — {selectedType?.title}
            </p>
            <p className="text-muted-foreground text-sm">A confirmation has been sent to {email}.</p>
          </CardContent>
        ) : (
          <>
            <CardHeader>
              <CardTitle className="text-lg">Book an Appointment</CardTitle>
              <CardDescription>
                {step === "type" && "Select a meeting type"}
                {step === "datetime" && "Pick a date and time"}
                {step === "info" && "Enter your details"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {step === "type" && (
                <div className="space-y-2">
                  {eventTypes.map((et) => (
                    <button
                      key={et.id}
                      onClick={() => { setSelectedType(et); setStep("datetime"); }}
                      className={`w-full text-left p-3 rounded-md border transition-colors ${
                        selectedType?.id === et.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                      }`}
                    >
                      <span className="font-medium text-foreground text-sm">{et.title}</span>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                        <Clock className="h-3 w-3" /> {et.duration} min
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {step === "datetime" && (
                <div className="space-y-4">
                  {/* Calendar */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <button onClick={prevMonth} className="p-1 hover:bg-muted rounded"><ChevronLeft className="h-4 w-4" /></button>
                      <span className="text-sm font-medium text-foreground">{monthLabel}</span>
                      <button onClick={nextMonth} className="p-1 hover:bg-muted rounded"><ChevronRight className="h-4 w-4" /></button>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-1">
                      {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <div key={d} className="py-1">{d}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: firstDayOffset }).map((_, i) => <div key={`e-${i}`} />)}
                      {dates.map((d) => {
                        const disabled = isPast(d) || isWeekend(d);
                        const selected = selectedDate?.toDateString() === d.toDateString();
                        return (
                          <button
                            key={d.toISOString()}
                            disabled={disabled}
                            onClick={() => { setSelectedDate(d); setSelectedTime(""); }}
                            className={`text-sm py-1.5 rounded-md transition-colors ${
                              disabled ? "text-muted-foreground/40 cursor-not-allowed" :
                              selected ? "bg-primary text-primary-foreground font-medium" :
                              isToday(d) ? "bg-primary/10 text-primary hover:bg-primary/20" :
                              "hover:bg-muted text-foreground"
                            }`}
                          >
                            {d.getDate()}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time slots */}
                  {selectedDate && (
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Available times</p>
                      <div className="grid grid-cols-4 gap-2">
                        {TIME_SLOTS.map((t) => (
                          <button
                            key={t}
                            onClick={() => setSelectedTime(t)}
                            className={`text-sm py-1.5 rounded-md border transition-colors ${
                              selectedTime === t ? "border-primary bg-primary/10 text-primary font-medium" : "border-border text-muted-foreground hover:border-primary/40"
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" onClick={() => setStep("type")} className="flex-1">Back</Button>
                    <Button onClick={() => setStep("info")} disabled={!selectedDate || !selectedTime} className="flex-1">Continue</Button>
                  </div>
                </div>
              )}

              {step === "info" && (
                <div className="space-y-4">
                  <div className="p-3 rounded-md bg-muted text-sm text-muted-foreground">
                    {selectedType?.title} — {selectedDate?.toLocaleDateString()} at {selectedTime}
                  </div>
                  {error && <p className="text-sm text-destructive">{error}</p>}
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setStep("datetime")} className="flex-1">Back</Button>
                    <Button onClick={handleBook} className="flex-1">Book Appointment</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}