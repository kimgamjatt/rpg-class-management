import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { createClient } from '@supabase/supabase-js';
import * as kv from './kv_store.tsx';

const app = new Hono();

// CORS 설정
app.use('*', cors({
  origin: ['*'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

// Supabase 클라이언트 생성
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') || '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
);

// 아바타 데이터 저장
app.post('/make-server-45357f6a/avatars/:studentId', async (c) => {
  try {
    const studentId = c.req.param('studentId');
    const avatarData = await c.req.json();
    
    // 데이터 유효성 검사
    if (!studentId || !avatarData) {
      return c.json({ error: 'Invalid data' }, 400);
    }

    const dataToSave = {
      ...avatarData,
      studentId,
      lastUpdated: new Date().toISOString()
    };

    // KV 스토어에 저장
    await kv.set(`avatar_${studentId}`, dataToSave);
    
    console.log(`Avatar saved for student: ${studentId}`);
    
    return c.json({ 
      success: true, 
      message: 'Avatar saved successfully',
      data: dataToSave
    });
  } catch (error) {
    console.error('Avatar save error:', error);
    return c.json({ 
      error: 'Failed to save avatar', 
      details: error.message 
    }, 500);
  }
});

// 아바타 데이터 조회
app.get('/make-server-45357f6a/avatars/:studentId', async (c) => {
  try {
    const studentId = c.req.param('studentId');
    
    if (!studentId) {
      return c.json({ error: 'Student ID is required' }, 400);
    }

    // KV 스토어에서 조회
    const avatarData = await kv.get(`avatar_${studentId}`);
    
    if (!avatarData) {
      return c.json({ error: 'Avatar not found' }, 404);
    }

    console.log(`Avatar retrieved for student: ${studentId}`);
    
    return c.json({
      success: true,
      data: avatarData
    });
  } catch (error) {
    console.error('Avatar retrieve error:', error);
    return c.json({ 
      error: 'Failed to retrieve avatar', 
      details: error.message 
    }, 500);
  }
});

// 학생의 소유 아이템 조회
app.get('/make-server-45357f6a/students/:studentId/items', async (c) => {
  try {
    const studentId = c.req.param('studentId');
    
    if (!studentId) {
      return c.json({ error: 'Student ID is required' }, 400);
    }

    // 학생의 구매한 아이템 조회
    const ownedItems = await kv.get(`student_${studentId}_owned_items`) || [];
    
    // 기본 아이템들 추가 (모든 학생이 소유)
    const defaultItems = [
      {
        id: 'hair_basic_male',
        name: '기본 남자 헤어',
        category: 'hair',
        imageUrl: '/placeholder-hair-male.png',
        rarity: 'common',
        gender: 'male'
      },
      {
        id: 'hair_basic_female',
        name: '기본 여자 헤어',
        category: 'hair',
        imageUrl: '/placeholder-hair-female.png',
        rarity: 'common',
        gender: 'female'
      },
      {
        id: 'outfit_school_uniform',
        name: '교복',
        category: 'outfit',
        imageUrl: '/placeholder-uniform.png',
        rarity: 'common',
        gender: 'unisex'
      },
      {
        id: 'shoes_sneakers',
        name: '운동화',
        category: 'shoes',
        imageUrl: '/placeholder-sneakers.png',
        rarity: 'common',
        gender: 'unisex'
      }
    ];

    const allItems = [...defaultItems, ...(Array.isArray(ownedItems) ? ownedItems : [])];
    
    console.log(`Items retrieved for student: ${studentId}, count: ${allItems.length}`);
    
    return c.json({
      success: true,
      data: allItems
    });
  } catch (error) {
    console.error('Items retrieve error:', error);
    return c.json({ 
      error: 'Failed to retrieve items', 
      details: error.message 
    }, 500);
  }
});

// 아바타 이미지 합성
app.post('/make-server-45357f6a/avatars/generate-preview', async (c) => {
  try {
    const { studentId, items, gender } = await c.req.json();
    
    if (!studentId || !items) {
      return c.json({ error: 'Invalid data' }, 400);
    }

    // 실제 구현에서는 여러 이미지를 합성하는 로직이 들어갈 부분
    // 여기서는 임시로 성별에 따른 기본 이미지 반환
    const baseAvatarUrl = gender === 'female' 
      ? 'https://images.unsplash.com/photo-1618243329711-359c196ffb38?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaXhlbCUyMGFydCUyMGNoYXJhY3RlciUyMGNoaWJpJTIwY3V0ZXxlbnwxfHx8fDE3NTY2OTc1MzZ8MA&ixlib=rb-4.1.0&q=80&w=1080'
      : 'https://images.unsplash.com/photo-1635110002600-d4bc5138dfa8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaXhlbCUyMGFydCUyMGNoYXJhY3RlciUyMGF2YXRhcnxlbnwxfHx8fDE3NTY1NjEyOTR8MA&ixlib=rb-4.1.0&q=80&w=1080';
    
    // 선택된 아이템들에 대한 로그
    console.log(`Avatar preview generated for student: ${studentId}, items:`, items);
    
    return c.json({
      success: true,
      previewUrl: baseAvatarUrl,
      items: items
    });
  } catch (error) {
    console.error('Avatar preview generation error:', error);
    return c.json({ 
      error: 'Failed to generate preview', 
      details: error.message 
    }, 500);
  }
});

// 모든 아바타 목록 조회 (관리자용)
app.get('/make-server-45357f6a/avatars', async (c) => {
  try {
    // avatar_ 접두사로 시작하는 모든 키 조회
    const avatars = await kv.getByPrefix('avatar_');
    
    console.log(`Retrieved ${avatars.length} avatars`);
    
    return c.json({
      success: true,
      data: avatars,
      count: avatars.length
    });
  } catch (error) {
    console.error('Avatars list retrieve error:', error);
    return c.json({ 
      error: 'Failed to retrieve avatars', 
      details: error.message 
    }, 500);
  }
});

export default app;