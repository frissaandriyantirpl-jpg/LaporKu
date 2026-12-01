"use server";

import { redirect } from "next/navigation";
import { createAdminSession, destroyAdminSession } from "@/lib/auth";

export type LoginState = {
  error?: string;
};

export async function loginAdminAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const password = String(formData.get("password") ?? "").trim();
  const expectedPassword = process.env.ADMIN_PASSWORD || "admin123";

  if (!password) {
    return { error: "Kata sandi admin wajib diisi." };
  }

  if (password !== expectedPassword) {
    return { error: "Kata sandi admin salah." };
  }

  await createAdminSession();
  redirect("/admin");
}

export async function logoutAdminAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}
