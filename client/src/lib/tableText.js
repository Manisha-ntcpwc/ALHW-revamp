// The plain text of a table cell for search, copy and export: a column may
// give text(row) when its raw value is not what the user reads (dates, amounts)
export function cellText(col, row) {
  const value = col.text ? col.text(row) : row[col.key]
  return value === null || value === undefined ? '' : String(value)
}
