// 게임 상태
let gameState = {
    playerName: '',
    difficulty: 'medium',
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    attempts: 0,
    gameStartTime: null,
    timerInterval: null,
    isProcessing: false,
    totalPairs: 8
};

// 난이도 설정
const DIFFICULTY_CONFIG = {
    easy: {
        name: '쉬움',
        gridSize: 2,
        pairs: 2,
        icons: ['🎮', '🎯'],
        scoreWeight: 3.5  // 점수에 3.5배 가중치 (매우 불리)
    },
    medium: {
        name: '보통',
        gridSize: 4,
        pairs: 8,
        icons: ['🎮', '🎯', '🎨', '🎭', '🎪', '🎸', '🎺', '🎹'],
        scoreWeight: 1.0  // 기준 가중치
    },
    hard: {
        name: '어려움',
        gridSize: 6,
        pairs: 18,
        icons: ['🎮', '🎯', '🎨', '🎭', '🎪', '🎸', '🎺', '🎹', '🎲', '🎰', '🎳', '🎯', '🏀', '⚽', '🎾', '🏐', '🏈', '⚾'],
        scoreWeight: 0.35  // 65% 보너스 (매우 유리)
    }
};

// 가중치가 적용된 점수 계산
function calculateWeightedScore(attempts, completionTime, difficulty) {
    const weight = DIFFICULTY_CONFIG[difficulty].scoreWeight;
    // 시도 횟수와 시간에 가중치 적용 (낮을수록 좋음)
    return (attempts * weight * 100) + (completionTime * weight);
}

// ========== 화면 전환 ==========
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// ========== 시작 화면 ==========
function initStartScreen() {
    // 난이도 버튼 이벤트
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            gameState.difficulty = this.dataset.difficulty;
        });
    });

    // 게임 시작 버튼
    document.getElementById('startGameBtn').addEventListener('click', startGame);

    // Enter 키로 게임 시작
    document.getElementById('startPlayerName').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            startGame();
        }
    });

    // 시작 화면 리더보드 로드
    loadLeaderboard('startLeaderboard', null);
}

function startGame() {
    const playerName = document.getElementById('startPlayerName').value.trim();
    
    if (!playerName) {
        alert('닉네임을 입력해주세요!');
        document.getElementById('startPlayerName').focus();
        return;
    }

    gameState.playerName = playerName;
    
    // 게임 화면으로 전환
    showScreen('gameScreen');
    
    // 게임 초기화
    initGame();
}

// ========== 게임 초기화 ==========
function initGame() {
    const config = DIFFICULTY_CONFIG[gameState.difficulty];
    
    // 상태 리셋
    gameState.cards = [];
    gameState.flippedCards = [];
    gameState.matchedPairs = 0;
    gameState.attempts = 0;
    gameState.gameStartTime = null;
    gameState.isProcessing = false;
    gameState.totalPairs = config.pairs;

    // 타이머 리셋
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }

    // 플레이어 정보 표시
    document.getElementById('currentPlayer').textContent = gameState.playerName;
    document.getElementById('currentDifficulty').textContent = config.name;

    // UI 업데이트
    updateGameInfo();

    // 카드 덱 생성
    const cardDeck = createCardDeck();

    // 게임 보드 렌더링
    renderCards(cardDeck);

    // 실시간 랭킹 로드
    loadLeaderboard('liveRankingList', gameState.difficulty);
}

// 카드 덱 생성 및 섞기
function createCardDeck() {
    const config = DIFFICULTY_CONFIG[gameState.difficulty];
    const deck = [];
    
    // 각 아이콘을 2개씩 추가
    for (let i = 0; i < config.pairs; i++) {
        const icon = config.icons[i];
        deck.push({ id: i * 2, icon, matched: false });
        deck.push({ id: i * 2 + 1, icon, matched: false });
    }

    // Fisher-Yates 셔플 알고리즘
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    return deck;
}

// 카드 렌더링
function renderCards(cardDeck) {
    const gameBoard = document.getElementById('gameBoard');
    gameBoard.innerHTML = '';
    
    // 난이도에 따른 클래스 추가
    gameBoard.className = `game-board ${gameState.difficulty}`;

    gameState.cards = cardDeck;

    gameState.cards.forEach((card, index) => {
        const cardElement = createCardElement(card, index);
        gameBoard.appendChild(cardElement);
    });
}

// 카드 요소 생성
function createCardElement(card, index) {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card';
    cardDiv.dataset.index = index;

    const cardBack = document.createElement('div');
    cardBack.className = 'card-back';

    const cardFront = document.createElement('div');
    cardFront.className = 'card-front';
    cardFront.textContent = card.icon;

    cardDiv.appendChild(cardBack);
    cardDiv.appendChild(cardFront);

    cardDiv.addEventListener('click', () => handleCardClick(index));

    return cardDiv;
}

// 카드 클릭 핸들러
function handleCardClick(index) {
    // 처리 중이거나, 이미 뒤집혔거나, 매칭된 카드는 무시
    if (gameState.isProcessing || gameState.flippedCards.includes(index) || gameState.cards[index].matched) {
        return;
    }

    // 게임 시작 시간 기록
    if (!gameState.gameStartTime) {
        gameState.gameStartTime = Date.now();
        startTimer();
    }

    // 카드 뒤집기
    flipCard(index);

    gameState.flippedCards.push(index);

    // 두 개의 카드가 뒤집혔을 때
    if (gameState.flippedCards.length === 2) {
        gameState.isProcessing = true;
        gameState.attempts++;
        updateGameInfo();
        updateCurrentRank();

        setTimeout(() => {
            checkMatch();
            gameState.isProcessing = false;
        }, 400);
    }
}

// 카드 뒤집기 애니메이션
function flipCard(index) {
    const cardElement = document.querySelector(`[data-index="${index}"]`);
    cardElement.classList.add('flipped');
}

// 카드 다시 뒤집기
function unflipCard(index) {
    const cardElement = document.querySelector(`[data-index="${index}"]`);
    cardElement.classList.remove('flipped');
}

// 매칭 확인
function checkMatch() {
    const [index1, index2] = gameState.flippedCards;
    const card1 = gameState.cards[index1];
    const card2 = gameState.cards[index2];

    if (card1.icon === card2.icon) {
        // 매칭 성공
        card1.matched = true;
        card2.matched = true;

        const cardElement1 = document.querySelector(`[data-index="${index1}"]`);
        const cardElement2 = document.querySelector(`[data-index="${index2}"]`);
        cardElement1.classList.add('matched');
        cardElement2.classList.add('matched');

        gameState.matchedPairs++;
        updateGameInfo();

        // 게임 종료 확인
        if (gameState.matchedPairs === gameState.totalPairs) {
            setTimeout(() => {
                endGame();
            }, 500);
        }
    } else {
        // 매칭 실패 - 즉시 카드 다시 뒤집기
        unflipCard(index1);
        unflipCard(index2);
    }

    gameState.flippedCards = [];
}

// 타이머 시작
function startTimer() {
    gameState.timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - gameState.gameStartTime) / 1000);
        document.getElementById('time').textContent = `${elapsed}초`;
        updateCurrentRank();
    }, 1000);
}

// 게임 정보 업데이트
function updateGameInfo() {
    document.getElementById('attempts').textContent = gameState.attempts;
    document.getElementById('matched').textContent = `${gameState.matchedPairs} / ${gameState.totalPairs}`;
}

// 현재 순위 업데이트
async function updateCurrentRank() {
    if (!gameState.gameStartTime) return;
    
    const currentTime = Math.floor((Date.now() - gameState.gameStartTime) / 1000);
    const rank = await calculateRank(gameState.attempts, currentTime, gameState.difficulty);
    
    document.getElementById('currentRank').textContent = rank ? `${rank}위` : '-';
}

// 순위 계산 (전체 랭킹 - 가중치 적용)
async function calculateRank(attempts, completionTime, difficulty) {
    try {
        if (typeof supabase === 'undefined') return null;

        // 전체 점수 가져오기 (모든 난이도)
        const { data, error } = await supabase
            .from('game_scores')
            .select('*');

        if (error || !data) return null;

        // 현재 플레이어의 가중치 점수
        const myScore = calculateWeightedScore(attempts, completionTime, difficulty);

        // 더 좋은 점수를 가진 사람 수 세기
        let rank = 1;
        for (const score of data) {
            const otherScore = calculateWeightedScore(
                score.attempts, 
                score.completion_time, 
                score.difficulty
            );
            if (otherScore < myScore) {
                rank++;
            }
        }

        return rank;
    } catch (error) {
        console.error('순위 계산 오류:', error);
        return null;
    }
}

// 게임 종료
async function endGame() {
    // 타이머 정지
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }

    const completionTime = Math.floor((Date.now() - gameState.gameStartTime) / 1000);
    
    // 자동으로 점수 저장
    const saveSuccess = await autoSaveScore(completionTime);
    
    // 저장 후 순위 다시 계산
    const rank = await calculateRank(gameState.attempts, completionTime, gameState.difficulty);

    // 모달에 결과 표시
    document.getElementById('finalPlayerName').textContent = gameState.playerName;
    document.getElementById('finalDifficulty').textContent = DIFFICULTY_CONFIG[gameState.difficulty].name;
    document.getElementById('finalAttempts').textContent = gameState.attempts;
    document.getElementById('finalTime').textContent = completionTime;
    document.getElementById('finalRank').textContent = rank ? `${rank}위` : '순위 계산 불가';
    
    // 저장 상태 표시
    const saveStatus = document.getElementById('saveStatus');
    if (saveSuccess) {
        saveStatus.textContent = '✅ 점수가 자동으로 저장되었습니다!';
        saveStatus.style.color = '#10b981';
    } else {
        saveStatus.textContent = '⚠️ 점수 저장에 실패했습니다.';
        saveStatus.style.color = '#ef4444';
    }

    // 모달 표시
    const modal = document.getElementById('winModal');
    modal.classList.add('show');
    
    // 리더보드 새로고침
    if (saveSuccess) {
        loadLeaderboard('liveRankingList', gameState.difficulty);
    }
}

// 자동 점수 저장
async function autoSaveScore(completionTime) {
    try {
        // Supabase에 점수 저장
        if (typeof supabase !== 'undefined') {
            const { data, error } = await supabase
                .from('game_scores')
                .insert([
                    {
                        player_name: gameState.playerName,
                        difficulty: gameState.difficulty,
                        attempts: gameState.attempts,
                        completion_time: completionTime
                    }
                ]);

            if (error) {
                console.error('점수 저장 오류:', error);
                return false;
            } else {
                console.log('✅ 점수 자동 저장 완료!');
                return true;
            }
        } else {
            console.warn('⚠️ Supabase가 설정되지 않았습니다.');
            return false;
        }
    } catch (error) {
        console.error('점수 저장 오류:', error);
        return false;
    }
}

// 리더보드 로드
async function loadLeaderboard(elementId, difficulty = null) {
    const leaderboardList = document.getElementById(elementId);
    
    try {
        if (typeof supabase !== 'undefined') {
            let query = supabase
                .from('game_scores')
                .select('*');
            
            if (difficulty) {
                query = query.eq('difficulty', difficulty);
            }
            
            const { data, error } = await query;

            if (error) {
                console.error('리더보드 로드 오류:', error);
                leaderboardList.innerHTML = '<p class="loading">리더보드를 불러올 수 없습니다.</p>';
                return;
            }

            if (data && data.length > 0) {
                // 가중치 점수로 정렬
                const sortedData = data.map(score => ({
                    ...score,
                    weightedScore: calculateWeightedScore(
                        score.attempts, 
                        score.completion_time, 
                        score.difficulty
                    )
                })).sort((a, b) => a.weightedScore - b.weightedScore);

                leaderboardList.innerHTML = '';
                sortedData.slice(0, 10).forEach((score, index) => {
                    const item = createLeaderboardItem(score, index + 1);
                    leaderboardList.appendChild(item);
                });
            } else {
                leaderboardList.innerHTML = '<p class="loading">아직 기록이 없습니다. 첫 번째 기록을 남겨보세요! 🏆</p>';
            }
        } else {
            leaderboardList.innerHTML = '<p class="loading">Supabase가 설정되지 않았습니다.</p>';
        }
    } catch (error) {
        console.error('리더보드 로드 오류:', error);
        leaderboardList.innerHTML = '<p class="loading">리더보드를 불러올 수 없습니다.</p>';
    }
}

// 리더보드 아이템 생성
function createLeaderboardItem(score, rank) {
    const item = document.createElement('div');
    item.className = 'leaderboard-item';

    const rankSpan = document.createElement('span');
    rankSpan.className = 'leaderboard-rank';
    rankSpan.textContent = `#${rank}`;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'leaderboard-name';
    const difficultyLabel = DIFFICULTY_CONFIG[score.difficulty]?.name || '?';
    const difficultyEmoji = score.difficulty === 'easy' ? '🌱' : score.difficulty === 'medium' ? '🌟' : '🔥';
    nameSpan.textContent = `${score.player_name} ${difficultyEmoji}${difficultyLabel}`;

    const scoreSpan = document.createElement('span');
    scoreSpan.className = 'leaderboard-score';
    scoreSpan.textContent = `${score.attempts}회 / ${score.completion_time}초`;

    item.appendChild(rankSpan);
    item.appendChild(nameSpan);
    item.appendChild(scoreSpan);

    return item;
}

// 모달 닫기
function closeModal() {
    const modal = document.getElementById('winModal');
    modal.classList.remove('show');
}

// 메인 화면으로 돌아가기
function backToMenu() {
    closeModal();
    showScreen('startScreen');
    loadLeaderboard('startLeaderboard', null);
}

// 이벤트 리스너
document.addEventListener('DOMContentLoaded', () => {
    // 시작 화면 초기화
    initStartScreen();

    // 재시작 버튼
    document.getElementById('resetBtn').addEventListener('click', () => {
        if (gameState.timerInterval) {
            clearInterval(gameState.timerInterval);
        }
        initGame();
    });

    // 메인으로 버튼
    document.getElementById('quitBtn').addEventListener('click', () => {
        if (confirm('게임을 종료하고 메인으로 돌아가시겠습니까?')) {
            if (gameState.timerInterval) {
                clearInterval(gameState.timerInterval);
            }
            backToMenu();
        }
    });

    // 다시 플레이 버튼
    document.getElementById('playAgainBtn').addEventListener('click', () => {
        closeModal();
        initGame();
    });

    // 메인으로 버튼 (모달)
    document.getElementById('backToMenuBtn').addEventListener('click', backToMenu);
});
