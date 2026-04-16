import fs from 'fs';
import path from 'path';

/**
 * GraphManager - управление графом связей
 * Отвечает за:
 * - Построение графа связей между якорями
 * - Поиск связанных якорей
 * - Генерация файлов с графом связей
 */
export class GraphManager {
    constructor(projectRoot) {
        this.projectRoot = projectRoot;
        this.anchorGraph = new Map(); // Граф связей между якорями
        this.importMap = new Map(); // Карта импортов для поиска связей
    }

    /**
     * Построение графа связей
     * @param {Map} detailedAnchors - детальная коллекция якорей
     * @param {Function} findAnchorByPath - функция поиска якоря по пути
     * @param {Function} findAnchorByName - функция поиска якоря по имени
     * @param {Function} findAnchorByExport - функция поиска якоря по экспорту
     * @param {Function} normalizeImportPath - функция нормализации пути импорта
     * @param {boolean} debug - режим отладки
     */
    buildAnchorGraph(detailedAnchors, findAnchorByPath, findAnchorByName, findAnchorByExport, normalizeImportPath, debug = false) {
        console.log('🔗 Построение графа связей...');
        console.log(`📋 Всего якорей для анализа: ${detailedAnchors.size}`);

        // Показываем все доступные якоря для отладки
        if (debug) {
            console.log('📋 Доступные якоря:');
            for (const [anchor, info] of detailedAnchors) {
                console.log(`  - ${anchor}: ${info.path}`);
            }
            console.log('');
        }

        for (const [anchor, info] of detailedAnchors) {
            const relatedAnchors = new Set();

            // Анализ импортов
            if (info.analysis.imports && info.analysis.imports.length > 0) {
                if (debug) {
                    console.log(`  📁 ${anchor}: анализируем ${info.analysis.imports.length} импортов`);
                }

                for (const importInfo of info.analysis.imports) {
                    // Пробуем разные способы поиска связей
                    let relatedAnchor = null;

                    // 1. Поиск по полному пути
                    const normalizedPath = normalizeImportPath(importInfo.path, info.path);

                    // Пропускаем внешние библиотеки
                    if (normalizedPath === null) {
                        if (debug) {
                            console.log(`    ⏭️  Пропущена внешняя библиотека: ${importInfo.path}`);
                        }
                        continue;
                    }

                    relatedAnchor = findAnchorByPath(normalizedPath);

                    if (relatedAnchor) {
                        if (debug) {
                            console.log(`    ✅ Найдена связь: ${importInfo.path} -> ${relatedAnchor}`);
                        }
                    } else {
                        // 2. Если не найден, пробуем поиск по имени файла
                        const fileName = path.basename(importInfo.path, path.extname(importInfo.path));
                        relatedAnchor = findAnchorByName(fileName);

                        if (relatedAnchor && debug) {
                            console.log(`    ✅ Найдена связь по имени: ${fileName} -> ${relatedAnchor}`);
                        }
                    }

                    // 3. Поиск по экспортируемым именам
                    if (!relatedAnchor && importInfo.names) {
                        for (const name of importInfo.names) {
                            if (name !== 'default' && name !== 'package') {
                                relatedAnchor = findAnchorByExport(name);
                                if (relatedAnchor) {
                                    if (debug) {
                                        console.log(`    ✅ Найдена связь по экспорту: ${name} -> ${relatedAnchor}`);
                                    }
                                    break;
                                }
                            }
                        }
                    }

                    if (relatedAnchor && relatedAnchor !== anchor) {
                        relatedAnchors.add(relatedAnchor);
                    } else if (debug && !relatedAnchor) {
                        console.log(`    ❌ Не найдена связь для: ${importInfo.path} (нормализовано: ${normalizedPath})`);
                    }
                }
            }

            // Анализ комментариев
            if (info.analysis.comments) {
                for (const comment of info.analysis.comments) {
                    for (const mention of comment.fileMentions) {
                        const fileName = mention.replace(/@(see|link|uses)\s+/, '');
                        const relatedAnchor = findAnchorByName(fileName);

                        if (relatedAnchor && relatedAnchor !== anchor) {
                            relatedAnchors.add(relatedAnchor);
                        }
                    }
                }
            }

            // Анализ ссылок на код из документации
            if (info.analysis.codeReferences) {
                const codeRefs = info.analysis.codeReferences;

                if (debug && (codeRefs.files.length > 0 || codeRefs.functions.length > 0 || codeRefs.classes.length > 0)) {
                    console.log(`    📚 Анализируем ссылки на код в ${anchor}:`);
                    console.log(`      - Файлы: ${codeRefs.files.length}`);
                    console.log(`      - Функции: ${codeRefs.functions.length}`);
                    console.log(`      - Классы: ${codeRefs.classes.length}`);
                }

                // Поиск связей по файлам
                for (const fileName of codeRefs.files) {
                    const relatedAnchor = findAnchorByPath(fileName);
                    if (relatedAnchor && relatedAnchor !== anchor) {
                        if (debug) {
                            console.log(`      ✅ Найдена связь по файлу: ${fileName} -> ${relatedAnchor}`);
                        }
                        relatedAnchors.add(relatedAnchor);
                    }
                }

                // Поиск связей по функциям
                for (const funcName of codeRefs.functions) {
                    const relatedAnchor = findAnchorByExport(funcName);
                    if (relatedAnchor && relatedAnchor !== anchor) {
                        if (debug) {
                            console.log(`      ✅ Найдена связь по функции: ${funcName} -> ${relatedAnchor}`);
                        }
                        relatedAnchors.add(relatedAnchor);
                    }
                }

                // Поиск связей по классам/структурам
                for (const className of codeRefs.classes) {
                    const relatedAnchor = findAnchorByExport(className);
                    if (relatedAnchor && relatedAnchor !== anchor) {
                        if (debug) {
                            console.log(`      ✅ Найдена связь по классу: ${className} -> ${relatedAnchor}`);
                        }
                        relatedAnchors.add(relatedAnchor);
                    }
                }
            }

            // Сохраняем связи
            this.anchorGraph.set(anchor, Array.from(relatedAnchors));
            info.analysis.relatedAnchors = Array.from(relatedAnchors);

            if (relatedAnchors.size > 0 && debug) {
                console.log(`  🔗 ${anchor}: найдено ${relatedAnchors.size} связей`);
            }
        }

        console.log(`✅ Граф связей построен для ${this.anchorGraph.size} якорей`);
    }

    /**
     * Поиск связанных якорей для конкретного якоря
     * @param {string} anchor - якорь для поиска связей
     * @param {number} maxDepth - максимальная глубина поиска
     * @returns {Array} - массив связанных якорей
     */
    findRelatedAnchors(anchor, maxDepth = 2) {
        const visited = new Set();
        const related = new Set();

        const traverse = (currentAnchor, depth) => {
            if (depth > maxDepth || visited.has(currentAnchor)) {
                return;
            }

            visited.add(currentAnchor);
            const connections = this.anchorGraph.get(currentAnchor) || [];

            for (const connectedAnchor of connections) {
                if (!visited.has(connectedAnchor)) {
                    related.add(connectedAnchor);
                    traverse(connectedAnchor, depth + 1);
                }
            }
        };

        traverse(anchor, 0);
        return Array.from(related);
    }

    /**
     * Генерация файла с графом связей
     * @param {Map} anchors - коллекция якорей
     * @param {Function} groupAnchorsByArea - функция группировки по областям
     * @param {Function} getAreaName - функция получения имени области
     */
    generateGraphFile(anchors, groupAnchorsByArea, getAreaName) {
        console.log('📊 Создание файла графа связей...');

        const cursorDir = path.join(this.projectRoot, '.cursor');
        const anchorsDir = path.join(cursorDir, 'anchors');

        let content = '# Граф связей между якорями\n\n';
        content += 'Этот файл показывает связи между компонентами проекта.\n\n';

        // Группируем по областям
        const grouped = groupAnchorsByArea();
        const areaNames = {
            'U': 'USER INTERFACE',
            'A': 'API',
            'D': 'DATABASE',
            'S': 'SERVICES',
            'T': 'TESTS',
            'C': 'CONFIG',
            'I': 'INFRASTRUCTURE',
            'L': 'LIBRARIES',
            'M': 'MIDDLEWARE'
        };

        for (const [area, anchorsList] of Object.entries(grouped)) {
            if (anchorsList.length === 0) continue;

            content += `## ${areaNames[area] || area}\n\n`;

            for (const anchor of anchorsList) {
                const info = anchors.get(anchor);
                const connections = this.anchorGraph.get(anchor) || [];

                content += `### ${anchor}: ${info.description}\n`;
                content += `**Файл:** \`${info.path}\`\n\n`;

                if (connections.length > 0) {
                    content += `**Связанные компоненты:**\n`;
                    connections.forEach(relatedAnchor => {
                        const relatedInfo = anchors.get(relatedAnchor);
                        if (relatedInfo) {
                            const shortDescription = this.generateShortDescription(relatedInfo.description);
                            content += `- [${relatedAnchor}](./${relatedAnchor}.md) - ${shortDescription}\n`;
                        }
                    });
                } else {
                    content += `*Прямые связи не найдены*\n`;
                }

                content += '\n';
            }
        }

        // Статистика
        content += '## Статистика связей\n\n';
        let totalConnections = 0;
        let maxConnections = 0;
        let mostConnectedAnchor = '';

        for (const [anchor, connections] of this.anchorGraph) {
            totalConnections += connections.length;
            if (connections.length > maxConnections) {
                maxConnections = connections.length;
                mostConnectedAnchor = anchor;
            }
        }

        content += `- **Всего связей:** ${totalConnections}\n`;
        content += `- **Среднее связей на якорь:** ${(totalConnections / anchors.size).toFixed(1)}\n`;
        content += `- **Наиболее связанный компонент:** ${mostConnectedAnchor} (${maxConnections} связей)\n\n`;

        const filePath = path.join(anchorsDir, '.graph.md');
        fs.writeFileSync(filePath, content);
        console.log('✅ Создан файл графа связей: .cursor/anchors/.graph.md');
    }


    /**
     * Получение графа связей
     * @returns {Map} - граф связей
     */
    getAnchorGraph() {
        return this.anchorGraph;
    }

    /**
     * Генерация короткого описания для связанных якорей
     * @param {string} description - полное описание
     * @returns {string} - короткое описание
     */
    generateShortDescription(description) {
        if (!description) return '';

        // Ограничиваем длину до 80 символов
        if (description.length <= 80) {
            return description;
        }

        // Ищем хорошее место для обрезания (после точки, запятой или пробела)
        let cutPoint = 80;
        for (let i = 80; i >= 60; i--) {
            const char = description[i];
            if (char === '.' || char === ',' || char === ' ') {
                cutPoint = i;
                break;
            }
        }

        return description.substring(0, cutPoint) + '...';
    }
}
