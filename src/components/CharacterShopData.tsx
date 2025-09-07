import { CharacterItem } from './CharacterAvatar';

// 캐릭터 아이템 목록 - 기본 아이템들 제거 (깨끗한 시작)
export const CHARACTER_ITEMS: CharacterItem[] = [];

// 등급별 색상
export const RARITY_COLORS = {
  common: 'from-gray-100 to-gray-200 border-gray-300',
  rare: 'from-blue-100 to-blue-200 border-blue-300',
  epic: 'from-purple-100 to-purple-200 border-purple-300',
  legendary: 'from-yellow-100 to-yellow-200 border-yellow-300'
};

// 등급별 이름 색상
export const RARITY_TEXT_COLORS = {
  common: 'text-gray-700',
  rare: 'text-blue-700',
  epic: 'text-purple-700',
  legendary: 'text-yellow-700'
};

// 화폐 아이콘
export const CURRENCY_ICONS = {
  meso: '💰', // 대체 이모지로 변경 (더 안전함)
  diamond: '💎'
};

// 기본 장착 아이템 (모든 학생이 처음에 가지고 있는 아이템)
export const DEFAULT_ITEMS = [
  'hair_01',
  'face_01', 
  'clothes_01',
  'shoes_01'
];

// 기본 캐릭터 장착 설정
export const DEFAULT_EQUIPMENT = {
  hair: 'hair_01',
  face: 'face_01',
  clothes: 'clothes_01',
  shoes: 'shoes_01'
};