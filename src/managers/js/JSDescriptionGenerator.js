import fs from 'fs';

/**
 * JSDescriptionGenerator - генерация описаний для JS/TS компонентов
 * Отвечает за:
 * - Генерация описаний компонентов
 * - Форматирование вывода
 * - Языково-специфичное содержимое
 */
export class JSDescriptionGenerator {
    constructor(fileAnalyzer) {
        this.fileAnalyzer = fileAnalyzer;
    }

    /**
     * Генерация описания для JS/TS
     * @param {string} fileName - имя файла
     * @param {Object} analysis - анализ файла
     * @param {string} projectType - тип проекта
     * @returns {string} - описание
     */
    generateDescription(fileName, analysis, projectType) {
        let description = `${fileName}`;
        const parts = [];

        // Добавляем описание из JSDoc, если есть
        let docDescription = '';
        if (analysis.jsdoc && analysis.jsdoc.length > 0) {
            docDescription = analysis.jsdoc[0].description;
        }

        if (projectType === 'javascript') {
            // Полный список: все функции и методы с краткими описаниями
            const getDesc = (name) => {
                const d = (analysis.jsNameToDesc && analysis.jsNameToDesc[name]) || '';
                const clean = (typeof d === 'string' && d.startsWith(name)) ? d.slice(name.length).trim() : d;
                return clean ? `${name} — ${clean}` : name;
            };
            if (analysis.classes && analysis.classes.length > 0) {
                parts.push(`классы: ${analysis.classes.join(', ')}`);
            }
            if (analysis.functions && analysis.functions.length > 0) {
                parts.push(`функции: ${analysis.functions.map(getDesc).join('; ')}`);
            }
            if (analysis.methods && analysis.methods.length > 0) {
                parts.push(`методы: ${analysis.methods.map(getDesc).join('; ')}`);
            }
        } else {
            if (analysis.classes && analysis.classes.length > 0) {
                parts.push(`классы: ${analysis.classes.slice(0, 3).join(', ')}`);
            }
            if (analysis.functions && analysis.functions.length > 0) {
                parts.push(`функции: ${analysis.functions.slice(0, 3).join(', ')}`);
            }
            if (analysis.methods && analysis.methods.length > 0) {
                parts.push(`методы: ${analysis.methods.slice(0, 3).join(', ')}`);
            }
        }

        if (parts.length > 0) {
            description += ` - ${parts.join(' - ')}`;
        }

        // Добавляем описание из документации
        if (docDescription) {
            description += ` - ${docDescription}`;
        }

        return description;
    }

    /**
     * Генерация языково-специфичного содержимого для JS/TS
     * @param {string} anchor - якорь
     * @param {Object} info - информация о якоре
     * @param {Object} analysis - анализ файла
     * @returns {string} - языково-специфичное содержимое
     */
    generateLanguageSpecificContent(anchor, info, analysis) {
        let content = '';

        if (info.projectType === 'javascript') {
            content = this.generateJavaScriptContent(info, analysis);
        } else if (info.projectType === 'typescript') {
            content = this.generateTypeScriptContent(info, analysis);
        }

        return content;
    }

    /**
     * Генерация содержимого для JavaScript
     * @param {Object} info - информация о якоре
     * @param {Object} analysis - анализ файла
     * @returns {string} - содержимое
     */
    generateJavaScriptContent(info, analysis) {
        let content = '';

        // JS: детальное форматирование в указанном стиле
        const nameToJsdoc = new Map();
        const classToJsdoc = new Map();
        const methodToJsdoc = new Map();
        const regularCommentToMethod = new Map();

        if (analysis.jsdoc && analysis.jsdoc.length > 0) {
            analysis.jsdoc.forEach(j => {
                if (j.functionName) {
                    nameToJsdoc.set(j.functionName, j);

                    // Группируем JSDoc по типам
                    if (j.kind === 'class') {
                        classToJsdoc.set(j.functionName, j);
                    } else if (j.kind === 'method' && j.className) {
                        methodToJsdoc.set(`${j.className}.${j.functionName}`, j);
                    }
                }
            });
        }

        // Также обрабатываем обычные комментарии
        const fileContent = fs.readFileSync(info.fullPath, 'utf8');
        const regularComments = this.extractRegularComments(fileContent);
        if (regularComments && regularComments.length > 0) {
            regularComments.forEach(c => {
                if (c.functionName && c.kind === 'method' && c.className) {
                    regularCommentToMethod.set(`${c.className}.${c.functionName}`, c);
                }
            });
        }

        const nameToDesc = analysis.jsNameToDesc || {};

        // Получаем детальную информацию о классах и их методах
        const classMethodMap = this.fileAnalyzer.extractClassMethodMapping(info.fullPath, analysis);

        // Классы с их методами
        if (analysis.classes && analysis.classes.length > 0) {
            analysis.classes.forEach(cls => {
                const jd = classToJsdoc.get(cls);
                const classDesc = (jd && jd.description) ? jd.description : (analysis.jsClassNameToDesc && analysis.jsClassNameToDesc[cls]) || '';
                content += `- [CLASS] ${cls}\n`;
                if (classDesc && typeof classDesc === 'string') {
                    content += `  > ${classDesc.replace(/\n/g, ' ').trim()}\n`;
                }
                content += '\n';

                // Добавляем методы этого класса
                const classMethods = classMethodMap.get(cls) || [];
                if (classMethods.length > 0) {
                    classMethods.forEach(method => {
                        const methodKey = `${cls}.${method}`;
                        const jd = methodToJsdoc.get(methodKey);
                        const regularComment = regularCommentToMethod.get(methodKey);

                        // Ищем описание метода в контексте класса
                        let desc = '';
                        if (jd && jd.description) {
                            desc = jd.description;
                        } else if (regularComment && regularComment.description) {
                            desc = regularComment.description;
                        } else {
                            // Ищем в общих описаниях с учетом класса
                            const methodKey = `${cls}.${method}`;
                            desc = nameToDesc[methodKey] || nameToDesc[method] || '';
                        }
                        const cleanDesc = (typeof desc === 'string' && desc.startsWith(method)) ? desc.slice(method.length).trim() : desc;
                        content += `  - [METHOD] ${method}\n`;
                        if (cleanDesc && typeof cleanDesc === 'string') {
                            content += `    > ${cleanDesc.split('\n').map(line => line.trim()).join(' / ')}\n`;
                        }
                        if (jd && jd.params && jd.params.length > 0) {
                            jd.params.forEach(p => {
                                content += `     * @param {${p.type}} ${p.name} - ${p.description}\n`;
                            });
                        }
                        if (jd && jd.returns) {
                            content += `     * @returns {${jd.returns.type}} ${jd.returns.description}\n`;
                        }
                    });
                    content += '\n';
                }
            });
        }

        // Функции (не методы классов)
        if (analysis.functions && analysis.functions.length > 0) {
            analysis.functions.forEach(fn => {
                const jd = nameToJsdoc.get(fn);
                const desc = (jd && jd.description) || nameToDesc[fn] || '';
                const cleanDesc = (typeof desc === 'string' && desc.startsWith(fn)) ? desc.slice(fn.length).trim() : desc;
                content += `- [FUNCTION] ${fn}\n`;
                if (cleanDesc && typeof cleanDesc === 'string') {
                    content += cleanDesc.split('\n').map(line => `  > ${line}`).join('\n') + '\n';
                }
                if (jd && jd.params && jd.params.length > 0) {
                    jd.params.forEach(p => {
                        content += `   * @param {${p.type}} ${p.name} - ${p.description}\n`;
                    });
                }
                if (jd && jd.returns) {
                    content += `   * @returns {${jd.returns.type}} ${jd.returns.description}\n`;
                }
            });
            content += '\n';
        }

        // Fallback: если ничего не извлечено, попробуем быстро распарсить класс и методы напрямую
        if (!content && info.fullPath && fs.existsSync(info.fullPath)) {
            content = this.generateFallbackContent(info.fullPath);
        }

        return content;
    }

    /**
     * Генерация содержимого для TypeScript
     * @param {Object} info - информация о якоре
     * @param {Object} analysis - анализ файла
     * @returns {string} - содержимое
     */
    generateTypeScriptContent(info, analysis) {
        let content = '';

        // TypeScript: аналогичный формат для функций и методов
        const nameToJsdoc = new Map();
        const classToJsdoc = new Map();
        const methodToJsdoc = new Map();
        const regularCommentToMethod = new Map();

        if (analysis.jsdoc && analysis.jsdoc.length > 0) {
            analysis.jsdoc.forEach(j => {
                if (j.functionName) {
                    nameToJsdoc.set(j.functionName, j);

                    // Группируем JSDoc по типам
                    if (j.kind === 'class') {
                        classToJsdoc.set(j.functionName, j);
                    } else if (j.kind === 'method' && j.className) {
                        methodToJsdoc.set(`${j.className}.${j.functionName}`, j);
                    }
                }
            });
        }

        // Также обрабатываем обычные комментарии
        const fileContent = fs.readFileSync(info.fullPath, 'utf8');
        const regularComments = this.extractRegularComments(fileContent);
        if (regularComments && regularComments.length > 0) {
            regularComments.forEach(c => {
                if (c.functionName && c.kind === 'method' && c.className) {
                    regularCommentToMethod.set(`${c.className}.${c.functionName}`, c);
                }
            });
        }

        const nameToDesc = analysis.jsNameToDesc || {};

        // Получаем детальную информацию о классах и их методах
        const classMethodMap = this.fileAnalyzer.extractClassMethodMapping(info.fullPath, analysis);

        // Классы с их методами
        if (analysis.classes && analysis.classes.length > 0) {
            analysis.classes.forEach(cls => {
                const jd = classToJsdoc.get(cls);
                const classDesc = (jd && jd.description) ? jd.description : (analysis.jsClassNameToDesc && analysis.jsClassNameToDesc[cls]) || '';
                content += `- [CLASS] ${cls}\n`;
                if (classDesc && typeof classDesc === 'string') {
                    content += `  > ${classDesc.replace(/\n/g, ' ').trim()}\n`;
                }
                content += '\n';

                // Добавляем методы этого класса
                const classMethods = classMethodMap.get(cls) || [];
                if (classMethods.length > 0) {
                    classMethods.forEach(method => {
                        const methodKey = `${cls}.${method}`;
                        const jd = methodToJsdoc.get(methodKey);
                        const regularComment = regularCommentToMethod.get(methodKey);

                        // Ищем описание метода в контексте класса
                        let desc = '';
                        if (jd && jd.description) {
                            desc = jd.description;
                        } else if (regularComment && regularComment.description) {
                            desc = regularComment.description;
                        } else {
                            // Ищем в общих описаниях с учетом класса
                            const methodKey = `${cls}.${method}`;
                            desc = nameToDesc[methodKey] || nameToDesc[method] || '';
                        }
                        const cleanDesc = (typeof desc === 'string' && desc.startsWith(method)) ? desc.slice(method.length).trim() : desc;
                        content += `  - [METHOD] ${method}\n`;
                        if (cleanDesc && typeof cleanDesc === 'string') {
                            content += `    > ${cleanDesc.split('\n').map(line => line.trim()).join(' / ')}\n`;
                        }
                        if (jd && jd.params && jd.params.length > 0) {
                            jd.params.forEach(p => {
                                content += `     * @param {${p.type}} ${p.name} - ${p.description}\n`;
                            });
                        }
                        if (jd && jd.returns) {
                            content += `     * @returns {${jd.returns.type}} ${jd.returns.description}\n`;
                        }
                    });
                    content += '\n';
                }
            });
        }

        // Функции (не методы классов)
        if (analysis.functions && analysis.functions.length > 0) {
            analysis.functions.forEach(fn => {
                const jd = nameToJsdoc.get(fn);
                const desc = (jd && jd.description) || nameToDesc[fn] || '';
                const cleanDesc = (typeof desc === 'string' && desc.startsWith(fn)) ? desc.slice(fn.length).trim() : desc;
                content += `- [FUNCTION] ${fn}\n`;
                if (cleanDesc && typeof cleanDesc === 'string') {
                    content += cleanDesc.split('\n').map(line => `  > ${line}`).join('\n') + '\n';
                }
                if (jd && jd.params && jd.params.length > 0) {
                    jd.params.forEach(p => {
                        content += `   * @param {${p.type}} ${p.name} - ${p.description}\n`;
                    });
                }
                if (jd && jd.returns) {
                    content += `   * @returns {${jd.returns.type}} ${jd.returns.description}\n`;
                }
            });
            content += '\n';
        }

        // TypeScript специфичные элементы
        if (analysis.interfaces && analysis.interfaces.length > 0) {
            content += `## Интерфейсы:\n`;
            analysis.interfaces.forEach(intf => { content += `- ${intf}\n`; });
            content += '\n';
        }
        if (analysis.types && analysis.types.length > 0) {
            content += `## Типы:\n`;
            analysis.types.forEach(t => { content += `- ${t}\n`; });
            content += '\n';
        }
        if (analysis.enums && analysis.enums.length > 0) {
            content += `## Перечисления (Enums):\n`;
            analysis.enums.forEach(e => { content += `- ${e}\n`; });
            content += '\n';
        }
        if (analysis.decorators && analysis.decorators.length > 0) {
            content += `## Декораторы:\n`;
            analysis.decorators.forEach(d => { content += `- @${d}\n`; });
            content += '\n';
        }

        return content;
    }

    /**
     * Генерация fallback содержимого
     * @param {string} filePath - путь к файлу
     * @returns {string} - содержимое
     */
    generateFallbackContent(filePath) {
        let content = '';
        try {
            const fileContent = fs.readFileSync(filePath, 'utf8');
            const classMatch = fileContent.match(/(?:export\s+)?(?:default\s+)?class\s+(\w+)/);
            if (classMatch) {
                const className = classMatch[1];
                content += `- [CLASS] ${className}\n\n`;
                // Попытка вытащить блок класса и методы
                const classStart = fileContent.indexOf(classMatch[0]);
                const braceStart = fileContent.indexOf('{', classStart);
                if (braceStart !== -1) {
                    let depth = 0;
                    let i = braceStart;
                    for (; i < fileContent.length; i++) {
                        const ch = fileContent[i];
                        if (ch === '{') depth++;
                        else if (ch === '}') {
                            depth--;
                            if (depth === 0) { i++; break; }
                        }
                    }
                    const classBody = fileContent.slice(braceStart + 1, i - 1);
                    const methodRegex = /(\w+)\s*\([^)]*\)\s*\{/g;
                    const deny = new Set(['if', 'for', 'while', 'switch', 'catch', 'try', 'finally', 'do', 'else', 'return', 'case', 'default', 'function', 'forEach']);
                    const uniq = new Set();
                    let mm;
                    while ((mm = methodRegex.exec(classBody)) !== null) {
                        const methodName = mm[1];
                        if (methodName && !deny.has(methodName) && !uniq.has(methodName)) {
                            uniq.add(methodName);
                            content += `- [METHOD] ${methodName}\n`;
                        }
                    }
                    if (!/\- \[METHOD\]/.test(content)) {
                        content += '\n';
                    } else {
                        content += '\n';
                    }
                }
            }
        } catch (_) {
            // игнорируем fallback ошибки
        }
        return content;
    }

    /**
     * Извлечение обычных комментариев (вспомогательный метод)
     * @param {string} content - содержимое файла
     * @returns {Array} - массив комментариев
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
}
