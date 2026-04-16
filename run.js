#!/usr/bin/env node

/**
 * Тестовый скрипт для генерации якорей с разными уровнями компактности
 * 
 * Доступные уровни компактности:
 * - 'compact' (по умолчанию) - компактная версия
 * - 'minimal' - минимальная версия  
 * - 'ultra-minimal' - ультра-минимальная версия (в 5+ раз компактнее)
 * - 'full' - полная версия
 * 
 * Как изменить уровень:
 * 1. Измените значение selectedCompactLevel в функции main()
 * 2. Или раскомментируйте нужные projectPaths
 * 3. Запустите: node run.js
 */

import { AnchorGenerator } from './src/AnchorGenerator.js';

// Укажите пути к проектам для генерации якорей
const projectPaths = [
    './my-project',
];

async function testProject(projectPath, options = {}) {
    const { debug = false, compact = 'compact', detailed = true } = options;

    console.log(`🧪 Тестирование генератора якорей на проекте: ${projectPath}`);
    console.log(`📊 Уровень компактности: ${compact.toUpperCase()}`);
    console.log('='.repeat(60));

    const generator = new AnchorGenerator(projectPath);

    try {
        await generator.generate({
            detailed: detailed,
            debug: debug,
            compact: 'full'
        });
        console.log('\n🎉 Тестирование завершено!');
    } catch (error) {
        console.error('❌ Ошибка при тестировании:', error);
        process.exit(1);
    }
}

// Запускаем тестирование
async function main() {
    const debugMode = false; // Отключаем debug для чистоты вывода

    // Доступные уровни компактности
    const compactLevels = ['compact', 'minimal', 'ultra-minimal', 'full'];

    // Выбираем уровень компактности (можно изменить)
    const compactLevel = process.argv[2] || 'compact';

    console.log(`🚀 Запуск тестирования с уровнем компактности: ${compactLevel.toUpperCase()}\n`);

    for (const projectPath of projectPaths) {
        await testProject(projectPath, {
            debug: debugMode,
            compact: compactLevel,
            detailed: true
        });

        // Добавляем разделитель между проектами
        if (projectPaths.indexOf(projectPath) < projectPaths.length - 1) {
            console.log('\n' + '='.repeat(80) + '\n');
        }
    }
}

main().catch(console.error);
