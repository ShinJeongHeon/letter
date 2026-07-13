export default function StatTiles({ rows }) {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weekStart = new Date(todayStart)
  weekStart.setDate(weekStart.getDate() - 6)

  const total = rows.length
  const today = rows.filter(r => new Date(r.created_at) >= todayStart).length
  const week = rows.filter(r => new Date(r.created_at) >= weekStart).length
  const notified = rows.filter(r => r.status === 'notified').length

  const tiles = [
    { label: '총 신청자', value: total },
    { label: '오늘 신청', value: today },
    { label: '최근 7일', value: week },
    { label: '알림 완료', value: notified, sub: total ? `${Math.round((notified / total) * 100)}%` : null },
  ]

  return (
    <div className="stat-tiles">
      {tiles.map(t => (
        <div className="stat-tile" key={t.label}>
          <div className="stat-label">{t.label}</div>
          <div className="stat-value">
            {t.value.toLocaleString('ko-KR')}
            {t.sub && <span className="stat-sub">{t.sub}</span>}
          </div>
        </div>
      ))}
    </div>
  )
}
