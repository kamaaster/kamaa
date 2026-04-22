function Notification({ message, type = 'success' }) {
  if (!message) return null;

  const colors = {
    success: { bg: '#d4edda', border: '#c3e6cb', color: '#155724' },
    error: { bg: '#f8d7da', border: '#f5c6cb', color: '#721c24' },
    warning: { bg: '#fff3cd', border: '#ffeeba', color: '#856404' },
    info: { bg: '#d1ecf1', border: '#bee5eb', color: '#0c5460' }
  };

  const style = colors[type] || colors.info;

  return (
    <div style={{
      background: style.bg,
      border: `1px solid ${style.border}`,
      color: style.color,
      padding: '12px 16px',
      borderRadius: '6px',
      margin: '12px 0',
      fontWeight: '500'
    }}>
      {type === 'success' && '✅ '}
      {type === 'error' && '❌ '}
      {type === 'warning' && '⚠️ '}
      {type === 'info' && 'ℹ️ '}
      {message}
    </div>
  );
}

export default Notification;
