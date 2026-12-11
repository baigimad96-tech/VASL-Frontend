import { useEffect, useState } from "react";
import { API_URL } from "../lib/api.js";

export default function useResource(path) {
  const [resource, setResource] = useState({
    data: null,
    loading: true,
    error: "",
  });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}${path}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed (${response.status}).`);
        }
        return response.json();
      })
      .then((data) => setResource({ data, loading: false, error: "" }))
      .catch((error) => {
        if (error.name !== "AbortError") {
          setResource({ data: null, loading: false, error: error.message });
        }
      });

    return () => controller.abort();
  }, [path]);

  return resource;
}
