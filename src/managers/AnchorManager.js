import fs from 'fs';
import path from 'path';
import glob from 'glob';

/**
 * AnchorManager - управление якорями
 * Отвечает за:
 * - Сканирование проекта и создание якорей
 * - Поиск якорей по различным критериям
 * - Управление коллекцией якорей
 */
export class AnchorManager {
    constructor(projectRoot) {
        this.projectRoot = projectRoot;
        this.anchors = new Map();
        this.detailedAnchors = new Map();
        this.counters = {
            U: 1, A: 1, D: 1, S: 1, T: 1, C: 1, I: 1, L: 1, M: 1
        };
        this.specializedManager = null; // Будет установлен извне
    }

    /**
     * Установка специализированного менеджера
     * @param {Object} specializedManager - специализированный менеджер
     */
    setSpecializedManager(specializedManager) {
        this.specializedManager = specializedManager;
    }

    /**
     * Сканирование проекта и создание якорей
     * @param {Object} projectType - тип проекта
     * @param {Function} analyzeFileContent - функция анализа файла
     * @param {Function} detectArea - функция определения области
     * @param {Function} detectComponentType - функция определения типа компонента
     * @param {Function} generateDescription - функция генерации описания
     * @param {Function} isDuplicateReadme - функция проверки дублирования README
     * @param {Function} getFilePatterns - функция получения паттернов файлов
     */
    async scanProject(projectType, analyzeFileContent, detectArea, detectComponentType, generateDescription, isDuplicateReadme, getFilePatterns) {
        console.log('🔍 Сканирование проекта...');

        const patterns = getFilePatterns();
        const allPatterns = Object.values(patterns).flat();

        console.log(`   - Паттерны поиска: ${allPatterns.length}`);
        console.log(`   - Типы паттернов: ${Object.keys(patterns).join(', ')}`);
        console.log(`   - Исключенные папки: node_modules, dist, build, .git, .vscode, coverage, tmp`);

        // Исключаем системные папки и файлы полностью
        const options = {
            cwd: this.projectRoot,
            ignore: [
                // Зависимости
                '**/node_modules/**',
                '**/vendor/**',
                '**/bower_components/**',
                '**/jspm_packages/**',

                // Сборка и дистрибуция
                '**/dist/**',
                '**/build/**',
                '**/out/**',
                '**/target/**',
                '**/bin/**',
                '**/obj/**',
                '**/lib-cov/**',
                '**/coverage/**',
                '**/nyc_output/**',

                // Системные папки
                '**/.git/**',
                '**/.svn/**',
                '**/.hg/**',
                '**/.bzr/**',
                '**/.vscode/**',
                '**/.idea/**',
                '**/.vs/**',
                '**/.sublime-project/**',
                '**/.sublime-workspace/**',

                // Временные файлы и папки
                '**/tmp/**',
                '**/temp/**',
                '**/.tmp/**',
                '**/.temp/**',
                '**/logs/**',
                '**/*.log',
                '**/*.tmp',
                '**/*.cache',
                '**/.DS_Store',
                '**/Thumbs.db',

                // Кэш и зависимости
                '**/.npm/**',
                '**/.yarn/**',
                '**/.pnp.*',
                '**/.yarn-integrity',
                '**/.cache/**',
                '**/.parcel-cache/**',

                // Тестирование
                '**/.nyc_output/**',
                '**/coverage/**',
                '**/.coverage/**',

                // Документация (сгенерированная)
                '**/docs/_build/**',
                '**/site/**',
                '**/.docusaurus/**'
            ]
        };

        for (const pattern of allPatterns) {
            const files = glob.sync(pattern, options);

            // Дополнительная фильтрация на случай если glob пропустил что-то
            const filteredFiles = files.filter(filePath => {
                const pathParts = filePath.split(path.sep);
                const systemFolders = ['node_modules', 'vendor', 'bower_components', 'jspm_packages',
                    'dist', 'build', 'out', 'target', 'bin', 'obj', 'lib-cov',
                    'coverage', 'nyc_output', '.git', '.svn', '.hg', '.bzr',
                    '.vscode', '.idea', '.vs', 'tmp', 'temp', '.tmp', '.temp',
                    'logs', '.npm', '.yarn', '.cache', '.parcel-cache', '.nyc_output',
                    '.coverage', 'docs', 'site', '.docusaurus'];

                return !pathParts.some(part => systemFolders.includes(part));
            });

            // Логируем если были отфильтрованы файлы
            if (files.length > filteredFiles.length) {
                console.log(`   🔍 Паттерн ${pattern}: найдено ${files.length}, отфильтровано ${files.length - filteredFiles.length}, обработано ${filteredFiles.length}`);
            }

            for (const filePath of filteredFiles) {
                const fullPath = path.join(this.projectRoot, filePath);
                const fileName = path.basename(filePath);
                const relativePath = path.relative(this.projectRoot, fullPath);

                // Проверяем, что это файл, а не директория
                if (!fs.statSync(fullPath).isFile()) {
                    continue;
                }

                // Читаем содержимое файла
                const content = fs.readFileSync(fullPath, 'utf8');

                // Анализ файла
                const analysis = analyzeFileContent(fullPath, projectType);

                // Определение области и типа
                const area = detectArea(relativePath, fileName, analysis);
                const componentType = detectComponentType(fileName, content, projectType);

                // Генерация якоря
                const anchor = `${area}${componentType}${this.counters[area]}`;
                this.counters[area]++;

                // Проверяем, что файл не дублируется
                const existingAnchor = Array.from(this.anchors.entries()).find(([_, info]) => info.path === relativePath);
                if (existingAnchor) {
                    continue;
                }

                // Проверяем дублирование README файлов (uppercase/lowercase)
                if (isDuplicateReadme(relativePath, fileName)) {
                    continue;
                }

                // Проверяем, что якорь не дублируется
                if (this.anchors.has(anchor)) {
                    // Если якорь уже существует, пропускаем этот файл
                    continue;
                }

                // Генерация описания
                const description = generateDescription(fileName, analysis, projectType);

                // Сохранение якоря
                this.anchors.set(anchor, {
                    path: relativePath,
                    description: description,
                    area: area,
                    type: componentType
                });

                // Детальная информация
                this.detailedAnchors.set(anchor, {
                    path: relativePath,
                    fullPath: fullPath,
                    analysis: analysis,
                    area: area,
                    type: componentType,
                    projectType: projectType
                });
            }
        }

        console.log(`✅ Найдено ${this.anchors.size} компонентов`);
    }

    /**
     * Поиск якоря по пути файла
     * @param {string} filePath - путь к файлу
     * @returns {string|null} - найденный якорь или null
     */
    findAnchorByPath(filePath) {
        // Нормализуем путь
        const normalizedPath = filePath.replace(/\\/g, '/');

        for (const [anchor, info] of this.detailedAnchors) {
            const infoPath = info.path.replace(/\\/g, '/');

            // Точное совпадение
            if (infoPath === normalizedPath) {
                return anchor;
            }

            // Совпадение по окончанию пути
            if (infoPath.endsWith(normalizedPath)) {
                return anchor;
            }

            // Совпадение по имени файла
            const fileName = path.basename(normalizedPath);
            const infoFileName = path.basename(infoPath);
            if (fileName === infoFileName && fileName !== '') {
                return anchor;
            }

            // Специальная обработка для специфичных паттернов файлов
            const specialMatch = this.findSpecialPathMatch(normalizedPath, infoFileName);
            if (specialMatch) {
                return anchor;
            }

            // Совпадение по части пути (для случаев типа ./models/user -> models/user.model.js)
            const pathParts = normalizedPath.split('/');
            const infoPathParts = infoPath.split('/');

            if (pathParts.length > 0 && infoPathParts.length > 0) {
                const lastPart = pathParts[pathParts.length - 1];
                const infoLastPart = infoPathParts[infoPathParts.length - 1];

                // Если последняя часть пути совпадает с началом имени файла
                if (infoLastPart.startsWith(lastPart)) {
                    return anchor;
                }

                // Обработка специфичных паттернов файлов
                const specialPatternMatch = this.findSpecialPatternMatch(lastPart, infoLastPart);
                if (specialPatternMatch) {
                    return anchor;
                }
            }
        }
        return null;
    }

    /**
     * Поиск якоря по имени файла или функции
     * @param {string} name - имя файла или функции
     * @returns {string|null} - найденный якорь или null
     */
    findAnchorByName(name) {
        for (const [anchor, info] of this.detailedAnchors) {
            const fileName = path.basename(info.path, path.extname(info.path));
            if (fileName === name || info.analysis.exports.includes(name)) {
                return anchor;
            }
        }
        return null;
    }

    /**
     * Поиск якоря по экспортируемому имени
     * @param {string} exportName - экспортируемое имя
     * @returns {string|null} - найденный якорь или null
     */
    findAnchorByExport(exportName) {
        for (const [anchor, info] of this.detailedAnchors) {
            if (info.analysis.exports && info.analysis.exports.includes(exportName)) {
                return anchor;
            }
        }
        return null;
    }

    /**
     * Группировка якорей по областям
     * @returns {Object} - объект с группировкой по областям
     */
    groupAnchorsByArea() {
        const grouped = {};

        for (const [anchor, info] of this.anchors) {
            if (!grouped[info.area]) {
                grouped[info.area] = [];
            }
            grouped[info.area].push(anchor);
        }

        return grouped;
    }

    /**
     * Получение коллекции якорей
     * @returns {Map} - коллекция якорей
     */
    getAnchors() {
        return this.anchors;
    }

    /**
     * Получение детальной коллекции якорей
     * @returns {Map} - детальная коллекция якорей
     */
    getDetailedAnchors() {
        return this.detailedAnchors;
    }

    /**
     * Получение счетчиков якорей
     * @returns {Object} - счетчики якорей
     */
    getCounters() {
        return this.counters;
    }

    /**
     * Поиск специальных совпадений путей (универсальный метод)
     * @param {string} normalizedPath - нормализованный путь
     * @param {string} infoFileName - имя файла из информации
     * @returns {boolean} - найдено ли совпадение
     */
    findSpecialPathMatch(normalizedPath, infoFileName) {
        if (this.specializedManager && typeof this.specializedManager.findSpecialPathMatch === 'function') {
            return this.specializedManager.findSpecialPathMatch(normalizedPath, infoFileName);
        }
        return false;
    }

    /**
     * Поиск специальных совпадений паттернов (универсальный метод)
     * @param {string} lastPart - последняя часть пути
     * @param {string} infoLastPart - последняя часть пути из информации
     * @returns {boolean} - найдено ли совпадение
     */
    findSpecialPatternMatch(lastPart, infoLastPart) {
        if (this.specializedManager && typeof this.specializedManager.findSpecialPatternMatch === 'function') {
            return this.specializedManager.findSpecialPatternMatch(lastPart, infoLastPart);
        }
        return false;
    }
}
