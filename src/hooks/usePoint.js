import { useContext } from "react";
import { PointContext } from "../contexts/PointContext";

export default function usePoint() {
  return useContext(PointContext);
}
