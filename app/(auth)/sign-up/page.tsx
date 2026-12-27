import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Create Profile", robots: { index: false } };
export default function SignUpPage() { return <AuthForm mode="sign-up" />; }
