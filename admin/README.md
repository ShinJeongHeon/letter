# 감정 타임캡슐 · 관리자 페이지

랜딩페이지(`../index.html`)에서 접수된 **사전 알림 신청(사전 등록)** 데이터를 관리하는 React 대시보드입니다.

## 실행

```bash
cd admin
npm install
npm run dev   # http://localhost:5180
```

환경변수는 `admin/.env`에 있습니다 (`.env.example` 참고).

## 기능

- **로그인** — Supabase Auth 이메일/비밀번호. `app_metadata.role = 'admin'`인 계정만 데이터가 보입니다.
- **통계 타일** — 총 신청자 / 오늘 / 최근 7일 / 알림 완료(비율)
- **일별 신청 추이** — 최근 14일 막대 차트 (호버 시 일자별 건수)
- **신청자 목록** — 이메일 검색, 상태 필터, 20건 페이지네이션
- **상태 전환** — 배지 클릭으로 `대기 ↔ 알림 완료`
- **메모** — 셀 클릭 후 입력, Enter 저장 / Esc 취소
- **삭제** — 2단계 확인(삭제 → 정말 삭제)
- **CSV 내보내기** — 전체 데이터, Excel 호환(UTF-8 BOM)

## 데이터 구조 (`public.signups`)

| 컬럼 | 설명 |
|---|---|
| `email` | 신청 이메일 (소문자 기준 중복 방지) |
| `status` | `pending`(대기) / `notified`(알림 완료) |
| `memo` | 관리자 메모 |
| `source` | 유입 경로 (기본 `landing`) |
| `created_at` / `updated_at` | 신청/수정 시각 |

## 보안 (RLS)

- 익명(`anon`): **INSERT만 가능** — `status='pending'`, 메모 없음, 이메일 형식 검증 조건부
- 관리자(`app_metadata.role = 'admin'`인 로그인 사용자): SELECT / UPDATE / DELETE
- 관리자 계정 추가는 Supabase Dashboard > Authentication에서 사용자 생성 후,
  SQL로 `raw_app_meta_data`에 `"role": "admin"`을 부여하세요.
