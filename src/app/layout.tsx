import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Inter } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import React from "react";
import { Toaster, type DefaultToastOptions } from "react-hot-toast";
import Footer from "@/components/layout/Footer";
import NavBar from "@/components/layout/NavBar";
import { SITE_NAME } from "@/constants/site";
import { COLOURS } from "@/constants/theme";
import { DEFAULT_TOAST_DURATION_MS } from "@/constants/toast";
import "@/styles/global.css";

export const metadata = {
   title: SITE_NAME,
   description: "Simple english vocabulary MCQ quiz app. For Singaporean students.",
   icons: {
      icon: "/favicon.ico",
   },
};

const inter = Inter({ subsets: ["latin"] });

const TOAST_OPTIONS: DefaultToastOptions = {
   duration: DEFAULT_TOAST_DURATION_MS,
   className: "px-3 py-2 fw-bold",
   success: { style: { border: `2px solid ${COLOURS.correct}` } },
   error: { style: { border: `2px solid ${COLOURS.incorrect}` } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
   return (
      <html lang="en" className="h-100">
         <body className={`${inter.className} antialiased h-100 d-flex flex-column`}>
            <SessionProvider>
               <NavBar/>
               <main className="mb-4" style={{ flex: "1" }}>
                  <Toaster position="top-center" reverseOrder={false} toastOptions={TOAST_OPTIONS}/>
                  {children}
               </main>
               <Footer/>
            </SessionProvider>
            <Analytics/>
            <SpeedInsights/>
         </body>
      </html>
   );
}
