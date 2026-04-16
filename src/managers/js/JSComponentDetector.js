/**
 * JSComponentDetector - определение компонентов в JS/TS файлах
 * Отвечает за:
 * - Определение области файла
 * - Определение типа компонента
 * - Специфичная логика для JS/TS
 */
export class JSComponentDetector {
    /**
     * Определение области для JS/TS файлов
     * @param {string} filePath - путь к файлу
     * @param {string} fileName - имя файла
     * @param {Object} contentOrAnalysis - содержимое или анализ файла
     * @returns {string} - область файла
     */
    detectArea(filePath, fileName, contentOrAnalysis) {
        const lowerPath = filePath.toLowerCase();
        const lowerName = fileName.toLowerCase();
        const analysis = typeof contentOrAnalysis === 'object' ? contentOrAnalysis : null;
        const lowerContent = typeof contentOrAnalysis === 'string' ? contentOrAnalysis.toLowerCase() : '';

        // Frontend/UI
        if (lowerPath.includes('component') || lowerPath.includes('view') ||
            lowerPath.includes('frontend') || lowerPath.includes('client') ||
            lowerName.includes('component') || fileName.endsWith('.vue') || fileName.endsWith('.jsx') || fileName.endsWith('.tsx')) {
            return 'U';
        }

        // API
        if (lowerPath.includes('api') || lowerPath.includes('route') ||
            lowerPath.includes('endpoint') || lowerPath.includes('handler') ||
            lowerName.includes('controller') || lowerName.includes('handler')) {
            return 'A';
        }

        // NestJS controllers/resolvers/gateways явно относятся к API
        if (lowerName.endsWith('.controller.ts') || lowerName.endsWith('.resolver.ts') || lowerName.endsWith('.gateway.ts')) {
            return 'A';
        }

        // Cloud Functions: папка functions или импорт firebase-functions/фреймворк GCF
        if (lowerPath.includes('/functions/') || lowerPath.startsWith('functions/') ||
            (analysis && Array.isArray(analysis.imports) && analysis.imports.some(imp => {
                const p = (imp.path || '').toLowerCase();
                return p.includes('firebase-functions') || p.includes('@google-cloud/functions-framework');
            }))) {
            return 'A';
        }

        // Database
        if (lowerPath.includes('model') || lowerPath.includes('schema') ||
            lowerPath.includes('repository') || lowerPath.includes('migration') ||
            lowerName.includes('model') || lowerName.includes('repo') || lowerName.includes('.entity.ts') || lowerName.includes('.dto.ts')) {
            return 'D';
        }

        // Services
        if (lowerPath.includes('service') || lowerPath.includes('business') ||
            lowerName.includes('service')) {
            return 'S';
        }

        // Tests
        if (lowerPath.includes('test') || lowerName.includes('test') ||
            lowerName.includes('spec') || lowerName.startsWith('test-')) {
            return 'T';
        }

        // Generators
        if (lowerName.includes('generator') || lowerName.includes('-generator')) {
            return 'L'; // Libraries
        }

        // Config
        if (lowerPath.includes('config') || lowerName.includes('config') ||
            fileName.endsWith('.config.js')) {
            return 'C';
        }

        // Infrastructure
        if (lowerPath.includes('docker') || lowerPath.includes('deploy') ||
            lowerPath.includes('infra') || fileName.includes('docker') ||
            fileName.endsWith('.yml') || fileName.endsWith('.yaml')) {
            return 'I';
        }

        // Library/Utils
        if (lowerPath.includes('lib') || lowerPath.includes('util') ||
            lowerPath.includes('helper') || lowerName.includes('util')) {
            return 'L';
        }

        // Middleware
        if (lowerPath.includes('middleware') || lowerName.includes('middleware')) {
            return 'M';
        }

        // По умолчанию - Service
        return 'S';
    }

    /**
     * Определение типа компонента для JS/TS
     * @param {string} fileName - имя файла
     * @param {string} content - содержимое файла
     * @param {string} projectType - тип проекта
     * @returns {string} - тип компонента
     */
    detectComponentType(fileName, content, projectType) {
        const lowerName = fileName.toLowerCase();
        const lowerContent = content.toLowerCase();

        if (projectType === 'typescript') {
            // NestJS по именам файлов
            if (lowerName.endsWith('.controller.ts') || lowerContent.includes('@controller')) return 'C';
            if (lowerName.endsWith('.module.ts') || lowerContent.includes('@module')) return 'MD';
            if (lowerName.endsWith('.service.ts') || lowerContent.includes('@injectable')) return 'S';
            if (lowerName.endsWith('.guard.ts')) return 'G';
            if (lowerName.endsWith('.pipe.ts')) return 'P';
            if (lowerName.endsWith('.filter.ts')) return 'F';
            if (lowerName.endsWith('.interceptor.ts')) return 'IN';
            if (lowerName.endsWith('.resolver.ts')) return 'RES';
            if (lowerName.endsWith('.gateway.ts')) return 'GW';
            if (lowerName.endsWith('.dto.ts')) return 'DTO';
            if (lowerName.endsWith('.entity.ts')) return 'E';
            if (lowerName.includes('middleware')) return 'MW';
            if (lowerName.includes('repo') || lowerName.includes('repository')) return 'R';
            if (lowerName.includes('config')) return 'CF';
            if (lowerName.endsWith('.spec.ts') || lowerName.endsWith('.test.ts')) return 'T';
            // Cloud Functions
            if (lowerContent.includes('firebase-functions') || lowerName.endsWith('.function.ts') || lowerName.includes('/functions/')) return 'FN';
            // UI/React TSX
            if (fileName.endsWith('.tsx')) return 'V';
            if (lowerName.includes('helper') || lowerName.includes('util')) return 'H';
        } else {
            if (lowerName.includes('controller')) return 'C';
            if (lowerName.includes('service')) return 'S';
            if (lowerName.includes('model') || lowerName.includes('schema')) return 'M';
            if (lowerName.includes('view') || lowerName.includes('component')) return 'V';
            if (lowerName.includes('route') || lowerName.includes('router')) return 'R';
            if (lowerName.includes('middleware')) return 'MW';
            if (lowerName.includes('helper') || lowerName.includes('util')) return 'H';
            if (lowerName.includes('config')) return 'CF';
            if (fileName.includes('.test.') || fileName.includes('.spec.')) return 'T';
        }

        return 'C'; // Default: Component
    }

    /**
     * Получение паттернов файлов для JS/TS проектов
     * @returns {Object} - паттерны файлов
     */
    getFilePatterns() {
        return {
            controllers: ['**/controllers/**/*.js', '**/routes/**/*.js', '**/src/**/*.controller.ts'],
            services: ['**/services/**/*.js', '**/lib/**/*.js', '**/src/**/*.service.ts'],
            models: ['**/models/**/*.js', '**/schemas/**/*.js', '**/src/**/*.dto.ts', '**/src/**/*.entity.ts'],
            views: ['**/views/**/*.{js,jsx,vue}', '**/components/**/*.{js,jsx,vue}', '**/src/**/*.{tsx,vue}'],
            tests: ['**/*.{test,spec}.js', '**/tests/**/*.js', '**/__tests__/**/*.js', '**/*.spec.ts', '**/*.test.ts'],
            config: ['**/config/**/*.js', '*.config.js', '**/configs/**/*.js', '**/src/config/**/*.ts'],
            middleware: ['**/middleware/**/*.js', '**/middlewares/**/*.js', '**/src/**/*.middleware.ts'],
            utils: ['**/utils/**/*.js', '**/helpers/**/*.js', '**/src/**/utils/**/*.ts'],
            api: ['**/api/**/*.js', '**/endpoints/**/*.js', '**/src/**/endpoints/**/*.ts'],
            generators: ['**/*generator*.js', '**/*-generator.js', '**/*generator*.ts'],
            testFiles: ['**/test-*.js', '**/*test*.js', '**/test-*.ts'],
            // Добавляем общие паттерны для всех JS/TS файлов в src (исключаем системные папки)
            source: ['**/src/**/*.js', '**/src/**/*.ts', '**/src/**/*.jsx', '**/src/**/*.tsx'],
            // Общие JS/TS файлы в корне проекта (только в корне, не в подпапках)
            root: ['*.js', '*.ts', '*.jsx', '*.tsx'],
            documentation: ['**/README.md', '**/README.rst', '**/README.txt', '**/readme.md', '**/readme.rst', '**/readme.txt']
        };
    }

    /**
     * Получение паттернов файлов кода для JS/TS
     * @returns {Array} - массив регулярных выражений для поиска файлов кода
     */
    getCodeFilePatterns() {
        return [
            // В блоках кода: `file.js`, `file.ts`, `file.jsx`, `file.tsx`
            /`([a-zA-Z0-9_\-\.\/]+\.(js|ts|jsx|tsx))`/g,
            // В тексте: (file.js), [file.js], file.js
            /[\[\(]?([a-zA-Z0-9_\-\.\/]+\.(js|ts|jsx|tsx))[\]\)]?/g,
            // В путях: ./file.js, ../file.js, /path/file.js
            /([a-zA-Z0-9_\-\.\/]+\/[a-zA-Z0-9_\-\.]+\.(js|ts|jsx|tsx))/g
        ];
    }

    /**
     * Поиск специальных совпадений путей для JS/TS файлов
     * @param {string} normalizedPath - нормализованный путь
     * @param {string} infoFileName - имя файла из информации
     * @returns {boolean} - найдено ли совпадение
     */
    findSpecialPathMatch(normalizedPath, infoFileName) {
        // Специальная обработка для .db.js файлов
        if (normalizedPath.endsWith('.db') && infoFileName.includes('.db.js')) {
            const baseName = normalizedPath.replace('.db', '');
            const infoBaseName = infoFileName.replace('.db.js', '');
            return baseName === infoBaseName;
        }
        return false;
    }

    /**
     * Поиск специальных совпадений паттернов для JS/TS файлов
     * @param {string} lastPart - последняя часть пути
     * @param {string} infoLastPart - последняя часть пути из информации
     * @returns {boolean} - найдено ли совпадение
     */
    findSpecialPatternMatch(lastPart, infoLastPart) {
        // Обработка случаев типа "objects.db" -> "objects.db.js"
        if (lastPart.endsWith('.db') && infoLastPart.startsWith(lastPart)) {
            return true;
        }
        return false;
    }
}
