import { z } from "zod";

export const clinicFilterSchema = z.object({
  city: z.string().trim().optional().default(""),
  speciality: z.string().trim().optional().default(""),
});

export const appointmentSchema = z.object({
  clinicId: z.string().min(1),
  doctorId: z.string().min(1),
  timeSlotId: z.string().min(1).optional(),
  date: z.string().min(1),
  startTime: z.string().min(1),
  patientName: z.string().min(2, "Name is required"),
  patientPhone: z.string().min(7, "Phone is required"),
  patientEmail: z.string().email("Valid email required"),
});

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const adminDoctorSchema = z.object({
  clinicId: z.string().min(1),
  name: z.string().min(2),
  speciality: z.string().min(2),
  gender: z.enum(["male", "female"]),
  bio: z.string().optional(),
});

export const adminDoctorUpdateSchema = adminDoctorSchema.partial().extend({
  id: z.string().min(1),
});

export const adminTimeSlotSchema = z.object({
  doctorId: z.string().min(1),
  date: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
});

export const adminAppointmentStatusSchema = z.object({
  status: z.enum(["CONFIRMED", "CANCELLED"]),
});
