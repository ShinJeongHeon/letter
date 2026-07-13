import { useEffect, useRef, useState } from 'react'
import { formatDateTime, STATUS_LABEL } from '../lib/format.js'

export default function SignupTable({ rows, onToggleStatus, onSaveMemo, onDelete }) {
  const [editingId, setEditingId] = useState(null)
  const [memoDraft, setMemoDraft] = useState('')
  const [armedId, setArmedId] = useState(null) // 삭제 2단계 확인
  const cancelRef = useRef(false)

  useEffect(() => {
    if (armedId == null) return
    const t = setTimeout(() => setArmedId(null), 3000)
    return () => clearTimeout(t)
  }, [armedId])

  function commitMemo(row) {
    const cancelled = cancelRef.current
    cancelRef.current = false
    setEditingId(null)
    if (!cancelled && memoDraft !== (row.memo ?? '')) onSaveMemo(row, memoDraft)
  }

  if (rows.length === 0) {
    return <div className="table-empty">조건에 맞는 신청자가 없어요.</div>
  }

  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>이메일</th>
            <th>신청일시</th>
            <th>상태</th>
            <th>메모</th>
            <th aria-label="작업"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td className="cell-email">{r.email}</td>
              <td className="cell-date">{formatDateTime(r.created_at)}</td>
              <td>
                <button
                  className={`badge badge-${r.status}`}
                  onClick={() => onToggleStatus(r)}
                  title="클릭하면 상태가 전환돼요"
                >
                  <span className="dot" aria-hidden="true" /> {STATUS_LABEL[r.status] ?? r.status}
                </button>
              </td>
              <td className="cell-memo">
                {editingId === r.id ? (
                  <input
                    autoFocus
                    value={memoDraft}
                    placeholder="메모 입력 후 Enter"
                    onChange={e => setMemoDraft(e.target.value)}
                    onBlur={() => commitMemo(r)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') e.currentTarget.blur()
                      if (e.key === 'Escape') {
                        cancelRef.current = true
                        e.currentTarget.blur()
                      }
                    }}
                  />
                ) : (
                  <button
                    className="memo-view"
                    onClick={() => { setEditingId(r.id); setMemoDraft(r.memo ?? '') }}
                  >
                    {r.memo || <span className="memo-empty">메모 추가</span>}
                  </button>
                )}
              </td>
              <td className="cell-actions">
                {armedId === r.id ? (
                  <button
                    className="btn-danger"
                    onClick={() => { setArmedId(null); onDelete(r) }}
                  >
                    정말 삭제
                  </button>
                ) : (
                  <button className="btn-ghost btn-sm" onClick={() => setArmedId(r.id)}>삭제</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
