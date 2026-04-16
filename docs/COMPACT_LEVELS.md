# Уровни компактности генерации якорей

## Доступные уровни

### 1. `--full` - Полная версия
- Полная информация о проекте
- Детальная статистика
- Развернутые описания якорей
- Все заголовки и секции

### 2. `--compact` (по умолчанию) - Компактная версия
- Компактная информация о проекте в одну строку
- Ключевые метрики статистики
- Описания якорей до 120 символов
- Сокращенные заголовки областей

### 3. `--minimal` - Минимальная версия
- Только основная информация
- Минимальная статистика
- Описания якорей до 60 символов
- Убраны заголовки областей

### 4. `--ultra-minimal` - Ультра-минимальная версия
- Только заголовок проекта
- Статистика в одну строку
- Все якоря в одну строку
- Описания до 25 символов
- Убраны все лишние слова

## Примеры использования

```bash
# Компактная версия (по умолчанию)
node src/AnchorGenerator.js

# Минимальная версия
node src/AnchorGenerator.js --minimal

# Ультра-минимальная версия
node src/AnchorGenerator.js --ultra-minimal

# Полная версия
node src/AnchorGenerator.js --full
```

## Примеры логов

### Компактная версия (по умолчанию)
```
🚀 Запуск генератора якорей...
📊 Уровень компактности: COMPACT

🧹 Очистка старых якорей...
📝 Генерация файла якорей (COMPACT)...
📋 Создание детальных файлов...

🎉 Генерация завершена!
📁 Проект: anchor-generator
🔧 Тип: JAVASCRIPT
📊 Уровень компактности: COMPACT
```

### Ультра-минимальная версия
```
🚀 Запуск генератора якорей...
📊 Уровень компактности: ULTRA-MINIMAL

🧹 Очистка старых якорей...
📝 Генерация файла якорей (ULTRA-MINIMAL)...
📋 Создание детальных файлов...

🎉 Генерация завершена!
📁 Проект: anchor-generator
🔧 Тип: JAVASCRIPT
📊 Уровень компактности: ULTRA-MINIMAL
```

## Примеры заголовков файлов

### Компактная версия
```markdown
# Project Anchors Map
# Generated automatically for anchor-generator
# Project Type: JAVASCRIPT
# Generated: 2025-09-19T15:08:17.769Z
# Compact Level: COMPACT

# === PROJECT INFO ===

**Project:** anchor-generator | **Type:** JAVASCRIPT | **Generated:** 19.09.2025 | **Level:** COMPACT
```

### Ультра-минимальная версия
```markdown
# anchor-generator [ULTRA-MINIMAL] | 18 components | TC1: "test jsdoc.js..." | LC1: "AnchorGenerator..." | LC2: "JSDescriptionGenerator..." | SC1: "AnchorManager..." | SC2: "DocumentationManager..." | SC3: "FileManager..." | SC4: "GoProjectManager..." | SC5: "GraphManager..." | SC6: "index.js..." | SC7: "JSDocExtractor..." | SC8: "JSFileAnalyzer..." | SC9: "JSProjectAnalyzer..." | SC10: "JSProjectManager..." | SC11: "StatisticsManager..." | SC12: "run.js..." | SC13: "README.md" | UV1: "JSComponentDetector..."
```

## Сравнение размеров

- **Full**: ~2000+ символов
- **Compact**: ~1000 символов (в 2 раза меньше)
- **Minimal**: ~500 символов (в 4 раза меньше)
- **Ultra-minimal**: ~200 символов (в 10+ раз меньше!)

## Рекомендации

- **Full**: для детального анализа проекта
- **Compact**: для ежедневного использования (по умолчанию)
- **Minimal**: для быстрого обзора
- **Ultra-minimal**: для максимальной компактности в ограниченном пространстве