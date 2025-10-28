# 🎮 카드 뒤집기 게임

가장 간단한 웹 기술(HTML, CSS, Vanilla JavaScript)로 만든 메모리 카드 매칭 게임입니다.
Supabase를 활용한 실시간 리더보드 기능이 포함되어 있습니다.

## 🎯 게임 방법

1. 카드를 클릭하여 뒤집습니다
2. 같은 아이콘의 카드 2개를 찾아 매칭하세요
3. 모든 카드를 매칭하면 게임 완료!
4. 최소 시도 횟수로 클리어하는 것이 목표입니다

## ⚖️ 난이도별 가중치 시스템

공정한 랭킹을 위해 난이도별 가중치가 적용됩니다:

- 🌱 **쉬움 (2×2)**: 가중치 3.5 (점수에 3.5배 패널티 - 매우 불리)
- 🌟 **보통 (4×4)**: 가중치 1.0 (기준)
- 🔥 **어려움 (6×6)**: 가중치 0.35 (65% 보너스 - 매우 유리)

**계산 방식:**
```
최종 점수 = (시도 횟수 × 가중치 × 100) + (완료 시간 × 가중치)
```

낮은 점수일수록 높은 순위입니다. 어려운 난이도를 선택할수록 훨씬 더 유리한 점수를 받습니다!

## ✨ 주요 기능

- 🎮 **시작 화면** - 닉네임 입력 및 게임 시작
- 🌟 **난이도 선택** - 쉬움(2×2), 보통(4×4), 어려움(6×6)
- 🎴 카드 매칭 메모리 게임
- 🎨 **화려한 애니메이션** 
  - 3D 카드 뒤집기 효과 (bounce)
  - 매칭 성공시 반짝임 + 펄스 효과
  - 매칭 실패시 shake 애니메이션
  - 카드 등장 애니메이션
  - 배경 그라디언트 애니메이션
- 💎 **게임다운 UI 디자인**
  - 네온 글로우 효과
  - 매칭된 카드: 초록+금색 테두리
  - 별이 반짝이는 배경
  - 입체감 있는 그림자
- ⏱️ 실시간 시간 및 시도 횟수 추적
- 📊 **실시간 현재 순위 표시** - 게임 중 예상 순위 확인
- 🏆 Supabase 기반 난이도별 리더보드
- 📱 모바일 반응형 디자인
- 🔄 재시작 및 메인으로 돌아가기 기능

## 🛠️ 기술 스택

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database**: Supabase (PostgreSQL)
- **Hosting**: GitHub Pages, Netlify, Vercel 등 정적 호스팅

## 📦 설치 및 실행

### 1. 프로젝트 클론

```bash
git clone <repository-url>
cd card-flip
```

### 2. Supabase 프로젝트 설정

#### 2.1 Supabase 계정 생성
1. [Supabase](https://supabase.com) 접속
2. 무료 계정 생성
3. 새 프로젝트 생성

#### 2.2 데이터베이스 테이블 생성

Supabase 대시보드의 SQL Editor에서 다음 쿼리를 실행하세요:

```sql
-- game_scores 테이블 생성
CREATE TABLE game_scores (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    player_name TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    attempts INTEGER NOT NULL,
    completion_time INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성 (성능 향상)
CREATE INDEX idx_game_scores_difficulty ON game_scores(difficulty);
CREATE INDEX idx_game_scores_attempts ON game_scores(attempts);
CREATE INDEX idx_game_scores_completion_time ON game_scores(completion_time);

-- Row Level Security (RLS) 활성화
ALTER TABLE game_scores ENABLE ROW LEVEL SECURITY;

-- 모든 사람이 읽을 수 있도록 설정
CREATE POLICY "게임 점수는 모두 읽기 가능" ON game_scores
    FOR SELECT
    USING (true);

-- 모든 사람이 삽입할 수 있도록 설정 (익명 사용자도 점수 저장 가능)
CREATE POLICY "게임 점수는 모두 삽입 가능" ON game_scores
    FOR INSERT
    WITH CHECK (true);
```

#### 2.3 API 키 확인

1. Supabase 프로젝트 대시보드로 이동
2. **Settings** → **API** 메뉴 클릭
3. 다음 정보를 복사:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGc...` (긴 문자열)

#### 2.4 config.js 파일 수정

`config.js` 파일을 열고 복사한 정보를 입력하세요:

```javascript
const SUPABASE_URL = 'https://xxxxx.supabase.co'; // 여러분의 Project URL
const SUPABASE_ANON_KEY = 'eyJhbGc...'; // 여러분의 anon public key
```

### 3. 게임 실행

#### 로컬 실행 (Live Server 사용)

1. VS Code에 [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) 확장 설치
2. `index.html` 파일에서 우클릭 → "Open with Live Server"

또는 Python 내장 서버 사용:

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

브라우저에서 `http://localhost:8000` 접속

## 🚀 배포

### GitHub Pages로 배포

1. GitHub 저장소 생성 및 코드 푸시
2. Repository → Settings → Pages
3. Source: `main` 브랜치 선택
4. Save 클릭
5. 몇 분 후 `https://<username>.github.io/<repository>` 에서 접속 가능

### Netlify로 배포

1. [Netlify](https://www.netlify.com) 계정 생성
2. "Add new site" → "Import an existing project"
3. GitHub 저장소 연결
4. Build settings 기본값으로 배포
5. 자동으로 URL 생성됨

## 📝 파일 구조

```
card-flip/
├── index.html          # 메인 HTML 파일
├── style.css           # 스타일 및 애니메이션
├── script.js           # 게임 로직
├── config.js           # Supabase 설정
├── .gitignore          # Git 제외 파일
└── README.md           # 프로젝트 설명
```

## 🎮 게임 로직 설명

### 주요 함수

- `initGame()`: 게임 초기화
- `createCardDeck()`: 카드 배열 생성 및 셔플 (Fisher-Yates 알고리즘)
- `handleCardClick()`: 카드 클릭 이벤트 처리
- `checkMatch()`: 두 카드의 매칭 여부 확인
- `endGame()`: 게임 종료 및 결과 모달 표시
- `saveScore()`: Supabase에 점수 저장
- `loadLeaderboard()`: 리더보드 데이터 불러오기

### 게임 플로우

```
게임 시작 
  ↓
카드 생성 및 섞기
  ↓
플레이어 카드 클릭 (첫 카드)
  ↓
플레이어 카드 클릭 (두 번째 카드)
  ↓
매칭 확인
  ├─ 매칭 성공 → 카드 고정
  └─ 매칭 실패 → 카드 다시 뒤집기
  ↓
모든 카드 매칭?
  ├─ No → 계속 플레이
  └─ Yes → 게임 종료 → 점수 저장
```

## 🎨 커스터마이징

### 카드 아이콘 변경

`script.js`의 `cardIcons` 배열을 수정하세요:

```javascript
const cardIcons = ['🎮', '🎯', '🎨', '🎭', '🎪', '🎸', '🎺', '🎹'];
```

### 카드 개수 변경

더 많은 또는 적은 카드를 원하면 `cardIcons` 배열에 아이콘을 추가/제거하세요.
CSS의 `grid-template-columns`도 조정해야 할 수 있습니다.

### 색상 테마 변경

`style.css`의 색상 값을 변경하세요:

```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

## 🐛 문제 해결

### Supabase 연결 오류

1. `config.js` 파일의 URL과 API 키가 올바른지 확인
2. 브라우저 콘솔(F12)에서 에러 메시지 확인
3. Supabase 프로젝트가 활성화되어 있는지 확인

### 리더보드가 로드되지 않음

1. Supabase 테이블이 제대로 생성되었는지 확인
2. RLS 정책이 올바르게 설정되었는지 확인
3. 브라우저 콘솔에서 에러 확인

### 카드가 제대로 표시되지 않음

1. 브라우저가 최신 버전인지 확인
2. CSS 파일이 제대로 로드되었는지 확인 (개발자 도구 Network 탭)

## 📄 라이선스

이 프로젝트는 교육 목적으로 자유롭게 사용할 수 있습니다.

## 🤝 기여

버그 리포트, 기능 제안, Pull Request 모두 환영합니다!

## 📧 문의

프로젝트에 대한 질문이나 제안사항이 있으시면 이슈를 생성해주세요.

---

즐거운 게임 되세요! 🎉

