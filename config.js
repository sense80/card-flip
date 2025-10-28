// Supabase 설정
// 카드뒤집기게임 프로젝트

const SUPABASE_URL = 'https://lhpyxzraxbiduxanjmho.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxocHl4enJheGJpZHV4YW5qbWhvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1NjA1NTMsImV4cCI6MjA3NzEzNjU1M30.wnDcjyX8ygsAjiFPQqny2d7sVJJMiQrPEJm0okHoa9w';

// Supabase 클라이언트 초기화
let supabase;

try {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('✅ Supabase 연결 성공!');
} catch (error) {
    console.error('❌ Supabase 연결 실패:', error);
}

