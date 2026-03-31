import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useApp } from "@/hooks/useAppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2 } from "lucide-react";
import type { WeekAvailability } from "@/hooks/useAppState";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function AvailabilityPage() {
  const { availability, setAvailability } = useApp();
  const [saved, setSaved] = useState(false);

  const toggleDay = (day: string) => {
    setAvailability((prev: WeekAvailability) => ({
      ...prev,
      [day]: {
        ...prev[day],
        enabled: !prev[day].enabled,
        slots: !prev[day].enabled && prev[day].slots.length === 0 ? [{ start: "09:00", end: "17:00" }] : prev[day].slots,
      },
    }));
  };

  const updateSlot = (day: string, idx: number, field: "start" | "end", value: string) => {
    setAvailability((prev: WeekAvailability) => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: prev[day].slots.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
      },
    }));
  };

  const addSlot = (day: string) => {
    setAvailability((prev: WeekAvailability) => ({
      ...prev,
      [day]: { ...prev[day], slots: [...prev[day].slots, { start: "09:00", end: "17:00" }] },
    }));
  };

  const removeSlot = (day: string, idx: number) => {
    setAvailability((prev: WeekAvailability) => ({
      ...prev,
      [day]: { ...prev[day], slots: prev[day].slots.filter((_, i) => i !== idx) },
    }));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Availability</h1>
          <p className="text-muted-foreground text-sm mt-1">Set your weekly available hours.</p>
        </div>

        <Card>
          <CardContent className="pt-6 space-y-4">
            {DAYS.map((day) => {
              const da = availability[day];
              return (
                <div key={day} className="flex flex-col gap-2 pb-4 border-b border-border last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <Switch checked={da.enabled} onCheckedChange={() => toggleDay(day)} />
                    <span className="text-sm font-medium text-foreground w-24">{day}</span>
                  </div>
                  {da.enabled && (
                    <div className="ml-14 space-y-2">
                      {da.slots.map((slot, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <Input type="time" value={slot.start} onChange={(e) => updateSlot(day, idx, "start", e.target.value)} className="w-32" />
                          <span className="text-muted-foreground text-sm">to</span>
                          <Input type="time" value={slot.end} onChange={(e) => updateSlot(day, idx, "end", e.target.value)} className="w-32" />
                          <button onClick={() => removeSlot(day, idx)} className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <button onClick={() => addSlot(day)} className="flex items-center gap-1 text-xs text-primary hover:underline">
                        <Plus className="h-3 w-3" /> Add slot
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Button onClick={handleSave}>{saved ? "Saved ✓" : "Save Availability"}</Button>
      </div>
    </DashboardLayout>
  );
}
