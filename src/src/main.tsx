import React from 'react';
import ReactDOM from 'react-dom/client';
import '../styles/globals.css';

// 동적 import로 App을 안전하게 로드
const loadApp = async () => {
  try {
    const AppModule = await import('../App.tsx');
    return AppModule.default;
  } catch (error) {
    console.error('App 로드 실패:', error);
    // fallback 컴포넌트 반환
    return () => (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fdf2f8',
        fontFamily: "'Noto Sans KR', sans-serif"
      }}>
        <div style={{
          textAlign: 'center',
          padding: '2rem',
          backgroundColor: 'white',
          borderRadius: '1rem',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          maxWidth: '400px'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚨</div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#dc2626', marginBottom: '1rem' }}>
            앱 로딩 실패
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
            앱을 로드하는 중 문제가 발생했습니다.
          </p>
          <button 
            onClick={() => window.location.reload()}
            style={{
              backgroundColor: '#7c3aed',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.5rem',
              border: 'none',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            페이지 새로고침
          </button>
        </div>
      </div>
    );
  }
};

// 로딩 화면 표시 함수
const showLoading = (container: HTMLElement) => {
  container.innerHTML = `
    <div style="
      min-height: 100vh; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      background: linear-gradient(135deg, #fdf2f8, #f3e8ff, #eff6ff);
      font-family: 'Noto Sans KR', sans-serif;
    ">
      <div style="text-align: center;">
        <div style="
          width: 60px; 
          height: 60px; 
          border: 4px solid #e8b4cb; 
          border-top: 4px solid transparent; 
          border-radius: 50%; 
          animation: spin 1s linear infinite; 
          margin: 0 auto 20px;
        "></div>
        <h2 style="color: #7c2d8a; font-size: 20px; font-weight: 600; margin: 0 0 8px;">
          RPG 학급관리 시스템
        </h2>
        <p style="color: #9ca3af; font-size: 14px; margin: 0;">로딩 중...</p>
      </div>
    </div>
    <style>
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    </style>
  `;
};

// 안전한 앱 초기화
const initApp = async () => {
  const rootElement = document.getElementById('root');
  
  if (!rootElement) {
    console.error('Root element not found');
    document.body.innerHTML = `
      <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; font-family: 'Noto Sans KR', sans-serif;">
        <div style="text-align: center; padding: 2rem;">
          <div style="font-size: 4rem; margin-bottom: 1rem;">❌</div>
          <h1 style="color: #dc2626; margin-bottom: 1rem;">치명적 오류</h1>
          <p style="color: #6b7280;">앱을 초기화할 수 없습니다.</p>
        </div>
      </div>
    `;
    return;
  }

  // 로딩 화면 표시
  showLoading(rootElement);

  try {
    // React root 생성
    const root = ReactDOM.createRoot(rootElement);
    
    // App 컴포넌트 로드
    const App = await loadApp();
    
    // 학생 개별 페이지 접근 로깅
    const path = window.location.pathname;
    const studentPathMatch = path.match(/^\/student\/([^\/]+)/);
    
    if (studentPathMatch) {
      const studentId = decodeURIComponent(studentPathMatch[1]);
      console.log('🎯 학생 개별 페이지 접근:', {
        studentId,
        fullPath: path,
        timestamp: new Date().toISOString()
      });
      
      // 메타데이터 업데이트
      document.title = `${studentId} - RPG 학급관리`;
      
      // 학생 접근 이벤트 발생
      window.dispatchEvent(new CustomEvent('studentPageAccess', {
        detail: { studentId, path }
      }));
    }

    // React 앱 렌더링 (프로덕션에서는 StrictMode 제거)
    if (process.env.NODE_ENV === 'development') {
      root.render(
        <React.StrictMode>
          <App />
        </React.StrictMode>
      );
    } else {
      root.render(<App />);
    }

    // 로딩 화면 제거
    const removeLoadingScreen = () => {
      const loadingScreen = document.getElementById('loading-screen');
      if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        loadingScreen.style.transition = 'opacity 0.3s ease-out';
        setTimeout(() => {
          loadingScreen.remove();
        }, 300);
      }
    };

    // 약간의 지연 후 로딩 화면 제거
    setTimeout(removeLoadingScreen, 800);
    
    console.log('✅ RPG 학급관리 시스템 초기화 완료');
    
  } catch (error) {
    console.error('❌ 앱 초기화 실패:', error);
    
    // 오류 화면 표시
    rootElement.innerHTML = `
      <div style="
        min-height: 100vh; 
        display: flex; 
        align-items: center; 
        justify-content: center; 
        background-color: #fef2f2;
        font-family: 'Noto Sans KR', sans-serif;
      ">
        <div style="
          text-align: center; 
          padding: 2rem;
          background: white;
          border-radius: 1rem;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          max-width: 400px;
        ">
          <div style="font-size: 4rem; margin-bottom: 1rem;">😵</div>
          <h1 style="color: #dc2626; font-size: 1.5rem; font-weight: 600; margin-bottom: 1rem;">
            초기화 실패
          </h1>
          <p style="color: #6b7280; margin-bottom: 1rem;">
            앱을 시작하는 중 문제가 발생했습니다.
          </p>
          <p style="color: #9ca3af; font-size: 0.875rem; margin-bottom: 1.5rem;">
            ${error instanceof Error ? error.message : '알 수 없는 오류'}
          </p>
          <button 
            onclick="window.location.reload()" 
            style="
              background-color: #7c3aed; 
              color: white; 
              padding: 0.75rem 1.5rem; 
              border-radius: 0.5rem; 
              border: none; 
              cursor: pointer;
              font-size: 1rem;
            "
          >
            다시 시도
          </button>
        </div>
      </div>
    `;
  }
};

// 앱 초기화 실행
initApp();