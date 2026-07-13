import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase.js'
import { formatDateTime, STATUS_LABEL } from '../lib/format.js'
import StatTiles from './StatTiles.jsx'
import TrendChart from './TrendChart.jsx'
import SignupTable from './SignupTable.jsx'

const PER_PAGE = 20

function csvCell(v) {
  const s = String(v)
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

export default function Dashboard({ session }) {
  const [rows, setRows] = useState(null) // null = 로딩 중
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('signups')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) {
      setError(`데이터를 불러오지 못했어요: ${error.message}`)
    } else {
      setError(null)
      setRows(data)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => {
    if (!rows) return []
    const q = query.trim().toLowerCase()
    return rows.filter(r =>
      (statusFilter === 'all' || r.status === statusFilter) &&
      (!q || r.email.toLowerCase().includes(q)),
    )
  }, [rows, query, statusFilter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const safePage = Math.min(page, pageCount)
  const pageRows = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  async function toggleStatus(row) {
    const next = row.status === 'pending' ? 'notified' : 'pending'
    const { error } = await supabase.from('signups').update({ status: next }).eq('id', row.id)
    if (error) return setError(`상태 변경에 실패했어요: ${error.message}`)
    setRows(rs => rs.map(r => (r.id === row.id ? { ...r, status: next } : r)))
  }

  async function saveMemo(row, memo) {
    const value = memo.trim() || null
    const { error } = await supabase.from('signups').update({ memo: value }).eq('id', row.id)
    if (error) return setError(`메모 저장에 실패했어요: ${error.message}`)
    setRows(rs => rs.map(r => (r.id === row.id ? { ...r, memo: value } : r)))
  }

  async function removeRow(row) {
    const { error } = await supabase.from('signups').delete().eq('id', row.id)
    if (error) return setError(`삭제에 실패했어요: ${error.message}`)
    setRows(rs => rs.filter(r => r.id !== row.id))
  }

  function exportCsv() {
    if (!rows?.length) return
    const header = ['이메일', '상태', '유입 경로', '메모', '신청일시']
    const lines = rows.map(r =>
      [r.email, STATUS_LABEL[r.status] ?? r.status, r.source, r.memo ?? '', formatDateTime(r.created_at)]
        .map(csvCell)
        .join(','),
    )
    const csv = '﻿' + [header.join(','), ...lines].join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `signups-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">💌 감정 타임캡슐 <span className="brand-sub">관리자</span></div>
        <div className="topbar-right">
          <span className="user-email">{session.user.email}</span>
          <button className="btn-ghost" onClick={() => supabase.auth.signOut()}>로그아웃</button>
        </div>
      </header>

      <main>
        {error && (
          <div className="banner-error">
            {error}
            <button className="btn-ghost" onClick={load}>다시 시도</button>
          </div>
        )}

        {rows === null && !error && <div className="page-loading">데이터를 불러오는 중…</div>}

        {rows && (
          <>
            <StatTiles rows={rows} />

            <section className="card">
              <h2>일별 신청 추이 <span className="card-sub">최근 14일</span></h2>
              <TrendChart rows={rows} />
            </section>

            <section className="card">
              <div className="toolbar">
                <h2>신청자 목록 <span className="card-sub">{filtered.length}명</span></h2>
                <div className="toolbar-controls">
                  <input
                    type="search"
                    placeholder="이메일 검색"
                    value={query}
                    onChange={e => { setQuery(e.target.value); setPage(1) }}
                  />
                  <select
                    value={statusFilter}
                    onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
                  >
                    <option value="all">전체 상태</option>
                    <option value="pending">대기</option>
                    <option value="notified">알림 완료</option>
                  </select>
                  <button className="btn-ghost" onClick={load}>새로고침</button>
                  <button className="btn-secondary" onClick={exportCsv}>CSV 내보내기</button>
                </div>
              </div>

              <SignupTable
                rows={pageRows}
                onToggleStatus={toggleStatus}
                onSaveMemo={saveMemo}
                onDelete={removeRow}
              />

              {pageCount > 1 && (
                <div className="pagination">
                  <button
                    className="btn-ghost"
                    disabled={safePage <= 1}
                    onClick={() => setPage(safePage - 1)}
                  >
                    ← 이전
                  </button>
                  <span className="page-info">{safePage} / {pageCount}</span>
                  <button
                    className="btn-ghost"
                    disabled={safePage >= pageCount}
                    onClick={() => setPage(safePage + 1)}
                  >
                    다음 →
                  </button>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}
