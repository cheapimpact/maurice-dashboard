import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { SettingsSheet } from "@/components/layout/Settings";
import { Shell } from "@/components/layout/Shell";
import { SettingsButton } from "@/components/layout/ShellButtons";
import { ICON_FONT_URL } from "@/components/ui";
import { subNavItems } from "@/config/menu";
import { STUDY } from "@/config/study";
import { STORAGE_SCOPE } from "@/features/study/upkp";
import { themeScript } from "@/lib/theme";
import { RegisterServiceWorker } from "./register-sw";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// Only the Study menu: the dashboard's other menus (navigation.ts) never reach this app's bundle.
const TABS = subNavItems(STUDY);

export const metadata: Metadata = {
  title: { default: "UPKP", template: "%s · UPKP" },
  description: "UPKP exam prep by Maurice: syllabus, timed tryouts and flashcards. Works offline.",
  appleWebApp: { capable: true, title: "UPKP", statusBarStyle: "default" },
  // Amounts like Rp2.400.000 in questions shouldn't turn into phone-number links on iOS.
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="stylesheet" href={ICON_FONT_URL} />
      </head>
      <body>
        <Shell
          name="UPKP"
          home={TABS[0]}
          groups={[{ label: "UPKP", items: TABS }]}
          tabs={TABS}
          footer={<SettingsButton />}
          actions={<SettingsButton />}
          overlays={<SettingsSheet scope={STORAGE_SCOPE} reminders={false} />}
        >
          {children}
        </Shell>
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
