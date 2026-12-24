// 根目录 oxfmt.config.ts
import { defineConfig } from 'oxfmt'

export default defineConfig({
    tabWidth: 4,
    printWidth: 100,
    semi: false,
    singleQuote: true,
    ignorePatterns: [
        '*',
        '!*/',
        '!**/*.js',
        '!**/*.jsx',
        '!**/*.ts',
        '!**/*.tsx',
        'thirdparty/**/lib/**',
    ],
})
