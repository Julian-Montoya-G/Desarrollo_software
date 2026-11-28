import { supabase } from "./supabase";

export async function fetchReportes() {
  const { data, error } = await supabase
    .from("reportes")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function insertReporte(reporte) {
  const { data, error } = await supabase
    .from("reportes")
    .insert(reporte)
    .select()
    .single();
  if (error) throw error;
  return data;
}