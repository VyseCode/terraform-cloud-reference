import type { Metadata } from "next";
import "./globals.css";
import { ConsoleShell } from "@/components/ConsoleShell";

export const metadata: Metadata = { title: "Terraform Cloud Reference", description: "A local-only Terraform Cloud workspace and run workflow simulation." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><ConsoleShell>{children}</ConsoleShell></body></html>; }
