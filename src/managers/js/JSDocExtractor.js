import fs from 'fs';

/**
 * JSDocExtractor - извлечение документации из JS/TS файлов
 * Отвечает за:
 * - Извлечение JSDoc комментариев
 * - Извлечение обычных комментариев
 * - Парсинг параметров и возвращаемых значений
 */
export class JSDocExtractor {
    /**
     * Извлечение JSDoc комментариев с правильной привязкой к классам и методам
     * @param {string} content - содержимое файла
     * @returns {Array} - массив JSDoc комментариев
     */
    extractJSDoc(content) {
        const jsdocComments = [];
        const jsdocRegex = /\/\*\*([\s\S]*?)\*\//g;
        let match;

        while ((match = jsdocRegex.exec(content)) !== null) {
            const commentContent = match[1];
            const after = content.slice(match.index + match[0].length);
            const lines = commentContent.split('\n').map(line => line.replace(/^\s*\*\s?/, '').trim());

            const jsdoc = {
                description: '',
                params: [],
                returns: null,
                functionName: null,
                kind: 'function',
                className: null // Добавляем поле для привязки к классу
            };

            const descriptionLines = [];
            let currentTag = null;

            for (const line of lines) {
                if (line.startsWith('@')) {
                    currentTag = line;
                    const tagMatch = line.match(/^@(\w+)\s*(.*)/);
                    if (!tagMatch) continue;
                    const tagName = tagMatch[1];
                    const tagValue = tagMatch[2];

                    if (tagName === 'param') {
                        const m = tagValue.match(/{([^}]+)}\s+([\w\.]+)\s*(?:-\s*)?(.*)/);
                        if (m) jsdoc.params.push({ type: m[1], name: m[2], description: m[3] || '' });
                    } else if (tagName === 'returns' || tagName === 'return') {
                        // Более гибкий парсинг @returns - обрабатываем как с описанием, так и без
                        const m = tagValue.match(/{([^}]+)}(?:\s*-?\s*(.*))??/);
                        if (m) jsdoc.returns = { type: m[1], description: m[2] || '' };
                    } else if (tagName === 'description') {
                        descriptionLines.push(tagValue);
                    }
                } else if (line) {
                    if (currentTag && currentTag.startsWith('@description')) {
                        descriptionLines[descriptionLines.length - 1] += ' ' + line;
                    } else {
                        descriptionLines.push(line);
                    }
                }
            }
            jsdoc.description = descriptionLines.join(' ').trim().replace(/\s+/g, ' ');

            const afterTrim = after.trimStart();
            let m;

            // ВАЖНО: Сначала ищем методы и функции, потом классы!
            // Это необходимо, чтобы JSDoc перед методом не привязался к следующему классу

            if ((m = afterTrim.match(/^(?:\s*\n\s*)*(?:static\s+|async\s+|get\s+|set\s+)*([\w\d_$]+)\s*\([^)]*\)\s*\{/m))) {
                // Методы с модификаторами
                jsdoc.functionName = m[1];
                jsdoc.kind = 'method';
                // Для методов определяем содержащий класс на основе позиции метода
                const methodPosition = match.index + match[0].length + after.indexOf(m[0]);
                jsdoc.className = this.findContainingClass(content, methodPosition);
            } else if ((m = afterTrim.match(/^(?:\s*\n\s*)*([\w\d_$]+)\s*\([^)]*\)\s*\{/m))) {
                // Ищем методы без модификаторов (внутри класса)
                jsdoc.functionName = m[1];
                jsdoc.kind = 'method';
                // Для методов определяем содержащий класс на основе позиции метода
                const methodPosition = match.index + match[0].length + after.indexOf(m[0]);
                jsdoc.className = this.findContainingClass(content, methodPosition);
            } else if ((m = afterTrim.match(/^(?:\s*\n\s*)*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+(\w+)/m))) {
                jsdoc.functionName = m[1];
                jsdoc.kind = 'function';
                // Для функций определяем содержащий класс на основе позиции после JSDoc
                const methodPosition = match.index + match[0].length + after.indexOf(m[0]);
                jsdoc.className = this.findContainingClass(content, methodPosition);
            } else if ((m = afterTrim.match(/^(?:\s*\n\s*)*(?:export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?function/m))) {
                jsdoc.functionName = m[1];
                jsdoc.kind = 'function';
                // Для функций определяем содержащий класс на основе позиции после JSDoc
                const methodPosition = match.index + match[0].length + after.indexOf(m[0]);
                jsdoc.className = this.findContainingClass(content, methodPosition);
            } else if ((m = afterTrim.match(/^(?:\s*\n\s*)*(?:export\s+)?(?:default\s+)?class\s+(\w+)/m))) {
                // Классы проверяем в последнюю очередь
                jsdoc.functionName = m[1];
                jsdoc.kind = 'class';
                jsdoc.className = m[1];
            }

            // Сохраняем JSDoc даже если не удалось точно привязать к функции
            // Это поможет в статистике и может быть полезно для поиска
            jsdocComments.push(jsdoc);
        }
        return jsdocComments;
    }

    /**
     * Извлечение обычных комментариев с привязкой к классам и методам
     * @param {string} content - содержимое файла
     * @returns {Array} - массив обычных комментариев
     */
    extractRegularComments(content) {
        const regularComments = [];
        const commentRegex = /\/\/\s*(.+)/g;
        let match;

        while ((match = commentRegex.exec(content)) !== null) {
            const commentText = match[1].trim();
            const after = content.slice(match.index + match[0].length);
            const afterTrim = after.trimStart();

            const comment = {
                description: commentText,
                functionName: null,
                kind: 'comment',
                className: null
            };

            // Определяем контекст: находим класс, который содержит этот комментарий
            const lastClass = this.findContainingClass(content, match.index);

            let m;

            // Ограничиваем поиск - комментарий должен быть близко к элементу (максимум 2 строки)
            const limitedAfter = after.split('\n').slice(0, 3).join('\n');
            const limitedAfterTrim = limitedAfter.trimStart();

            // Ищем класс, только если комментарий находится непосредственно перед ним
            if ((m = limitedAfterTrim.match(/^(?:\s*\n\s*)*(?:export\s+)?(?:default\s+)?class\s+(\w+)/m))) {
                comment.functionName = m[1];
                comment.kind = 'class';
                comment.className = m[1];
            } else if ((m = limitedAfterTrim.match(/^(?:\s*\n\s*)*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+(\w+)/m))) {
                comment.functionName = m[1];
                comment.kind = 'function';
                comment.className = lastClass;
            } else if ((m = limitedAfterTrim.match(/^(?:\s*\n\s*)*(?:export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?function/m))) {
                comment.functionName = m[1];
                comment.kind = 'function';
                comment.className = lastClass;
            } else if ((m = limitedAfterTrim.match(/^(?:\s*\n\s*)*(?:static\s+|async\s+|get\s+|set\s+)*([\w\d_$]+)\s*\([^)]*\)\s*\{/m))) {
                comment.functionName = m[1];
                comment.kind = 'method';
                comment.className = lastClass;
            } else if ((m = limitedAfterTrim.match(/^(?:\s*\n\s*)*([\w\d_$]+)\s*\([^)]*\)\s*\{/m))) {
                // Ищем методы без модификаторов (внутри класса)
                comment.functionName = m[1];
                comment.kind = 'method';
                comment.className = lastClass;
            }

            regularComments.push(comment);
        }
        return regularComments;
    }

    /**
     * Найти класс, который содержит указанную позицию в коде
     * @param {string} content - содержимое файла
     * @param {number} position - позиция в файле
     * @returns {string|null} - имя класса или null
     */
    findContainingClass(content, position) {
        const classMatches = [...content.matchAll(/(?:export\s+)?(?:default\s+)?class\s+(\w+)/g)];

        for (let i = classMatches.length - 1; i >= 0; i--) {
            const classMatch = classMatches[i];
            const classStart = classMatch.index;
            const braceStart = content.indexOf('{', classStart);

            if (braceStart !== -1 && position > classStart) {
                // Находим конец класса
                let depth = 0;
                let classEnd = braceStart;
                for (let j = braceStart; j < content.length; j++) {
                    const char = content[j];
                    if (char === '{') depth++;
                    else if (char === '}') {
                        depth--;
                        if (depth === 0) {
                            classEnd = j;
                            break;
                        }
                    }
                }

                // Если позиция находится внутри этого класса
                if (position < classEnd) {
                    return classMatch[1];
                }
            }
        }

        return null;
    }

    /**
     * Обогащение анализа JSDoc комментариями
     * @param {Object} analysis - анализ файла
     * @param {string} content - содержимое файла
     * @returns {Object} - обогащенный анализ
     */
    enrichAnalysisWithJSDoc(analysis, content) {
        // Извлекаем JSDoc
        analysis.jsdoc = this.extractJSDoc(content);

        // Извлекаем обычные комментарии
        const regularComments = this.extractRegularComments(content);

        // Заполняем карты описаний на основе JSDoc
        if (analysis.jsdoc && analysis.jsdoc.length > 0) {
            analysis.jsdoc.forEach(j => {
                if (!j) return;
                if (j.functionName) {
                    if (j.kind === 'class') {
                        analysis.jsClassNameToDesc = analysis.jsClassNameToDesc || {};
                        analysis.jsClassNameToDesc[j.functionName] = j.description || '';
                    } else {
                        analysis.jsNameToDesc = analysis.jsNameToDesc || {};
                        // Для методов сохраняем описание с учетом класса, чтобы избежать конфликтов
                        const key = j.className ? `${j.className}.${j.functionName}` : j.functionName;
                        analysis.jsNameToDesc[key] = j.description || '';
                    }
                }
            });
        }

        // Заполняем карты описаний на основе обычных комментариев
        if (regularComments && regularComments.length > 0) {
            regularComments.forEach(c => {
                if (!c) return;
                if (c.functionName) {
                    if (c.kind === 'class') {
                        analysis.jsClassNameToDesc = analysis.jsClassNameToDesc || {};
                        analysis.jsClassNameToDesc[c.functionName] = c.description || '';
                    } else {
                        analysis.jsNameToDesc = analysis.jsNameToDesc || {};
                        // Для методов сохраняем описание с учетом класса, чтобы избежать конфликтов
                        const key = c.className ? `${c.className}.${c.functionName}` : c.functionName;
                        analysis.jsNameToDesc[key] = c.description || '';
                    }
                }
            });
        }

        return analysis;
    }
}
