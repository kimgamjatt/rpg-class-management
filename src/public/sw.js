// Service Worker for RPG 학급관리 시스템 - 프로덕션 최적화
const CACHE_NAME = 'rpg-class-v4';
const STATIC_CACHE_NAME = 'rpg-static-v4';
const RUNTIME_CACHE_NAME = 'rpg-runtime-v4';

const urlsToCache = [
  '/',
  '/index.html',
  '/styles/globals.css',
  '/favicon.ico'
];

// 정적 리소스 캐시 패턴
const staticAssetPatterns = [
  /\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$/,
  /\/figma\/asset\//,
  /fonts\.googleapis\.com/
];

// 네트워크 타임아웃 설정
const NETWORK_TIMEOUT = 3000;
const CACHE_TIMEOUT = 1000;

// Fallback HTML 생성 함수
function generateFallbackHTML(url) {
  const isStudentPage = url.pathname.startsWith('/student/');
  const studentId = isStudentPage ? url.pathname.split('/')[2] : null;
  
  const html = `<!DOCTYPE html>
<html lang="ko">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${studentId ? `${decodeURIComponent(studentId)} - ` : ''}RPG 학급관리 시스템</title>
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        margin: 0;
        padding: 20px;
        background: linear-gradient(135deg, #fdf2f8, #f3e8ff, #eff6ff);
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .container {
        text-align: center;
        background: white;
        padding: 2rem;
        border-radius: 1rem;
        box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        max-width: 400px;
        width: 100%;
      }
      .spinner {
        width: 40px;
        height: 40px;
        border: 4px solid #e8b4cb;
        border-top: 4px solid transparent;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 0 auto 1rem;
      }
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      .retry-btn {
        background: #e8b4cb;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 8px;
        cursor: pointer;
        margin-top: 1rem;
        font-weight: 500;
      }
      .retry-btn:hover {
        background: #d1a3b3;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="spinner"></div>
      <h2>${isStudentPage ? '학생 페이지 로딩 중' : 'RPG 학급관리 시스템'}</h2>
      <p>${isStudentPage ? `${studentId}님의 페이지를 불러오고 있습니다...` : '애플리케이션을 로딩 중입니다...'}</p>
      <button class="retry-btn" onclick="window.location.reload()">새로고침</button>
      <div style="margin-top: 1rem; font-size: 0.8rem; color: #666;">
        현재 URL: ${url.href}
      </div>
    </div>
    
    <script>
      console.log('📄 Fallback HTML loaded for:', '${url.href}');
      
      // 3초 후 자동 새로고침 시도
      setTimeout(() => {
        if (!document.querySelector('[data-app-loaded]')) {
          console.log('🔄 Auto-reload attempt...');
          window.location.reload();
        }
      }, 3000);
      
      // 페이지 가시성 변경 시 새로고침 시도
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !document.querySelector('[data-app-loaded]')) {
          setTimeout(() => window.location.reload(), 1000);
        }
      });
    </script>
  </body>
</html>`;

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html;charset=UTF-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    }
  });
}

// Install 이벤트 - 다중 캐시 전략
self.addEventListener('install', function(event) {
  console.log('🔧 Service Worker installing...');
  
  // 즉시 활성화
  self.skipWaiting();
  
  event.waitUntil(
    Promise.all([
      // 정적 캐시 생성
      caches.open(STATIC_CACHE_NAME).then(cache => {
        console.log('📦 Static cache opened');
        return cache.addAll(urlsToCache);
      }),
      // 런타임 캐시 생성
      caches.open(RUNTIME_CACHE_NAME).then(cache => {
        console.log('⚡ Runtime cache opened');
        return cache;
      })
    ])
  );
});

// Fetch 이벤트 - 개선된 SPA 라우팅 지원
self.addEventListener('fetch', function(event) {
  const url = new URL(event.request.url);
  
  // GET 요청만 처리
  if (event.request.method !== 'GET') {
    return;
  }
  
  // 정적 파일들은 일반 캐시 전략 사용
  if (url.pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot|tsx?)$/)) {
    return;
  }
  
  // API 요청과 서비스 워커 요청은 제외
  if (url.pathname.startsWith('/api/') || 
      url.pathname.startsWith('/functions/') ||
      url.pathname === '/sw.js') {
    return;
  }
  
  // SPA 라우팅이 필요한 경로 감지
  const isStudentPage = url.pathname.startsWith('/student/');
  const isAvatarPage = url.pathname.startsWith('/avatar/');
  const isAdminPage = url.pathname.startsWith('/admin/') || url.pathname.startsWith('/teacher/');
  const hasParams = url.searchParams.has('mode') || url.searchParams.has('id') || url.searchParams.has('token') || url.searchParams.has('pin');
  const isSPARoute = isStudentPage || isAvatarPage || isAdminPage || hasParams || url.pathname !== '/';
  
  // 특별히 학생 페이지의 경우 더 자세한 로깅
  if (isStudentPage) {
    const studentId = url.pathname.split('/student/')[1];
    console.log('👤 Student page access detected:', {
      studentId: studentId,
      fullPath: url.pathname,
      search: url.search,
      fullUrl: url.href
    });
  }
  
  if (isSPARoute) {
    console.log('🔄 SPA route detected:', {
      pathname: url.pathname,
      search: url.search,
      isStudentPage,
      isAvatarPage,
      hasParams
    });
    
    event.respondWith(
      // 타임아웃과 함께 네트워크 요청
      Promise.race([
        fetch('/index.html', {
          headers: {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Cache-Control': 'no-cache'
          }
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Network timeout')), NETWORK_TIMEOUT)
        )
      ]).then(response => {
        if (response.ok) {
          console.log('✅ Network response OK for SPA route');
          return response;
        }
        throw new Error('Network response not ok');
      }).catch(error => {
        console.log('⚠️ Network failed, trying cache for SPA route:', error.message);
        
        // 네트워크 실패 시 캐시에서 index.html 반환
        return caches.match('/index.html').then(cachedResponse => {
          if (cachedResponse) {
            console.log('✅ Cache hit for SPA route');
            return cachedResponse;
          }
          
          // 루트 경로도 시도
          return caches.match('/').then(rootCachedResponse => {
            if (rootCachedResponse) {
              console.log('✅ Root cache hit for SPA route');
              return rootCachedResponse;
            }
            
            // 캐시도 없으면 최소한의 HTML 응답 생성
            console.log('🆘 No cache, generating minimal HTML fallback');
            return generateFallbackHTML(url);
          });
        });
      })
    );
    return;
  }
  
  // 일반적인 캐시 전략
  event.respondWith(
    caches.match(event.request)
      .then(function(response) {
        // 캐시에서 발견되면 반환
        if (response) {
          return response;
        }
        
        // 네트워크에서 가져오기
        return fetch(event.request).then(
          function(response) {
            // 유효한 응답인지 확인
            if(!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // 응답 복제해서 캐시에 저장
            var responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then(function(cache) {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
    );
});

// Activate 이벤트 - 개선된 캐시 관리
self.addEventListener('activate', function(event) {
  console.log('🔄 Service Worker activating...');
  event.waitUntil(
    Promise.all([
      // 이전 캐시 삭제
      caches.keys().then(function(cacheNames) {
        return Promise.all(
          cacheNames.map(function(cacheName) {
            if (cacheName !== CACHE_NAME) {
              console.log('🗑️ Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      // 클라이언트 컨트롤 즉시 시작
      self.clients.claim()
    ])
  );
  
  console.log('✅ Service Worker activated');
});