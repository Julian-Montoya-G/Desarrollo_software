import { useContext } from "react";
import { ReportesContext } from "../contexts/ReportesContext";

export default function useReportes() {
  return useContext(ReportesContext);
}