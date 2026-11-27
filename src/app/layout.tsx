import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Manrope, Noto_Serif_Telugu } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Loader from "@/components/layout/Loader";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", axes: ["opsz", "wdth"] });
const body = Manrope({ subsets: ["latin"], variable: "--font-body" });
const telugu = Noto_Serif_Telugu({ subsets: ["telugu"], variable: "--font-telugu", weight: ["400", "700", "900"] });

export const metadata: Metadata = {
  title: "AM AHA — Telugu Kitchen & Bar · The Sound Of Food",
  description:
    "AM AHA Telugu Kitchen & Bar, Hyderabad. Feel the 'am' and 'aha' in every bite — home of the Matka Pulao. HITEC City · Inorbit Mall · Miyapur.",
};

export const viewport: Viewport = { themeColor: "#1a0807" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${telugu.variable}`}>
      <body className="font-body">
        <noscript>
          <style>{`.loader{display:none!important}`}</style>
        </noscript>
        <Loader />
        <SmoothScroll />
        {children}
        <div aria-hidden className="grain" />
      </body>
    </html>
  );
}
