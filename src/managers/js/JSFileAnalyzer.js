import fs from 'fs';

/**
 * JSFileAnalyzer - анализ JS/TS файлов
 * Отвечает за:
 * - Анализ JavaScript/TypeScript файлов
 * - Извлечение классов, функций, методов
 * - Извлечение импортов/экспортов
 */
export class JSFileAnalyzer {
    /**
     * Анализ JavaScript файлов
     * @param {string} content - содержимое файла
     * @param {string} fileName - имя файла
     * @returns {Object} - анализ файла
     */
    analyzeJavaScript(content, fileName) {
        const analysis = {
            exports: [],
            imports: [],
            functions: [],
            classes: [],
            methods: [],
            description: '',
            dependencies: [],
            jsdoc: [],
            jsNameToDesc: {},
            jsClassNameToDesc: {}
        };

        // Извлекаем импорты
        const importMatches = content.match(/import\s+.*?from\s+['"]([^'"]+)['"]/g);
        if (importMatches) {
            analysis.imports = importMatches.map(imp => {
                const match = imp.match(/import\s+(.*?)\s+from\s+['"]([^'"]+)['"]/);
                if (match) {
                    const names = match[1].split(',').map(n => n.trim().replace(/\s+as\s+\w+/, ''));
                    return {
                        path: match[2],
                        names: names
                    };
                }
                return imp;
            });
        }

        // Извлекаем экспорты
        const exportMatches = content.match(/export\s+(?:default\s+)?(?:function|class|const|let|var)\s+(\w+)/g);
        if (exportMatches) {
            analysis.exports = exportMatches.map(exp => {
                const match = exp.match(/export\s+(?:default\s+)?(?:function|class|const|let|var)\s+(\w+)/);
                return match ? match[1] : exp;
            });
        }

        // Извлекаем функции
        const functionMatches = content.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s+)?function|(\w+)\s*:\s*(?:async\s+)?function)/g);
        if (functionMatches) {
            analysis.functions = functionMatches.map(fn => {
                const match = fn.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s+)?function|(\w+)\s*:\s*(?:async\s+)?function)/);
                return match[1] || match[2] || match[3];
            });
        }

        // Извлекаем классы
        const classMatches = content.match(/class\s+(\w+)/g);
        if (classMatches) {
            analysis.classes = classMatches.map(cls => {
                const match = cls.match(/class\s+(\w+)/);
                return match[1];
            });
        }

        // Извлекаем методы (улучшенный паттерн для TypeScript с типами и модификаторами)
        const methodPatterns = [
            // async private/public/protected методы с типами
            /(?:async\s+)?(?:private|public|protected)?\s*(\w+)\s*\([^)]*\)\s*:\s*[^{]*\s*{/g,
            // async методы с типами
            /async\s+(\w+)\s*\([^)]*\)\s*:\s*[^{]*\s*{/g,
            // private/public/protected методы с типами
            /(?:private|public|protected)\s+(\w+)\s*\([^)]*\)\s*:\s*[^{]*\s*{/g,
            // обычные методы с типами
            /(\w+)\s*\([^)]*\)\s*:\s*[^{]*\s*{/g,
            // async методы без типов
            /async\s+(\w+)\s*\([^)]*\)\s*{/g,
            // private/public/protected методы без типов
            /(?:private|public|protected)\s+(\w+)\s*\([^)]*\)\s*{/g,
            // обычные методы без типов
            /(\w+)\s*\([^)]*\)\s*{/g
        ];

        const rawMethods = [];
        for (const pattern of methodPatterns) {
            const matches = content.match(pattern);
            if (matches) {
                matches.forEach(match => {
                    const methodMatch = match.match(/(\w+)\s*\(/);
                    if (methodMatch) {
                        rawMethods.push(methodMatch[1]);
                    }
                });
            }
        }

        if (rawMethods.length > 0) {
            const deny = new Set(['if', 'for', 'while', 'switch', 'catch', 'try', 'finally', 'do', 'else', 'return', 'case', 'default', 'function', 'forEach']);
            const uniq = new Set();
            analysis.methods = rawMethods.filter(n => n && !deny.has(n) && !uniq.has(n) && (uniq.add(n) || true));
        }

        return analysis;
    }

    /**
     * Анализ TypeScript файлов
     * @param {string} content - содержимое файла
     * @param {string} fileName - имя файла
     * @returns {Object} - анализ файла
     */
    analyzeTypeScript(content, fileName) {
        const analysis = {
            exports: [],
            imports: [],
            functions: [],
            classes: [],
            methods: [],
            interfaces: [],
            types: [],
            enums: [],
            decorators: [],
            description: '',
            dependencies: [],
            jsdoc: []
        };

        // Извлекаем импорты
        const importMatches = content.match(/import\s+.*?from\s+['"]([^'"]+)['"]/g);
        if (importMatches) {
            analysis.imports = importMatches.map(imp => {
                const match = imp.match(/import\s+(.*?)\s+from\s+['"]([^'"]+)['"]/);
                if (match) {
                    const names = match[1].split(',').map(n => n.trim().replace(/\s+as\s+\w+/, ''));
                    return {
                        path: match[2],
                        names: names
                    };
                }
                return imp;
            });
        }

        // Извлекаем экспорты
        const exportMatches = content.match(/export\s+(?:default\s+)?(?:function|class|const|let|var|interface|type|enum)\s+(\w+)/g);
        if (exportMatches) {
            analysis.exports = exportMatches.map(exp => {
                const match = exp.match(/export\s+(?:default\s+)?(?:function|class|const|let|var|interface|type|enum)\s+(\w+)/);
                return match ? match[1] : exp;
            });
        }

        // Извлекаем функции
        const functionMatches = content.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s+)?function|(\w+)\s*:\s*(?:async\s+)?function)/g);
        if (functionMatches) {
            analysis.functions = functionMatches.map(fn => {
                const match = fn.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s+)?function|(\w+)\s*:\s*(?:async\s+)?function)/);
                return match[1] || match[2] || match[3];
            });
        }

        // Извлекаем классы
        const classMatches = content.match(/class\s+(\w+)/g);
        if (classMatches) {
            analysis.classes = classMatches.map(cls => {
                const match = cls.match(/class\s+(\w+)/);
                return match[1];
            });
        }

        // Извлекаем методы (улучшенный паттерн для TypeScript с типами и модификаторами)
        const methodPatterns = [
            // async private/public/protected методы с типами
            /(?:async\s+)?(?:private|public|protected)?\s*(\w+)\s*\([^)]*\)\s*:\s*[^{]*\s*{/g,
            // async методы с типами
            /async\s+(\w+)\s*\([^)]*\)\s*:\s*[^{]*\s*{/g,
            // private/public/protected методы с типами
            /(?:private|public|protected)\s+(\w+)\s*\([^)]*\)\s*:\s*[^{]*\s*{/g,
            // обычные методы с типами
            /(\w+)\s*\([^)]*\)\s*:\s*[^{]*\s*{/g,
            // async методы без типов
            /async\s+(\w+)\s*\([^)]*\)\s*{/g,
            // private/public/protected методы без типов
            /(?:private|public|protected)\s+(\w+)\s*\([^)]*\)\s*{/g,
            // обычные методы без типов
            /(\w+)\s*\([^)]*\)\s*{/g
        ];

        const rawMethods = [];
        for (const pattern of methodPatterns) {
            const matches = content.match(pattern);
            if (matches) {
                matches.forEach(match => {
                    const methodMatch = match.match(/(\w+)\s*\(/);
                    if (methodMatch) {
                        rawMethods.push(methodMatch[1]);
                    }
                });
            }
        }

        if (rawMethods.length > 0) {
            const deny = new Set(['if', 'for', 'while', 'switch', 'catch', 'try', 'finally', 'do', 'else', 'return', 'case', 'default', 'function', 'forEach']);
            const uniq = new Set();
            analysis.methods = rawMethods.filter(n => n && !deny.has(n) && !uniq.has(n) && (uniq.add(n) || true));
        }

        // Извлекаем интерфейсы
        const interfaceMatches = content.match(/interface\s+(\w+)/g);
        if (interfaceMatches) {
            analysis.interfaces = interfaceMatches.map(intf => {
                const match = intf.match(/interface\s+(\w+)/);
                return match[1];
            });
        }

        // Извлекаем типы
        const typeMatches = content.match(/type\s+(\w+)/g);
        if (typeMatches) {
            analysis.types = typeMatches.map(type => {
                const match = type.match(/type\s+(\w+)/);
                return match[1];
            });
        }

        // Извлекаем перечисления
        const enumMatches = content.match(/enum\s+(\w+)/g);
        if (enumMatches) {
            analysis.enums = enumMatches.map(enumType => {
                const match = enumType.match(/enum\s+(\w+)/);
                return match[1];
            });
        }

        // Извлекаем декораторы
        const decoratorMatches = content.match(/@(\w+)/g);
        if (decoratorMatches) {
            analysis.decorators = [...new Set(decoratorMatches.map(dec => {
                const match = dec.match(/@(\w+)/);
                return match[1];
            }))];
        }

        return analysis;
    }

    /**
     * Универсальный анализ файла
     * @param {string} content - содержимое файла
     * @param {string} fileName - имя файла
     * @param {string} projectType - тип проекта
     * @returns {Object} - анализ файла
     */
    analyzeFileContent(content, fileName, projectType) {

        if (projectType === 'javascript') {
            return this.analyzeJavaScript(content, fileName);
        } else if (projectType === 'typescript') {
            return this.analyzeTypeScript(content, fileName);
        }
        return { description: 'Unknown file type' };
    }

    /**
     * Извлечение соответствия классов и их методов
     * @param {string} filePath - путь к файлу
     * @param {Object} analysis - анализ файла
     * @returns {Map} - карта класс -> массив методов
     */
    extractClassMethodMapping(filePath, analysis) {
        const classMethodMap = new Map();

        if (!filePath || !fs.existsSync(filePath)) {
            return classMethodMap;
        }

        try {
            const content = fs.readFileSync(filePath, 'utf8');

            // Находим все классы и их границы (поддержка JS и TS)
            const classMatches = content.matchAll(/(?:export\s+)?(?:default\s+)?class\s+(\w+)/g);

            for (const classMatch of classMatches) {
                const className = classMatch[1];
                const classStart = classMatch.index;

                // Находим начало тела класса
                const braceStart = content.indexOf('{', classStart);
                if (braceStart === -1) continue;

                // Находим конец класса, считая вложенные скобки
                let depth = 0;
                let classEnd = braceStart;
                for (let i = braceStart; i < content.length; i++) {
                    const char = content[i];
                    if (char === '{') depth++;
                    else if (char === '}') {
                        depth--;
                        if (depth === 0) {
                            classEnd = i;
                            break;
                        }
                    }
                }

                // Извлекаем тело класса
                const classBody = content.slice(braceStart + 1, classEnd);

                // Находим методы в теле класса
                const methods = [];
                const methodRegex = /(\w+)\s*\([^)]*\)\s*\{/g;
                const deny = new Set(['if', 'for', 'while', 'switch', 'catch', 'try', 'finally', 'do', 'else', 'return', 'case', 'default', 'function', 'forEach']);
                const uniq = new Set();

                let methodMatch;
                while ((methodMatch = methodRegex.exec(classBody)) !== null) {
                    const methodName = methodMatch[1];
                    if (methodName && !deny.has(methodName) && !uniq.has(methodName)) {
                        uniq.add(methodName);
                        methods.push(methodName);
                    }
                }

                classMethodMap.set(className, methods);
            }
        } catch (error) {
            console.log(`⚠️  Ошибка при извлечении методов классов: ${error.message}`);
        }

        return classMethodMap;
    }
}
