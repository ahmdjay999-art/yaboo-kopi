
export function parseCSV(text) {
  const rows = [];
  let row = [];
  let value = '';
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"' && insideQuotes && nextChar === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === ',' && !insideQuotes) {
      row.push(value.trim());
      value = '';
    } else if ((char === '\n' || char === '\r') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') i++;

      row.push(value.trim());

      if (row.some((cell) => cell !== '')) {
        rows.push(row);
      }

      row = [];
      value = '';
    } else {
      value += char;
    }
  }

  row.push(value.trim());

  if (row.some((cell) => cell !== '')) {
    rows.push(row);
  }

  if (rows.length < 2) {
    return { headers: [], rows: [] };
  }

  const headers = rows[0];

  return {
    headers,
    rows: rows.slice(1),
  };
}
