#!/usr/bin/env node

import path from 'path';
import fs from 'fs';
import { AnchorManager } from './managers/AnchorManager.js';
import { GraphManager } from './managers/GraphManager.js';
import { FileManager } from './managers/FileManager.js';
import { StatisticsManager } from './managers/StatisticsManager.js';
import { DocumentationManager } from './managers/DocumentationManager.js';
import { JSProjectManager } from './managers/js/JSProjectManager.js';
import { GoProjectManager } from './managers/GoProjectManager.js';

/**
 * AnchorGenerator - координатор генерации якорей
 * Отвечает только за координацию работы всех менеджеров
 */
export class AnchorGenerator {
    constructor(projectRoot = '.') {
        this.projectRoot = path.resolve(projectRoot);

        // Инициализация менеджеров
        this.anchorManager = new AnchorManager(this.projectRoot);
        this.graphManager = new GraphManager(this.projectRoot);
        this.fileManager = new FileManager(this.projectRoot);
        this.statisticsManager = new StatisticsManager();
        this.documentationManager = new DocumentationManager(this.projectRoot);
        this.jsProjectManager = new JSProjectManager(this.projectRoot);
        this.goProjectManager = new GoProjectManager(this.projectRoot);

        // Определяем тип проекта и инициализируем соответствующий менеджер
        this.projectType = this.detectProjectTypeInternal();
        this.projectManager = this.projectType === 'golang' ? this.goProjectManager : this.jsProjectManager;

        // Устанавливаем специализированный менеджер в AnchorManager, DocumentationManager и StatisticsManager
        this.anchorManager.setSpecializedManager(this.projectManager);
        this.documentationManager.setSpecializedManager(this.projectManager);
        this.statisticsManager.setSpecializedManager(this.projectManager);
    }

    /**
     * Внутреннее определение типа проекта (используется в конструкторе)
     * @returns {string} - тип проекта
     */
    detectProjectTypeInternal() {
        // Проверяем наличие go.mod для Go проектов
        const hasGoMod = fs.existsSync(path.join(this.projectRoot, 'go.mod'));
        if (hasGoMod) return 'golang';

        // Проверяем наличие package.json для JS/TS проектов
        const hasPackageJson = fs.existsSync(path.join(this.projectRoot, 'package.json'));
        if (hasPackageJson) return 'javascript'; // По умолчанию javascript, потом определим точнее

        // По умолчанию javascript
        return 'javascript';
    }

    /**
     * Определение типа проекта
     * @returns {string} - тип проекта
     */
    detectProjectType() {
        return this.projectManager.detectProjectType();
    }

    /**
     * Получение информации о проекте
     * @returns {Object} - информация о проекте
     */
    getProjectInfo() {
        const projectInfo = this.projectManager.getProjectInfo();

        // Добавляем информацию из README
        const readmeInfo = this.documentationManager.getReadmeInfo();
        if (readmeInfo) {
            projectInfo.readme = readmeInfo;
        }

        return projectInfo;
    }

    /**
     * Проверка дублирования README файлов
     * @param {string} filePath - путь к файлу
     * @param {string} fileName - имя файла
     * @returns {boolean} - true если файл дублируется
     */
    isDuplicateReadme(filePath, fileName) {
        const lowerName = fileName.toLowerCase();

        // Проверяем только README файлы
        if (!lowerName.startsWith('readme')) {
            return false;
        }

        // Получаем директорию файла
        const dirPath = path.dirname(filePath);
        const baseName = path.basename(filePath, path.extname(filePath));

        // Простая логика: если это lowercase readme, а в той же директории уже есть uppercase README
        if (baseName === 'readme') {
            // Проверяем, есть ли уже README (uppercase) в той же директории
            const anchors = this.anchorManager.getAnchors();
            for (const [existingAnchor, info] of anchors) {
                const existingDir = path.dirname(info.path);
                const existingBaseName = path.basename(info.path, path.extname(info.path));

                if (existingDir === dirPath && existingBaseName === 'README') {
                    console.log(`   ⏭️  Пропущен lowercase readme, так как есть uppercase README: ${filePath}`);
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Анализ содержимого файла
     * @param {string} filePath - путь к файлу
     * @param {string} projectType - тип проекта
     * @returns {Object} - анализ файла
     */
    analyzeFileContent(filePath, projectType) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const fileName = path.basename(filePath);

            // Специальная обработка для README и документации
            if (fileName.toLowerCase().startsWith('readme') ||
                fileName.endsWith('.md') || fileName.endsWith('.rst') || fileName.endsWith('.txt')) {
                return this.documentationManager.analyzeDocumentation(content, fileName, filePath);
            }

            // Универсальный анализ через специализированный менеджер
            return this.projectManager.analyzeFileContent(content, fileName, projectType);
        } catch (error) {
            return { description: `Error analyzing file: ${error.message}` };
        }
    }

    /**
     * Определение области по пути файла
     * @param {string} filePath - путь к файлу
     * @param {string} fileName - имя файла
     * @param {Object} contentOrAnalysis - содержимое или анализ файла
     * @returns {string} - область файла
     */
    detectArea(filePath, fileName, contentOrAnalysis) {
        return this.projectManager.detectArea(filePath, fileName, contentOrAnalysis);
    }

    /**
     * Определение типа компонента
     * @param {string} fileName - имя файла
     * @param {string} content - содержимое файла
     * @param {string} projectType - тип проекта
     * @returns {string} - тип компонента
     */
    detectComponentType(fileName, content, projectType) {
        return this.projectManager.detectComponentType(fileName, content, projectType);
    }

    /**
     * Генерация описания компонента
     * @param {string} fileName - имя файла
     * @param {Object} analysis - анализ файла
     * @param {string} projectType - тип проекта
     * @returns {string} - описание компонента
     */
    generateDescription(fileName, analysis, projectType) {
        return this.projectManager.generateDescription(fileName, analysis, projectType);
    }

    /**
     * Группировка якорей по областям
     * @returns {Object} - объект с группировкой по областям
     */
    groupAnchorsByArea() {
        return this.anchorManager.groupAnchorsByArea();
    }

    /**
     * Получение имени области
     * @param {string} area - код области
     * @returns {string} - имя области
     */
    getAreaName(area) {
        const names = {
            'U': 'User Interface',
            'A': 'API',
            'D': 'Database',
            'S': 'Services',
            'T': 'Tests',
            'C': 'Config',
            'I': 'Infrastructure',
            'L': 'Libraries',
            'M': 'Middleware'
        };
        return names[area] || area;
    }

    /**
     * Получение имени типа
     * @param {string} type - код типа
     * @returns {string} - имя типа
     */
    getTypeName(type) {
        const names = {
            'C': 'Controller',
            'S': 'Service',
            'M': 'Model',
            'V': 'View',
            'R': 'Repository',
            'H': 'Handler/Helper',
            'MW': 'Middleware',
            'CF': 'Config',
            'T': 'Test',
            'DOC': 'Documentation',
            'MD': 'Module',
            'G': 'Guard',
            'P': 'Pipe',
            'F': 'Filter',
            'IN': 'Interceptor',
            'RES': 'Resolver',
            'GW': 'Gateway',
            'DTO': 'DTO',
            'E': 'Entity',
            'FN': 'Function'
        };
        return names[type] || type;
    }

    /**
     * Основной метод генерации - координация работы всех менеджеров
     * @param {Object} options - опции генерации
     * @param {boolean} options.detailed - генерировать детальные файлы (по умолчанию true)
     * @param {boolean} options.debug - включить отладочную информацию (по умолчанию false)
     * @param {string} options.compact - уровень компактности: 'full', 'compact', 'minimal', 'ultra-minimal' (по умолчанию 'compact')
     */
    async generate(options = {}) {
        const compactLevel = options.compact || 'compact';
        console.log('🚀 Запуск генератора якорей...');
        console.log(`📊 Уровень компактности: ${compactLevel.toUpperCase()}\n`);

        // Очищаем старые якоря
        this.fileManager.clearAnchorsDirectory();

        // Сканируем проект и создаем якоря
        await this.anchorManager.scanProject(
            this.projectType,
            this.analyzeFileContent.bind(this),
            this.detectArea.bind(this),
            this.detectComponentType.bind(this),
            this.generateDescription.bind(this),
            this.isDuplicateReadme.bind(this),
            this.projectManager.getFilePatterns.bind(this.projectManager)
        );

        // Строим граф связей
        this.graphManager.buildAnchorGraph(
            this.anchorManager.getDetailedAnchors(),
            this.anchorManager.findAnchorByPath.bind(this.anchorManager),
            this.anchorManager.findAnchorByName.bind(this.anchorManager),
            this.anchorManager.findAnchorByExport.bind(this.anchorManager),
            this.projectManager.normalizeImportPath.bind(this.projectManager),
            options.debug
        );

        // Получаем информацию о проекте
        const projectInfo = this.getProjectInfo();

        // Генерируем основной файл якорей
        this.fileManager.generateAnchorsFile(
            this.anchorManager.getAnchors(),
            projectInfo,
            this.groupAnchorsByArea.bind(this),
            (projectInfo) => this.statisticsManager.generateProjectInfoSection(
                projectInfo,
                this.anchorManager.getAnchors(),
                this.graphManager.getAnchorGraph(),
                this.groupAnchorsByArea.bind(this),
                this.getAreaName.bind(this),
                this.projectManager.generateLanguageSpecificStatistics.bind(this.projectManager),
                this.anchorManager.getDetailedAnchors(),
                compactLevel
            ),
            options.compact || 'compact',
            this.graphManager
        );

        if (options.detailed !== false) {
            // Генерируем детальные файлы
            this.fileManager.generateDetailedFiles(
                this.anchorManager.getDetailedAnchors(),
                (anchor, info) => this.fileManager.generateDetailedContent(
                    anchor,
                    info,
                    this.getAreaName.bind(this),
                    this.getTypeName.bind(this),
                    this.graphManager.findRelatedAnchors.bind(this.graphManager),
                    this.anchorManager.getAnchors(),
                    this.projectManager.generateLanguageSpecificContent.bind(this.projectManager)
                ),
                () => this.graphManager.generateGraphFile(
                    this.anchorManager.getAnchors(),
                    this.groupAnchorsByArea.bind(this),
                    this.getAreaName.bind(this)
                )
            );
        }

        console.log('\n🎉 Генерация завершена!');

        // Выводим информацию о проекте
        console.log(`📁 Проект: ${projectInfo.name}`);
        console.log(`🔧 Тип: ${projectInfo.type.toUpperCase()}`);
        console.log(`📊 Уровень компактности: ${compactLevel.toUpperCase()}`);

        // Показываем дополнительную информацию о проекте
        if (projectInfo.package) {
            const pkg = projectInfo.package;
            if (pkg.description) {
                console.log(`📝 Описание: ${pkg.description}`);
            }
            if (pkg.version) {
                console.log(`📦 Версия: ${pkg.version}`);
            }
            if (pkg.author) {
                const author = typeof pkg.author === 'string' ? pkg.author : pkg.author.name || pkg.author.email || 'Unknown';
                console.log(`👤 Автор: ${author}`);
            }
            if (pkg.license) {
                console.log(`📄 Лицензия: ${pkg.license}`);
            }
        }

        // Выводим языково-специфичную информацию через специализированный менеджер
        this.projectManager.generateConsoleProjectInfo(projectInfo);

        if (projectInfo.readme) {
            const readme = projectInfo.readme;
            if (readme.title) {
                console.log(`📖 README: ${readme.title}`);
            }
        }

        // Выводим статистику
        this.statisticsManager.generateConsoleStatistics(
            projectInfo,
            this.anchorManager.getAnchors(),
            this.graphManager.getAnchorGraph(),
            this.anchorManager.getDetailedAnchors(),
            this.groupAnchorsByArea.bind(this),
            this.getAreaName.bind(this),
            this.projectManager.generateLanguageSpecificConsoleStatistics.bind(this.projectManager)
        );
    }
}

// CLI интерфейс
if (import.meta.url === `file://${process.argv[1]}`) {
    const args = process.argv.slice(2);

    // Фильтруем флаги из аргументов
    const flags = args.filter(arg => arg.startsWith('--'));
    const nonFlagArgs = args.filter(arg => !arg.startsWith('--'));

    const projectPath = nonFlagArgs[0] || '.';

    // Определяем уровень компактности
    let compactLevel = 'compact'; // по умолчанию
    if (flags.includes('--ultra-minimal')) {
        compactLevel = 'ultra-minimal';
    } else if (flags.includes('--minimal')) {
        compactLevel = 'minimal';
    } else if (flags.includes('--full')) {
        compactLevel = 'full';
    }

    const options = {
        detailed: !flags.includes('--no-detailed'),
        debug: flags.includes('--debug'),
        compact: compactLevel
    };

    const generator = new AnchorGenerator(projectPath);
    generator.generate(options).catch(console.error);
}
