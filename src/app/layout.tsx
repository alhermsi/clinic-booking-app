import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CareConnect Clinics",
  description: "Search trusted clinics, doctors, and book appointments in seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} bg-slate-50 text-slate-900 antialiased`}>
        <div className="flex min-h-screen flex-col">
          <header className="border-b border-slate-100 bg-white/80 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
              <Link href="/" className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <span className="rounded-xl bg-sky-100 px-2 py-1 text-sm font-bold text-sky-700">Care</span>
                Connect
              </Link>
              <nav className="flex items-center gap-6 text-sm font-semibold text-slate-600">
                <Link className="hover:text-slate-900" href="/clinics">
                  Clinics
                </Link>
                <Link className="hover:text-slate-900" href="/admin/login">
                  Admin
                </Link>
                <Link
                  className="rounded-full bg-sky-600 px-4 py-2 text-white shadow-sm shadow-sky-200 transition hover:bg-sky-700"
                  href="/clinics"
                >
                  Book now
                </Link>
              </nav>
            </div>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="border-t border-slate-100 bg-white/70">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
              <p>&copy; {new Date().getFullYear()} CareConnect. All rights reserved.</p>
              <p>
                Need help? <a className="font-semibold text-sky-700" href="mailto:support@careconnect.local">Contact us</a>
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
