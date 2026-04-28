export default function StatusBadge({ status }) {
  const statusClass = {
    'OPEN': 'bg-blue-100 text-blue-800',
    'CLOSED': 'bg-gray-100 text-gray-800',
    'PROCESSING': 'bg-yellow-100 text-yellow-800',
    'GRADED': 'bg-purple-100 text-purple-800',
    'CERTIFIED': 'bg-green-100 text-green-800',
    'PURCHASED': 'bg-green-100 text-green-800'
  }[status] || 'bg-gray-100 text-gray-800'
  
  return <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusClass}`}>{status}</span>
}
