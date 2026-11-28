import { useCallback, useEffect, useState } from "react";
import { fetchReportes } from "../services/reportes";
import useAuth from "../hooks/useAuth";
import { ReportesContext } from "./ReportesContext";

export default function ReportesProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReportes(await fetchReportes());
    } catch {
      setError("No se pudieron cargar los reportes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userId) reload();
  }, [userId, reload]);

  const add = useCallback((reporte) => setReportes((prev) => [reporte, ...prev]), []);

  return (
    <ReportesContext.Provider value={{ reportes, loading, error, reload, add }}>
      {children}
    </ReportesContext.Provider>
  );
}