# 케어네이션 GEO 프로젝트 대시보드

Vercel + Notion 실시간 동기화 대시보드

## 배포 방법 (5분)

### 1. GitHub에 올리기
1. https://github.com 로그인
2. 우측 상단 **+** → **New repository**
3. Repository name: `geo-dashboard`
4. **Create repository** 클릭
5. 아래 명령어 실행 (터미널 or Git Bash)

```bash
git init
git add .
git commit -m "init"
git branch -M main
git remote add origin https://github.com/본인계정/geo-dashboard.git
git push -u origin main
```

### 2. Vercel 배포
1. https://vercel.com 접속 → GitHub으로 로그인
2. **Add New Project** → geo-dashboard 선택
3. **Environment Variables** 에 아래 두 개 추가:

| 변수명 | 값 |
|--------|-----|
| `NOTION_TOKEN` | Notion Integration Access Token |
| `NOTION_DATABASE_ID` | `36802e6666c5807a9d8ffc7919493e5e` |

4. **Deploy** 클릭
5. 완료 후 `https://geo-dashboard-xxx.vercel.app` 링크 공유!

## 구조

```
geo-dashboard/
├── api/notion.js       ← Notion API 서버 (Vercel Serverless)
├── src/App.jsx         ← 대시보드 UI
├── vercel.json         ← Vercel 라우팅 설정
└── package.json
```

## 동작 방식

- 페이지 열 때 Notion DB에서 데이터 로드
- 체크박스/상태/메모/날짜 변경 시 0.8초 후 Notion에 자동 저장
- 누구나 링크로 접속 가능, 변경사항 실시간 반영
