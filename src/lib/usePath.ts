"use client";
import { usePathname } from "next/navigation";
import { sitePath } from "./navigation";

/** usePathname, with the regenerated home page's "/index" read as "/". Use it instead of usePathname. */
export const usePath = () => sitePath(usePathname());
