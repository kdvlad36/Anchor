import fs from 'fs';
import path from 'path';

/**
 * DocumentationManager - работа с документацией
 * Отвечает за:
 * - Работает только с документацией (.md файлы)
 * - Анализирует README, документацию
 * - Извлекает заголовки, секции, описания
 * - Определяет типы документации
 */
export class DocumentationManager {
  constructor(projectRoot) {
    this.projectRoot = projectRoot;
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
   * Получение паттернов файлов кода (универсальный метод)
   * @returns {Array} - массив регулярных выражений для поиска файлов кода
   */
  getCodeFilePatterns() {
    if (this.specializedManager && typeof this.specializedManager.getCodeFilePatterns === 'function') {
      return this.specializedManager.getCodeFilePatterns();
    }
    
    // Универсальные паттерны по умолчанию
    return [
      /`([a-zA-Z0-9_\-\.\/]+\.([a-zA-Z0-9]+))`/g,
      /[\[\(]?([a-zA-Z0-9_\-\.\/]+\.([a-zA-Z0-9]+))[\]\)]?/g,
      /([a-zA-Z0-9_\-\.\/]+\/[a-zA-Z0-9_\-\.]+\.([a-zA-Z0-9]+))/g
    ];
  }

  /**
   * Извлечение информации из README.md
   * @returns {Object|null} - информация о README или null
   */
  getReadmeInfo() {
    const readmePaths = [
      'README.md',
      'README.rst',
      'README.txt',
      'readme.md',
      'readme.rst',
      'readme.txt'
    ];

    for (const readmePath of readmePaths) {
      const fullPath = path.join(this.projectRoot, readmePath);
      if (fs.existsSync(fullPath)) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          
          // Извлекаем заголовок (первая строка с #)
          const titleMatch = content.match(/^#\s+(.+)$/m);
          const title = titleMatch ? titleMatch[1].trim() : null;
          
          // Извлекаем описание (первые несколько строк после заголовка)
          const lines = content.split('\n');
          let description = '';
          let foundTitle = false;
          
          for (let i = 0; i < Math.min(lines.length, 10); i++) {
            const line = lines[i].trim();
            
            if (line.startsWith('#') && !foundTitle) {
              foundTitle = true;
              continue;
            }
            
            if (foundTitle && line && !line.startsWith('#') && !line.startsWith('[') && !line.startsWith('!')) {
              description += line + ' ';
              if (description.length > 200) break;
            }
          }
          
          // Извлекаем секции
          const sections = {};
          const sectionMatches = content.match(/^##+\s+(.+)$/gm);
          if (sectionMatches) {
            sectionMatches.forEach(match => {
              const sectionName = match.replace(/^##+\s+/, '').trim();
              sections[sectionName] = true;
            });
          }
          
          return {
            title: title,
            description: description.trim(),
            sections: Object.keys(sections),
            content: content.substring(0, 1000) // Первые 1000 символов
          };
        } catch (error) {
          console.log(`⚠️  Ошибка чтения ${readmePath}: ${error.message}`);
        }
      }
    }
    
    return null;
  }

  /**
   * Анализ документации (README, .md файлы)
   * @param {string} content - содержимое файла
   * @param {string} fileName - имя файла
   * @param {string} filePath - путь к файлу
   * @returns {Object} - анализ документации
   */
  analyzeDocumentation(content, fileName, filePath) {
    const analysis = {
      exports: [],
      imports: [],
      functions: [],
      classes: [],
      description: '',
      dependencies: [],
      sections: [],
      links: [],
      codeBlocks: [],
      images: [],
      relatedAnchors: []
    };

    // Извлекаем заголовки (секции)
    const headerMatches = content.match(/^#{1,6}\s+(.+)$/gm);
    if (headerMatches) {
      analysis.sections = headerMatches.map(header => 
        header.replace(/^#{1,6}\s+/, '').trim()
      );
    }

    // Извлекаем ссылки
    const linkMatches = content.match(/\[([^\]]+)\]\(([^)]+)\)/g);
    if (linkMatches) {
      analysis.links = linkMatches.map(link => {
        const match = link.match(/\[([^\]]+)\]\(([^)]+)\)/);
        return {
          text: match[1],
          url: match[2]
        };
      });
    }

    // Извлекаем блоки кода
    const codeBlockMatches = content.match(/```[\s\S]*?```/g);
    if (codeBlockMatches) {
      analysis.codeBlocks = codeBlockMatches.map(block => {
        const lines = block.split('\n');
        const language = lines[0].replace('```', '').trim();
        const code = lines.slice(1, -1).join('\n');
        return {
          language: language || 'text',
          code: code
        };
      });
    }

    // Извлекаем изображения
    const imageMatches = content.match(/!\[([^\]]*)\]\(([^)]+)\)/g);
    if (imageMatches) {
      analysis.images = imageMatches.map(img => {
        const match = img.match(/!\[([^\]]*)\]\(([^)]+)\)/);
        return {
          alt: match[1],
          src: match[2]
        };
      });
    }

    // Извлекаем упоминания файлов и функций в коде
    analysis.codeReferences = this.extractCodeReferences(content, filePath);

    // Генерируем описание
    analysis.description = this.generateDocumentationDescription(fileName, analysis, filePath);

    return analysis;
  }

  /**
   * Генерация описания документации
   * @param {string} fileName - имя файла
   * @param {Object} analysis - анализ файла
   * @param {string} filePath - путь к файлу
   * @returns {string} - описание документации
   */
  generateDocumentationDescription(fileName, analysis, filePath) {
    // Для README файлов просто возвращаем имя файла
    if (fileName.toLowerCase().startsWith('readme')) {
      return fileName;
    }
    
    let description = `${fileName}`;
    const parts = [];

    // Добавляем информацию о секциях
    if (analysis.sections && analysis.sections.length > 0) {
      parts.push(`секции: ${analysis.sections.slice(0, 3).join(', ')}`);
    }

    // Добавляем информацию о ссылках
    if (analysis.links && analysis.links.length > 0) {
      parts.push(`ссылки: ${analysis.links.length}`);
    }

    // Добавляем информацию о блоках кода
    if (analysis.codeBlocks && analysis.codeBlocks.length > 0) {
      const languages = [...new Set(analysis.codeBlocks.map(block => block.language))];
      parts.push(`код: ${analysis.codeBlocks.length} блоков (${languages.join(', ')})`);
    }

    // Добавляем информацию о изображениях
    if (analysis.images && analysis.images.length > 0) {
      parts.push(`изображения: ${analysis.images.length}`);
    }

    // Добавляем информацию о расположении
    const relativePath = path.relative(this.projectRoot, filePath);
    const dirName = path.dirname(relativePath);
    if (dirName && dirName !== '.') {
      parts.push(`папка: ${dirName}`);
    }

    if (parts.length > 0) {
      description += ` - ${parts.join(' - ')}`;
    }

    return description;
  }

  /**
   * Извлечение заголовков из README
   * @param {string} content - содержимое README
   * @returns {string|null} - заголовок или null
   */
  extractReadmeTitle(content) {
    const titleMatch = content.match(/^#\s+(.+)$/m);
    return titleMatch ? titleMatch[1].trim() : null;
  }

  /**
   * Извлечение описания из README
   * @param {string} content - содержимое README
   * @returns {string} - описание
   */
  extractReadmeDescription(content) {
    const lines = content.split('\n');
    let description = '';
    let foundTitle = false;
    
    for (let i = 0; i < Math.min(lines.length, 10); i++) {
      const line = lines[i].trim();
      
      if (line.startsWith('#') && !foundTitle) {
        foundTitle = true;
        continue;
      }
      
      if (foundTitle && line && !line.startsWith('#') && !line.startsWith('[') && !line.startsWith('!')) {
        description += line + ' ';
        if (description.length > 200) break;
      }
    }
    
    return description.trim();
  }

  /**
   * Извлечение секций из README
   * @param {string} content - содержимое README
   * @returns {Array} - массив секций
   */
  extractReadmeSections(content) {
    const sections = {};
    const sectionMatches = content.match(/^##+\s+(.+)$/gm);
    if (sectionMatches) {
      sectionMatches.forEach(match => {
        const sectionName = match.replace(/^##+\s+/, '').trim();
        sections[sectionName] = true;
      });
    }
    return Object.keys(sections);
  }

  /**
   * Определение типа документации
   * @param {string} fileName - имя файла
   * @param {string} content - содержимое файла
   * @returns {string} - тип документации
   */
  detectDocumentationType(fileName, content) {
    const lowerName = fileName.toLowerCase();
    
    if (lowerName.startsWith('readme')) {
      return 'README';
    }
    
    if (lowerName.includes('changelog') || lowerName.includes('history')) {
      return 'CHANGELOG';
    }
    
    if (lowerName.includes('license') || lowerName.includes('licence')) {
      return 'LICENSE';
    }
    
    if (lowerName.includes('contributing') || lowerName.includes('contribute')) {
      return 'CONTRIBUTING';
    }
    
    if (lowerName.includes('api') || lowerName.includes('reference')) {
      return 'API_DOCS';
    }
    
    if (lowerName.includes('tutorial') || lowerName.includes('guide')) {
      return 'TUTORIAL';
    }
    
    if (lowerName.includes('faq') || lowerName.includes('questions')) {
      return 'FAQ';
    }
    
    if (lowerName.includes('install') || lowerName.includes('setup')) {
      return 'INSTALLATION';
    }
    
    if (lowerName.includes('config') || lowerName.includes('configuration')) {
      return 'CONFIGURATION';
    }
    
    if (lowerName.includes('deploy') || lowerName.includes('deployment')) {
      return 'DEPLOYMENT';
    }
    
    if (lowerName.includes('test') || lowerName.includes('testing')) {
      return 'TESTING';
    }
    
    if (lowerName.includes('security') || lowerName.includes('vulnerability')) {
      return 'SECURITY';
    }
    
    if (lowerName.includes('support') || lowerName.includes('help')) {
      return 'SUPPORT';
    }
    
    if (lowerName.includes('roadmap') || lowerName.includes('plan')) {
      return 'ROADMAP';
    }
    
    if (lowerName.includes('architecture') || lowerName.includes('design')) {
      return 'ARCHITECTURE';
    }
    
    if (lowerName.includes('performance') || lowerName.includes('benchmark')) {
      return 'PERFORMANCE';
    }
    
    if (lowerName.includes('troubleshooting') || lowerName.includes('debug')) {
      return 'TROUBLESHOOTING';
    }
    
    // Анализ содержимого для более точного определения
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('installation') || lowerContent.includes('install')) {
      return 'INSTALLATION';
    }
    
    if (lowerContent.includes('configuration') || lowerContent.includes('config')) {
      return 'CONFIGURATION';
    }
    
    if (lowerContent.includes('api') || lowerContent.includes('endpoint')) {
      return 'API_DOCS';
    }
    
    if (lowerContent.includes('tutorial') || lowerContent.includes('example')) {
      return 'TUTORIAL';
    }
    
    if (lowerContent.includes('changelog') || lowerContent.includes('version')) {
      return 'CHANGELOG';
    }
    
    if (lowerContent.includes('contributing') || lowerContent.includes('pull request')) {
      return 'CONTRIBUTING';
    }
    
    if (lowerContent.includes('license') || lowerContent.includes('copyright')) {
      return 'LICENSE';
    }
    
    if (lowerContent.includes('security') || lowerContent.includes('vulnerability')) {
      return 'SECURITY';
    }
    
    if (lowerContent.includes('deployment') || lowerContent.includes('deploy')) {
      return 'DEPLOYMENT';
    }
    
    if (lowerContent.includes('testing') || lowerContent.includes('test')) {
      return 'TESTING';
    }
    
    if (lowerContent.includes('troubleshooting') || lowerContent.includes('debug')) {
      return 'TROUBLESHOOTING';
    }
    
    if (lowerContent.includes('architecture') || lowerContent.includes('design')) {
      return 'ARCHITECTURE';
    }
    
    if (lowerContent.includes('performance') || lowerContent.includes('benchmark')) {
      return 'PERFORMANCE';
    }
    
    if (lowerContent.includes('faq') || lowerContent.includes('question')) {
      return 'FAQ';
    }
    
    if (lowerContent.includes('roadmap') || lowerContent.includes('plan')) {
      return 'ROADMAP';
    }
    
    if (lowerContent.includes('support') || lowerContent.includes('help')) {
      return 'SUPPORT';
    }
    
    // По умолчанию - общая документация
    return 'DOCUMENTATION';
  }

  /**
   * Извлечение ссылок на код из документации
   * @param {string} content - содержимое документации
   * @param {string} filePath - путь к файлу
   * @returns {Object} - ссылки на код
   */
  extractCodeReferences(content, filePath) {
    const references = {
      files: [],
      functions: [],
      classes: [],
      packages: []
    };

    // Поиск упоминаний файлов в блоках кода и тексте
    const filePatterns = this.getCodeFilePatterns();

    filePatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        matches.forEach(match => {
          // Извлекаем имя файла из совпадения
          const fileMatch = match.match(/([a-zA-Z0-9_\-\.\/]+\.([a-zA-Z0-9]+))/);
          if (fileMatch) {
            const fileName = fileMatch[1];
            if (!references.files.includes(fileName)) {
              references.files.push(fileName);
            }
          }
        });
      }
    });

    // Поиск упоминаний функций и методов
    const functionPatterns = [
      // В блоках кода: `functionName()`, `methodName()`
      /`([a-zA-Z_][a-zA-Z0-9_]*\(\)?)`/g,
      // В тексте: functionName(), methodName()
      /([a-zA-Z_][a-zA-Z0-9_]*\(\))/g,
      // В описаниях: "функция functionName", "метод methodName"
      /(?:функция|метод|function|method)\s+([a-zA-Z_][a-zA-Z0-9_]*)/gi
    ];

    functionPatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const funcMatch = match.match(/([a-zA-Z_][a-zA-Z0-9_]*)/);
          if (funcMatch) {
            const funcName = funcMatch[1];
            if (!references.functions.includes(funcName) && 
                !['function', 'method', 'функция', 'метод'].includes(funcName.toLowerCase())) {
              references.functions.push(funcName);
            }
          }
        });
      }
    });

    // Поиск упоминаний классов и структур
    const classPatterns = [
      // В блоках кода: `ClassName`, `StructName`
      /`([A-Z][a-zA-Z0-9_]*)`/g,
      // В тексте: ClassName, StructName
      /([A-Z][a-zA-Z0-9_]*)/g,
      // В описаниях: "класс ClassName", "структура StructName"
      /(?:класс|структура|class|struct)\s+([A-Z][a-zA-Z0-9_]*)/gi
    ];

    classPatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const classMatch = match.match(/([A-Z][a-zA-Z0-9_]*)/);
          if (classMatch) {
            const className = classMatch[1];
            if (!references.classes.includes(className) && 
                !['класс', 'структура', 'class', 'struct'].includes(className.toLowerCase())) {
              references.classes.push(className);
            }
          }
        });
      }
    });

    // Поиск упоминаний пакетов и модулей
    const packagePatterns = [
      // В блоках кода: `package.name`, `module.name`
      /`([a-zA-Z0-9_\-\.]+\/[a-zA-Z0-9_\-\.]+)`/g,
      // В тексте: package.name, module.name
      /([a-zA-Z0-9_\-\.]+\/[a-zA-Z0-9_\-\.]+)/g,
      // В описаниях: "пакет package", "модуль module"
      /(?:пакет|модуль|package|module)\s+([a-zA-Z0-9_\-\.\/]+)/gi
    ];

    packagePatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const packageMatch = match.match(/([a-zA-Z0-9_\-\.\/]+)/);
          if (packageMatch) {
            const packageName = packageMatch[1];
            if (!references.packages.includes(packageName) && 
                !['пакет', 'модуль', 'package', 'module'].includes(packageName.toLowerCase())) {
              references.packages.push(packageName);
            }
          }
        });
      }
    });

    return references;
  }
}
