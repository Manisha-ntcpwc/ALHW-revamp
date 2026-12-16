export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-'

// "12 Mar 2026" for a date (or date-time) value; "-" when empty
export const formatDate = (value) =>
  value
    ? new Date(String(value).length === 10 ? `${value}T00:00:00` : value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '-'
