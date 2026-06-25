import "./globals.css";
import { Toaster } from "sonner";
import PlausibleProvider from "@/components/PlausibleProvider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <PlausibleProvider />

        {children}

        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}