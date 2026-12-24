import { defineConfig } from 'oxlint'

export default defineConfig({
    plugins: ['typescript'],
    categories: {
        correctness: 'error',
    },
    settings: {
        react: {
            version: '19',
        },
    },
    ignorePatterns: [
        '**/dist/**',
        '**/node_modules/**',
        'thirdparty/**/lib/**',
    ],
    rules: {
        'typescript/unbound-method': 'off',
    },
    overrides: [
        {
            files: ['apps/console/**', 'apps/web/**', 'packages/hooks/**'],
            plugins: ['react'],
            rules: {
                'react/react-in-jsx-scope': 'off',
                'react-hooks/rules-of-hooks': 'error',
                'react-hooks/exhaustive-deps': 'warn',
            },
        },
    ],
})
