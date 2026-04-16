/**
 * JSStatisticsGenerator - генерация статистики для JS/TS проектов
 * Отвечает за:
 * - Генерация статистики проекта
 * - Анализ покрытия документацией
 * - Консольный вывод
 */
export class JSStatisticsGenerator {
  /**
   * Генерация языково-специфичной статистики для JS/TS
   * @param {Map} detailedAnchors - детальная коллекция якорей
   * @param {Object} projectInfo - информация о проекте
   * @returns {string} - языково-специфичная статистика
   */
  generateLanguageSpecificStatistics(detailedAnchors, projectInfo) {
    let content = '';
    
    // Детальная статистика по компонентам
    let totalClasses = 0;
    let totalFunctions = 0;
    let totalMethods = 0;
    let jsdocCount = 0;
    let totalJSDocComments = 0;
    
    // Статистика комментариев по типам компонентов
    let classesWithComments = 0;
    let functionsWithComments = 0;
    let methodsWithComments = 0;
    
    for (const [anchor, info] of detailedAnchors) {
      const analysis = info.analysis;
      
      // Подсчет компонентов
      if (analysis.classes) totalClasses += analysis.classes.length;
      if (analysis.functions) totalFunctions += analysis.functions.length;
      if (analysis.methods) totalMethods += analysis.methods.length;
      
      // Подсчет документации
      const hasJSDoc = analysis.jsdoc && analysis.jsdoc.length > 0;
      
      if (hasJSDoc) {
        jsdocCount++;
        totalJSDocComments += analysis.jsdoc.length;
      }
      
      // Подсчет компонентов с комментариями
      if (hasJSDoc) {
        if (analysis.classes && analysis.classes.length > 0) {
          classesWithComments += analysis.classes.length;
        }
        if (analysis.functions && analysis.functions.length > 0) {
          functionsWithComments += analysis.functions.length;
        }
        if (analysis.methods && analysis.methods.length > 0) {
          methodsWithComments += analysis.methods.length;
        }
      }
    }
    
    // Статистика компонентов
    content += `**Компоненты:**\n`;
    const classesCoverage = totalClasses > 0 ? ((classesWithComments / totalClasses) * 100).toFixed(1) : '0.0';
    const functionsCoverage = totalFunctions > 0 ? ((functionsWithComments / totalFunctions) * 100).toFixed(1) : '0.0';
    const methodsCoverage = totalMethods > 0 ? ((methodsWithComments / totalMethods) * 100).toFixed(1) : '0.0';
    content += `  - Классы: ${totalClasses} (${classesWithComments} с комментариями, ${classesCoverage}%)\n`;
    content += `  - Функции: ${totalFunctions} (${functionsWithComments} с комментариями, ${functionsCoverage}%)\n`;
    content += `  - Методы: ${totalMethods} (${methodsWithComments} с комментариями, ${methodsCoverage}%)\n`;
    content += '\n';
    
    // Статистика документации
    content += `**Документация:**\n`;
    content += `  - JSDoc: ${jsdocCount} файлов (${totalJSDocComments} комментариев)\n`;
    
    // Процент покрытия документацией
    const totalFiles = detailedAnchors.size;
    if (totalFiles > 0) {
      const jsdocCoverage = ((jsdocCount / totalFiles) * 100).toFixed(1);
      content += `  - Покрытие JSDoc: ${jsdocCoverage}%\n`;
    }
    content += '\n';
    
    return content;
  }

  /**
   * Генерация языково-специфичной консольной статистики для JS/TS
   * @param {Map} detailedAnchors - детальная коллекция якорей
   * @param {Object} projectInfo - информация о проекте
   */
  generateLanguageSpecificConsoleStatistics(detailedAnchors, projectInfo) {
    // Детальная статистика по компонентам
    let totalClasses = 0;
    let totalFunctions = 0;
    let totalMethods = 0;
    let jsdocCount = 0;
    let totalJSDocComments = 0;
    
    // Статистика комментариев по типам компонентов
    let classesWithComments = 0;
    let functionsWithComments = 0;
    let methodsWithComments = 0;
    
    for (const [anchor, info] of detailedAnchors) {
      const analysis = info.analysis;
      
      // Подсчет компонентов
      if (analysis.classes) totalClasses += analysis.classes.length;
      if (analysis.functions) totalFunctions += analysis.functions.length;
      if (analysis.methods) totalMethods += analysis.methods.length;
      
      // Подсчет документации
      const hasJSDoc = analysis.jsdoc && analysis.jsdoc.length > 0;
      
      if (hasJSDoc) {
        jsdocCount++;
        totalJSDocComments += analysis.jsdoc.length;
      }
      
      // Подсчет компонентов с комментариями
      if (hasJSDoc) {
        if (analysis.classes && analysis.classes.length > 0) {
          classesWithComments += analysis.classes.length;
        }
        if (analysis.functions && analysis.functions.length > 0) {
          functionsWithComments += analysis.functions.length;
        }
        if (analysis.methods && analysis.methods.length > 0) {
          methodsWithComments += analysis.methods.length;
        }
      }
    }
    
    // Статистика компонентов
    console.log(`\n🔧 Компоненты:`);
    const classesCoverage = totalClasses > 0 ? ((classesWithComments / totalClasses) * 100).toFixed(1) : '0.0';
    const functionsCoverage = totalFunctions > 0 ? ((functionsWithComments / totalFunctions) * 100).toFixed(1) : '0.0';
    const methodsCoverage = totalMethods > 0 ? ((methodsWithComments / totalMethods) * 100).toFixed(1) : '0.0';
    console.log(`   - Классы: ${totalClasses} (${classesWithComments} с комментариями, ${classesCoverage}%)`);
    console.log(`   - Функции: ${totalFunctions} (${functionsWithComments} с комментариями, ${functionsCoverage}%)`);
    console.log(`   - Методы: ${totalMethods} (${methodsWithComments} с комментариями, ${methodsCoverage}%)`);
    
    // Статистика документации
    console.log(`\n📚 Документация:`);
    console.log(`   - JSDoc документация: ${jsdocCount} файлов (${totalJSDocComments} комментариев)`);
    
    // Процент покрытия документацией
    const totalFiles = detailedAnchors.size;
    if (totalFiles > 0) {
      const jsdocCoverage = ((jsdocCount / totalFiles) * 100).toFixed(1);
      console.log(`   - Покрытие JSDoc: ${jsdocCoverage}%`);
    }
  }

  /**
   * Генерация секции информации о проекте для JS/TS
   * @param {Object} projectInfo - информация о проекте
   * @returns {string} - содержимое секции
   */
  generateProjectInfoSection(projectInfo) {
    let content = '';
    
    if (projectInfo.package) {
      content += '## Package Information\n\n';
      const pkg = projectInfo.package;
      
      if (pkg.description) {
        content += `**Description:** ${pkg.description}\n`;
      }
      if (pkg.version) {
        content += `**Version:** ${pkg.version}\n`;
      }
      if (pkg.author) {
        const author = typeof pkg.author === 'string' ? pkg.author : pkg.author.name || pkg.author.email || 'Unknown';
        content += `**Author:** ${author}\n`;
      }
      if (pkg.license) {
        content += `**License:** ${pkg.license}\n`;
      }
      if (pkg.homepage) {
        content += `**Homepage:** ${pkg.homepage}\n`;
      }
      if (pkg.repository) {
        const repo = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository.url || pkg.repository;
        content += `**Repository:** ${repo}\n`;
      }
      if (pkg.keywords && pkg.keywords.length > 0) {
        content += `**Keywords:** ${pkg.keywords.join(', ')}\n`;
      }
      if (pkg.engines) {
        content += `**Engines:** ${JSON.stringify(pkg.engines)}\n`;
      }
      if (pkg.main) {
        content += `**Main:** ${pkg.main}\n`;
      }
      if (pkg.type) {
        content += `**Type:** ${pkg.type}\n`;
      }
      
      // Статистика зависимостей
      const depsCount = pkg.dependencies ? Object.keys(pkg.dependencies).length : 0;
      const devDepsCount = pkg.devDependencies ? Object.keys(pkg.devDependencies).length : 0;
      content += `**Dependencies:** ${depsCount} (${devDepsCount} dev)\n`;
      
      // Основные скрипты
      if (pkg.scripts && Object.keys(pkg.scripts).length > 0) {
        content += `**Scripts:** ${Object.keys(pkg.scripts).join(', ')}\n`;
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
    if (projectInfo.package) {
      const pkg = projectInfo.package;
      if (pkg.version) {
        console.log(`📦 Версия: ${pkg.version}`);
      }
      if (pkg.license) {
        console.log(`📄 Лицензия: ${pkg.license}`);
      }
      if (pkg.dependencies) {
        console.log(`📦 Зависимости: ${Object.keys(pkg.dependencies).length}`);
      }
    }
  }
}
