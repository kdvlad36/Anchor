import fs from 'fs';
import path from 'path';

/**
 * FileManager - управление файлами
 * Отвечает за:
 * - Очистка папки anchors
 * - Генерация основного .anchor.md файла
 * - Генерация детальных файлов
 * - Управление содержимым файлов
 * - Работа с файловой системой
 */
export class FileManager {
    constructor(projectRoot) {
        this.projectRoot = projectRoot;
    }

    /**
     * Очистка папки anchors
     */
    clearAnchorsDirectory() {
        const cursorDir = path.join(this.projectRoot, '.cursor');
        const anchorsDir = path.join(cursorDir, 'anchors');

        if (fs.existsSync(anchorsDir)) {
            console.log('🧹 Очистка старых якорей...');

            try {
                // Удаляем все файлы в папке anchors
                const files = fs.readdirSync(anchorsDir);
                let deletedCount = 0;

                files.forEach(file => {
                    const filePath = path.join(anchorsDir, file);
                    if (fs.statSync(filePath).isFile()) {
                        fs.unlinkSync(filePath);
                        deletedCount++;
                    }
                });

                if (deletedCount > 0) {
                    console.log(`✅ Удалено ${deletedCount} старых файлов якорей`);
                } else {
                    console.log('✅ Папка якорей уже пуста');
                }
            } catch (error) {
                console.log(`⚠️  Ошибка при очистке папки якорей: ${error.message}`);
            }
        } else {
            console.log('📁 Папка якорей не существует, создание новой...');
        }
    }

    /**
     * Генерация основного .anchor.md файла
     * @param {Map} anchors - коллекция якорей
     * @param {Object} projectInfo - информация о проекте
     * @param {Function} groupAnchorsByArea - функция группировки по областям
     * @param {Function} generateProjectInfoSection - функция генерации секции проекта
     * @param {string} compactLevel - уровень компактности: 'full', 'compact', 'minimal', 'ultra-minimal'
     * @param {Object} graphManager - менеджер графа для получения статистики связей
     */
    generateAnchorsFile(anchors, projectInfo, groupAnchorsByArea, generateProjectInfoSection, compactLevel = 'compact', graphManager = null) {
        console.log(`📝 Генерация файла якорей (${compactLevel.toUpperCase()})...`);

        const grouped = groupAnchorsByArea();

        let content = '';

        if (compactLevel === 'ultra-minimal') {
            // Ultra-minimal: максимально компактная версия - все в одну строку
            const totalAnchors = anchors.size;

            // Все якоря с очень короткими описаниями
            const allAnchors = [];
            for (const [area, anchorsList] of Object.entries(grouped)) {
                if (anchorsList.length === 0) continue;
                for (const anchor of anchorsList) {
                    const info = anchors.get(anchor);
                    const ultraDescription = this.generateUltraMinimalDescription(info.description, info.path);
                    allAnchors.push(`${anchor}: "${ultraDescription}"`);
                }
            }

            // Все в одну строку
            content = `# ${projectInfo.name} [${compactLevel.toUpperCase()}] | ${totalAnchors} components | ${allAnchors.join(' | ')}\n`;

        } else {
            // Обычная генерация для других уровней
            content = '# Project Anchors Map\n';
            content += `# Generated automatically for ${projectInfo.name}\n`;
            content += `# Project Type: ${projectInfo.type.toUpperCase()}\n`;
            content += `# Generated: ${new Date().toISOString()}\n`;
            content += `# Compact Level: ${compactLevel.toUpperCase()}\n\n`;

            // Добавляем информацию о проекте (только для compact и full)
            if (compactLevel !== 'minimal') {
                content += generateProjectInfoSection(projectInfo);
            }

            const areaNames = {
                'U': 'UI',
                'A': 'API',
                'D': 'DB',
                'S': 'SERVICES',
                'T': 'TESTS',
                'C': 'CONFIG',
                'I': 'INFRA',
                'L': 'LIBS',
                'M': 'MIDDLEWARE'
            };

            content += '# === ANCHORS ===\n\n';

            for (const [area, anchorsList] of Object.entries(grouped)) {
                if (anchorsList.length === 0) continue;

                // Заголовок области в зависимости от уровня компактности
                if (compactLevel === 'minimal') {
                    content += `${area}:\n`;
                } else {
                    content += `# === ${areaNames[area] || area} ===\n`;
                    content += `${area}:\n`;
                }

                for (const anchor of anchorsList) {
                    const info = anchors.get(anchor);
                    // Описание в зависимости от уровня компактности
                    let description;
                    if (compactLevel === 'minimal') {
                        description = this.generateMinimalDescription(info.description, info.path);
                    } else if (compactLevel === 'compact') {
                        description = this.generateCompactDescription(info.description, info.path);
                    } else {
                        description = info.description;
                    }
                    content += `  ${anchor}: "${description}"\n`;
                }
                content += '\n';
            }
        }

        // Создаем директорию .cursor/anchors если её нет
        const cursorDir = path.join(this.projectRoot, '.cursor');
        const anchorsDir = path.join(cursorDir, 'anchors');

        if (!fs.existsSync(cursorDir)) {
            fs.mkdirSync(cursorDir, { recursive: true });
        }

        if (!fs.existsSync(anchorsDir)) {
            fs.mkdirSync(anchorsDir, { recursive: true });
        }

        // Записываем новый файл
        const anchorsFilePath = path.join(anchorsDir, '.anchor.md');
        fs.writeFileSync(anchorsFilePath, content);
        console.log('✅ Создан файл .cursor/anchors/.anchor.md');
    }

    /**
     * Генерация детальных файлов
     * @param {Map} detailedAnchors - детальная коллекция якорей
     * @param {Function} generateDetailedContent - функция генерации содержимого
     * @param {Function} generateGraphFile - функция генерации файла графа
     */
    generateDetailedFiles(detailedAnchors, generateDetailedContent, generateGraphFile) {
        console.log('📋 Создание детальных файлов...');

        // Создаем директорию .cursor/anchors если её нет
        const cursorDir = path.join(this.projectRoot, '.cursor');
        const anchorsDir = path.join(cursorDir, 'anchors');

        if (!fs.existsSync(cursorDir)) {
            fs.mkdirSync(cursorDir, { recursive: true });
        }

        if (!fs.existsSync(anchorsDir)) {
            fs.mkdirSync(anchorsDir, { recursive: true });
        }

        for (const [anchor, info] of detailedAnchors) {
            const content = generateDetailedContent(anchor, info);
            const filePath = path.join(anchorsDir, `${anchor}.md`);
            fs.writeFileSync(filePath, content);
        }

        // Генерируем файл с графом связей
        generateGraphFile();

        console.log(`✅ Создано ${detailedAnchors.size} детальных файлов в .cursor/anchors/`);
    }

    /**
     * Генерация детального содержимого файла
     * @param {string} anchor - якорь
     * @param {Object} info - информация о якоре
     * @param {Function} getAreaName - функция получения имени области
     * @param {Function} getTypeName - функция получения имени типа
     * @param {Function} findRelatedAnchors - функция поиска связанных якорей
     * @param {Map} anchors - коллекция якорей
     * @param {Function} generateLanguageSpecificContent - функция генерации языково-специфичного содержимого
     * @returns {string} - содержимое файла
     */
    generateDetailedContent(anchor, info, getAreaName, getTypeName, findRelatedAnchors, anchors, generateLanguageSpecificContent) {
        let content = `# ${anchor}: ${path.basename(info.path)}\n\n`;
        content += `**Расположение:** \`${info.path}\`\n`;
        content += `**Язык:** ${info.projectType}\n`;
        content += `**Область:** ${getAreaName(info.area)}\n`;
        content += `**Тип:** ${getTypeName(info.type)}\n\n`;

        const analysis = info.analysis;

        // Генерируем языково-специфичное содержимое
        const languageContent = generateLanguageSpecificContent(anchor, info, analysis);
        if (languageContent) {
            content += languageContent;
        }

        // Общие зависимости (импорты)
        if (analysis.imports && analysis.imports.length > 0) {
            content += `## Зависимости:\n`;
            analysis.imports.slice(0, 10).forEach(imp => {
                if (typeof imp === 'string') {
                    content += `- ${imp}\n`;
                } else {
                    content += `- ${imp.path} (${imp.names.join(', ')})\n`;
                }
            });
            if (analysis.imports.length > 10) {
                content += `- ... и ещё ${analysis.imports.length - 10}\n`;
            }
            content += '\n';
        }

        // Для документации выводим специальную информацию
        if (info.type === 'DOC') {
            // Для README файлов копируем весь контент
            if (path.basename(info.path).toLowerCase().startsWith('readme')) {
                try {
                    const readmeContent = fs.readFileSync(info.fullPath, 'utf8');
                    content += `## Содержимое:\n\n${readmeContent}\n\n`;
                } catch (error) {
                    content += `## Содержимое:\n\n*Ошибка чтения файла: ${error.message}*\n\n`;
                }
            } else {
                // Для других документов показываем секции
                if (analysis.sections && analysis.sections.length > 0) {
                    content += `## Секции документации:\n`;
                    analysis.sections.forEach(section => {
                        content += `- ${section}\n`;
                    });
                    content += '\n';
                }
            }

            if (analysis.links && analysis.links.length > 0) {
                content += `## Ссылки:\n`;
                analysis.links.slice(0, 10).forEach(link => {
                    content += `- [${link.text}](${link.url})\n`;
                });
                if (analysis.links.length > 10) {
                    content += `- ... и ещё ${analysis.links.length - 10} ссылок\n`;
                }
                content += '\n';
            }

            if (analysis.codeBlocks && analysis.codeBlocks.length > 0) {
                content += `## Блоки кода:\n`;
                const languages = [...new Set(analysis.codeBlocks.map(block => block.language))];
                content += `**Языки:** ${languages.join(', ')}\n`;
                content += `**Количество блоков:** ${analysis.codeBlocks.length}\n\n`;
            }

            if (analysis.images && analysis.images.length > 0) {
                content += `## Изображения:\n`;
                analysis.images.forEach(img => {
                    content += `- ${img.alt || 'Изображение'}: ${img.src}\n`;
                });
                content += '\n';
            }

            if (analysis.codeReferences) {
                const refs = analysis.codeReferences;
                if (refs.files.length > 0 || refs.functions.length > 0 || refs.classes.length > 0 || refs.packages.length > 0) {
                    content += `## Ссылки на код:\n`;

                    if (refs.files.length > 0) {
                        content += `**Файлы:**\n`;
                        refs.files.slice(0, 10).forEach(file => {
                            content += `- \`${file}\`\n`;
                        });
                        if (refs.files.length > 10) {
                            content += `- ... и ещё ${refs.files.length - 10} файлов\n`;
                        }
                        content += '\n';
                    }

                    if (refs.functions.length > 0) {
                        content += `**Функции:**\n`;
                        refs.functions.slice(0, 10).forEach(func => {
                            content += `- \`${func}()\`\n`;
                        });
                        if (refs.functions.length > 10) {
                            content += `- ... и ещё ${refs.functions.length - 10} функций\n`;
                        }
                        content += '\n';
                    }

                    if (refs.classes.length > 0) {
                        content += `**Классы/Структуры:**\n`;
                        refs.classes.slice(0, 10).forEach(cls => {
                            content += `- \`${cls}\`\n`;
                        });
                        if (refs.classes.length > 10) {
                            content += `- ... и ещё ${refs.classes.length - 10} классов\n`;
                        }
                        content += '\n';
                    }

                    if (refs.packages.length > 0) {
                        content += `**Пакеты/Модули:**\n`;
                        refs.packages.slice(0, 10).forEach(pkg => {
                            content += `- \`${pkg}\`\n`;
                        });
                        if (refs.packages.length > 10) {
                            content += `- ... и ещё ${refs.packages.length - 10} пакетов\n`;
                        }
                        content += '\n';
                    }
                }
            }
        }

        // Добавляем связи (только прямые, без дублирования)
        const directRelated = analysis.relatedAnchors || [];
        const allRelated = findRelatedAnchors(anchor, 2);

        // Убираем дублирование - показываем только уникальные связи
        const uniqueRelated = [...new Set([...directRelated, ...allRelated])];

        if (uniqueRelated.length > 0) {
            content += `## Связанные якоря:\n`;
            uniqueRelated.slice(0, 10).forEach(relatedAnchor => {
                const relatedInfo = anchors.get(relatedAnchor);
                if (relatedInfo) {
                    const shortDescription = this.generateShortDescription(relatedInfo.description);
                    content += `- [${relatedAnchor}](./${relatedAnchor}.md) - ${shortDescription}\n`;
                }
            });
            if (uniqueRelated.length > 10) {
                content += `- ... и ещё ${uniqueRelated.length - 10} связанных компонентов\n`;
            }
        } else {
            content += `## Связанные якоря:\n`;
            content += `*Прямые связи не найдены*\n`;
        }

        content += '\n';

        return content;
    }

    /**
     * Генерация ultra-minimal описания для якорей
     * @param {string} description - полное описание
     * @param {string} filePath - путь к файлу
     * @returns {string} - ultra-minimal описание
     */
    generateUltraMinimalDescription(description, filePath) {
        if (!description) return '';

        // Извлекаем только ключевые слова, убираем все лишнее
        let ultra = description
            .replace(/\s*Отвечает за:\s*/g, '')
            .replace(/\s*-\s*/g, ' ')
            .replace(/\s+/g, ' ')
            .replace(/\b(класс|функция|метод|компонент|модуль|сервис|менеджер|генератор|анализатор|извлечение|генерация|анализ|управление|работа|создание|обработка|координация|специфичная|логика|для|проектов|файлов|документации|статистики|связей|якорей|якорь|якоря|js|ts|go|golang|javascript|typescript)\b/gi, '')
            .replace(/\s+/g, ' ')
            .trim();

        // Ограничиваем длину до 15 символов
        if (ultra.length <= 15) {
            return ultra;
        }

        // Ищем хорошее место для обрезания
        let cutPoint = 15;
        for (let i = 15; i >= 10; i--) {
            const char = ultra[i];
            if (char === '.' || char === ',' || char === ' ') {
                cutPoint = i;
                break;
            }
        }

        return ultra.substring(0, cutPoint) + '...';
    }

    /**
     * Генерация минимального описания для якорей
     * @param {string} description - полное описание
     * @param {string} filePath - путь к файлу
     * @returns {string} - минимальное описание
     */
    generateMinimalDescription(description, filePath) {
        if (!description) return '';

        // Извлекаем только ключевые слова
        let minimal = description
            .replace(/\s*Отвечает за:\s*/g, '')
            .replace(/\s*-\s*/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        // Ограничиваем длину до 60 символов
        if (minimal.length <= 60) {
            return minimal;
        }

        // Ищем хорошее место для обрезания
        let cutPoint = 60;
        for (let i = 60; i >= 40; i--) {
            const char = minimal[i];
            if (char === '.' || char === ',' || char === ' ') {
                cutPoint = i;
                break;
            }
        }

        return minimal.substring(0, cutPoint) + '...';
    }

    /**
     * Генерация компактного описания для якорей
     * @param {string} description - полное описание
     * @param {string} filePath - путь к файлу
     * @returns {string} - компактное описание
     */
    generateCompactDescription(description, filePath) {
        if (!description) return '';

        // Убираем лишние слова и фразы
        let compact = description
            .replace(/\s*Отвечает за:\s*/g, '')
            .replace(/\s*-\s*/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        // Ограничиваем длину до 120 символов
        if (compact.length <= 120) {
            return compact;
        }

        // Ищем хорошее место для обрезания
        let cutPoint = 120;
        for (let i = 120; i >= 100; i--) {
            const char = compact[i];
            if (char === '.' || char === ',' || char === ' ') {
                cutPoint = i;
                break;
            }
        }

        return compact.substring(0, cutPoint) + '...';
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
