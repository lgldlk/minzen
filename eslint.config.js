import js from '@eslint/js';
import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import prettierConfig from 'eslint-config-prettier';

export default [
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'src-tauri/**',
      '*.config.js',
      '*.config.ts',
      'build/**',
      'coverage/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        // 浏览器全局变量
        window: 'readonly',
        document: 'readonly',
        navigator: 'readonly',
        console: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        fetch: 'readonly',
        localStorage: 'readonly',
        sessionStorage: 'readonly',
        crypto: 'readonly',
        // DOM 类型
        HTMLElement: 'readonly',
        HTMLDivElement: 'readonly',
        HTMLInputElement: 'readonly',
        HTMLTextAreaElement: 'readonly',
        HTMLButtonElement: 'readonly',
        Element: 'readonly',
        Node: 'readonly',
        NodeListOf: 'readonly',
        // 事件类型
        Event: 'readonly',
        CustomEvent: 'readonly',
        MouseEvent: 'readonly',
        KeyboardEvent: 'readonly',
        FocusEvent: 'readonly',
        requestAnimationFrame: 'readonly',
        cancelAnimationFrame: 'readonly',
        // Performance & Timing APIs
        performance: 'readonly',
        Notification: 'readonly',
        // File API
        Blob: 'readonly',
        File: 'readonly',
        FileReader: 'readonly',
        URL: 'readonly',
        FormData: 'readonly',
        // Service Worker & PWA
        ServiceWorker: 'readonly',
        ServiceWorkerGlobalScope: 'readonly',
        caches: 'readonly',
        Cache: 'readonly',
        PushEvent: 'readonly',
        NotificationEvent: 'readonly',
        FetchEvent: 'readonly',
        ExtendableEvent: 'readonly',
        ExtendableMessageEvent: 'readonly',
        Response: 'readonly',
        Request: 'readonly',
        EventTarget: 'readonly',
        // React 全局变量
        React: 'readonly',
        JSX: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
      react: react,
      'react-hooks': reactHooks,
    },
    rules: {
      // 继承推荐规则，但会被下面的覆盖
      ...tseslint.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      ...prettierConfig.rules,

      // ==================== React 规则 ====================
      'react/react-in-jsx-scope': 'off', // React 19 不需要
      'react/prop-types': 'off', // 使用 TypeScript
      'react/display-name': 'off', // 不强制组件名称
      'react/no-unescaped-entities': 'off', // 允许 HTML 实体

      // ==================== TypeScript 规则 ====================
      '@typescript-eslint/no-explicit-any': 'error', // 禁止使用 any 类型，必须使用具体类型
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/ban-ts-comment': 'off', // 允许 @ts-ignore 等
      '@typescript-eslint/no-non-null-assertion': 'off', // 允许非空断言 (!)
      '@typescript-eslint/no-unused-expressions': 'off', // 关闭，太严格

      // ==================== React Hooks 规则 ====================
      'react-hooks/exhaustive-deps': 'warn', // 依赖警告而非错误
      'react-hooks/rules-of-hooks': 'error', // Hooks 规则必须遵守
      // React 19 新规则 - 过于严格，关闭
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/purity': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      // React Compiler 规则 - 关闭，太严格
      'react-compiler/react-compiler': 'off',

      // ==================== 一般规则 ====================
      'no-console': 'off', // 允许 console（开发时有用）
      'prefer-const': 'warn',
      'no-var': 'error',
      'no-debugger': 'warn',
      'no-empty': 'warn',
      'no-irregular-whitespace': 'warn',
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
  },
];
