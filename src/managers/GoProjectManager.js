import fs from 'fs';
import path from 'path';

/**
 * GoProjectManager - специфичная логика для Go проектов
 * Отвечает за:
 * - Работает только с Go проектами
 * - Анализирует go.mod, go.sum
 * - Определяет типы Go компонентов
 * - Анализирует Go файлы
 * - Извлекает Go комментарии и Swagger аннотации
 * - Генерирует описания для Go
 */
export class GoProjectManager {
  constructor(projectRoot) {
    this.projectRoot = projectRoot;
  }

  /**
   * Получение имени проекта из go.mod
   * @returns {string} - имя проекта
   */
  getProjectName() {
    // Пытаемся получить имя из go.mod
    const goModPath = path.join(this.projectRoot, 'go.mod');
    if (fs.existsSync(goModPath)) {
      try {
        const goModContent = fs.readFileSync(goModPath, 'utf8');
        const moduleMatch = goModContent.match(/^module\s+(.+)$/m);
        if (moduleMatch) {
          return moduleMatch[1];
        }
      } catch (error) {
        // Игнорируем ошибки чтения
      }
    }
    
    // Используем имя папки как fallback
    return path.basename(this.projectRoot);
  }

  /**
   * Извлечение информации о проекте из go.mod
   * @returns {Object|null} - информация о go.mod или null
   */
  getGoModInfo() {
    const goModPath = path.join(this.projectRoot, 'go.mod');
    if (!fs.existsSync(goModPath)) {
      return null;
    }

    try {
      const goModContent = fs.readFileSync(goModPath, 'utf8');
      const lines = goModContent.split('\n');
      
      const info = {
        module: '',
        goVersion: '',
        requires: [],
        replace: [],
        exclude: []
      };

      for (const line of lines) {
        const trimmed = line.trim();
        
        if (trimmed.startsWith('module ')) {
          info.module = trimmed.replace('module ', '').trim();
        } else if (trimmed.startsWith('go ')) {
          info.goVersion = trimmed.replace('go ', '').trim();
        } else if (trimmed.startsWith('require ')) {
          const requireLine = trimmed.replace('require ', '').trim();
          if (requireLine.includes(' ')) {
            const parts = requireLine.split(' ');
            info.requires.push({
              module: parts[0],
              version: parts[1] || 'latest'
            });
          }
        } else if (trimmed.startsWith('replace ')) {
          const replaceLine = trimmed.replace('replace ', '').trim();
          info.replace.push(replaceLine);
        } else if (trimmed.startsWith('exclude ')) {
          const excludeLine = trimmed.replace('exclude ', '').trim();
          info.exclude.push(excludeLine);
        }
      }

      return info;
    } catch (error) {
      console.log(`⚠️  Ошибка чтения go.mod: ${error.message}`);
      return null;
    }
  }

  /**
   * Получение общей информации о Go проекте
   * @returns {Object} - информация о проекте
   */
  getProjectInfo() {
    const projectName = this.getProjectName();
    const projectType = this.detectProjectType();
    const goModInfo = this.getGoModInfo();
    
    return {
      name: projectName,
      type: projectType,
      goMod: goModInfo
    };
  }

  /**
   * Определение типа проекта (всегда golang для Go проектов)
   * @returns {string} - тип проекта
   */
  detectProjectType() {
    return 'golang';
  }

  /**
   * Определение области для Go файлов
   * @param {string} filePath - путь к файлу
   * @param {string} fileName - имя файла
   * @param {Object} contentOrAnalysis - содержимое или анализ файла
   * @returns {string} - область файла
   */
  detectArea(filePath, fileName, contentOrAnalysis) {
    const lowerPath = filePath.toLowerCase();
    const lowerName = fileName.toLowerCase();
    
    // Go файлы
    if (fileName.endsWith('.go')) {
      if (lowerName.includes('test')) {
        return 'T'; // Tests
      } else if (lowerName.includes('config')) {
        return 'C'; // Config
      } else if (lowerName.includes('handler') || lowerName.includes('controller')) {
        return 'A'; // API
      } else if (lowerName.includes('service')) {
        return 'S'; // Services
      } else if (lowerName.includes('model') || lowerName.includes('struct') || 
                 lowerName.includes('dto') || lowerName.includes('entity')) {
        return 'D'; // Database
      } else if (lowerName.includes('repo') || lowerName.includes('repository')) {
        return 'D'; // Database
      } else if (lowerName.includes('middleware')) {
        return 'M'; // Middleware
      } else if (lowerName.includes('util') || lowerName.includes('helper') || 
                 lowerName.includes('logger') || lowerName.includes('retry')) {
        return 'L'; // Libraries
      } else {
        return 'L'; // Libraries (по умолчанию для Go файлов)
      }
    }
    
    // По умолчанию - Service
    return 'S';
  }

  /**
   * Определение типа компонента для Go
   * @param {string} fileName - имя файла
   * @param {string} content - содержимое файла
   * @param {string} projectType - тип проекта
   * @returns {string} - тип компонента
   */
  detectComponentType(fileName, content, projectType) {
    const lowerName = fileName.toLowerCase();
    const lowerContent = content.toLowerCase();
    
    if (lowerName.includes('handler') || lowerName.includes('controller')) return 'H';
    if (lowerName.includes('service')) return 'S';
    if (lowerName.includes('model') || lowerName.includes('struct') || 
        lowerName.includes('dto') || lowerName.includes('entity')) return 'M';
    if (lowerName.includes('repo') || lowerName.includes('repository')) return 'R';
    if (lowerName.includes('config')) return 'CF';
    if (lowerName.includes('middleware')) return 'MW';
    if (lowerName.includes('util') || lowerName.includes('helper') || 
        lowerName.includes('logger') || lowerName.includes('retry')) return 'U';
    if (fileName.endsWith('_test.go')) return 'T';
    
    // Анализ содержимого для более точного определения
    if (lowerContent.includes('type') && lowerContent.includes('struct')) return 'M';
    if (lowerContent.includes('func') && lowerContent.includes('http')) return 'H';
    if (lowerContent.includes('func') && lowerContent.includes('service')) return 'S';
    
    return 'C'; // Default: Component
  }

  /**
   * Анализ Go файлов
   * @param {string} content - содержимое файла
   * @param {string} fileName - имя файла
   * @returns {Object} - анализ файла
   */
  analyzeGolang(content, fileName) {
    const analysis = {
      exports: [],
      imports: [],
      functions: [],
      classes: [],
      structs: [],
      description: '',
      dependencies: [],
      goComments: []
    };

    // Извлекаем импорты
    const importMatches = content.match(/import\s+\([\s\S]*?\)/g);
    if (importMatches) {
      importMatches.forEach(importBlock => {
        const imports = importBlock.match(/["']([^"']+)["']/g);
        if (imports) {
          analysis.imports = imports.map(imp => imp.replace(/["']/g, ''));
        }
      });
    }

    // Извлекаем функции
    const functionMatches = content.match(/func\s+(\w+)/g);
    if (functionMatches) {
      analysis.functions = functionMatches.map(fn => {
        const match = fn.match(/func\s+(\w+)/);
        return match[1];
      });
    }

    // Извлекаем структуры
    const structMatches = content.match(/type\s+(\w+)\s+struct/g);
    if (structMatches) {
      analysis.structs = structMatches.map(struct => {
        const match = struct.match(/type\s+(\w+)\s+struct/);
        return match[1];
      });
    }

    // Извлекаем экспорты (публичные функции и структуры)
    const publicFunctionMatches = content.match(/func\s+([A-Z]\w+)/g);
    if (publicFunctionMatches) {
      analysis.exports = publicFunctionMatches.map(fn => {
        const match = fn.match(/func\s+([A-Z]\w+)/);
        return match[1];
      });
    }

    const publicStructMatches = content.match(/type\s+([A-Z]\w+)\s+struct/g);
    if (publicStructMatches) {
      analysis.exports = analysis.exports.concat(publicStructMatches.map(struct => {
        const match = struct.match(/type\s+([A-Z]\w+)\s+struct/);
        return match[1];
      }));
    }

    // Извлекаем Go комментарии
    analysis.goComments = this.extractGoComments(content);

    // Генерируем описание
    analysis.description = this.generateDescription(fileName, analysis, 'golang');

    return analysis;
  }

  /**
   * Извлечение Go комментариев и Swagger аннотаций
   * @param {string} content - содержимое файла
   * @returns {Array} - массив Go комментариев
   */
  extractGoComments(content) {
    const goComments = [];
    
    // Извлекаем комментарии к функциям
    const functionCommentRegex = /\/\/\s*([^\n]+)\s*\nfunc\s+(\w+)/g;
    let match;
    
    while ((match = functionCommentRegex.exec(content)) !== null) {
      const comment = match[1].trim();
      const functionName = match[2];
      
      const goComment = {
        type: 'function',
        name: functionName,
        description: comment,
        summary: comment,
        swagger: null,
        params: [],
        returns: null,
        tags: [],
        examples: []
      };
      
      // Извлекаем Swagger аннотации
      const swaggerMatch = content.match(new RegExp(`//\\s*@swagger[\\s\\S]*?func\\s+${functionName}`, 'g'));
      if (swaggerMatch) {
        const swaggerContent = swaggerMatch[0];
        goComment.swagger = this.parseSwaggerAnnotations(swaggerContent);
      }
      
      goComments.push(goComment);
    }
    
    // Извлекаем комментарии к структурам
    const structCommentRegex = /\/\/\s*([^\n]+)\s*\ntype\s+(\w+)\s+struct/g;
    
    while ((match = structCommentRegex.exec(content)) !== null) {
      const comment = match[1].trim();
      const structName = match[2];
      
      const goComment = {
        type: 'struct',
        name: structName,
        description: comment,
        summary: comment,
        swagger: null,
        params: [],
        returns: null,
        tags: [],
        examples: []
      };
      
      goComments.push(goComment);
    }
    
    return goComments;
  }

  /**
   * Парсинг Swagger аннотаций
   * @param {string} swaggerContent - содержимое Swagger аннотаций
   * @returns {Object} - объект с Swagger информацией
   */
  parseSwaggerAnnotations(swaggerContent) {
    const swagger = {
      description: null,
      router: null,
      responses: {},
      tags: []
    };
    
    // Извлекаем описание
    const descriptionMatch = swaggerContent.match(/@swagger\s+([^\n]+)/);
    if (descriptionMatch) {
      swagger.description = descriptionMatch[1].trim();
    }
    
    // Извлекаем маршрут
    const routerMatch = swaggerContent.match(/@router\s+([^\n]+)/);
    if (routerMatch) {
      swagger.router = routerMatch[1].trim();
    }
    
    // Извлекаем теги
    const tagMatches = swaggerContent.match(/@tag\s+([^\n]+)/g);
    if (tagMatches) {
      swagger.tags = tagMatches.map(tag => tag.replace(/@tag\s+/, '').trim());
    }
    
    // Извлекаем ответы
    const responseMatches = swaggerContent.match(/@response\s+(\d+)\s+([^\n]+)/g);
    if (responseMatches) {
      responseMatches.forEach(response => {
        const match = response.match(/@response\s+(\d+)\s+([^\n]+)/);
        if (match) {
          swagger.responses[match[1]] = match[2].trim();
        }
      });
    }
    
    return swagger;
  }

  /**
   * Генерация описания для Go
   * @param {string} fileName - имя файла
   * @param {Object} analysis - анализ файла
   * @param {string} projectType - тип проекта
   * @returns {string} - описание
   */
  generateDescription(fileName, analysis, projectType) {
    let description = `${fileName}`;
    const parts = [];
    
    // Добавляем описание из документации, если есть
    let docDescription = '';
    if (analysis.goComments && analysis.goComments.length > 0) {
      const first = analysis.goComments[0];
      // Приоритет: Summary -> Swagger Description -> обычный description
      if (first.summary && first.summary.trim().length > 0) {
        docDescription = first.summary.trim();
      } else if (first.swagger && first.swagger.description) {
        docDescription = first.swagger.description.trim();
      } else if (first.description && first.description.trim().length > 0) {
        docDescription = first.description.trim();
      }
    }
    
    // Краткое описание функций с Summary (до 3 штук)
    if (analysis.functions && analysis.functions.length > 0) {
      const nameToSummary = new Map();
      if (analysis.goComments && analysis.goComments.length > 0) {
        analysis.goComments.forEach(c => {
          if (c && c.type === 'function' && c.name) {
            const s = (c.summary || (c.swagger && c.swagger.description) || c.description || '').trim();
            if (s) nameToSummary.set(c.name, s);
          }
        });
      }
      const firstFns = analysis.functions.slice(0, 3).map(fn => {
        const s = nameToSummary.get(fn);
        if (s) {
          // Убираем дублирование имени функции в начале описания
          const cleanSummary = s.startsWith(fn) ? s.substring(fn.length).trim() : s;
          return cleanSummary ? `${fn} — ${cleanSummary}` : fn;
        }
        return fn;
      });
      if (firstFns.length > 0) {
        parts.push(`функции: ${firstFns.join('; ')}`);
      }
    }
    
    // Краткий список структур
    if (analysis.structs && analysis.structs.length > 0) {
      parts.push(`структуры: ${analysis.structs.slice(0, 3).join(', ')}`);
    }
    
    if (parts.length > 0) {
      description += ` - ${parts.join(' - ')}`;
    }
    
    // Добавляем описание из документации
    if (docDescription) {
      // Для Go: если уже показали функции с их Summary, не дублируем общий docDescription
      const hasFns = Array.isArray(analysis.functions) && analysis.functions.length > 0;
      if (!hasFns) {
        description += ` - ${docDescription}`;
      }
    }
    
    return description;
  }

  /**
   * Генерация языково-специфичного содержимого для Go
   * @param {string} anchor - якорь
   * @param {Object} info - информация о якоре
   * @param {Object} analysis - анализ файла
   * @returns {string} - языково-специфичное содержимое
   */
  generateLanguageSpecificContent(anchor, info, analysis) {
    let content = '';
    
    // Добавляем описание из документации
    if (analysis.goComments && analysis.goComments.length > 0) {
      content += `## Описание:\n`;
      analysis.goComments.forEach(comment => {
        if (comment.summary) {
          content += `**${comment.summary}**\n\n`;
        }
        if (comment.description) {
          content += `${comment.description}\n\n`;
        }
        if (comment.swagger && comment.swagger.description) {
          content += `**Swagger описание:** ${comment.swagger.description}\n\n`;
        }
        if (comment.tags && comment.tags.length > 0) {
          content += `**Теги:** ${comment.tags.join(', ')}\n\n`;
        }
        if (comment.swagger && comment.swagger.router) {
          content += `**Маршрут:** \`${comment.swagger.router}\`\n\n`;
        }
        if (comment.params && comment.params.length > 0) {
          content += `**Параметры:**\n`;
          comment.params.forEach(param => {
            if (param.type && param.location) {
              content += `- \`${param.name}\` (${param.type}, ${param.location}) - ${param.description}\n`;
            } else {
              content += `- \`${param.name}\` - ${param.description}\n`;
            }
          });
          content += '\n';
        }
        if (comment.returns) {
          content += `**Возвращает:** ${comment.returns}\n\n`;
        }
        if (comment.swagger && comment.swagger.responses) {
          content += `**Ответы:**\n`;
          Object.entries(comment.swagger.responses).forEach(([code, response]) => {
            content += `- \`${code}\` - ${response}\n`;
          });
          content += '\n';
        }
        if (comment.examples && comment.examples.length > 0) {
          content += `**Примеры:**\n`;
          comment.examples.forEach(example => {
            content += `\`\`\`go\n${example}\n\`\`\`\n\n`;
          });
        }
      });
    }

    // Go: аналогичный формат для функций и структур
    if (analysis.functions && analysis.functions.length > 0) {
      analysis.functions.forEach(fn => {
        const c = (analysis.goComments || []).find(g => g && g.name === fn) || {};
        const desc = (c.summary || (c.swagger && c.swagger.description) || c.description || '').trim();
        content += `- [FUNCTION] ${fn}\n`;
        if (desc) content += `  > ${desc}\n`;
        if (c.params && c.params.length > 0) {
          c.params.forEach(p => {
            content += `   * @param {${p.type || ''}} ${p.name} - ${p.description}\n`;
          });
        }
        if (c.returns) {
          content += `   * @returns ${c.returns}\n`;
        }
      });
      content += '\n';
    }
    if (analysis.structs && analysis.structs.length > 0) {
      analysis.structs.forEach(struct => {
        content += `- [STRUCT] ${struct}\n`;
        content += `  > Структура данных\n`;
      });
      content += '\n';
    }
    
    return content;
  }

  /**
   * Генерация языково-специфичной статистики для Go
   * @param {Map} detailedAnchors - детальная коллекция якорей
   * @param {Object} projectInfo - информация о проекте
   * @returns {string} - языково-специфичная статистика
   */
  generateLanguageSpecificStatistics(detailedAnchors, projectInfo) {
    let content = '';
    
    // Детальная статистика по компонентам
    let totalFunctions = 0;
    let totalStructs = 0;
    let goCommentsCount = 0;
    let totalGoComments = 0;
    
    // Статистика комментариев по типам компонентов
    let functionsWithComments = 0;
    let structsWithComments = 0;
    
    for (const [anchor, info] of detailedAnchors) {
      const analysis = info.analysis;
      
      // Подсчет компонентов
      if (analysis.functions) totalFunctions += analysis.functions.length;
      if (analysis.structs) totalStructs += analysis.structs.length;
      
      // Подсчет документации
      const hasGoComments = analysis.goComments && analysis.goComments.length > 0;
      
      if (hasGoComments) {
        goCommentsCount++;
        totalGoComments += analysis.goComments.length;
      }
      
      // Подсчет компонентов с комментариями
      if (hasGoComments) {
        if (analysis.functions && analysis.functions.length > 0) {
          functionsWithComments += analysis.functions.length;
        }
        if (analysis.structs && analysis.structs.length > 0) {
          structsWithComments += analysis.structs.length;
        }
      }
    }
    
    // Статистика компонентов
    content += `**Компоненты:**\n`;
    const structsCoverage = totalStructs > 0 ? ((structsWithComments / totalStructs) * 100).toFixed(1) : '0.0';
    const functionsCoverage = totalFunctions > 0 ? ((functionsWithComments / totalFunctions) * 100).toFixed(1) : '0.0';
    content += `  - Структуры: ${totalStructs} (${structsWithComments} с комментариями, ${structsCoverage}%)\n`;
    content += `  - Функции: ${totalFunctions} (${functionsWithComments} с комментариями, ${functionsCoverage}%)\n`;
    content += '\n';
    
    // Статистика документации
    content += `**Документация:**\n`;
    content += `  - Go комментарии: ${goCommentsCount} файлов (${totalGoComments} комментариев)\n`;
    
    // Процент покрытия документацией
    const totalFiles = detailedAnchors.size;
    if (totalFiles > 0) {
      const goCoverage = ((goCommentsCount / totalFiles) * 100).toFixed(1);
      content += `  - Покрытие Go комментариями: ${goCoverage}%\n`;
    }
    content += '\n';
    
    return content;
  }

  /**
   * Получение паттернов файлов для Go проектов
   * @returns {Object} - паттерны файлов
   */
  getFilePatterns() {
    return {
      controllers: ['**/handlers/**/*.go', '**/controllers/**/*.go'],
      services: ['**/services/**/*.go', '**/pkg/**/*.go'],
      models: ['**/models/**/*.go', '**/entities/**/*.go', '**/structs/**/*.go'],
      repositories: ['**/repositories/**/*.go', '**/repo/**/*.go'],
      tests: ['**/*_test.go'],
      config: ['**/config/**/*.go', '**/configs/**/*.go'],
      middleware: ['**/middleware/**/*.go', '**/middlewares/**/*.go'],
      utils: ['**/utils/**/*.go', '**/helpers/**/*.go'],
      api: ['**/api/**/*.go', '**/rest/**/*.go'],
      testFiles: ['**/test-*.go', '**/*test*.go'],
      general: ['**/*.go'],
      documentation: ['**/README.md', '**/README.rst', '**/README.txt', '**/readme.md', '**/readme.rst', '**/readme.txt']
    };
  }

  /**
   * Универсальный анализ файла
   * @param {string} content - содержимое файла
   * @param {string} fileName - имя файла
   * @param {string} projectType - тип проекта
   * @returns {Object} - анализ файла
   */
  analyzeFileContent(content, fileName, projectType) {
    return this.analyzeGolang(content, fileName);
  }

  /**
   * Генерация секции информации о проекте для Go
   * @param {Object} projectInfo - информация о проекте
   * @returns {string} - содержимое секции
   */
  generateProjectInfoSection(projectInfo) {
    let content = '';
    
    if (projectInfo.goMod) {
      content += '## Go Module Information\n\n';
      const goMod = projectInfo.goMod;
      
      if (goMod.module) {
        content += `**Module:** ${goMod.module}\n`;
      }
      if (goMod.goVersion) {
        content += `**Go Version:** ${goMod.goVersion}\n`;
      }
      if (goMod.requires && goMod.requires.length > 0) {
        content += `**Dependencies:** ${goMod.requires.length}\n`;
        // Показываем первые 5 зависимостей
        const topDeps = goMod.requires.slice(0, 5);
        topDeps.forEach(dep => {
          content += `  - ${dep.module} (${dep.version})\n`;
        });
        if (goMod.requires.length > 5) {
          content += `  - ... и ещё ${goMod.requires.length - 5}\n`;
        }
      }
      if (goMod.replace && goMod.replace.length > 0) {
        content += `**Replacements:** ${goMod.replace.length}\n`;
      }
      if (goMod.exclude && goMod.exclude.length > 0) {
        content += `**Exclusions:** ${goMod.exclude.length}\n`;
      }
      
      content += '\n';
    }
    
    return content;
  }

  /**
   * Генерация консольной информации о проекте
   * @param {Object} projectInfo - информация о проекте
   */
  generateConsoleProjectInfo(projectInfo) {
    if (projectInfo.goMod) {
      const goMod = projectInfo.goMod;
      if (goMod.goVersion) {
        console.log(`🐹 Go версия: ${goMod.goVersion}`);
      }
      if (goMod.requires && goMod.requires.length > 0) {
        console.log(`📦 Зависимости Go: ${goMod.requires.length}`);
      }
    }
  }

  /**
   * Генерация языково-специфичной консольной статистики для Go
   * @param {Map} detailedAnchors - детальная коллекция якорей
   * @param {Object} projectInfo - информация о проекте
   */
  generateLanguageSpecificConsoleStatistics(detailedAnchors, projectInfo) {
    // Детальная статистика по компонентам
    let totalFunctions = 0;
    let totalStructs = 0;
    let goCommentsCount = 0;
    let totalGoComments = 0;
    
    // Статистика комментариев по типам компонентов
    let functionsWithComments = 0;
    let structsWithComments = 0;
    
    for (const [anchor, info] of detailedAnchors) {
      const analysis = info.analysis;
      
      // Подсчет компонентов
      if (analysis.functions) totalFunctions += analysis.functions.length;
      if (analysis.structs) totalStructs += analysis.structs.length;
      
      // Подсчет документации
      const hasGoComments = analysis.goComments && analysis.goComments.length > 0;
      
      if (hasGoComments) {
        goCommentsCount++;
        totalGoComments += analysis.goComments.length;
      }
      
      // Подсчет компонентов с комментариями
      if (hasGoComments) {
        if (analysis.functions && analysis.functions.length > 0) {
          functionsWithComments += analysis.functions.length;
        }
        if (analysis.structs && analysis.structs.length > 0) {
          structsWithComments += analysis.structs.length;
        }
      }
    }
    
    // Статистика компонентов
    console.log(`\n🔧 Компоненты:`);
    const structsCoverage = totalStructs > 0 ? ((structsWithComments / totalStructs) * 100).toFixed(1) : '0.0';
    const functionsCoverage = totalFunctions > 0 ? ((functionsWithComments / totalFunctions) * 100).toFixed(1) : '0.0';
    console.log(`   - Структуры: ${totalStructs} (${structsWithComments} с комментариями, ${structsCoverage}%)`);
    console.log(`   - Функции: ${totalFunctions} (${functionsWithComments} с комментариями, ${functionsCoverage}%)`);
    
    // Статистика документации
    console.log(`\n📚 Документация:`);
    console.log(`   - Go комментарии: ${goCommentsCount} файлов (${totalGoComments} комментариев)`);
    
    // Процент покрытия документацией
    const totalFiles = detailedAnchors.size;
    if (totalFiles > 0) {
      const goCoverage = ((goCommentsCount / totalFiles) * 100).toFixed(1);
      console.log(`   - Покрытие Go комментариями: ${goCoverage}%`);
    }
  }

  /**
   * Получение паттернов файлов кода для Go
   * @returns {Array} - массив регулярных выражений для поиска файлов кода
   */
  getCodeFilePatterns() {
    return [
      // В блоках кода: `file.go`
      /`([a-zA-Z0-9_\-\.\/]+\.go)`/g,
      // В тексте: (file.go), [file.go], file.go
      /[\[\(]?([a-zA-Z0-9_\-\.\/]+\.go)[\]\)]?/g,
      // В путях: ./file.go, ../file.go, /path/file.go
      /([a-zA-Z0-9_\-\.\/]+\/[a-zA-Z0-9_\-\.]+\.go)/g
    ];
  }

  /**
   * Нормализация пути импорта для Go
   * @param {string} importPath - путь импорта
   * @param {string} currentFilePath - текущий файл
   * @returns {string|null} - нормализованный путь или null для внешних библиотек
   */
  normalizeImportPath(importPath, currentFilePath) {
    // Проверяем, что importPath не undefined
    if (!importPath) {
      return null;
    }
    
    // Убираем расширения файлов
    let normalized = importPath.replace(/\.go$/, '');
    
    // Если это внешняя библиотека (не относительный путь и не начинается с .)
    if (!normalized.startsWith('./') && !normalized.startsWith('../') && !normalized.startsWith('/') && !normalized.includes('/')) {
      // Это внешняя библиотека, возвращаем null чтобы не искать связи
      return null;
    }
    
    // Для Go проектов нормализуем путь относительно корня проекта
    if (normalized.startsWith('./') || normalized.startsWith('../')) {
      // Относительный путь - нормализуем относительно текущего файла
      const currentDir = path.dirname(currentFilePath);
      const resolvedPath = path.resolve(currentDir, normalized);
      const relativeToProject = path.relative(this.projectRoot, resolvedPath);
      return relativeToProject.replace(/\\/g, '/');
    }
    
    // Абсолютный путь - нормализуем относительно корня проекта
    if (normalized.startsWith('/')) {
      const relativeToProject = path.relative(this.projectRoot, normalized);
      return relativeToProject.replace(/\\/g, '/');
    }
    
    // Путь без префикса - считаем относительным к корню проекта
    return normalized;
  }
}
