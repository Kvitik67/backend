import { useCallback, useEffect, useState } from "react";

import api from "../api";

export function useOptions(endpoint, mapFn = (row) => row.name) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setLoading(true);
    return api
      .get(endpoint, { params: { page_size: 500 } })
      .then(({ data }) => {
        const rows = data.results || data;
        setOptions(rows.map((row) => ({ value: row.id, label: mapFn(row), raw: row })));
      })
      .catch(() => setOptions([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { options, loading, reload };
}
