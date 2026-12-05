import { NextResponse } from "next/server";

export function apiError(error: unknown, status = 500) {
  const message = error instanceof Error ? error.message : "Unexpected API error";
  return NextResponse.json({ error: message }, { status });
}
export function plain<T extends { _id: unknown }>(record: T) {
  return { ...record, _id: String(record._id) };
}
