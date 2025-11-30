import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addDays, startOfDay } from "date-fns";

const prisma = new PrismaClient();

type SlotSeed = {
  offsetDays: number;
  startTime: string;
  endTime: string;
  bookedBy?: {
    patientName: string;
    patientPhone: string;
    patientEmail: string;
  };
};

type DoctorSeed = {
  name: string;
  speciality: string;
  gender: "male" | "female";
  bio?: string;
  slots: SlotSeed[];
};

type ClinicSeed = {
  name: string;
  city: string;
  address: string;
  phone: string;
  description?: string;
  doctors: DoctorSeed[];
};

const clinics: ClinicSeed[] = [
  {
    name: "Downtown Family Clinic",
    city: "San Francisco",
    address: "123 Market Street",
    phone: "(415) 555-1000",
    description: "Comprehensive family medicine with modern diagnostics.",
    doctors: [
      {
        name: "Dr. Elena Ruiz",
        speciality: "Family Medicine",
        gender: "female",
        bio: "Focuses on preventative care and chronic disease management.",
        slots: [
          { offsetDays: 1, startTime: "09:00", endTime: "09:30" },
          {
            offsetDays: 1,
            startTime: "10:00",
            endTime: "10:30",
            bookedBy: {
              patientName: "Michael Chen",
              patientPhone: "555-111-2020",
              patientEmail: "michael@example.com",
            },
          },
          { offsetDays: 2, startTime: "11:00", endTime: "11:30" },
        ],
      },
      {
        name: "Dr. Marcus Grant",
        speciality: "Pediatrics",
        gender: "male",
        bio: "10+ years helping children thrive and stay healthy.",
        slots: [
          { offsetDays: 1, startTime: "13:00", endTime: "13:30" },
          { offsetDays: 2, startTime: "14:00", endTime: "14:30" },
          { offsetDays: 3, startTime: "15:00", endTime: "15:30" },
        ],
      },
    ],
  },
  {
    name: "Lakeview Specialty Center",
    city: "Seattle",
    address: "890 Lakeview Ave",
    phone: "(206) 555-8899",
    description: "Specialists in cardiology, dermatology, and wellness.",
    doctors: [
      {
        name: "Dr. Priya Kapoor",
        speciality: "Cardiology",
        gender: "female",
        bio: "Cardiologist with a focus on heart disease prevention.",
        slots: [
          { offsetDays: 2, startTime: "09:00", endTime: "09:45" },
          { offsetDays: 3, startTime: "10:30", endTime: "11:15" },
          {
            offsetDays: 4,
            startTime: "11:30",
            endTime: "12:15",
            bookedBy: {
              patientName: "Sandra Mills",
              patientPhone: "555-202-9090",
              patientEmail: "sandra@example.com",
            },
          },
        ],
      },
      {
        name: "Dr. Leo Bennett",
        speciality: "Dermatology",
        gender: "male",
        bio: "Helps patients manage chronic skin conditions with empathy.",
        slots: [
          { offsetDays: 1, startTime: "08:30", endTime: "09:00" },
          { offsetDays: 3, startTime: "10:00", endTime: "10:30" },
          { offsetDays: 5, startTime: "13:30", endTime: "14:00" },
        ],
      },
      {
        name: "Dr. Amelia Stone",
        speciality: "Nutrition",
        gender: "female",
        bio: "Guides patients through personalized nutrition plans.",
        slots: [
          { offsetDays: 2, startTime: "09:30", endTime: "10:00" },
          { offsetDays: 2, startTime: "10:30", endTime: "11:00" },
          { offsetDays: 4, startTime: "15:00", endTime: "15:30" },
        ],
      },
    ],
  },
  {
    name: "Sunset Health Collective",
    city: "Austin",
    address: "4500 Sunset Blvd",
    phone: "(512) 555-5522",
    description: "Primary care, women's health, and orthopedics.",
    doctors: [
      {
        name: "Dr. Jamie Alvarez",
        speciality: "Orthopedics",
        gender: "female",
        bio: "Specializes in sports injuries and mobility recovery.",
        slots: [
          { offsetDays: 3, startTime: "09:00", endTime: "09:45" },
          { offsetDays: 3, startTime: "10:00", endTime: "10:45" },
          {
            offsetDays: 4,
            startTime: "11:00",
            endTime: "11:45",
            bookedBy: {
              patientName: "Ravi Patel",
              patientPhone: "555-444-1212",
              patientEmail: "ravi@example.com",
            },
          },
        ],
      },
      {
        name: "Dr. Hannah Brooks",
        speciality: "Women's Health",
        gender: "female",
        bio: "Providing compassionate care for every stage of life.",
        slots: [
          { offsetDays: 1, startTime: "14:00", endTime: "14:30" },
          { offsetDays: 2, startTime: "09:30", endTime: "10:00" },
          { offsetDays: 5, startTime: "15:30", endTime: "16:00" },
        ],
      },
    ],
  },
];

async function seedClinics() {
  for (const clinicData of clinics) {
    const clinic = await prisma.clinic.create({
      data: {
        name: clinicData.name,
        city: clinicData.city,
        address: clinicData.address,
        phone: clinicData.phone,
        description: clinicData.description,
      },
    });

    for (const doctorData of clinicData.doctors) {
      const doctor = await prisma.doctor.create({
        data: {
          clinicId: clinic.id,
          name: doctorData.name,
          speciality: doctorData.speciality,
          gender: doctorData.gender,
          bio: doctorData.bio,
        },
      });

      for (const slot of doctorData.slots) {
        const slotDate = startOfDay(addDays(new Date(), slot.offsetDays));
        const createdSlot = await prisma.timeSlot.create({
          data: {
            doctorId: doctor.id,
            date: slotDate,
            startTime: slot.startTime,
            endTime: slot.endTime,
            isBooked: Boolean(slot.bookedBy),
          },
        });

        if (slot.bookedBy) {
          await prisma.appointment.create({
            data: {
              clinicId: clinic.id,
              doctorId: doctor.id,
              patientName: slot.bookedBy.patientName,
              patientPhone: slot.bookedBy.patientPhone,
              patientEmail: slot.bookedBy.patientEmail,
              date: slotDate,
              startTime: slot.startTime,
              status: "CONFIRMED",
            },
          });
        }
      }
    }
  }
}

async function seedAdmin() {
  const email = process.env.ADMIN_DEFAULT_EMAIL ?? "admin@clinic.com";
  const password = process.env.ADMIN_DEFAULT_PASSWORD ?? "ClinicAdmin123";
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: {
      email,
      passwordHash,
    },
  });
}

async function main() {
  await prisma.appointment.deleteMany();
  await prisma.timeSlot.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.clinic.deleteMany();
  await prisma.adminUser.deleteMany();

  await seedClinics();
  await seedAdmin();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
