/**
 * =====================================================================================
 * ФАЙЛ: routes/api.js
 * РОЛЬ: Центральный REST API сервера. Обрабатывает все AJAX-запросы с фронтенда:
 *        - CRUD операций с компонентами
 *        - Сохранение/загрузку/удаление конфигураций
 *        - Проверку совместимости (сложная бизнес-логика)
 *        - Генерацию и скачивание PDF
 *        - Административную панель (CRUD + авторизация)
 * АВТОР: Разработчик
 * ЛИЦЕНЗИЯ: Курсовая работа / Учебный проект
 * =====================================================================================
 */

// ---------------------------------------------------------------------
// 1. Импорт зависимостей
// ---------------------------------------------------------------------

// Класс для генерации PDF-отчетов (вынесен в отдельный модуль)
const PDFGenerator = require('./pdf-generator');

// Express для создания роутера и работы с HTTP
const express = require('express');

// Создаем экземпляр роутера (мини-приложение внутри Express)
const router = express.Router();

// Встроенный модуль Node.js для работы с путями файлов
const path = require('path');

// Встроенный модуль для работы с файловой системой (чтение/удаление временных файлов)
const fs = require('fs');

// ---------------------------------------------------------------------
// 2. API для работы с компонентами (публичная часть)
// ---------------------------------------------------------------------

/**
 * GET /api/components/:category
 * Возвращает список компонентов указанной категории с фильтрацией и сортировкой.
 * 
 * Параметры URL:
 *   :category - категория компонентов (CPU, GPU, RAM, Motherboard и т.д.)
 * 
 * Query-параметры (опциональные):
 *   manufacturer - фильтр по производителю (например, Intel, AMD)
 *   minPrice     - минимальная цена (число)
 *   maxPrice     - максимальная цена (число)
 *   sort         - сортировка: 'price_asc', 'price_desc' или любое другое значение (по имени)
 * 
 * Возвращает: JSON-массив компонентов с полями:
 *   id, name, price, power_consumption, manufacturer_name, category_name и др.
 */
router.get('/components/:category', async (req, res) => {
    try {
        // Получаем пул соединений с БД, который был сохранен в server.js (app.locals.pool)
        const pool = req.app.locals.pool;
        
        // Извлекаем категорию из динамического сегмента URL
        const { category } = req.params;
        
        // Извлекаем все параметры фильтрации из строки запроса (query string)
        const { manufacturer, minPrice, maxPrice, sort } = req.query;
        
        // Базовый SQL-запрос с JOIN-ами для получения производителя и категории
        // CAST и CONVERT используются для безопасного преобразования типов данных
        let query = `
            SELECT 
                c.id, 
                c.name, 
                CAST(c.price AS DECIMAL(10,2)) as price,
                CAST(c.power_consumption AS UNSIGNED) as power_consumption,
                c.release_year, 
                c.image_url, 
                c.description,
                c.created_at,
                c.updated_at,
                m.name as manufacturer_name, 
                cat.name as category_name
            FROM components c
            JOIN manufacturers m ON c.manufacturer_id = m.id
            JOIN categories cat ON c.category_id = cat.id
            WHERE cat.name = ?
        `;
        
        // Массив для безопасной подстановки значений (защита от SQL-инъекций)
        const params = [category];
        
        // Динамическое добавление фильтра по производителю
        if (manufacturer) {
            query += ' AND m.name = ?';
            params.push(manufacturer);
        }
        
        // Фильтр по минимальной цене
        if (minPrice) {
            query += ' AND c.price >= ?';
            params.push(minPrice);
        }
        
        // Фильтр по максимальной цене
        if (maxPrice) {
            query += ' AND c.price <= ?';
            params.push(maxPrice);
        }
        
        // Добавление сортировки в зависимости от параметра sort
        if (sort === 'price_asc') {
            query += ' ORDER BY c.price ASC';        // Сначала дешёвые
        } else if (sort === 'price_desc') {
            query += ' ORDER BY c.price DESC';       // Сначала дорогие
        } else {
            query += ' ORDER BY c.name ASC';         // По умолчанию — по алфавиту
        }
        
        // Выполняем запрос к базе данных (async/await)
        const [rows] = await pool.execute(query, params);
        
        // Отправляем результат клиенту в формате JSON
        res.json(rows);
        
    } catch (error) {
        // Логируем ошибку на сервере для отладки
        console.error('❌ Ошибка при получении компонентов:', error);
        
        // Отправляем клиенту стандартный ответ об ошибке сервера
        res.status(500).json({ error: 'Ошибка сервера при загрузке компонентов' });
    }
});

/**
 * GET /api/component/:id
 * Возвращает детальную информацию о конкретном компоненте, включая его спецификации
 * из соответствующей таблицы (cpus, gpus, rams и т.д.).
 * 
 * Параметры URL:
 *   :id - уникальный идентификатор компонента (число)
 * 
 * Возвращает: JSON-объект компонента с полем specifications (объект с характеристиками)
 */
router.get('/component/:id', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        
        // 1. Получаем общую информацию о компоненте (производитель, категория, цена и т.д.)
        const [componentRows] = await pool.execute(`
            SELECT c.*, m.name as manufacturer_name, cat.name as category_name
            FROM components c
            JOIN manufacturers m ON c.manufacturer_id = m.id
            JOIN categories cat ON c.category_id = cat.id
            WHERE c.id = ?
        `, [id]);
        
        // Если компонент с таким ID не найден — возвращаем 404 Not Found
        if (componentRows.length === 0) {
            return res.status(404).json({ error: 'Компонент не найден' });
        }
        
        const component = componentRows[0];
        
        // Приводим название категории к нижнему регистру для удобства switch
        const category = component.category_name.toLowerCase();
        
        // 2. Определяем, из какой специфической таблицы нужно получить данные
        //    В зависимости от категории — свой набор дополнительных полей
        let specQuery = '';
        switch(category) {
            case 'gpu':
                specQuery = 'SELECT * FROM gpus WHERE component_id = ?';
                break;
            case 'cpu':
                specQuery = 'SELECT * FROM cpus WHERE component_id = ?';
                break;
            case 'ram':
                specQuery = 'SELECT * FROM rams WHERE component_id = ?';
                break;
            case 'power supply':
                specQuery = 'SELECT * FROM power_supplies WHERE component_id = ?';
                break;
            case 'motherboard':
                specQuery = 'SELECT * FROM motherboards WHERE component_id = ?';
                break;
            case 'case':
                specQuery = 'SELECT * FROM cases WHERE component_id = ?';
                break;
            case 'cpu cooler':
                specQuery = 'SELECT * FROM cpu_coolers WHERE component_id = ?';
                break;
            case 'storage':
                specQuery = 'SELECT * FROM storages WHERE component_id = ?';
                break;
            default:
                specQuery = null;  // Для неизвестной категории спецификаций нет
        }
        
        // 3. Загружаем спецификации, если они есть
        let specs = {};
        if (specQuery) {
            const [specRows] = await pool.execute(specQuery, [id]);
            if (specRows.length > 0) {
                specs = specRows[0];
                
                // --- Обработка сложных полей (массивы, хранящиеся как строки) ---
                
                // Для кулеров: compatible_sockets может быть строкой вида "LGA1700, AM5, AM4"
                if (specs.compatible_sockets && typeof specs.compatible_sockets === 'string') {
                    specs.compatible_sockets = specs.compatible_sockets.split(', ').map(s => s.trim());
                }
                
                // Для корпусов: compatible_form_factors хранится как строка с квадратными скобками
                // Пример: "['ATX', 'Micro-ATX']" → превращаем в массив ['ATX', 'Micro-ATX']
                if (specs.compatible_form_factors && typeof specs.compatible_form_factors === 'string') {
                    let cleanedString = specs.compatible_form_factors.trim();
                    
                    // Убираем квадратные скобки, если они есть
                    if (cleanedString.startsWith('[') && cleanedString.endsWith(']')) {
                        cleanedString = cleanedString.slice(1, -1);
                    }
                    
                    // Убираем кавычки (одинарные и двойные)
                    cleanedString = cleanedString.replace(/["']/g, '');
                    
                    // Разделяем по запятым и фильтруем пустые значения
                    specs.compatible_form_factors = cleanedString.split(',')
                        .map(f => f.trim())
                        .filter(f => f.length > 0);
                }
                
                // Для кулеров: создаем удобное поле dimensions из отдельных размеров
                if (category === 'cpu cooler' && specs.cooler_length && specs.cooler_width && specs.cooler_height) {
                    specs.dimensions = `${specs.cooler_length}x${specs.cooler_width}x${specs.cooler_height} мм`;
                }
            }
        }
        
        // 4. Объединяем общую информацию и спецификации в один объект
        res.json({
            ...component,
            specifications: specs
        });
        
    } catch (error) {
        console.error('❌ Ошибка при получении компонента:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});


/**
 * GET /api/manufacturers/:category
 * Возвращает список производителей для указанной категории.
 * Используется для заполнения выпадающего списка фильтра на фронтенде.
 * 
 * Параметры URL:
 *   :category - категория (CPU, GPU и т.д.)
 * 
 * Возвращает: JSON-массив объектов { id, name }
 */
router.get('/manufacturers/:category', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { category } = req.params;
        
        // SELECT DISTINCT — чтобы не было дубликатов (один производитель может иметь несколько компонентов)
        const [rows] = await pool.execute(`
            SELECT DISTINCT m.id, m.name
            FROM manufacturers m
            JOIN components c ON m.id = c.manufacturer_id
            JOIN categories cat ON c.category_id = cat.id
            WHERE cat.name = ?
            ORDER BY m.name
        `, [category]);
        
        res.json(rows);
        
    } catch (error) {
        console.error('❌ Ошибка при получении производителей:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// ---------------------------------------------------------------------
// 3. СЛОЖНАЯ ЛОГИКА: ПРОВЕРКА СОВМЕСТИМОСТИ КОМПОНЕНТОВ
// ---------------------------------------------------------------------

/**
 * POST /api/check-compatibility
 * Выполняет глубокую проверку совместимости всех выбранных компонентов.
 * Проверяет: сокеты, типы памяти, мощность БП, размеры корпуса, форм-факторы и многое другое.
 * 
 * Тело запроса (JSON):
 *   {
 *     "components": [1, 2, 3, ...]  // массив ID компонентов
 *   }
 * 
 * Возвращает:
 *   {
 *     "compatible": boolean,      // true если нет критических ошибок
 *     "issues": string[],         // массив критических проблем (несовместимость)
 *     "warnings": string[]        // массив предупреждений (рекомендации)
 *   }
 */
router.post('/check-compatibility', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { components } = req.body;
        
        // Валидация входных данных
        if (!components || !Array.isArray(components)) {
            return res.status(400).json({ error: 'Неверный формат данных: ожидается массив ID' });
        }
        
        // -----------------------------------------------------------------
        // Шаг 1: Загружаем полную информацию о всех выбранных компонентах
        //        (общие данные + специфические характеристики)
        // -----------------------------------------------------------------
        const componentDetails = [];
        for (const componentId of components) {
            // Используем ранее созданный эндпоинт /api/component/:id
            // ВАЖНО: fetch из Node.js (не браузерный) — используем полный URL
            const response = await fetch(`http://localhost:${process.env.PORT || 3000}/api/component/${componentId}`);
            if (response.ok) {
                const component = await response.json();
                componentDetails.push(component);
            }
        }
        
        if (componentDetails.length === 0) {
            return res.status(404).json({ error: 'Не удалось получить информацию о компонентах' });
        }
        
        // -----------------------------------------------------------------
        // Шаг 2: Вызываем функцию проверки совместимости (описана ниже)
        // -----------------------------------------------------------------
        const compatibility = checkComponentsCompatibility(componentDetails);
        
        // Возвращаем результат клиенту
        res.json({
            compatible: compatibility.compatible,
            issues: compatibility.issues,
            warnings: compatibility.warnings
        });
        
    } catch (error) {
        console.error('❌ Ошибка при проверке совместимости:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * Функция проверки совместимости компонентов (ядро всей логики).
 * 
 * @param {Array} components - массив объектов компонентов с полями category_name, specifications и т.д.
 * @returns {Object} { compatible: boolean, issues: string[], warnings: string[] }
 * 
 * Проверяемые параметры:
 *   1. Обязательные компоненты (CPU, MB, RAM, Storage, PSU)
 *   2. Совместимость сокетов CPU и материнской платы
 *   3. Тип и частота оперативной памяти
 *   4. Мощность блока питания (с запасом 20%)
 *   5. Длина видеокарты и корпуса
 *   6. Высота кулера процессора
 *   7. Форм-фактор материнской платы и корпуса
 *   8. Версия PCI-E
 *   9. Наличие M.2 слотов для NVMe
 *   10. Наличие встроенной графики в процессоре (если нет видеокарты)
 */
function checkComponentsCompatibility(components) {
    // Логируем начало проверки (для отладки)
    console.log('🔍 Проверка совместимости для компонентов:', 
        components.map(c => ({ name: c.name, category: c.category_name }))
    );
    
    // Массивы для сбора проблем и предупреждений
    const issues = [];      // Критические ошибки (несовместимость)
    const warnings = [];    // Некритичные рекомендации
    let compatible = true;   // Флаг общей совместимости
    
    // -----------------------------------------------------------------
    // Шаг 1: Находим ключевые компоненты по категориям
    // -----------------------------------------------------------------
    const cpu = components.find(c => c.category_name === 'CPU');
    const motherboard = components.find(c => c.category_name === 'Motherboard');
    const ram = components.find(c => c.category_name === 'RAM');
    const gpu = components.find(c => c.category_name === 'GPU');
    const psu = components.find(c => c.category_name === 'Power Supply');
    const pcCase = components.find(c => c.category_name === 'Case');
    const storage = components.find(c => c.category_name === 'Storage');
    const cooler = components.find(c => c.category_name === 'CPU Cooler');
    
    // -----------------------------------------------------------------
    // Шаг 2: Проверка наличия обязательных компонентов
    // -----------------------------------------------------------------
    const requiredComponents = [
        { comp: cpu, name: 'процессор' },
        { comp: motherboard, name: 'материнская плата' },
        { comp: ram, name: 'оперативная память' },
        { comp: storage, name: 'накопитель' },
        { comp: psu, name: 'блок питания' }
    ];
    
    requiredComponents.forEach(item => {
        if (!item.comp) {
            issues.push(`❌ Отсутствует обязательный компонент: ${item.name}`);
        }
    });
    
    // Если нет обязательных компонентов — дальнейшая проверка бессмысленна
    if (issues.length > 0) {
        return { compatible: false, issues, warnings };
    }
    
    // -----------------------------------------------------------------
    // Шаг 3: Проверка совместимости CPU и материнской платы (СОКЕТ)
    // -----------------------------------------------------------------
    if (cpu && motherboard) {
        const cpuSocket = cpu.specifications?.socket;
        const mbSocket = motherboard.specifications?.socket;
        
        if (cpuSocket && mbSocket) {
            // Словарь совместимых сокетов (можно расширять)
            const socketCompatibility = {
                'LGA1700': ['LGA1700'],
                'LGA1200': ['LGA1200'],
                'LGA1151': ['LGA1151'],
                'AM5': ['AM5'],
                'AM4': ['AM4']
            };
            
            // Получаем список совместимых сокетов для данного CPU
            const compatibleSockets = socketCompatibility[cpuSocket] || [cpuSocket];
            
            // Проверяем, входит ли сокет материнской платы в список совместимых
            if (!compatibleSockets.includes(mbSocket)) {
                issues.push(`❌ Несовместимость сокетов: процессор (${cpuSocket}) не подходит к материнской плате (${mbSocket})`);
            } else {
                console.log(`✅ Сокеты совместимы: ${cpuSocket} ↔ ${mbSocket}`);
            }
        } else {
            warnings.push(`⚠️ Не удалось проверить совместимость сокетов: ${!cpuSocket ? 'нет данных о сокете процессора' : ''} ${!mbSocket ? 'нет данных о сокете материнской платы' : ''}`);
        }
    }
    
    // -----------------------------------------------------------------
    // Шаг 4: Проверка оперативной памяти (тип, частота, максимальный объем)
    // -----------------------------------------------------------------
    if (ram && motherboard) {
        const ramType = ram.specifications?.memory_type;
        const mbRamType = motherboard.specifications?.memory_type;
        const ramFrequency = ram.specifications?.frequency;
        const mbMaxFrequency = motherboard.specifications?.max_memory_frequency;
        const ramCapacity = ram.specifications?.capacity;
        const mbMaxMemory = motherboard.specifications?.max_memory;
        
        // 4.1. Проверка типа памяти (DDR4, DDR5 и т.д.)
        if (ramType && mbRamType) {
            if (ramType !== mbRamType) {
                issues.push(`❌ Несовместимый тип памяти: ОЗУ (${ramType}) не поддерживается материнской платой (${mbRamType})`);
            }
        } else {
            warnings.push(`⚠️ Не удалось проверить тип памяти: ${!ramType ? 'нет данных об ОЗУ' : ''} ${!mbRamType ? 'нет данных о материнской плате' : ''}`);
        }
        
        // 4.2. Проверка частоты памяти (если частота ОЗУ выше поддерживаемой — она снизится автоматически)
        if (ramFrequency && mbMaxFrequency) {
            if (ramFrequency > mbMaxFrequency) {
                warnings.push(`⚠️ Частота ОЗУ (${ramFrequency} МГц) выше максимальной поддерживаемой платой (${mbMaxFrequency} МГц). Память будет работать на пониженной частоте.`);
            }
        }
        
        // 4.3. Проверка максимального объема памяти
        if (ramCapacity && mbMaxMemory && ramCapacity > mbMaxMemory) {
            issues.push(`❌ Объем ОЗУ (${ramCapacity} ГБ) превышает максимально поддерживаемый платой (${mbMaxMemory} ГБ)`);
        }
    }
    
    // -----------------------------------------------------------------
    // Шаг 5: Проверка блока питания (расчет потребляемой мощности + запас 20%)
    // -----------------------------------------------------------------
    if (psu) {
        // Суммируем энергопотребление всех выбранных компонентов
        let totalPower = 0;
        components.forEach(comp => {
            if (comp.power_consumption) {
                totalPower += comp.power_consumption;
            }
        });
        
        const psuWattage = psu.specifications?.wattage;
        
        if (psuWattage) {
            // Рекомендуемая мощность = общее потребление * 1.2 (20% запаса)
            const recommendedWattage = Math.round(totalPower * 1.2);
            
            if (totalPower > psuWattage) {
                issues.push(`❌ Блок питания (${psuWattage} Вт) недостаточно мощный для системы (потребление: ${totalPower} Вт)`);
            } else if (recommendedWattage > psuWattage) {
                warnings.push(`⚠️ Рекомендуется блок питания мощнее: ${recommendedWattage} Вт (текущий: ${psuWattage} Вт)`);
            }
        } else {
            warnings.push('⚠️ Не удалось проверить мощность блока питания: отсутствуют данные');
        }
    }
    
    // -----------------------------------------------------------------
    // Шаг 6: Проверка размеров видеокарты и корпуса
    // -----------------------------------------------------------------
    if (gpu && pcCase) {
        const gpuLength = gpu.specifications?.length;
        const caseMaxGpuLength = pcCase.specifications?.max_gpu_length;
        
        if (gpuLength && caseMaxGpuLength) {
            if (gpuLength > caseMaxGpuLength) {
                issues.push(`❌ Видеокарта (${gpuLength} мм) слишком длинная для корпуса (максимум: ${caseMaxGpuLength} мм)`);
            } else if (gpuLength > caseMaxGpuLength * 0.9) {
                warnings.push(`⚠️ Видеокарта (${gpuLength} мм) занимает почти всё доступное пространство в корпусе (${caseMaxGpuLength} мм)`);
            }
        }
    }
    
    // -----------------------------------------------------------------
    // Шаг 7: Проверка кулера процессора (высота + совместимость сокетов)
    // -----------------------------------------------------------------
    if (cooler && pcCase) {
        let coolerHeight = null;
        
        // Получаем высоту кулера из разных возможных полей
        if (cooler.specifications?.cooler_height) {
            coolerHeight = cooler.specifications.cooler_height;
        } else if (cooler.specifications?.dimensions) {
            // Парсим строку вида "120x120x150 мм"
            const dimensions = cooler.specifications.dimensions.split('x');
            if (dimensions.length >= 3) {
                coolerHeight = parseInt(dimensions[2]);
            }
        }
        
        const caseMaxCoolerHeight = pcCase.specifications?.max_cpu_cooler_height;
        
        if (coolerHeight && caseMaxCoolerHeight) {
            if (coolerHeight > caseMaxCoolerHeight) {
                issues.push(`❌ Кулер процессора (${coolerHeight} мм) слишком высокий для корпуса (максимум: ${caseMaxCoolerHeight} мм)`);
            }
        }
        
        // Проверка совместимости сокетов кулера с процессором
        if (cpu && cooler) {
            const cpuSocket = cpu.specifications?.socket;
            const coolerSockets = cooler.specifications?.compatible_sockets;
            
            if (cpuSocket && coolerSockets) {
                // coolerSockets может быть массивом или строкой
                let socketsList = [];
                if (Array.isArray(coolerSockets)) {
                    socketsList = coolerSockets;
                } else if (typeof coolerSockets === 'string') {
                    socketsList = coolerSockets.split(', ').map(s => s.trim());
                }
                
                if (socketsList.length > 0 && !socketsList.includes(cpuSocket)) {
                    warnings.push(`⚠️ Кулер процессора может не поддерживать сокет ${cpuSocket}. Поддерживаемые сокеты: ${socketsList.join(', ')}`);
                }
            }
        }
    }
    
    // -----------------------------------------------------------------
    // Шаг 8: Проверка форм-фактора материнской платы и корпуса
    // -----------------------------------------------------------------
    if (motherboard && pcCase) {
        const mbFormFactor = motherboard.specifications?.form_factor;
        let caseFormFactors = pcCase.specifications?.compatible_form_factors;
        
        if (mbFormFactor && caseFormFactors) {
            let compatibleFormFactors = [];
            
            // Приводим caseFormFactors к массиву (может быть строкой JSON)
            if (Array.isArray(caseFormFactors)) {
                compatibleFormFactors = caseFormFactors;
            } else if (typeof caseFormFactors === 'string') {
                // Очищаем строку от квадратных скобок и кавычек
                let cleaned = caseFormFactors.trim();
                if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
                    cleaned = cleaned.slice(1, -1);
                }
                cleaned = cleaned.replace(/["']/g, '');
                compatibleFormFactors = cleaned.split(',').map(f => f.trim()).filter(f => f.length > 0);
            }
            
            if (compatibleFormFactors.length > 0 && !compatibleFormFactors.includes(mbFormFactor)) {
                issues.push(`❌ Форм-фактор материнской платы (${mbFormFactor}) не поддерживается корпусом. Поддерживаемые: ${compatibleFormFactors.join(', ')}`);
            }
        } else {
            warnings.push('⚠️ Не удалось проверить форм-фактор: отсутствуют данные');
        }
    }
    
    // -----------------------------------------------------------------
    // Шаг 9: Проверка версии PCI-E (видеокарта и материнская плата)
    // -----------------------------------------------------------------
    if (gpu && motherboard) {
        const gpuInterface = gpu.specifications?.interface;
        const mbPcieVersion = motherboard.specifications?.pcie_version;
        
        if (gpuInterface && mbPcieVersion) {
            // Извлекаем версию PCI-E из строки интерфейса видеокарты
            const gpuPcieVersion = gpuInterface.includes('5.0') ? 'PCI-E 5.0' : 
                                  gpuInterface.includes('4.0') ? 'PCI-E 4.0' : 
                                  'PCI-E 3.0';
            
            // PCI-E обратно совместим, но могут быть потери производительности
            if (gpuPcieVersion === 'PCI-E 5.0' && mbPcieVersion === 'PCI-E 4.0') {
                warnings.push(`⚠️ Видеокарта поддерживает PCI-E 5.0, но материнская плата только PCI-E 4.0. Производительность может быть ограничена.`);
            }
        }
    }
    
    // -----------------------------------------------------------------
    // Шаг 10: Проверка наличия M.2 слота для NVMe накопителей
    // -----------------------------------------------------------------
    if (storage && motherboard) {
        const storageInterface = storage.specifications?.interface;
        const mbM2Slots = motherboard.specifications?.m2_slots_count;
        
        if (storageInterface && storageInterface.includes('M.2') && mbM2Slots < 1) {
            warnings.push(`⚠️ Материнская плата не имеет M.2 слотов для установки NVMe накопителя`);
        }
    }
    
    // -----------------------------------------------------------------
    // Шаг 11: Проверка встроенной графики процессора (если нет видеокарты)
    // -----------------------------------------------------------------
    if (compatible && !gpu && cpu?.specifications?.has_integrated_gpu === 'no') {
        warnings.push('⚠️ Отсутствует видеокарта, а процессор не имеет встроенной графики. Изображения на мониторе не будет!');
    }
    
    // -----------------------------------------------------------------
    // Шаг 12: Финальный вердикт
    // -----------------------------------------------------------------
    if (issues.length > 0) {
        compatible = false;
    }
    
    // Если нет критических ошибок, но мало компонентов — предупреждение
    if (compatible && components.length < 5) {
        warnings.push('⚠️ Рекомендуется добавить все основные компоненты для полной проверки совместимости');
    }
    
    // Логируем результат для отладки
    console.log(`📊 Результат проверки: compatible=${compatible}, issues=${issues.length}, warnings=${warnings.length}`);
    
    return { compatible, issues, warnings };
}

// ---------------------------------------------------------------------
// 4. API для работы с конфигурациями (CRUD + PDF)
// ---------------------------------------------------------------------

/**
 * GET /api/configurations
 * Возвращает список всех сохраненных конфигураций.
 * Используется на странице /my-configurations.
 * 
 * Возвращает: массив конфигураций с полями id, name, total_price, total_power, created_at
 */
router.get('/configurations', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        
        // Подзапрос для получения количества компонентов в каждой конфигурации
        const [rows] = await pool.execute(`
            SELECT c.*, 
                   (SELECT COUNT(*) FROM configuration_components 
                    WHERE configuration_id = c.id) as component_count
            FROM configurations c
            ORDER BY c.created_at DESC
        `);
        
        res.json(rows);
        
    } catch (error) {
        console.error('❌ Ошибка при получении конфигураций:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/configuration/:id
 * Возвращает полную информацию о конкретной конфигурации (включая все компоненты).
 * 
 * Параметры URL:
 *   :id - ID конфигурации
 * 
 * Возвращает: объект конфигурации с полем components (массив)
 */
router.get('/configuration/:id', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        
        // Получаем основную информацию о конфигурации
        const [configRows] = await pool.execute(`
            SELECT * FROM configurations WHERE id = ?
        `, [id]);
        
        if (configRows.length === 0) {
            return res.status(404).json({ error: 'Конфигурация не найдена' });
        }
        
        const config = configRows[0];
        
        // Получаем все компоненты, входящие в эту конфигурацию
        const [componentRows] = await pool.execute(`
            SELECT cc.*, comp.*, cat.name as category_name, m.name as manufacturer_name
            FROM configuration_components cc
            JOIN components comp ON cc.component_id = comp.id
            JOIN categories cat ON comp.category_id = cat.id
            JOIN manufacturers m ON comp.manufacturer_id = m.id
            WHERE cc.configuration_id = ?
        `, [id]);
        
        config.components = componentRows;
        
        res.json(config);
        
    } catch (error) {
        console.error('❌ Ошибка при получении конфигурации:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * POST /api/save-configuration
 * Сохраняет новую конфигурацию в базу данных и генерирует PDF-отчет.
 * 
 * Тело запроса (JSON):
 *   {
 *     "name": "Название сборки",
 *     "components": [ { id: 1, category_id: 2, quantity: 1 }, ... ],
 *     "totalPrice": 50000,
 *     "totalPower": 450
 *   }
 * 
 * Возвращает:
 *   {
 *     "success": true,
 *     "configId": 123,
 *     "message": "Конфигурация успешно сохранена"
 *   }
 */
router.post('/save-configuration', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { name, components, totalPrice, totalPower } = req.body;
        
        console.log(`💾 Сохранение конфигурации: ${name}, компонентов: ${components.length}`);
        
        // Валидация: должна быть хотя бы один компонент
        if (!components || components.length === 0) {
            return res.status(400).json({ error: 'Нет компонентов для сохранения' });
        }
        
        // -----------------------------------------------------------------
        // Шаг 1: Вставляем запись в таблицу configurations
        // -----------------------------------------------------------------
        const [result] = await pool.execute(
            'INSERT INTO configurations (name, total_price, total_power) VALUES (?, ?, ?)',
            [name, totalPrice, totalPower]
        );
        
        const configId = result.insertId;
        console.log(`✅ Создана конфигурация ID: ${configId}`);
        
        // -----------------------------------------------------------------
        // Шаг 2: Вставляем связи конфигурации с компонентами
        // -----------------------------------------------------------------
        for (const comp of components) {
            try {
                await pool.execute(
                    `INSERT INTO configuration_components 
                    (configuration_id, component_id, category_id, quantity) 
                    VALUES (?, ?, ?, ?)`,
                    [configId, comp.id, comp.category_id, comp.quantity || 1]
                );
            } catch (error) {
                // Логируем ошибку, но не прерываем сохранение остальных компонентов
                console.error(`⚠️ Ошибка при добавлении компонента ${comp.id}:`, error);
            }
        }
        
        // -----------------------------------------------------------------
        // Шаг 3: Загружаем полные данные о компонентах для PDF
        // -----------------------------------------------------------------
        const componentDetails = [];
        for (const comp of components) {
            try {
                // Получаем общую информацию
                const [rows] = await pool.execute(`
                    SELECT c.*, m.name as manufacturer_name, cat.name as category_name
                    FROM components c
                    JOIN manufacturers m ON c.manufacturer_id = m.id
                    JOIN categories cat ON c.category_id = cat.id
                    WHERE c.id = ?
                `, [comp.id]);
                
                if (rows.length > 0) {
                    const component = rows[0];
                    const category = component.category_name.toLowerCase();
                    
                    // Загружаем спецификации в зависимости от категории
                    let specQuery = '';
                    switch(category) {
                        case 'gpu': specQuery = 'SELECT * FROM gpus WHERE component_id = ?'; break;
                        case 'cpu': specQuery = 'SELECT * FROM cpus WHERE component_id = ?'; break;
                        case 'ram': specQuery = 'SELECT * FROM rams WHERE component_id = ?'; break;
                        case 'power supply': specQuery = 'SELECT * FROM power_supplies WHERE component_id = ?'; break;
                        case 'motherboard': specQuery = 'SELECT * FROM motherboards WHERE component_id = ?'; break;
                        case 'case': specQuery = 'SELECT * FROM cases WHERE component_id = ?'; break;
                        case 'cpu cooler': specQuery = 'SELECT * FROM cpu_coolers WHERE component_id = ?'; break;
                        case 'storage': specQuery = 'SELECT * FROM storages WHERE component_id = ?'; break;
                    }
                    
                    if (specQuery) {
                        const [specRows] = await pool.execute(specQuery, [comp.id]);
                        if (specRows.length > 0) {
                            const specs = specRows[0];
                            
                            // Обработка массивов для кулеров
                            if (category === 'cpu cooler' && specs.compatible_sockets) {
                                specs.compatible_sockets = specs.compatible_sockets.split(', ').map(s => s.trim());
                            }
                            
                            component.specifications = specs;
                        }
                    }
                    
                    componentDetails.push(component);
                }
            } catch (error) {
                console.error(`⚠️ Ошибка при загрузке деталей компонента ${comp.id}:`, error);
            }
        }
        
        // -----------------------------------------------------------------
        // Шаг 4: Генерируем PDF через класс PDFGenerator
        // -----------------------------------------------------------------
        const configuration = { name, id: configId };
        const pdfResult = await PDFGenerator.generateConfigurationPDF(
            configuration,
            componentDetails,
            parseFloat(totalPrice),
            parseInt(totalPower)
        );
        
        console.log(`📄 PDF сгенерирован: ${pdfResult.fileName}`);
        
        // Очищаем старые PDF-файлы (старше 24 часов)
        PDFGenerator.cleanupOldFiles();
        
        // Отправляем успешный ответ
        res.json({ 
            success: true, 
            configId,
            message: 'Конфигурация успешно сохранена'
        });
        
    } catch (error) {
        console.error('❌ Ошибка при сохранении конфигурации:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * DELETE /api/configuration/:id
 * Удаляет конфигурацию и все связанные с ней записи (ON DELETE CASCADE).
 * 
 * Параметры URL:
 *   :id - ID конфигурации
 * 
 * Возвращает: { success: true, message: 'Конфигурация успешно удалена' }
 */
router.delete('/configuration/:id', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        
        // Проверяем, существует ли конфигурация
        const [configRows] = await pool.execute(
            'SELECT id FROM configurations WHERE id = ?',
            [id]
        );
        
        if (configRows.length === 0) {
            return res.status(404).json({ error: 'Конфигурация не найдена' });
        }
        
        // Удаляем (CASCADE удалит записи из configuration_components)
        await pool.execute('DELETE FROM configurations WHERE id = ?', [id]);
        
        res.json({ 
            success: true,
            message: 'Конфигурация успешно удалена'
        });
        
    } catch (error) {
        console.error('❌ Ошибка при удалении конфигурации:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/export-config-pdf/:id
 * Экспортирует ранее сохраненную конфигурацию в PDF (без повторного сохранения).
 * 
 * Параметры URL:
 *   :id - ID конфигурации
 * 
 * Возвращает: { success: true, pdfUrl: '/api/download-pdf/имя_файла.pdf' }
 */
router.get('/export-config-pdf/:id', async (req, res) => {
    console.log(`📄 Запрос на экспорт PDF для конфигурации ID: ${req.params.id}`);
    
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        
        // -----------------------------------------------------------------
        // Шаг 1: Получаем основную информацию о конфигурации
        // -----------------------------------------------------------------
        const [configRows] = await pool.execute(`
            SELECT * FROM configurations WHERE id = ?
        `, [id]);
        
        if (configRows.length === 0) {
            return res.status(404).json({ error: 'Конфигурация не найдена' });
        }
        
        const config = configRows[0];
        
        // -----------------------------------------------------------------
        // Шаг 2: Получаем компоненты конфигурации
        // -----------------------------------------------------------------
        const [componentRows] = await pool.execute(`
            SELECT cc.*, comp.*, cat.name as category_name, m.name as manufacturer_name
            FROM configuration_components cc
            JOIN components comp ON cc.component_id = comp.id
            JOIN categories cat ON comp.category_id = cat.id
            JOIN manufacturers m ON comp.manufacturer_id = m.id
            WHERE cc.configuration_id = ?
        `, [id]);
        
        // -----------------------------------------------------------------
        // Шаг 3: Загружаем спецификации для каждого компонента
        // -----------------------------------------------------------------
        const componentDetails = [];
        for (const comp of componentRows) {
            const category = comp.category_name.toLowerCase();
            let specQuery = '';
            
            switch(category) {
                case 'gpu': specQuery = 'SELECT * FROM gpus WHERE component_id = ?'; break;
                case 'cpu': specQuery = 'SELECT * FROM cpus WHERE component_id = ?'; break;
                case 'ram': specQuery = 'SELECT * FROM rams WHERE component_id = ?'; break;
                case 'power supply': specQuery = 'SELECT * FROM power_supplies WHERE component_id = ?'; break;
                case 'motherboard': specQuery = 'SELECT * FROM motherboards WHERE component_id = ?'; break;
                case 'case': specQuery = 'SELECT * FROM cases WHERE component_id = ?'; break;
                case 'cpu cooler': specQuery = 'SELECT * FROM cpu_coolers WHERE component_id = ?'; break;
                case 'storage': specQuery = 'SELECT * FROM storages WHERE component_id = ?'; break;
            }
            
            if (specQuery) {
                const [specRows] = await pool.execute(specQuery, [comp.id]);
                if (specRows.length > 0) {
                    const specs = specRows[0];
                    
                    // Обработка массивов
                    if (category === 'cpu cooler' && specs.compatible_sockets) {
                        specs.compatible_sockets = specs.compatible_sockets.split(', ').map(s => s.trim());
                    }
                    
                    // Создаем поле dimensions для кулеров
                    if (category === 'cpu cooler' && specs.cooler_length && specs.cooler_width && specs.cooler_height) {
                        specs.dimensions = `${specs.cooler_length}x${specs.cooler_width}x${specs.cooler_height} мм`;
                    }
                    
                    comp.specifications = specs;
                } else {
                    comp.specifications = {};
                }
            } else {
                comp.specifications = {};
            }
            
            // Приводим числовые поля к правильному типу
            comp.price = parseFloat(comp.price) || 0;
            comp.power_consumption = parseInt(comp.power_consumption) || 0;
            
            componentDetails.push(comp);
        }
        
        // -----------------------------------------------------------------
        // Шаг 4: Генерируем PDF
        // -----------------------------------------------------------------
        const configurationForPDF = {
            name: config.name,
            id: config.id
        };
        
        const pdfResult = await PDFGenerator.generateConfigurationPDF(
            configurationForPDF,
            componentDetails,
            parseFloat(config.total_price || 0),
            parseInt(config.total_power || 0)
        );
        
        // Возвращаем URL для скачивания
        res.json({ 
            success: true,
            pdfUrl: `/api/download-pdf/${pdfResult.fileName}`
        });
        
    } catch (error) {
        console.error('❌ Ошибка при экспорте конфигурации в PDF:', error);
        res.status(500).json({ 
            error: 'Ошибка сервера при генерации PDF',
            details: error.message
        });
    }
});

/**
 * GET /api/download-pdf/:filename
 * Скачивает PDF-файл из временной папки и удаляет его после отправки.
 * 
 * Параметры URL:
 *   :filename - имя файла (например, config_1735123456789.pdf)
 * 
 * Возвращает: сам PDF-файл (Content-Type: application/pdf)
 */
router.get('/download-pdf/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(__dirname, '..', 'temp', filename);
        
        // Проверяем, существует ли файл
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'Файл не найден' });
        }
        
        // Устанавливаем заголовки для скачивания
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        
        // Отправляем файл потоком (эффективно для больших файлов)
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);
        
        // Удаляем файл через 5 секунд после отправки, чтобы не засорять диск
        fileStream.on('end', () => {
            setTimeout(() => {
                try {
                    fs.unlinkSync(filePath);
                    console.log(`🗑️ Временный PDF удалён: ${filename}`);
                } catch (err) {
                    console.error(`⚠️ Ошибка при удалении файла ${filename}:`, err);
                }
            }, 5000);
        });
        
    } catch (error) {
        console.error('❌ Ошибка при скачивании PDF:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/load-configuration/:id
 * Загружает конфигурацию в редактор (возвращает компоненты с их спецификациями).
 * Используется когда пользователь нажимает "Загрузить" на странице /my-configurations.
 * 
 * Параметры URL:
 *   :id - ID конфигурации
 * 
 * Возвращает: { success: true, components: [...] }
 */
router.get('/load-configuration/:id', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        
        // Получаем компоненты конфигурации
        const [componentRows] = await pool.execute(`
            SELECT cc.*, comp.*, cat.name as category_name
            FROM configuration_components cc
            JOIN components comp ON cc.component_id = comp.id
            JOIN categories cat ON comp.category_id = cat.id
            WHERE cc.configuration_id = ?
        `, [id]);
        
        // Для каждого компонента загружаем спецификации (аналогично /api/component/:id)
        const componentsWithSpecs = [];
        for (const comp of componentRows) {
            const component = { ...comp };
            const category = comp.category_name.toLowerCase();
            let specQuery = '';
            
            switch(category) {
                case 'gpu': specQuery = 'SELECT * FROM gpus WHERE component_id = ?'; break;
                case 'cpu': specQuery = 'SELECT * FROM cpus WHERE component_id = ?'; break;
                case 'ram': specQuery = 'SELECT * FROM rams WHERE component_id = ?'; break;
                case 'power supply': specQuery = 'SELECT * FROM power_supplies WHERE component_id = ?'; break;
                case 'motherboard': specQuery = 'SELECT * FROM motherboards WHERE component_id = ?'; break;
                case 'case': specQuery = 'SELECT * FROM cases WHERE component_id = ?'; break;
                case 'cpu cooler': specQuery = 'SELECT * FROM cpu_coolers WHERE component_id = ?'; break;
                case 'storage': specQuery = 'SELECT * FROM storages WHERE component_id = ?'; break;
            }
            
            if (specQuery) {
                const [specRows] = await pool.execute(specQuery, [comp.id]);
                if (specRows.length > 0) {
                    const specs = specRows[0];
                    
                    // Обработка массивов
                    if (category === 'cpu cooler' && specs.compatible_sockets && typeof specs.compatible_sockets === 'string') {
                        specs.compatible_sockets = specs.compatible_sockets.split(', ').map(s => s.trim());
                    }
                    
                    // Обработка compatible_form_factors для корпусов
                    if (category === 'case' && specs.compatible_form_factors && typeof specs.compatible_form_factors === 'string') {
                        let cleaned = specs.compatible_form_factors.trim();
                        if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
                            cleaned = cleaned.slice(1, -1);
                        }
                        cleaned = cleaned.replace(/["']/g, '');
                        specs.compatible_form_factors = cleaned.split(',').map(f => f.trim()).filter(f => f.length > 0);
                    }
                    
                    component.specifications = specs;
                }
            }
            
            componentsWithSpecs.push(component);
        }
        
        res.json({
            success: true,
            components: componentsWithSpecs
        });
        
    } catch (error) {
        console.error('❌ Ошибка при загрузке конфигурации:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// ---------------------------------------------------------------------
// 5. АДМИН-ПАНЕЛЬ (авторизация + CRUD компонентов)
// ---------------------------------------------------------------------

/**
 * Простая авторизация администратора (не для production!).
 * В реальном проекте используйте JWT + хеширование паролей (bcrypt).
 */
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'  // ВАЖНО: сменить на более надёжный пароль!
};

// Хранилище токенов (в памяти сервера). При перезапуске сервера токены сбрасываются.
const ADMIN_TOKENS = new Map();  // key: token, value: { username, expires }

/**
 * POST /api/admin/login
 * Эндпоинт для входа в админ-панель.
 * 
 * Тело запроса: { username, password }
 * 
 * Возвращает: { success: true, token: "случайная_строка" }
 */
router.post('/admin/login', (req, res) => {
    const { username, password } = req.body;
    
    // Проверка учетных данных
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // Генерируем случайный токен
        const token = Math.random().toString(36).substring(2) + Date.now();
        
        // Сохраняем токен с временем истечения (24 часа)
        ADMIN_TOKENS.set(token, { 
            username, 
            expires: Date.now() + 24 * 60 * 60 * 1000 
        });
        
        res.json({ success: true, token });
    } else {
        res.status(401).json({ error: 'Неверные логин или пароль' });
    }
});

/**
 * GET /api/admin/verify
 * Проверяет, действителен ли токен администратора.
 * 
 * Заголовок: Authorization: Bearer <token>
 * 
 * Возвращает: { success: true } или 401 Unauthorized
 */
router.get('/admin/verify', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token || !ADMIN_TOKENS.has(token)) {
        return res.status(401).json({ error: 'Не авторизован' });
    }
    
    const session = ADMIN_TOKENS.get(token);
    if (session.expires < Date.now()) {
        ADMIN_TOKENS.delete(token);
        return res.status(401).json({ error: 'Сессия истекла' });
    }
    
    res.json({ success: true });
});

/**
 * Middleware для защиты админских эндпоинтов.
 * Проверяет наличие и валидность токена в заголовке Authorization.
 */
function adminAuth(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token || !ADMIN_TOKENS.has(token)) {
        return res.status(401).json({ error: 'Не авторизован' });
    }
    
    const session = ADMIN_TOKENS.get(token);
    if (session.expires < Date.now()) {
        ADMIN_TOKENS.delete(token);
        return res.status(401).json({ error: 'Сессия истекла' });
    }
    
    next();  // Токен валиден — пропускаем запрос дальше
}

// ------------------------------
// Админские эндпоинты (все защищены adminAuth)
// ------------------------------

/**
 * GET /api/admin/categories
 * Возвращает список всех категорий компонентов.
 * Используется для построения навигации в админ-панели.
 */
router.get('/admin/categories', adminAuth, async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const [rows] = await pool.execute('SELECT * FROM categories ORDER BY name');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/admin/manufacturers
 * Возвращает список всех производителей.
 */
router.get('/admin/manufacturers', adminAuth, async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const [rows] = await pool.execute('SELECT * FROM manufacturers ORDER BY name');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/admin/components/:category
 * Возвращает все компоненты указанной категории для админ-панели.
 */
router.get('/admin/components/:category', adminAuth, async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { category } = req.params;
        
        const [rows] = await pool.execute(`
            SELECT c.*, m.name as manufacturer_name, cat.name as category_name
            FROM components c
            JOIN manufacturers m ON c.manufacturer_id = m.id
            JOIN categories cat ON c.category_id = cat.id
            WHERE cat.name = ?
            ORDER BY c.name
        `, [category]);
        
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/admin/component/:id
 * Возвращает один компонент по ID (для редактирования в админке).
 */
router.get('/admin/component/:id', adminAuth, async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        
        const [rows] = await pool.execute('SELECT * FROM components WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Компонент не найден' });
        }
        
        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * POST /api/admin/component
 * Добавляет новый компонент в базу данных.
 * 
 * Тело запроса: { name, manufacturer_id, category_id, price, power_consumption, ... }
 */
router.post('/admin/component', adminAuth, async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { name, manufacturer_id, category_id, price, power_consumption, release_year, description, image_url } = req.body;
        
        const [result] = await pool.execute(`
            INSERT INTO components (name, manufacturer_id, category_id, price, power_consumption, release_year, description, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [name, manufacturer_id, category_id, price, power_consumption || 0, release_year || null, description || null, image_url || null]);
        
        res.json({ success: true, id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при добавлении компонента' });
    }
});

/**
 * PUT /api/admin/component/:id
 * Обновляет существующий компонент.
 */
router.put('/admin/component/:id', adminAuth, async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        const { name, manufacturer_id, category_id, price, power_consumption, release_year, description, image_url } = req.body;
        
        await pool.execute(`
            UPDATE components 
            SET name = ?, manufacturer_id = ?, category_id = ?, price = ?, 
                power_consumption = ?, release_year = ?, description = ?, image_url = ?
            WHERE id = ?
        `, [name, manufacturer_id, category_id, price, power_consumption || 0, release_year || null, description || null, image_url || null, id]);
        
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при обновлении компонента' });
    }
});

/**
 * DELETE /api/admin/component/:id
 * Удаляет компонент из базы данных.
 */
router.delete('/admin/component/:id', adminAuth, async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        
        await pool.execute('DELETE FROM components WHERE id = ?', [id]);
        
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при удалении компонента' });
    }
});

// ---------------------------------------------------------------------
// 6. API для ГОТОВЫХ СБОРОК (prebuilt-configurations)
// ---------------------------------------------------------------------

/**
 * GET /api/prebuilt/categories
 * Возвращает все категории готовых сборок (гейминг, офис, рабочая станция...).
 */
router.get('/prebuilt/categories', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const [rows] = await pool.execute(
            'SELECT * FROM build_categories ORDER BY sort_order'
        );
        res.json(rows);
    } catch (error) {
        console.error('Ошибка при получении категорий:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/prebuilt/builds/:category
 * Возвращает все готовые сборки указанной категории.
 */
router.get('/prebuilt/builds/:category', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { category } = req.params;
        
        const [rows] = await pool.execute(`
            SELECT pb.*, bc.name as category_name
            FROM prebuilt_configurations pb
            JOIN build_categories bc ON pb.category_id = bc.id
            WHERE bc.name = ?
            ORDER BY pb.price ASC
        `, [category]);
        
        res.json(rows);
    } catch (error) {
        console.error('Ошибка при получении сборок:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/prebuilt/all
 * Возвращает ВСЕ готовые сборки (без фильтрации по категории).
 */
router.get('/prebuilt/all', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const [rows] = await pool.execute(`
            SELECT pb.*, bc.name as category_name, bc.icon
            FROM prebuilt_configurations pb
            JOIN build_categories bc ON pb.category_id = bc.id
            ORDER BY bc.sort_order, pb.price ASC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Ошибка при получении сборок:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/prebuilt/build/:id
 * Возвращает детальную информацию о готовой сборке (включая компоненты).
 */
router.get('/prebuilt/build/:id', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        
        // Основная информация о сборке
        const [buildRows] = await pool.execute(`
            SELECT pb.*, bc.name as category_name, bc.description as category_description
            FROM prebuilt_configurations pb
            JOIN build_categories bc ON pb.category_id = bc.id
            WHERE pb.id = ?
        `, [id]);
        
        if (buildRows.length === 0) {
            return res.status(404).json({ error: 'Сборка не найдена' });
        }
        
        const build = buildRows[0];
        
        // Компоненты сборки
        const [componentRows] = await pool.execute(`
            SELECT pc.*, 
                   comp.id as component_id, comp.name as component_name, 
                   comp.price, comp.power_consumption,
                   comp.image_url, comp.description as component_description,
                   m.name as manufacturer_name,
                   cat.name as category_name
            FROM prebuilt_components pc
            JOIN components comp ON pc.component_id = comp.id
            JOIN manufacturers m ON comp.manufacturer_id = m.id
            JOIN categories cat ON comp.category_id = cat.id
            WHERE pc.prebuilt_id = ?
            ORDER BY pc.sort_order
        `, [id]);
        
        build.components = componentRows;
        
        // Увеличиваем счетчик просмотров (для статистики)
        await pool.execute(
            'UPDATE prebuilt_configurations SET views = views + 1 WHERE id = ?',
            [id]
        );
        
        res.json(build);
    } catch (error) {
        console.error('Ошибка при получении деталей сборки:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/prebuilt/load/:id
 * Загружает готовую сборку в конфигуратор.
 */
router.get('/prebuilt/load/:id', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        
        // Получаем компоненты сборки
        const [componentRows] = await pool.execute(`
            SELECT comp.*, m.name as manufacturer_name, cat.name as category_name
            FROM prebuilt_components pc
            JOIN components comp ON pc.component_id = comp.id
            JOIN manufacturers m ON comp.manufacturer_id = m.id
            JOIN categories cat ON comp.category_id = cat.id
            WHERE pc.prebuilt_id = ?
        `, [id]);
        
        // Загружаем спецификации для каждого компонента
        const componentsWithSpecs = [];
        for (const comp of componentRows) {
            const component = { ...comp };
            const category = comp.category_name.toLowerCase();
            let specQuery = '';
            
            switch(category) {
                case 'gpu': specQuery = 'SELECT * FROM gpus WHERE component_id = ?'; break;
                case 'cpu': specQuery = 'SELECT * FROM cpus WHERE component_id = ?'; break;
                case 'ram': specQuery = 'SELECT * FROM rams WHERE component_id = ?'; break;
                case 'power supply': specQuery = 'SELECT * FROM power_supplies WHERE component_id = ?'; break;
                case 'motherboard': specQuery = 'SELECT * FROM motherboards WHERE component_id = ?'; break;
                case 'case': specQuery = 'SELECT * FROM cases WHERE component_id = ?'; break;
                case 'cpu cooler': specQuery = 'SELECT * FROM cpu_coolers WHERE component_id = ?'; break;
                case 'storage': specQuery = 'SELECT * FROM storages WHERE component_id = ?'; break;
            }
            
            if (specQuery) {
                const [specRows] = await pool.execute(specQuery, [comp.id]);
                if (specRows.length > 0) {
                    component.specifications = specRows[0];
                }
            }
            
            componentsWithSpecs.push(component);
        }
        
        res.json({
            success: true,
            components: componentsWithSpecs
        });
        
    } catch (error) {
        console.error('Ошибка при загрузке готовой сборки:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

/**
 * GET /api/prebuilt/export-pdf/:id
 * Экспортирует готовую сборку в PDF.
 */
router.get('/prebuilt/export-pdf/:id', async (req, res) => {
    try {
        const pool = req.app.locals.pool;
        const { id } = req.params;
        
        // Получаем информацию о сборке
        const [buildRows] = await pool.execute(`
            SELECT pb.*, bc.name as category_name
            FROM prebuilt_configurations pb
            JOIN build_categories bc ON pb.category_id = bc.id
            WHERE pb.id = ?
        `, [id]);
        
        if (buildRows.length === 0) {
            return res.status(404).json({ error: 'Сборка не найдена' });
        }
        
        const build = buildRows[0];
        
        // Получаем компоненты
        const [componentRows] = await pool.execute(`
            SELECT comp.*, m.name as manufacturer_name, cat.name as category_name
            FROM prebuilt_components pc
            JOIN components comp ON pc.component_id = comp.id
            JOIN manufacturers m ON comp.manufacturer_id = m.id
            JOIN categories cat ON comp.category_id = cat.id
            WHERE pc.prebuilt_id = ?
        `, [id]);
        
        // Загружаем спецификации
        const componentDetails = [];
        for (const comp of componentRows) {
            const category = comp.category_name.toLowerCase();
            let specQuery = '';
            
            switch(category) {
                case 'gpu': specQuery = 'SELECT * FROM gpus WHERE component_id = ?'; break;
                case 'cpu': specQuery = 'SELECT * FROM cpus WHERE component_id = ?'; break;
                case 'ram': specQuery = 'SELECT * FROM rams WHERE component_id = ?'; break;
                case 'power supply': specQuery = 'SELECT * FROM power_supplies WHERE component_id = ?'; break;
                case 'motherboard': specQuery = 'SELECT * FROM motherboards WHERE component_id = ?'; break;
                case 'case': specQuery = 'SELECT * FROM cases WHERE component_id = ?'; break;
                case 'cpu cooler': specQuery = 'SELECT * FROM cpu_coolers WHERE component_id = ?'; break;
                case 'storage': specQuery = 'SELECT * FROM storages WHERE component_id = ?'; break;
            }
            
            if (specQuery) {
                const [specRows] = await pool.execute(specQuery, [comp.id]);
                if (specRows.length > 0) {
                    comp.specifications = specRows[0];
                }
            }
            
            componentDetails.push(comp);
        }
        
        // Генерируем PDF
        const configurationForPDF = {
            name: build.name,
            id: build.id,
            isPrebuilt: true,
            description: build.description
        };
        
        const pdfResult = await PDFGenerator.generateConfigurationPDF(
            configurationForPDF,
            componentDetails,
            parseFloat(build.price),
            parseInt(build.total_power || 0)
        );
        
        res.json({ 
            success: true,
            pdfUrl: `/api/download-pdf/${pdfResult.fileName}`
        });
        
    } catch (error) {
        console.error('Ошибка при экспорте готовой сборки в PDF:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// ---------------------------------------------------------------------
// 7. Экспорт роутера
// ---------------------------------------------------------------------

module.exports = router;