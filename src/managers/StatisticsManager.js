/**
 * StatisticsManager - статистика и отчеты
 * Отвечает за:
 * - Генерация статистики проекта
 * - Создание отчетов и секций информации
 * - Анализ метрик проекта
 */
export class StatisticsManager {
    constructor() {
        // Инициализация менеджера статистики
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
     * Генерация секции с информацией о проекте
     * @param {Object} projectInfo - информация о проекте
     * @param {Map} anchors - коллекция якорей
     * @param {Map} anchorGraph - граф связей
     * @param {Function} groupAnchorsByArea - функция группировки по областям
     * @param {Function} getAreaName - функция получения имени области
     * @param {Function} generateLanguageSpecificStatistics - функция генерации языково-специфичной статистики
     * @param {Map} detailedAnchors - детальная коллекция якорей
     * @param {string} compactLevel - уровень компактности
     * @returns {string} - содержимое секции
     */
    generateProjectInfoSection(projectInfo, anchors, anchorGraph, groupAnchorsByArea, getAreaName, generateLanguageSpecificStatistics, detailedAnchors, compactLevel = 'compact') {
        let content = '# === PROJECT INFO ===\n\n';

        // Компактная основная информация
        content += `**Project:** ${projectInfo.name} | **Type:** ${projectInfo.type.toUpperCase()} | **Generated:** ${new Date().toLocaleDateString()} | **Level:** ${compactLevel.toUpperCase()}\n\n`;

        // Компактная информация о пакете
        if (projectInfo.package) {
            const pkg = projectInfo.package;
            const parts = [];
            if (pkg.description) parts.push(`📝 ${pkg.description}`);
            if (pkg.version) parts.push(`v${pkg.version}`);
            if (pkg.author) {
                const author = typeof pkg.author === 'string' ? pkg.author : pkg.author.name || pkg.author.email || 'Unknown';
                parts.push(`👤 ${author}`);
            }
            if (pkg.license) parts.push(`📄 ${pkg.license}`);
            if (parts.length > 0) {
                content += `${parts.join(' | ')}\n\n`;
            }
        }

        // Компактная статистика
        const totalAnchors = anchors.size;
        const totalConnections = Array.from(anchorGraph.values()).reduce((sum, connections) => sum + connections.length, 0);
        const stats = groupAnchorsByArea();

        // Статистика по областям в одну строку
        const areaStats = Object.entries(stats)
            .filter(([_, anchorsList]) => anchorsList.length > 0)
            .map(([area, anchorsList]) => `${getAreaName(area)}: ${anchorsList.length}`)
            .join(' | ');

        content += `**Components:** ${totalAnchors} | **Connections:** ${totalConnections} | **Areas:** ${areaStats}\n\n`;

        // Компактная языково-специфичная статистика
        const languageStats = generateLanguageSpecificStatistics(detailedAnchors || new Map(), projectInfo);
        if (languageStats) {
            // Извлекаем только ключевые метрики
            const lines = languageStats.split('\n').filter(line => line.trim());
            const keyMetrics = lines
                .filter(line => line.includes('Классы:') || line.includes('Функции:') || line.includes('Методы:') || line.includes('JSDoc:'))
                .map(line => line.replace(/^\s*-\s*/, '').replace(/\s+/g, ' '))
                .join(' | ');

            if (keyMetrics) {
                content += `**Code:** ${keyMetrics}\n\n`;
            }
        }

        return content;
    }

    /**
     * Генерация детальной статистики для блока статистики (на русском)
     * @param {Map} anchors - коллекция якорей
     * @param {Map} anchorGraph - граф связей
     * @param {Map} detailedAnchors - детальная коллекция якорей
     * @param {Object} projectInfo - информация о проекте
     * @param {Function} generateLanguageSpecificStatistics - функция генерации языково-специфичной статистики
     * @returns {string} - детальная статистика
     */
    generateDetailedStatistics(anchors, anchorGraph, detailedAnchors, projectInfo, generateLanguageSpecificStatistics) {
        let content = '';

        // Статистика связей
        let totalConnections = 0;
        let maxConnections = 0;
        let mostConnectedAnchor = '';

        for (const [anchor, connections] of anchorGraph) {
            totalConnections += connections.length;
            if (connections.length > maxConnections) {
                maxConnections = connections.length;
                mostConnectedAnchor = anchor;
            }
        }

        content += `**Всего связей:** ${totalConnections}\n`;
        if (anchors.size > 0) {
            content += `**Среднее связей на компонент:** ${(totalConnections / anchors.size).toFixed(1)}\n`;
        }
        if (mostConnectedAnchor) {
            content += `**Наиболее связанный:** ${mostConnectedAnchor} (${maxConnections} связей)\n`;
        }
        content += '\n';

        // Генерируем языково-специфичную статистику
        const languageStats = generateLanguageSpecificStatistics(detailedAnchors, projectInfo);
        if (languageStats) {
            content += languageStats;
        }

        // Статистика файлов
        const totalFiles = detailedAnchors.size;
        content += `**Файлы:**\n`;
        content += `  - Обработано файлов: ${totalFiles}\n`;
        content += `  - Создано якорей: ${anchors.size}\n`;
        content += `  - Детальных файлов: ${detailedAnchors.size}\n`;
        content += `  - Среднее связей на якорь: ${(totalConnections / anchors.size).toFixed(1)}\n`;

        return content;
    }

    /**
     * Генерация статистики для консольного вывода
     * @param {Object} projectInfo - информация о проекте
     * @param {Map} anchors - коллекция якорей
     * @param {Map} anchorGraph - граф связей
     * @param {Map} detailedAnchors - детальная коллекция якорей
     * @param {Function} groupAnchorsByArea - функция группировки по областям
     * @param {Function} getAreaName - функция получения имени области
     * @param {Function} generateLanguageSpecificConsoleStatistics - функция генерации языково-специфичной консольной статистики
     */
    generateConsoleStatistics(projectInfo, anchors, anchorGraph, detailedAnchors, groupAnchorsByArea, getAreaName, generateLanguageSpecificConsoleStatistics) {
        console.log(`\n📊 Статистика:`);
        console.log(`   - Всего якорей: ${anchors.size}`);

        const stats = groupAnchorsByArea();
        Object.entries(stats).forEach(([area, anchorsList]) => {
            if (anchorsList.length > 0) {
                console.log(`   - ${getAreaName(area)}: ${anchorsList.length}`);
            }
        });

        // Статистика связей
        let totalConnections = 0;
        let maxConnections = 0;
        let mostConnectedAnchor = '';

        for (const [anchor, connections] of anchorGraph) {
            totalConnections += connections.length;
            if (connections.length > maxConnections) {
                maxConnections = connections.length;
                mostConnectedAnchor = anchor;
            }
        }

        console.log(`   - Всего связей: ${totalConnections}`);
        if (anchors.size > 0) {
            console.log(`   - Среднее связей на якорь: ${(totalConnections / anchors.size).toFixed(1)}`);
        }
        if (mostConnectedAnchor) {
            console.log(`   - Наиболее связанный: ${mostConnectedAnchor} (${maxConnections} связей)`);
        }

        // Генерируем языково-специфичную консольную статистику
        generateLanguageSpecificConsoleStatistics(detailedAnchors, projectInfo);

        // Статистика файлов
        const totalFiles = detailedAnchors.size;
        console.log(`\n📁 Файлы:`);
        console.log(`   - Обработано файлов: ${totalFiles}`);
        console.log(`   - Создано якорей: ${anchors.size}`);
        console.log(`   - Детальных файлов: ${detailedAnchors.size}`);
        console.log(`   - Среднее связей на якорь: ${(totalConnections / anchors.size).toFixed(1)}`);
    }
}
