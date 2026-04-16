import fs from 'fs';
import path from 'path';
import glob from 'glob';

/**
 * JSProjectAnalyzer - анализ JS/TS проектов
 * Отвечает за:
 * - Определение типа проекта (JS vs TS)
 * - Работа с package.json/tsconfig.json
 * - Получение информации о проекте
 */
export class JSProjectAnalyzer {
  constructor(projectRoot) {
    this.projectRoot = projectRoot;
    this.tsconfig = this.loadTsConfig();
  }

  /**
   * Получение имени проекта из package.json
   * @returns {string} - имя проекта
   */
  getProjectName() {
    const packageJsonPath = path.join(this.projectRoot, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      try {
        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
        if (packageJson.name) {
          return packageJson.name;
        }
      } catch (error) {
        // Игнорируем ошибки парсинга
      }
    }
    
    // Используем имя папки как fallback
    return path.basename(this.projectRoot);
  }

  /**
   * Извлечение информации о проекте из package.json
   * @returns {Object|null} - информация о package.json или null
   */
  getPackageInfo() {
    const packageJsonPath = path.join(this.projectRoot, 'package.json');
    if (!fs.existsSync(packageJsonPath)) {
      return null;
    }

    try {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      return {
        name: packageJson.name,
        version: packageJson.version,
        description: packageJson.description,
        author: packageJson.author,
        license: packageJson.license,
        keywords: packageJson.keywords,
        repository: packageJson.repository,
        homepage: packageJson.homepage,
        scripts: packageJson.scripts,
        dependencies: packageJson.dependencies,
        devDependencies: packageJson.devDependencies,
        engines: packageJson.engines,
        main: packageJson.main,
        type: packageJson.type
      };
    } catch (error) {
      console.log(`⚠️  Ошибка чтения package.json: ${error.message}`);
      return null;
    }
  }

  /**
   * Получение общей информации о JS/TS проекте
   * @returns {Object} - информация о проекте
   */
  getProjectInfo() {
    const projectName = this.getProjectName();
    const projectType = this.detectProjectType();
    const packageInfo = this.getPackageInfo();
    
    return {
      name: projectName,
      type: projectType,
      package: packageInfo
    };
  }

  /**
   * Определение типа проекта (JS vs TS)
   * @returns {string} - тип проекта
   */
  detectProjectType() {
    const hasPackageJson = fs.existsSync(path.join(this.projectRoot, 'package.json'));
    const hasTsconfig = fs.existsSync(path.join(this.projectRoot, 'tsconfig.json'));
    
    if (hasTsconfig) return 'typescript';
    if (hasPackageJson) {
      // Проверяем наличие TS файлов, чтобы отдать предпочтение TS
      const tsFiles = glob.sync('**/*.ts', { 
        cwd: this.projectRoot, 
        ignore: ['node_modules/**', 'vendor/**', '.git/**', 'dist/**', 'build/**'] 
      }).length;
      if (tsFiles > 0) return 'typescript';
      return 'javascript';
    }
    
    // Определяем по файлам
    const jsFiles = glob.sync('**/*.js', { cwd: this.projectRoot }).length;
    const tsFiles = glob.sync('**/*.ts', { cwd: this.projectRoot }).length;
    
    console.log(`   - JavaScript файлов: ${jsFiles}`);
    console.log(`   - TypeScript файлов: ${tsFiles}`);
    
    if (tsFiles >= jsFiles) return 'typescript';
    return 'javascript';
  }

  /**
   * Загрузка tsconfig.json
   * @returns {Object|null} - конфигурация TypeScript или null
   */
  loadTsConfig() {
    const tsconfigPath = path.join(this.projectRoot, 'tsconfig.json');
    if (!fs.existsSync(tsconfigPath)) {
      return null;
    }

    try {
      const content = fs.readFileSync(tsconfigPath, 'utf8');
      return JSON.parse(content);
    } catch (error) {
      console.log(`⚠️  Ошибка чтения tsconfig.json: ${error.message}`);
      return null;
    }
  }

  /**
   * Разрешение алиасов TypeScript
   * @param {string} importPath - путь импорта
   * @returns {string|null} - разрешенный путь или null
   */
  resolveTsAlias(importPath) {
    if (!this.tsconfig || !this.tsconfig.compilerOptions || !this.tsconfig.compilerOptions.paths) {
      return null;
    }

    const paths = this.tsconfig.compilerOptions.paths;
    
    for (const [pattern, mappings] of Object.entries(paths)) {
      // Убираем * из паттерна для сравнения
      const cleanPattern = pattern.replace('/*', '');
      
      if (importPath.startsWith(cleanPattern)) {
        const mapping = mappings[0];
        if (mapping) {
          // Заменяем * в маппинге на оставшуюся часть пути
          const remainingPath = importPath.substring(cleanPattern.length);
          const resolvedPath = mapping.replace('/*', remainingPath);
          
          // Если есть baseUrl, добавляем его
          if (this.tsconfig.compilerOptions.baseUrl) {
            return path.join(this.tsconfig.compilerOptions.baseUrl, resolvedPath);
          }
          
          return resolvedPath;
        }
      }
    }
    
    return null;
  }

  /**
   * Нормализация пути импорта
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
    let normalized = importPath.replace(/\.(js|ts|jsx|tsx|d\.ts|mjs|cjs|mts|cts)$/, '');
    
    // Если это внешняя библиотека (не относительный путь и не начинается с .)
    if (!normalized.startsWith('./') && !normalized.startsWith('../') && !normalized.startsWith('/') && !normalized.includes('/')) {
      // Это внешняя библиотека, возвращаем null чтобы не искать связи
      return null;
    }
    
    // Поддержка tsconfig paths/baseUrl
    const aliasResolved = this.resolveTsAlias(normalized);
    if (aliasResolved) {
      normalized = aliasResolved;
    } else if (!normalized.startsWith('./') && !normalized.startsWith('../') && !normalized.startsWith('/')) {
      // Путь вида 'src/utils/..' при наличии baseUrl
      if (this.tsconfig && this.tsconfig.baseUrl) {
        const baseFull = path.resolve(this.projectRoot, this.tsconfig.baseUrl);
        const resolvedPath = path.resolve(baseFull, normalized);
        return path.relative(this.projectRoot, resolvedPath);
      }
    }

    // Если это относительный путь
    if (normalized.startsWith('./') || normalized.startsWith('../')) {
      const currentDir = path.dirname(currentFilePath);
      const resolvedPath = path.resolve(this.projectRoot, currentDir, normalized);
      return path.relative(this.projectRoot, resolvedPath);
    }
    
    // Если это абсолютный путь от корня проекта
    if (normalized.startsWith('/')) {
      return normalized.substring(1);
    }
    
    // Если это путь без префикса, пробуем найти относительно текущего файла
    if (!normalized.includes('/')) {
      // Это может быть имя файла в той же директории
      const currentDir = path.dirname(currentFilePath);
      return path.join(currentDir, normalized);
    }
    
    return normalized;
  }
}
