"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { hrefFor } from "@/config/menu";

/** The app opens on Plan (the manifest's start_url); the bare address forwards there too. */
export default function Start() {
  const router = useRouter();
  useEffect(() => router.replace(hrefFor("study/plan")), [router]);
  return null;
}
