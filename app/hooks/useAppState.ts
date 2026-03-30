import { useState, useCallback } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  timezone: string;
}

export interface Booking {
  id: string;
  name: string;
  email: string;
  date: string;
  time: string;
  status: "confirmed" | "pending" | "cancelled";
  eventType: string;
}

export interface EventType {
  id: string;
  title: string;
  duration: number;
  description: string;
}

export interface TimeSlot {
  start: string;
  end: string;
}

export interface DayAvailability {
  enabled: boolean;
  slots: TimeSlot[];
}

export type WeekAvailability = Record<string, DayAvailability>;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const defaultAvailability: WeekAvailability = Object.fromEntries(
  DAYS.map((day) => [
    day,
    {
      enabled: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].includes(day),
      slots: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].includes(day)
        ? [{ start: "09:00", end: "17:00" }]
        : [],
    },
  ])
);

const mockBookings: Booking[] = [
  { id: "1", name: "Alice Johnson", email: "alice@example.com", date: "2026-04-01", time: "10:00", status: "confirmed", eventType: "30 Min Meeting" },
  { id: "2", name: "Bob Smith", email: "bob@example.com", date: "2026-04-02", time: "14:00", status: "pending", eventType: "15 Min Call" },
  { id: "3", name: "Carol Lee", email: "carol@example.com", date: "2026-04-03", time: "11:00", status: "cancelled", eventType: "60 Min Consultation" },
  { id: "4", name: "Dan Brown", email: "dan@example.com", date: "2026-04-05", time: "09:00", status: "confirmed", eventType: "30 Min Meeting" },
];

const mockEventTypes: EventType[] = [
  { id: "1", title: "15 Min Call", duration: 15, description: "Quick introductory call" },
  { id: "2", title: "30 Min Meeting", duration: 30, description: "Standard meeting" },
  { id: "3", title: "60 Min Consultation", duration: 60, description: "In-depth consultation session" },
];

export function useAppState() {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);
  const [eventTypes, setEventTypes] = useState<EventType[]>(mockEventTypes);
  const [availability, setAvailability] = useState<WeekAvailability>(defaultAvailability);

  const login = useCallback((email: string, _password: string) => {
    setUser({ id: "1", name: "John Doe", email, timezone: "America/New_York" });
    return true;
  }, []);

  const register = useCallback((name: string, email: string, _password: string) => {
    setUser({ id: "1", name, email, timezone: "UTC" });
    return true;
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const addBooking = useCallback((booking: Omit<Booking, "id" | "status">) => {
    setBookings((prev) => [...prev, { ...booking, id: String(Date.now()), status: "confirmed" }]);
  }, []);

  const addEventType = useCallback((et: Omit<EventType, "id">) => {
    setEventTypes((prev) => [...prev, { ...et, id: String(Date.now()) }]);
  }, []);

  const updateEventType = useCallback((id: string, updates: Partial<EventType>) => {
    setEventTypes((prev) => prev.map((et) => (et.id === id ? { ...et, ...updates } : et)));
  }, []);

  const deleteEventType = useCallback((id: string) => {
    setEventTypes((prev) => prev.filter((et) => et.id !== id));
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  return {
    user, login, register, logout, updateUser,
    bookings, addBooking,
    eventTypes, addEventType, updateEventType, deleteEventType,
    availability, setAvailability,
  };
}

export type AppState = ReturnType<typeof useAppState>;
