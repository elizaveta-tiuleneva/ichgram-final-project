import { useEffect, useRef } from "react";
import { useAuth } from "../hooks/useAuth.js";
export default function AuthBootstrap({ children }) {
  const { checkAuth } = useAuth();
  const started = useRef(false);
  useEffect(() => {
    if (!started.current) {
      started.current = true;
      void checkAuth();
    }
  }, [checkAuth]);
  return children;
}
