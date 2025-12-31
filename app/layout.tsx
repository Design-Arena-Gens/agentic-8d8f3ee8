import "./globals.css";
import type { Metadata } from "next";

const APP_TITLE = "SMS Reply Studio";

export const metadata: Metadata = {
  title: APP_TITLE,
  description: "Craft thoughtful SMS replies instantly with scenario-aware templates."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-12">
          <header className="flex flex-col gap-4 text-center">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{APP_TITLE}</h1>
            <p className="text-base text-slate-300 sm:text-lg">
              Generate fast, friendly, and context-aware SMS replies tailored to any situation.
            </p>
          </header>
          {children}
          <footer className="border-t border-slate-800 pt-8 text-center text-xs text-slate-400">
            Crafted with ❤️ to keep your conversations flowing.
          </footer>
        </main>
      </body>
    </html>
  );
}
