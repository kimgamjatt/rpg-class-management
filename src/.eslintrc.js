// 🔍 ESLint 설정 - 파일 크기 및 복잡도 제한
module.exports = {
  extends: [
    'next/core-web-vitals',
    '@typescript-eslint/recommended'
  ],
  rules: {
    // 파일 크기 제한
    'max-lines': ['error', {
      max: 500,
      skipBlankLines: true,
      skipComments: true
    }],
    
    // 함수 크기 제한
    'max-lines-per-function': ['error', {
      max: 50,
      skipBlankLines: true,
      skipComments: true
    }],
    
    // 복잡도 제한
    'complexity': ['error', 15],
    
    // 중첩 깊이 제한
    'max-depth': ['error', 4],
    
    // 매개변수 개수 제한
    'max-params': ['error', 5],
    
    // 파일당 클래스 개수 제한
    'max-classes-per-file': ['error', 1],
    
    // import 정리
    'sort-imports': ['error', {
      ignoreCase: false,
      ignoreDeclarationSort: true,
      ignoreMemberSort: false,
      memberSyntaxSortOrder: ['none', 'all', 'multiple', 'single'],
      allowSeparatedGroups: true
    }],
    
    // 사용하지 않는 변수 경고
    '@typescript-eslint/no-unused-vars': ['error', {
      vars: 'all',
      args: 'after-used',
      ignoreRestSiblings: true
    }],
    
    // 명명 규칙
    '@typescript-eslint/naming-convention': [
      'error',
      {
        selector: 'interface',
        format: ['PascalCase'],
        prefix: ['I']
      },
      {
        selector: 'typeAlias',
        format: ['PascalCase']
      },
      {
        selector: 'function',
        format: ['camelCase', 'PascalCase']
      }
    ],
    
    // 콘솔 로그 경고 (프로덕션에서)
    'no-console': process.env.NODE_ENV === 'production' ? 'error' : 'warn',
    
    // 디버거 금지
    'no-debugger': 'error',
    
    // 중복 import 금지
    'no-duplicate-imports': 'error',
    
    // 빈 함수 금지
    'no-empty-function': 'error',
    
    // 사용하지 않는 표현식 금지
    'no-unused-expressions': 'error'
  },
  
  // 특정 파일에 대한 예외 설정
  overrides: [
    {
      files: ['*.config.js', '*.config.ts'],
      rules: {
        'max-lines': 'off'
      }
    },
    {
      files: ['types/*.ts'],
      rules: {
        'max-lines': ['error', { max: 200 }]
      }
    },
    {
      files: ['contexts/*.tsx'],
      rules: {
        'max-lines': ['error', { max: 300 }],
        'max-lines-per-function': ['error', { max: 30 }]
      }
    }
  ],
  
  // 환경 설정
  env: {
    browser: true,
    es2021: true,
    node: true
  },
  
  // 파서 설정
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true
    }
  },
  
  // 플러그인
  plugins: [
    '@typescript-eslint',
    'react',
    'react-hooks'
  ],
  
  // 설정
  settings: {
    react: {
      version: 'detect'
    }
  }
};