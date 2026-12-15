export async function fetchJson(url, options = {}) {
  const { body, headers, ...rest } = options;

  const response = await fetch(url, {
    credentials: 'include',
    ...rest,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined
      ? { body: typeof body === 'string' ? body : JSON.stringify(body) }
      : {}),
  });

  const text = await response.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { message: text };
    }
  }

  if (!response.ok || (parsed && parsed.success === false)) {
    const message =
      parsed?.message ||
      parsed?.error ||
      `Permintaan gagal (HTTP ${response.status}).`;
    const error = new Error(message);
    error.status = response.status;
    error.data = parsed;
    throw error;
  }

  return parsed ?? { success: true };
}

export async function fetchAllPages(baseUrl, { pageSize = 100, maxItems = Infinity } = {}) {
  const all = [];
  let offset = 0;

  while (all.length < maxItems) {
    const remaining = maxItems - all.length;
    const limit = Math.min(pageSize, remaining);
    const sep = baseUrl.includes('?') ? '&' : '?';
    const res = await fetchJson(`${baseUrl}${sep}limit=${limit}&offset=${offset}`);

    const items = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.items)
      ? res.items
      : [];

    if (items.length === 0) break;
    all.push(...items);

    const total = typeof res?.total === 'number' ? res.total : null;
    if (items.length < limit) break;
    if (total !== null && all.length >= total) break;

    offset += items.length;
  }

  return all;
}