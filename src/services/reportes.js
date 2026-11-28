import { supabase } from "./supabase";

export async function fetchReportes() {
  const { data, error } = await supabase
    .from("reportes")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}