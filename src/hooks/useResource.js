import { useEffect, useState } from "react";
import {
  fetchPublicResource,
  getCachedPublicResource,
} from "../lib/publicResources.js";

export default function useResource(path) {
  const [resource, setResource] = useState(() => {
    const data = getCachedPublicResource(path);
    return { data, loading: data === null, error: "" };
  });

  useEffect(() => {
    let active = true;
    const cachedData = getCachedPublicResource(path);
    setResource({ data: cachedData, loading: cachedData === null, error: "" });
    fetchPublicResource(path)
      .then((data) => {
        if (active) setResource({ data, loading: false, error: "" });
      })
      .catch((error) => {
        if (active) {
          setResource({
            data: cachedData,
            loading: false,
            error: error.message,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [path]);

  return resource;
}
