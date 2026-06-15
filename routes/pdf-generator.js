/**
 * =====================================================================================
 * ФАЙЛ: pdf-generator.js
 * РОЛЬ: Генерация PDF-отчётов для конфигураций ПК.
 * 
 * ОСОБЕННОСТИ:
 *   - ВСЯ ИНФОРМАЦИЯ НА ОДНОЙ СТРАНИЦЕ A4
 *   - Увеличенный читаемый шрифт (9-10pt для основного текста)
 *   - Компактная таблица с оптимизированной высотой строки (20px)
 *   - Полностью на английском языке (без проблем с кириллицей в PDF)
 *   - Логи на русском языке (для удобства разработчика)
 *   - Автоматическая очистка старых временных файлов
 * 
 * ЗАВИСИМОСТИ:
 *   - pdfkit: генерация PDF
 *   - fs: работа с файловой системой
 *   - path: построение путей
 * 
 * АВТОР: PC Configurator Team
 * ДАТА: 2026
 * =====================================================================================
 */

// ---------------------------------------------------------------------
// ИМПОРТ ЗАВИСИМОСТЕЙ
// ---------------------------------------------------------------------

const PDFDocument = require('pdfkit');   // Основная библиотека для создания PDF
const fs = require('fs');                 // Для работы с файлами (чтение/запись/удаление)
const path = require('path');             // Для кросс-платформенного построения путей

// ---------------------------------------------------------------------
// КЛАСС: PDFGenerator
// ---------------------------------------------------------------------

class PDFGenerator {
    
    /**
     * Генерирует PDF-отчёт для конфигурации ПК.
     * 
     * @param {Object} configuration - Объект с данными конфигурации (name, id)
     * @param {Array} components - Массив компонентов (каждый содержит name, price, specifications, category_name)
     * @param {number} totalPrice - Общая стоимость сборки в рублях
     * @param {number} totalPower - Общее энергопотребление в ваттах
     * @returns {Promise<{filePath: string, fileName: string}>} Путь и имя созданного PDF-файла
     * 
     * @example
     * const result = await PDFGenerator.generateConfigurationPDF(
     *   { name: 'Gaming PC' },
     *   componentsArray,
     *   150000,
     *   550
     * );
     * console.log(result.filePath); // /tmp/config_1234567890.pdf
     */
    static async generateConfigurationPDF(configuration, components, totalPrice, totalPower) {
        
        // Оборачиваем весь код в Promise, так как PDFKit использует события (stream.on('finish'))
        return new Promise((resolve, reject) => {
            
            try {
                // -----------------------------------------------------------------
                // 1. ПОДГОТОВКА ВРЕМЕННОГО ФАЙЛА
                // -----------------------------------------------------------------
                
                // Уникальное имя файла на основе временной метки (миллисекунды с 1970 года)
                // Это гарантирует отсутствие конфликтов при одновременной генерации PDF
                const fileName = `config_${Date.now()}.pdf`;
                
                // Абсолютный путь к временной папке (на уровень выше текущей директории)
                const tempDir = path.join(__dirname, '..', 'temp');
                const filePath = path.join(tempDir, fileName);
                
                // Создаём временную папку, если она ещё не существует
                // { recursive: true } создаёт все промежуточные директории
                if (!fs.existsSync(tempDir)) {
                    fs.mkdirSync(tempDir, { recursive: true });
                    console.log(`Создана временная папка: ${tempDir}`);
                }
                
                console.log(`Начинаем генерацию PDF для конфигурации: ${configuration.name}`);
                
                // -----------------------------------------------------------------
                // 2. НАСТРОЙКА PDF-ДОКУМЕНТА
                // -----------------------------------------------------------------
                
                const doc = new PDFDocument({
                    size: 'A4',           // Стандартный формат бумаги 210x297 мм
                    margin: 25,           // Поля со всех сторон (увеличены для читаемости)
                    autoFirstPage: true   // Автоматически создаём первую страницу
                });
                
                doc.addPage = function() {
                    // Пустая функция — попытка создать новую страницу игнорируется
                    // Возвращаем this для совместимости с цепочкой вызовов
                    console.warn('Попытка создать новую страницу заблокирована (всё на одной странице)');
                    return this;
                };
                
                // Создаём поток для записи PDF в файл
                const stream = fs.createWriteStream(filePath);
                doc.pipe(stream);
                
                // -----------------------------------------------------------------
                // 3. ПЕРЕМЕННАЯ ДЛЯ ОТСЛЕЖИВАНИЯ ВЕРТИКАЛЬНОЙ ПОЗИЦИИ
                // -----------------------------------------------------------------
                
                // Текущая Y-координата (от верхнего края страницы)
                // Начинаем с верхнего поля (25px)
                let currentY = 25;
                
                // -----------------------------------------------------------------
                // 4. ЗАГОЛОВОК ДОКУМЕНТА
                // -----------------------------------------------------------------
                
                // Главный заголовок (крупный, жирный)
                doc.fontSize(14)
                   .font('Helvetica-Bold')
                   .fillColor('#1a1a2e')
                   .text('PC CONFIGURATION', { align: 'center' });
                currentY = doc.y + 6;
                
                // Дата и время генерации отчёта
                doc.fontSize(9)
                   .fillColor('#888888')
                   .text(`Generated: ${new Date().toLocaleString('ru-RU')}`, { align: 'center' });
                currentY = doc.y + 12;
                
                console.log(`📅 Дата генерации: ${new Date().toLocaleString('ru-RU')}`);
                
                // Декоративная разделительная линия
                doc.moveTo(25, currentY)
                   .lineTo(585, currentY)  // 585 = ширина A4 (595) минус левое и правое поля (25+25)
                   .lineWidth(0.5)
                   .strokeColor('#cccccc')
                   .stroke();
                currentY += 10;
                
                // -----------------------------------------------------------------
                // 5. БЛОК СВОДКИ (ИТОГОВАЯ СТОИМОСТЬ И МОЩНОСТЬ)
                // -----------------------------------------------------------------
                
                // Рисуем две метрики в одной строке для экономии места
                doc.fontSize(10)
                   .font('Helvetica-Bold')
                   .fillColor('#333333');
                
                // Метка "Итого"
                doc.text('TOTAL COST:', 25, currentY);
                
                // Значение стоимости (синим цветом)
                doc.font('Helvetica')
                   .fillColor('#667eea')
                   .text(`${Math.round(totalPrice).toLocaleString('ru-RU')} RUB`, 120, currentY);
                
                // Метка "Энергопотребление"
                doc.font('Helvetica-Bold')
                   .fillColor('#333333')
                   .text('POWER:', 280, currentY);
                
                // Значение мощности (оранжевым цветом)
                doc.font('Helvetica')
                   .fillColor('#ff9800')
                   .text(`${totalPower} W`, 350, currentY);
                
                currentY += 20;
                
                console.log(`Итоговая стоимость: ${Math.round(totalPrice).toLocaleString('ru-RU')} RUB`);
                console.log(`Энергопотребление: ${totalPower} W`);
                
                // Тонкая разделительная линия
                doc.moveTo(25, currentY)
                   .lineTo(585, currentY)
                   .lineWidth(0.3)
                   .strokeColor('#eeeeee')
                   .stroke();
                currentY += 10;
                
                // -----------------------------------------------------------------
                // 6. ЗАГОЛОВОК ТАБЛИЦЫ КОМПОНЕНТОВ
                // -----------------------------------------------------------------
                
                doc.fontSize(10)
                   .font('Helvetica-Bold')
                   .fillColor('#1a1a2e')
                   .text('COMPONENTS LIST', 25, currentY);
                currentY += 15;
                
                // Определяем позиции колонок таблицы (в пикселях от левого края)
                const colCategory = 25;    // Категория (ширина ~50px)
                const colName = 85;        // Название компонента (ширина ~180px)
                const colSpecs = 265;      // Характеристики (ширина ~170px)
                const colPrice = 520;      // Цена (ширина ~70px, выравнивание вправо)
                
                // Шапка таблицы (жирный шрифт, серый цвет)
                doc.fontSize(9)
                   .font('Helvetica-Bold')
                   .fillColor('#666666');
                
                doc.text('CATEGORY', colCategory, currentY);
                doc.text('COMPONENT NAME', colName, currentY);
                doc.text('KEY SPECS', colSpecs, currentY);
                doc.text('PRICE', colPrice, currentY, { align: 'right' });
                
                currentY += 12;
                
                // Линия под шапкой таблицы
                doc.moveTo(25, currentY)
                   .lineTo(585, currentY)
                   .lineWidth(0.5)
                   .strokeColor('#aaaaaa')
                   .stroke();
                currentY += 8;
                
                // -----------------------------------------------------------------
                // 7. ОТОБРАЖЕНИЕ КОМПОНЕНТОВ (ОСНОВНОЙ БЛОК)
                // -----------------------------------------------------------------
                
                // Сопоставление английских названий категорий с короткими кодами
                // Используем короткие коды для экономии места в колонке "CATEGORY"
                const categoryShortCode = {
                    'CPU': 'CPU',
                    'Motherboard': 'MB',
                    'GPU': 'GPU',
                    'RAM': 'RAM',
                    'Storage': 'SSD',
                    'Power Supply': 'PSU',
                    'Case': 'CASE',
                    'CPU Cooler': 'CLR'
                };
                
                // Порядок отображения категорий (важно: CPU и MB должны идти первыми)
                const categoryOrder = [
                    'CPU', 
                    'Motherboard', 
                    'GPU', 
                    'RAM', 
                    'Storage', 
                    'Power Supply', 
                    'Case', 
                    'CPU Cooler'
                ];
                
                // Группируем компоненты по категориям для удобного перебора
                const groupedByCategory = {};
                
                for (const component of components) {
                    const category = component.category_name;
                    if (!groupedByCategory[category]) {
                        groupedByCategory[category] = [];
                    }
                    groupedByCategory[category].push(component);
                }
                
                console.log(`Всего компонентов: ${components.length}`);
                
                let componentCounter = 0;
                
                // Перебираем категории в заданном порядке
                for (const category of categoryOrder) {
                    const items = groupedByCategory[category];
                    
                    // Пропускаем категории, в которых нет компонентов
                    if (!items || items.length === 0) continue;
                    
                    // Перебираем все компоненты в текущей категории
                    for (const component of items) {
                        componentCounter++;
                        
                        // -----------------------------------------------------------------
                        // 7.1. ФОРМАТИРОВАНИЕ ЦЕНЫ
                        // -----------------------------------------------------------------
                        const price = Math.round(parseFloat(component.price) || 0);
                        
                        // -----------------------------------------------------------------
                        // 7.2. ФОРМАТИРОВАНИЕ НАЗВАНИЯ (ОБРЕЗАЕМ СЛИШКОМ ДЛИННЫЕ)
                        // -----------------------------------------------------------------
                        let componentName = component.name || 'Unknown Component';
                        if (componentName.length > 42) {
                            componentName = componentName.substring(0, 39) + '...';
                        }
                        
                        // -----------------------------------------------------------------
                        // 7.3. СБОР КЛЮЧЕВЫХ ХАРАКТЕРИСТИК
                        // -----------------------------------------------------------------
                        const keySpecs = [];
                        const specs = component.specifications || {};
                        
                        // Производитель (если указан)
                        if (component.manufacturer_name) {
                            keySpecs.push(component.manufacturer_name);
                        }
                        
                        // Процессор: количество ядер и сокет
                        if (specs.cores) keySpecs.push(`${specs.cores}C`);
                        if (specs.socket) keySpecs.push(specs.socket);
                        
                        // Частота (CPU, RAM)
                        if (specs.frequency) keySpecs.push(`${Math.round(specs.frequency / 100) * 100}MHz`);
                        
                        // Видеокарта: объём видеопамяти
                        if (specs.memory_size) {
                            const vram = specs.memory_size;
                            const vramGB = vram >= 1024 ? vram / 1024 : vram;
                            keySpecs.push(`${vramGB}GB VRAM`);
                        }
                        
                        // Накопитель / ОЗУ: объём
                        if (specs.capacity) keySpecs.push(`${specs.capacity}GB`);
                        
                        // Тип памяти (DDR4, DDR5)
                        if (specs.memory_type) keySpecs.push(specs.memory_type);
                        
                        // Блок питания: мощность
                        if (specs.wattage) keySpecs.push(`${specs.wattage}W`);
                        
                        // Корпус / материнская плата: форм-фактор
                        if (specs.form_factor) keySpecs.push(specs.form_factor);
                        
                        // Ограничиваем количество характеристик до 3 (для компактности)
                        let specsLine = keySpecs.slice(0, 3).join(' • ');
                        
                        // Обрезаем слишком длинную строку характеристик
                        if (specsLine.length > 55) {
                            specsLine = specsLine.substring(0, 52) + '...';
                        }
                        
                        // -----------------------------------------------------------------
                        // 7.4. ОТРИСОВКА СТРОКИ КОМПОНЕНТА
                        // -----------------------------------------------------------------
                        
                        // Колонка "Категория" (короткий код, синий цвет)
                        doc.fontSize(9)
                           .font('Helvetica-Bold')
                           .fillColor('#667eea')
                           .text(categoryShortCode[category] || category.substring(0, 4), colCategory, currentY);
                        
                        // Колонка "Название компонента"
                        doc.fontSize(9)
                           .font('Helvetica')
                           .fillColor('#333333')
                           .text(componentName, colName, currentY, { width: 175 });
                        
                        // Колонка "Характеристики" (курсив, серый цвет)
                        doc.fontSize(8.5)
                           .font('Helvetica-Oblique')
                           .fillColor('#888888')
                           .text(specsLine || '—', colSpecs, currentY, { width: 165 });
                        
                        // Колонка "Цена" (выравнивание вправо)
                        doc.fontSize(9)
                           .font('Helvetica')
                           .fillColor('#667eea')
                           .text(`${price.toLocaleString('ru-RU')} RUB`, colPrice, currentY, { align: 'right' });
                        
                        // Переходим к следующей строке (высота строки — 20px)
                        currentY += 20;
                        
                        // Тонкая разделительная линия между компонентами
                        doc.moveTo(25, currentY - 5)
                           .lineTo(585, currentY - 5)
                           .lineWidth(0.2)
                           .strokeColor('#eeeeee')
                           .stroke();
                    }
                }
                
                console.log(`Отрисовано компонентов в таблице: ${componentCounter}`);
                
                // -----------------------------------------------------------------
                // 8. ФУТЕР (ПРИВЯЗАН К НИЖНЕМУ КРАЮ СТРАНИЦЫ)
                // -----------------------------------------------------------------
                
                // Получаем высоту страницы (A4 = 842pt при стандартных настройках)
                const pageHeight = doc.page.height;
                
                // Позиция для футера: от нижнего края отступаем 20px
                const footerY = pageHeight - 22;
                
                doc.fontSize(8)
                   .font('Helvetica')
                   .fillColor('#aaaaaa')
                   .text(
                       'Generated by PC Configurator • All prices are in Russian Rubles (RUB)',
                       25,
                       footerY,
                       { align: 'center', width: 560 }
                   );
                
                // -----------------------------------------------------------------
                // 9. ЗАВЕРШЕНИЕ ДОКУМЕНТА И ВОЗВРАТ РЕЗУЛЬТАТА
                // -----------------------------------------------------------------
                
                // Завершаем документ (обязательно!)
                doc.end();
                
                // Обработчик успешного завершения записи в файл
                stream.on('finish', () => {
                    console.log(`PDF успешно создан: ${fileName} (1 страница)`);
                    
                    // Получаем размер файла для информации
                    const fileSize = fs.statSync(filePath).size;
                    console.log(`Размер файла: ${(fileSize / 1024).toFixed(1)} KB`);
                    console.log(`Путь к файлу: ${filePath}`);
                    
                    resolve({ filePath, fileName });
                });
                
                // Обработчик ошибки записи
                stream.on('error', (error) => {
                    console.error('Ошибка записи PDF файла:', error);
                    reject(error);
                });
                
            } catch (error) {
                // Обработчик критических ошибок (например, проблемы с файловой системой)
                console.error('Критическая ошибка генерации PDF:', error);
                reject(error);
            }
        });
    }
    
    /**
     * Очищает временные PDF-файлы, которые старше 24 часов.
     * 
     * Зачем это нужно?
     *   - Каждый раз при сохранении конфигурации создаётся новый PDF-файл
     *   - Со временем папка temp может заполниться тысячами файлов
     *   - Этот метод удаляет файлы, которые уже не нужны
     * 
     * Когда вызывать?
     *   - Рекомендуется вызывать после каждого сохранения конфигурации
     *   - Также можно настроить cron-задачу для периодической очистки
     * 
     * Принцип работы:
     *   1. Читаем список всех файлов в папке temp
     *   2. Для каждого файла проверяем время последнего изменения (mtime)
     *   3. Если файл старше 24 часов — удаляем
     */
    static cleanupOldFiles() {
        try {
            const tempDir = path.join(__dirname, '..', 'temp');
            
            // Если папки temp не существует — выходим (нечего чистить)
            if (!fs.existsSync(tempDir)) {
                console.log('📁 Временная папка не существует, очистка не требуется');
                return;
            }
            
            // Получаем список всех файлов в папке
            const files = fs.readdirSync(tempDir);
            const now = Date.now();
            const maxAgeMs = 24 * 60 * 60 * 1000;  // 24 часа в миллисекундах
            
            let deletedCount = 0;
            
            console.log(`🧹 Начинаем очистку временных файлов (всего файлов: ${files.length})`);
            
            for (const file of files) {
                const filePath = path.join(tempDir, file);
                
                try {
                    const stats = fs.statSync(filePath);
                    const fileAge = now - stats.mtimeMs;
                    const ageHours = Math.round(fileAge / 3600000);
                    
                    if (fileAge > maxAgeMs) {
                        fs.unlinkSync(filePath);  // Удаляем файл
                        deletedCount++;
                        console.log(`Удалён старый PDF: ${file} (возраст: ${ageHours} часов)`);
                    } else {
                        console.log(`Оставлен свежий файл: ${file} (возраст: ${ageHours} часов)`);
                    }
                } catch (err) {
                    // Логируем ошибку, но не прерываем очистку остальных файлов
                    console.error(`Не удалось удалить ${file}:`, err.message);
                }
            }
            
            if (deletedCount > 0) {
                console.log(`Очистка завершена: удалено ${deletedCount} старых PDF-файлов`);
            } else {
                console.log('Очистка завершена: старых файлов не найдено');
            }
            
        } catch (error) {
            console.error('Ошибка очистки временных файлов:', error);
        }
    }
}

// ---------------------------------------------------------------------
// ЭКСПОРТ КЛАССА ДЛЯ ИСПОЛЬЗОВАНИЯ В ДРУГИХ МОДУЛЯХ
// ---------------------------------------------------------------------

module.exports = PDFGenerator;