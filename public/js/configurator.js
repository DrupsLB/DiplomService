/**
 * =====================================================================================
 * ФАЙЛ: public/js/configurator.js
 * РОЛЬ: Основной скрипт страницы конфигуратора ПК.
 *       Управляет всем: выбор компонентов, фильтрация, проверка совместимости,
 *       сохранение конфигураций, загрузка сохранённых и готовых сборок,
 *       отображение модальных окон, всплывающие сообщения.
 * 
 * КЛАСС: PCConfigurator — единственный класс, содержащий всю логику.
 * 
 * ЗАВИСИМОСТИ:
 *   - Fetch API для HTTP-запросов к серверу
 *   - Font Awesome для иконок (используется в HTML)
 *   - localStorage для временного хранения ID при переходе между страницами
 * 
 * АВТОР: Разработчик
 * ДАТА: 2026
 * =====================================================================================
 */

// -------------------------------------------------------------------------------------
// КЛАСС: PCConfigurator
// -------------------------------------------------------------------------------------
class PCConfigurator {
    
    // ---------------------------------------------------------------------------------
    // КОНСТРУКТОР — инициализация всех полей
    // ---------------------------------------------------------------------------------
    constructor() {
        // Логируем начало инициализации (для отладки)
        console.log('Инициализация PCConfigurator...');
        
        /**
         * Объект для хранения выбранных компонентов по категориям.
         * Ключи: названия категорий (CPU, Motherboard, GPU, RAM, Storage, Power Supply, Case, CPU Cooler)
         * Значения: объект компонента (с полями id, name, price, specifications, category_name и т.д.)
         *           или null, если компонент не выбран.
         */
        this.selectedComponents = {
            CPU: null,
            Motherboard: null,
            GPU: null,
            RAM: null,
            Storage: null,
            'Power Supply': null,
            Case: null,
            'CPU Cooler': null
        };
        
        /**
         * Текущая активная категория (отображается в списке компонентов).
         * По умолчанию — процессоры.
         */
        this.currentCategory = 'CPU';
        
        /**
         * Параметры фильтрации компонентов.
         * Применяются при загрузке списка компонентов через API.
         */
        this.filters = {
            manufacturer: '',      // Название производителя (строка, или '' если не выбран)
            minPrice: 0,          // Минимальная цена (число)
            maxPrice: 100000      // Максимальная цена (число)
        };
        
        /**
         * Таймер для debounce при автоматической проверке совместимости.
         * Нужен чтобы не отправлять запрос на сервер при каждом клике,
         * а только после того, как пользователь перестал выбирать компоненты на 500 мс.
         */
        this.compatibilityTimeout = null;
        
        /**
         * Флаг для предотвращения многократных одновременных загрузок.
         * Используется в loadCategory, чтобы не слать несколько запросов параллельно.
         */
        this.isLoading = false;
        
        /**
         * Флаг для отслеживания, выполняется ли проверка совместимости в данный момент.
         */
        this.isCheckingCompatibility = false;
        
        // Запускаем инициализацию
        this.init();
    }
    
    // ---------------------------------------------------------------------------------
    // МЕТОДЫ ИНИЦИАЛИЗАЦИИ
    // ---------------------------------------------------------------------------------
    
    /**
     * Главный метод инициализации.
     * Вызывается сразу после создания экземпляра класса.
     * 
     * Шаги:
     * 1. Навесить обработчики событий на все элементы интерфейса
     * 2. Загрузить первую категорию (процессоры)
     * 3. Обновить сводку сборки
     * 4. Обновить статус совместимости
     * 5. Проверить, нужно ли загрузить сохранённую конфигурацию (из /my-configurations)
     * 6. Проверить, нужно ли загрузить готовую сборку (из /prebuilt-builds)
     */
    async init() {
        this.setupEventListeners();           // Настройка кнопок, полей ввода, вкладок
        await this.loadCategory('CPU');       // Загружаем процессоры по умолчанию
        this.updateSummary();                 // Обновляем сводку (цена, мощность, список компонентов)
        this.updateCompatibilityStatus();     // Обновляем статус совместимости (текст-заглушка)
        await this.checkAndLoadSavedConfig(); // Проверяем, есть ли ID конфигурации в localStorage
        await this.checkAndLoadPrebuiltConfig(); // Проверяем, есть ли ID готовой сборки в localStorage
    }
    
    /**
     * Навешивает обработчики событий на все элементы интерфейса.
     * Обработчики:
     *   - Вкладки категорий (.category-tab) — переключение категории
     *   - Фильтр производителя (change) — сохранение значения
     *   - Поля ввода цены (change) — сохранение значений и перезагрузка
     *   - Кнопка "Применить фильтры" (click) — перезагрузка компонентов
     *   - Кнопка "Сбросить фильтры" (click) — сброс и перезагрузка
     *   - Кнопка "Проверить совместимость" (click) — вызов проверки
     *   - Кнопка "Сохранить сборку" (click) — открытие модального окна
     *   - Кнопки модального окна (confirm, cancel) — сохранение/закрытие
     */
    setupEventListeners() {
        // -------------------------------------------------------------
        // 1. Вкладки категорий — при клике переключаем категорию
        // -------------------------------------------------------------
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                // Получаем название категории из data-атрибута
                const category = tab.dataset.category;
                if (category) {
                    this.switchCategory(category);
                }
            });
        });
        
        // -------------------------------------------------------------
        // 2. Фильтр производителя — сохраняем выбранное значение
        // -------------------------------------------------------------
        const manufacturerFilter = document.getElementById('manufacturer-filter');
        if (manufacturerFilter) {
            manufacturerFilter.addEventListener('change', (e) => {
                this.filters.manufacturer = e.target.value;
            });
        }
        
        // -------------------------------------------------------------
        // 3. Поле минимальной цены — сохраняем значение и перезагружаем
        // -------------------------------------------------------------
        const priceMinInput = document.getElementById('price-min');
        if (priceMinInput) {
            priceMinInput.addEventListener('change', (e) => {
                this.filters.minPrice = parseInt(e.target.value) || 0;
                this.loadCategory(this.currentCategory);
            });
        }
        
        // -------------------------------------------------------------
        // 4. Поле максимальной цены — сохраняем значение и перезагружаем
        // -------------------------------------------------------------
        const priceMaxInput = document.getElementById('price-max');
        if (priceMaxInput) {
            priceMaxInput.addEventListener('change', (e) => {
                this.filters.maxPrice = parseInt(e.target.value) || 100000;
                this.loadCategory(this.currentCategory);
            });
        }
        
        // -------------------------------------------------------------
        // 5. Кнопка применения фильтров — перезагружаем компоненты
        // -------------------------------------------------------------
        const applyFiltersBtn = document.getElementById('apply-filters');
        if (applyFiltersBtn) {
            applyFiltersBtn.addEventListener('click', () => {
                this.loadCategory(this.currentCategory);
            });
        }
        
        // -------------------------------------------------------------
        // 6. Кнопка сброса фильтров — сбрасываем все значения и перезагружаем
        // -------------------------------------------------------------
        const clearFiltersBtn = document.getElementById('clear-filters');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                // Сбрасываем объект фильтров
                this.filters = {
                    manufacturer: '',
                    minPrice: 0,
                    maxPrice: 100000
                };
                // Сбрасываем значения в полях ввода
                if (manufacturerFilter) manufacturerFilter.value = '';
                if (priceMinInput) priceMinInput.value = 0;
                if (priceMaxInput) priceMaxInput.value = 100000;
                // Перезагружаем компоненты
                this.loadCategory(this.currentCategory);
            });
        }
        
        // -------------------------------------------------------------
        // 7. Кнопка проверки совместимости — вызываем метод
        // -------------------------------------------------------------
        const checkCompatibilityBtn = document.getElementById('check-compatibility');
        if (checkCompatibilityBtn) {
            checkCompatibilityBtn.addEventListener('click', () => {
                this.checkCompatibility();
            });
        }
        
        // -------------------------------------------------------------
        // 8. Кнопка сохранения конфигурации — открываем модальное окно
        // -------------------------------------------------------------
        const saveConfigBtn = document.getElementById('save-configuration');
        if (saveConfigBtn) {
            saveConfigBtn.addEventListener('click', () => {
                this.showSaveModal();
            });
        }
        
        // -------------------------------------------------------------
        // 9. Кнопка подтверждения сохранения в модальном окне
        // -------------------------------------------------------------
        const confirmSaveBtn = document.getElementById('confirm-save');
        if (confirmSaveBtn) {
            confirmSaveBtn.addEventListener('click', () => {
                this.saveConfiguration();
            });
        }
        
        // -------------------------------------------------------------
        // 10. Кнопка отмены сохранения в модальном окне
        // -------------------------------------------------------------
        const cancelSaveBtn = document.getElementById('cancel-save');
        if (cancelSaveBtn) {
            cancelSaveBtn.addEventListener('click', () => {
                this.hideSaveModal();
            });
        }
    }
    
    // ---------------------------------------------------------------------------------
    // МЕТОДЫ ЗАГРУЗКИ И ОТОБРАЖЕНИЯ КОМПОНЕНТОВ
    // ---------------------------------------------------------------------------------
    
    /**
     * Переключает активную категорию и загружает её компоненты.
     * @param {string} category - Название категории (CPU, GPU, RAM и т.д.)
     */
    switchCategory(category) {
        // Обновляем текущую категорию
        this.currentCategory = category;
        
        // Обновляем активный класс на вкладках: убираем у всех, добавляем текущей
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.category === category) {
                tab.classList.add('active');
            }
        });
        
        // Загружаем компоненты новой категории
        this.loadCategory(category);
    }
    
    /**
     * Загружает компоненты указанной категории с учётом фильтров.
     * 
     * Алгоритм:
     * 1. Показываем индикатор загрузки
     * 2. Загружаем список производителей для этой категории (для фильтра)
     * 3. Загружаем компоненты с применением фильтров (manufacturer, minPrice, maxPrice)
     * 4. Отображаем карточки компонентов
     * 
     * @param {string} category - Категория для загрузки
     */
    async loadCategory(category) {
        // Защита от параллельных загрузок (если уже идёт загрузка — выходим)
        if (this.isLoading) {
            console.log('⏳ Загрузка уже идёт, пропускаем...');
            return;
        }
        
        this.isLoading = true;
        const componentsList = document.getElementById('components-list');
        
        // Показываем спиннер загрузки
        if (componentsList) {
            componentsList.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Загрузка компонентов...</div>';
        }
        
        try {
            // -----------------------------------------------------------------
            // Шаг 1: Загружаем производителей для этой категории
            // -----------------------------------------------------------------
            const manufacturersResponse = await fetch(`/api/manufacturers/${encodeURIComponent(category)}`);
            if (!manufacturersResponse.ok) {
                throw new Error(`Ошибка загрузки производителей: ${manufacturersResponse.status}`);
            }
            const manufacturers = await manufacturersResponse.json();
            this.updateManufacturerFilter(manufacturers);
            
            // -----------------------------------------------------------------
            // Шаг 2: Формируем параметры запроса с фильтрами
            // -----------------------------------------------------------------
            const queryParams = new URLSearchParams();
            if (this.filters.manufacturer) {
                queryParams.append('manufacturer', this.filters.manufacturer);
            }
            if (this.filters.minPrice && this.filters.minPrice > 0) {
                queryParams.append('minPrice', this.filters.minPrice);
            }
            if (this.filters.maxPrice && this.filters.maxPrice < 1000000) {
                queryParams.append('maxPrice', this.filters.maxPrice);
            }
            
            // -----------------------------------------------------------------
            // Шаг 3: Загружаем компоненты
            // -----------------------------------------------------------------
            const url = `/api/components/${encodeURIComponent(category)}?${queryParams.toString()}`;
            console.log(`📡 Загрузка компонентов: ${url}`);
            
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Ошибка загрузки компонентов: ${response.status}`);
            }
            
            const components = await response.json();
            console.log(`Загружено ${components.length} компонентов категории ${category}`);
            
            // -----------------------------------------------------------------
            // Шаг 4: Отображаем компоненты
            // -----------------------------------------------------------------
            this.renderComponents(components);
            
        } catch (error) {
            console.error('Ошибка при загрузке компонентов:', error);
            if (componentsList) {
                componentsList.innerHTML = '<div class="error-message"> Ошибка при загрузке компонентов. Проверьте подключение к серверу.</div>';
            }
            this.showMessage('Ошибка при загрузке компонентов', 'error');
        } finally {
            this.isLoading = false;
        }
    }
    
    /**
     * Обновляет выпадающий список производителей в блоке фильтров.
     * @param {Array} manufacturers - Массив объектов производителей { id, name }
     */
    updateManufacturerFilter(manufacturers) {
        const filterSelect = document.getElementById('manufacturer-filter');
        if (!filterSelect) return;
        
        // Сохраняем текущее выбранное значение (чтобы восстановить после обновления)
        const currentValue = filterSelect.value;
        
        // Очищаем и добавляем опцию "Все"
        filterSelect.innerHTML = '<option value="">Все производители</option>';
        
        // Добавляем каждого производителя
        manufacturers.forEach(manufacturer => {
            const option = document.createElement('option');
            option.value = manufacturer.name;
            option.textContent = manufacturer.name;
            filterSelect.appendChild(option);
        });
        
        // Восстанавливаем выбранное значение, если оно всё ещё существует
        if (currentValue && Array.from(filterSelect.options).some(opt => opt.value === currentValue)) {
            filterSelect.value = currentValue;
        } else {
            // Если значение не существует — сбрасываем фильтр
            this.filters.manufacturer = '';
        }
    }
    
    /**
     * Отображает список компонентов в виде карточек.
     * 
     * @param {Array} components - Массив компонентов из API (каждый содержит id, name, price, power_consumption, category_name, manufacturer_name, image_url)
     */
    renderComponents(components) {
        const componentsList = document.getElementById('components-list');
        if (!componentsList) return;
        
        // Если компонентов нет — показываем сообщение
        if (!components || components.length === 0) {
            componentsList.innerHTML = '<div class="empty-message"><i class="fas fa-microchip"></i><p>Компоненты не найдены. Попробуйте изменить фильтры.</p></div>';
            return;
        }
        
        // Очищаем контейнер
        componentsList.innerHTML = '';
        
        // Перебираем компоненты и создаём карточки
        components.forEach(component => {
            // Проверяем, выбран ли этот компонент в текущей сборке
            const categoryName = component.category_name;
            const isSelected = this.selectedComponents[categoryName]?.id === component.id;
            
            // Преобразуем числовые значения
            const price = parseFloat(component.price) || 0;
            const powerConsumption = parseInt(component.power_consumption) || 0;
            
            // Создаём карточку
            const card = document.createElement('div');
            card.className = `component-card ${isSelected ? 'selected' : ''}`;
            card.dataset.id = component.id;
            card.dataset.category = categoryName;
            
            // Формируем HTML содержимое карточки
            card.innerHTML = `
                <div class="component-image">
                    ${component.image_url ? 
                        `<img src="${this.escapeHtml(component.image_url)}" alt="${this.escapeHtml(component.name)}" loading="lazy" onerror="this.onerror=null; this.parentElement.innerHTML='<i class=\'fas fa-microchip\'></i>';">` :
                        `<i class="fas fa-microchip"></i>`
                    }
                </div>
                <div class="component-info">
                    <div class="component-name" title="${this.escapeHtml(component.name)}">${this.escapeHtml(component.name)}</div>
                    <div class="component-price">${price.toLocaleString('ru-RU')} ₽</div>
                    <div class="component-specs">
                        <span class="manufacturer">${this.escapeHtml(component.manufacturer_name)}</span>
                        ${powerConsumption > 0 ? `<span class="power">${powerConsumption} Вт</span>` : ''}
                    </div>
                    <div class="component-actions">
                        <button class="btn btn-small btn-secondary view-details" data-id="${component.id}">
                            <i class="fas fa-info-circle"></i> Характеристики
                        </button>
                        <button class="btn btn-small ${isSelected ? 'btn-secondary' : 'btn-primary'} select-component" 
                                data-id="${component.id}" 
                                data-category="${categoryName}">
                            ${isSelected ? '<i class="fas fa-check"></i> Выбрано' : '<i class="fas fa-plus"></i> Выбрать'}
                        </button>
                    </div>
                </div>
            `;
            
            componentsList.appendChild(card);
        });
        
        // Добавляем обработчики событий для кнопок в новых карточках
        this.addComponentEventListeners();
    }
    
    /**
     * Добавляет обработчики событий для кнопок в карточках компонентов.
     * Обрабатывает:
     *   - Кнопку "Характеристики" (показывает модальное окно с деталями)
     *   - Кнопку "Выбрать" (выбирает или удаляет компонент)
     */
    addComponentEventListeners() {
        // -------------------------------------------------------------
        // Обработчик для кнопок "Характеристики"
        // -------------------------------------------------------------
        document.querySelectorAll('.view-details').forEach(btn => {
            // Убираем старый обработчик, чтобы не было дублирования
            btn.removeEventListener('click', this.handleViewDetails);
            // Добавляем новый
            this.handleViewDetails = (e) => {
                const componentId = btn.dataset.id;
                if (componentId) {
                    this.showComponentDetails(componentId);
                }
            };
            btn.addEventListener('click', this.handleViewDetails);
        });
        
        // -------------------------------------------------------------
        // Обработчик для кнопок "Выбрать"
        // -------------------------------------------------------------
        document.querySelectorAll('.select-component').forEach(btn => {
            btn.removeEventListener('click', this.handleSelectComponent);
            this.handleSelectComponent = (e) => {
                const componentId = parseInt(btn.dataset.id);
                const category = btn.dataset.category;
                
                if (isNaN(componentId) || !category) {
                    console.error('Некорректные данные кнопки выбора');
                    return;
                }
                
                // Если компонент уже выбран — удаляем, иначе выбираем
                if (this.selectedComponents[category]?.id === componentId) {
                    this.removeComponent(category);
                } else {
                    this.selectComponent(componentId, category);
                }
            };
            btn.addEventListener('click', this.handleSelectComponent);
        });
    }
    
    // ---------------------------------------------------------------------------------
    // МЕТОДЫ ДЛЯ РАБОТЫ С ВЫБРАННЫМИ КОМПОНЕНТАМИ
    // ---------------------------------------------------------------------------------
    
    /**
     * Выбирает компонент и сохраняет его в объект selectedComponents.
     * 
     * @param {number} componentId - ID компонента
     * @param {string} category - Категория компонента
     */
    async selectComponent(componentId, category) {
        // Показываем индикатор загрузки на кнопке (если найдём)
        const btns = document.querySelectorAll(`.select-component[data-id="${componentId}"]`);
        btns.forEach(btn => {
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Загрузка...';
        });
        
        try {
            // Загружаем полную информацию о компоненте
            const response = await fetch(`/api/component/${componentId}`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const component = await response.json();
            console.log(`Выбран компонент: ${component.name}`, component.specifications);
            
            // Приводим числовые поля к правильному типу
            component.price = parseFloat(component.price) || 0;
            component.power_consumption = parseInt(component.power_consumption) || 0;
            
            // Сохраняем компонент в выбранные
            this.selectedComponents[category] = component;
            
            // Обновляем интерфейс
            this.updateSummary();                 // Обновляем список выбранных компонентов и итоги
            this.updateCompatibilityStatus();     // Обновляем статус совместимости (текст)
            this.loadCategory(this.currentCategory); // Перезагружаем текущую категорию (чтобы обновить кнопки)
            this.updateSaveButton();              // Активируем/деактивируем кнопку сохранения
            
            // Автоматическая проверка совместимости с debounce
            this.autoCheckCompatibility();
            
            // Показываем сообщение об успехе
            this.showMessage(`${component.name} добавлен в сборку`, 'success');
            
        } catch (error) {
            console.error('Ошибка при выборе компонента:', error);
            this.showMessage(`Ошибка при загрузке компонента: ${error.message}`, 'error');
        } finally {
            // Восстанавливаем кнопки
            btns.forEach(btn => {
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-check"></i> Выбрано';
            });
        }
    }
    
    /**
     * Удаляет компонент из выбранных.
     * @param {string} category - Категория компонента
     */
    removeComponent(category) {
        const componentName = this.selectedComponents[category]?.name || 'Компонент';
        
        // Удаляем компонент из объекта
        this.selectedComponents[category] = null;
        
        // Обновляем интерфейс
        this.updateSummary();
        this.updateCompatibilityStatus();
        this.loadCategory(this.currentCategory); // Перезагружаем, чтобы обновить кнопки
        this.updateSaveButton();
        
        // Автоматическая проверка совместимости с debounce
        this.autoCheckCompatibility();
        
        // Показываем сообщение
        this.showMessage(`${componentName} удалён из сборки`, 'info');
    }
    
    /**
     * Обновляет сводку сборки:
     *   - Отображает список выбранных компонентов
     *   - Рассчитывает и отображает общую стоимость
     *   - Рассчитывает и отображает общее энергопотребление
     *   - Рассчитывает и отображает "производительность" (упрощённая формула)
     */
    updateSummary() {
        const selectedContainer = document.getElementById('selected-components');
        const totalPriceSpan = document.getElementById('total-price');
        const totalPowerSpan = document.getElementById('total-power');
        const performanceSpan = document.getElementById('performance-score');
        
        if (!selectedContainer) return;
        
        let totalPrice = 0;
        let totalPower = 0;
        let performanceScore = 0;
        
        // Очищаем контейнер
        selectedContainer.innerHTML = '';
        
        // Перебираем все выбранные компоненты
        for (const [category, component] of Object.entries(this.selectedComponents)) {
            if (component) {
                const price = parseFloat(component.price) || 0;
                const power = parseInt(component.power_consumption) || 0;
                
                totalPrice += price;
                totalPower += power;
                
                // Упрощённая формула производительности (для демонстрации)
                // CPU: 1000 баллов, GPU: 1500, RAM: 500, остальные по 100
                if (category === 'CPU') performanceScore += 1000;
                else if (category === 'GPU') performanceScore += 1500;
                else if (category === 'RAM') performanceScore += 500;
                else if (component) performanceScore += 100;
                
                // Создаём элемент для отображения выбранного компонента
                const componentDiv = document.createElement('div');
                componentDiv.className = 'selected-component';
                componentDiv.innerHTML = `
                    <div class="component-header">
                        <strong>${this.escapeHtml(category)}:</strong>
                        <button class="btn-remove" data-category="${this.escapeHtml(category)}" title="Удалить">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="component-details">
                        <span class="component-name">${this.escapeHtml(component.name)}</span>
                        ${price > 0 ? `<span class="component-price">${price.toLocaleString('ru-RU')} ₽</span>` : ''}
                        ${power > 0 ? `<span class="component-power">${power} Вт</span>` : ''}
                    </div>
                `;
                
                selectedContainer.appendChild(componentDiv);
            }
        }
        
        // Если нет выбранных компонентов — показываем сообщение
        if (totalPrice === 0 && Object.values(this.selectedComponents).every(c => c === null)) {
            selectedContainer.innerHTML = '<p class="empty-message">Выберите компоненты для сборки</p>';
        }
        
        // Обновляем значения в интерфейсе
        if (totalPriceSpan) totalPriceSpan.textContent = `${totalPrice.toLocaleString('ru-RU')} ₽`;
        if (totalPowerSpan) totalPowerSpan.textContent = `${totalPower} Вт`;
        if (performanceSpan) performanceSpan.textContent = `${performanceScore} баллов`;
        
        // Добавляем обработчики для кнопок удаления
        document.querySelectorAll('.btn-remove').forEach(btn => {
            btn.removeEventListener('click', this.handleRemove);
            this.handleRemove = (e) => {
                const category = btn.dataset.category;
                if (category) {
                    this.removeComponent(category);
                }
            };
            btn.addEventListener('click', this.handleRemove);
        });
    }
    
    /**
     * Обновляет состояние кнопки сохранения.
     * Кнопка активна, если выбрано минимум 3 компонента.
     */
    updateSaveButton() {
        const saveBtn = document.getElementById('save-configuration');
        if (!saveBtn) return;
        
        const selectedCount = Object.values(this.selectedComponents).filter(c => c !== null).length;
        saveBtn.disabled = selectedCount < 3;
        
        // Добавляем подсказку при наведении на неактивную кнопку
        if (selectedCount < 3) {
            saveBtn.title = `Необходимо выбрать хотя бы 3 компонента (сейчас выбрано ${selectedCount})`;
        } else {
            saveBtn.title = 'Сохранить текущую сборку';
        }
    }
    
    // ---------------------------------------------------------------------------------
    // МЕТОДЫ ДЛЯ ПРОВЕРКИ СОВМЕСТИМОСТИ
    // ---------------------------------------------------------------------------------
    
    /**
     * Автоматическая проверка совместимости с debounce (задержка 500 мс).
     * Используется чтобы не отправлять запрос при каждом клике,
     * а подождать, пока пользователь закончит выбирать компоненты.
     */
    autoCheckCompatibility() {
        // Очищаем предыдущий таймер
        if (this.compatibilityTimeout) {
            clearTimeout(this.compatibilityTimeout);
        }
        
        // Устанавливаем новый таймер
        this.compatibilityTimeout = setTimeout(() => {
            this.checkCompatibility();
        }, 500);
    }
    
    /**
     * Обновляет статус совместимости (текст-заглушка).
     * Реальный результат появляется после нажатия кнопки "Проверить совместимость".
     * Этот метод показывает предварительный статус: сколько компонентов выбрано,
     * есть ли обязательные (CPU, MB, RAM).
     */
    updateCompatibilityStatus() {
        const statusDiv = document.getElementById('compatibility-status');
        if (!statusDiv) return;
        
        // Считаем количество выбранных компонентов
        const selectedCount = Object.values(this.selectedComponents).filter(c => c !== null).length;
        
        // Проверяем наличие обязательных компонентов
        const hasCPU = this.selectedComponents.CPU !== null;
        const hasMotherboard = this.selectedComponents.Motherboard !== null;
        const hasRAM = this.selectedComponents.RAM !== null;
        
        // Формируем сообщение в зависимости от ситуации
        if (selectedCount === 0) {
            statusDiv.innerHTML = `
                <h4><i class="fas fa-info-circle"></i> Статус совместимости</h4>
                <p class="status-message">👋 Выберите компоненты для проверки совместимости</p>
            `;
        } else if (!hasCPU || !hasMotherboard || !hasRAM) {
            const missing = [];
            if (!hasCPU) missing.push('процессор');
            if (!hasMotherboard) missing.push('материнскую плату');
            if (!hasRAM) missing.push('оперативную память');
            
            statusDiv.innerHTML = `
                <h4><i class="fas fa-info-circle"></i> Статус совместимости</h4>
                <div class="warning-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    Для полной проверки добавьте: ${missing.join(', ')}
                </div>
            `;
        } else {
            statusDiv.innerHTML = `
                <h4><i class="fas fa-info-circle"></i> Статус совместимости</h4>
                <p>Базовые компоненты выбраны. Нажмите "Проверить совместимость" для детального анализа.</p>
            `;
        }
    }
    
    /**
     * Проверяет совместимость выбранных компонентов через API.
     * Отправляет POST-запрос на /api/check-compatibility с массивом ID компонентов.
     * Отображает результат: ошибки (красным) и предупреждения (жёлтым).
     */
    async checkCompatibility() {
        // Защита от множественных одновременных проверок
        if (this.isCheckingCompatibility) {
            console.log('⏳ Проверка совместимости уже выполняется');
            return;
        }
        
        // Получаем ID всех выбранных компонентов
        const componentIds = Object.values(this.selectedComponents)
            .filter(c => c !== null)
            .map(c => c.id);
        
        const statusDiv = document.getElementById('compatibility-status');
        
        // Проверяем наличие обязательных компонентов
        const hasCPU = this.selectedComponents.CPU !== null;
        const hasMotherboard = this.selectedComponents.Motherboard !== null;
        const hasRAM = this.selectedComponents.RAM !== null;
        
        if (!hasCPU || !hasMotherboard || !hasRAM) {
            const missing = [];
            if (!hasCPU) missing.push('процессор');
            if (!hasMotherboard) missing.push('материнскую плату');
            if (!hasRAM) missing.push('оперативную память');
            
            statusDiv.innerHTML = `
                <h4><i class="fas fa-info-circle"></i> Статус совместимости</h4>
                <div class="warning-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    Невозможно проверить совместимость: отсутствуют ${missing.join(', ')}
                </div>
            `;
            return;
        }
        
        if (componentIds.length < 3) {
            statusDiv.innerHTML = `
                <h4><i class="fas fa-info-circle"></i> Статус совместимости</h4>
                <div class="warning-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    Выберите хотя бы 3 компонента для проверки совместимости
                </div>
            `;
            return;
        }
        
        // Показываем индикатор загрузки
        this.isCheckingCompatibility = true;
        statusDiv.innerHTML = `
            <h4><i class="fas fa-info-circle"></i> Статус совместимости</h4>
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i> Проверка совместимости...
            </div>
        `;
        
        try {
            // Отправляем запрос на сервер
            const response = await fetch('/api/check-compatibility', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ components: componentIds })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            
            // Формируем HTML для отображения результата
            let resultHtml = '<h4><i class="fas fa-info-circle"></i> Результат проверки совместимости</h4>';
            
            if (result.compatible) {
                resultHtml += '<div class="success-message"><i class="fas fa-check-circle"></i> Все компоненты совместимы!</div>';
            } else {
                resultHtml += '<div class="error-message"><i class="fas fa-times-circle"></i> Найдены критические проблемы:</div>';
                if (result.issues && result.issues.length > 0) {
                    resultHtml += '<div class="error-message"><ul>';
                    result.issues.forEach(issue => {
                        resultHtml += `<li>${this.escapeHtml(issue)}</li>`;
                    });
                    resultHtml += '</ul></div>';
                }
            }
            
            if (result.warnings && result.warnings.length > 0) {
                resultHtml += '<div class="warning-message"><i class="fas fa-exclamation-triangle"></i> ⚠️ Предупреждения:</div>';
                resultHtml += '<div class="warning-message"><ul>';
                result.warnings.forEach(warning => {
                    resultHtml += `<li>${this.escapeHtml(warning)}</li>`;
                });
                resultHtml += '</ul></div>';
            }
            
            statusDiv.innerHTML = resultHtml;
            
        } catch (error) {
            console.error('Ошибка при проверке совместимости:', error);
            statusDiv.innerHTML = `
                <h4><i class="fas fa-info-circle"></i> Статус совместимости</h4>
                <div class="error-message">
                    <i class="fas fa-exclamation-circle"></i>
                    Ошибка при проверке совместимости: ${error.message}
                </div>
            `;
        } finally {
            this.isCheckingCompatibility = false;
        }
    }
    
    // ---------------------------------------------------------------------------------
    // МЕТОДЫ ДЛЯ РАБОТЫ С МОДАЛЬНЫМИ ОКНАМИ
    // ---------------------------------------------------------------------------------
    
    /**
     * Показывает модальное окно для сохранения конфигурации.
     */
    showSaveModal() {
        const modal = document.getElementById('save-modal');
        if (!modal) return;
        
        // Устанавливаем название по умолчанию
        const nameInput = document.getElementById('config-name');
        if (nameInput) {
            const date = new Date().toLocaleDateString('ru-RU');
            nameInput.value = `Моя сборка от ${date}`;
            nameInput.focus();
        }
        
        // Скрываем прогресс-бар (если был показан)
        const progressDiv = document.getElementById('pdf-progress');
        if (progressDiv) progressDiv.style.display = 'none';
        
        // Сбрасываем прогресс
        const progressBar = document.getElementById('progress-bar');
        if (progressBar) progressBar.style.width = '0%';
        
        const progressPercent = document.getElementById('progress-percent');
        if (progressPercent) progressPercent.textContent = '0%';
        
        // Показываем модальное окно
        modal.style.display = 'flex';
    }
    
    /**
     * Скрывает модальное окно сохранения.
     */
    hideSaveModal() {
        const modal = document.getElementById('save-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    // ---------------------------------------------------------------------------------
    // МЕТОДЫ СОХРАНЕНИЯ КОНФИГУРАЦИИ
    // ---------------------------------------------------------------------------------
    
    /**
     * Сохраняет текущую конфигурацию на сервере.
     * Отправляет POST-запрос на /api/save-configuration.
     * При успехе показывает сообщение и через 2 секунды перенаправляет на страницу /my-configurations.
     */
    async saveConfiguration() {
        // Получаем название сборки
        const nameInput = document.getElementById('config-name');
        const name = nameInput ? nameInput.value.trim() : '';
        
        if (!name) {
            this.showMessage('Введите название сборки', 'warning');
            if (nameInput) nameInput.focus();
            return;
        }
        
        // Формируем массив компонентов для отправки
        const components = Object.values(this.selectedComponents)
            .filter(c => c !== null)
            .map(c => ({
                id: c.id,
                category_id: c.category_id,
                quantity: 1
            }));
        
        // Получаем общую стоимость и мощность
        const totalPriceSpan = document.getElementById('total-price');
        const totalPowerSpan = document.getElementById('total-power');
        
        const totalPrice = totalPriceSpan ? parseFloat(totalPriceSpan.textContent) || 0 : 0;
        const totalPower = totalPowerSpan ? parseInt(totalPowerSpan.textContent) || 0 : 0;
        
        // Проверяем минимальное количество компонентов
        if (components.length < 3) {
            this.showMessage('Добавьте хотя бы 3 компонента для сохранения', 'warning');
            return;
        }
        
        // Показываем прогресс-бар
        const progressDiv = document.getElementById('pdf-progress');
        const progressBar = document.getElementById('progress-bar');
        const progressPercent = document.getElementById('progress-percent');
        
        if (progressDiv) progressDiv.style.display = 'block';
        
        // Анимируем прогресс (имитация, так как реальный прогресс неизвестен)
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += 5;
            if (progress <= 90) {
                if (progressBar) progressBar.style.width = `${progress}%`;
                if (progressPercent) progressPercent.textContent = `${progress}%`;
            }
        }, 100);
        
        try {
            // Отправляем запрос на сохранение
            const response = await fetch('/api/save-configuration', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name,
                    components: components,
                    totalPrice: totalPrice,
                    totalPower: totalPower
                })
            });
            
            // Завершаем прогресс
            clearInterval(progressInterval);
            if (progressBar) progressBar.style.width = '100%';
            if (progressPercent) progressPercent.textContent = '100%';
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                this.showMessage(`Конфигурация "${name}" успешно сохранена! Перенаправление...`, 'success');
                this.hideSaveModal();
                
                // Перенаправляем на страницу со списком конфигураций через 2 секунды
                setTimeout(() => {
                    window.location.href = '/my-configurations';
                }, 2000);
            } else {
                throw new Error(result.error || 'Неизвестная ошибка');
            }
            
        } catch (error) {
            console.error('Ошибка при сохранении:', error);
            clearInterval(progressInterval);
            this.showMessage(`Ошибка при сохранении: ${error.message}`, 'error');
            if (progressDiv) progressDiv.style.display = 'none';
        }
    }
    
    // ---------------------------------------------------------------------------------
    // МЕТОДЫ ЗАГРУЗКИ СОХРАНЁННЫХ И ГОТОВЫХ СБОРОК
    // ---------------------------------------------------------------------------------
    
    /**
     * Проверяет, есть ли в localStorage ID конфигурации для загрузки.
     * Используется при переходе со страницы /my-configurations.
     * Загружает конфигурацию через API /api/load-configuration/:id.
     */
    async checkAndLoadSavedConfig() {
        const configId = localStorage.getItem('loadConfigId');
        if (!configId) return;
        
        console.log(`📂 Загрузка сохранённой конфигурации ID: ${configId}`);
        
        try {
            const response = await fetch(`/api/load-configuration/${configId}`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success && result.components && result.components.length > 0) {
                // Очищаем текущие выбранные компоненты
                for (const category in this.selectedComponents) {
                    this.selectedComponents[category] = null;
                }
                
                // Загружаем компоненты из конфигурации
                for (const component of result.components) {
                    const category = component.category_name;
                    if (category && this.selectedComponents.hasOwnProperty(category)) {
                        // Приводим числовые поля к правильному типу
                        component.price = parseFloat(component.price) || 0;
                        component.power_consumption = parseInt(component.power_consumption) || 0;
                        this.selectedComponents[category] = component;
                    }
                }
                
                // Обновляем интерфейс
                this.updateSummary();
                this.updateCompatibilityStatus();
                this.updateSaveButton();
                
                // Перезагружаем текущую категорию, чтобы обновить кнопки выбора
                await this.loadCategory(this.currentCategory);
                
                this.showMessage(`Конфигурация загружена!`, 'success');
            } else {
                throw new Error('Не удалось загрузить компоненты конфигурации');
            }
            
        } catch (error) {
            console.error('Ошибка при загрузке конфигурации:', error);
            this.showMessage(`Ошибка при загрузке конфигурации: ${error.message}`, 'error');
        } finally {
            // Удаляем ID из localStorage, чтобы не загружать повторно при обновлении страницы
            localStorage.removeItem('loadConfigId');
        }
    }
    
    /**
     * Проверяет, есть ли в localStorage ID готовой сборки для загрузки.
     * Используется при переходе со страницы /prebuilt-builds.
     * Загружает сборку через API /api/prebuilt/load/:id.
     */
    async checkAndLoadPrebuiltConfig() {
        const prebuiltId = localStorage.getItem('loadPrebuiltId');
        if (!prebuiltId) return;
        
        console.log(`Загрузка готовой сборки ID: ${prebuiltId}`);
        
        try {
            const response = await fetch(`/api/prebuilt/load/${prebuiltId}`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success && result.components && result.components.length > 0) {
                // Очищаем текущие выбранные компоненты
                for (const category in this.selectedComponents) {
                    this.selectedComponents[category] = null;
                }
                
                // Загружаем компоненты из готовой сборки
                for (const component of result.components) {
                    const category = component.category_name;
                    if (category && this.selectedComponents.hasOwnProperty(category)) {
                        // Приводим числовые поля к правильному типу
                        component.price = parseFloat(component.price) || 0;
                        component.power_consumption = parseInt(component.power_consumption) || 0;
                        this.selectedComponents[category] = component;
                    }
                }
                
                // Обновляем интерфейс
                this.updateSummary();
                this.updateCompatibilityStatus();
                this.updateSaveButton();
                
                // Перезагружаем текущую категорию, чтобы обновить кнопки выбора
                await this.loadCategory(this.currentCategory);
                
                this.showMessage(`Готовая сборка "${result.components[0]?.name || ''}" загружена!`, 'success');
            } else {
                throw new Error('Не удалось загрузить компоненты готовой сборки');
            }
            
        } catch (error) {
            console.error('Ошибка при загрузке готовой сборки:', error);
            this.showMessage(`Ошибка при загрузке готовой сборки: ${error.message}`, 'error');
        } finally {
            // Удаляем ID из localStorage, чтобы не загружать повторно при обновлении страницы
            localStorage.removeItem('loadPrebuiltId');
        }
    }
    
    // ---------------------------------------------------------------------------------
    // МЕТОДЫ ДЛЯ ОТОБРАЖЕНИЯ ДЕТАЛЕЙ КОМПОНЕНТОВ
    // ---------------------------------------------------------------------------------
    
    /**
     * Показывает модальное окно с детальной информацией о компоненте.
     * Загружает данные через API /api/component/:id.
     * 
     * @param {number|string} componentId - ID компонента
     */
    async showComponentDetails(componentId) {
        try {
            // Показываем индикатор загрузки в модальном окне
            const tempModal = document.createElement('div');
            tempModal.className = 'modal';
            tempModal.style.display = 'flex';
            tempModal.innerHTML = `
                <div class="modal-content" style="max-width: 600px;">
                    <div class="loading">
                        <i class="fas fa-spinner fa-spin"></i> Загрузка информации...
                    </div>
                </div>
            `;
            document.body.appendChild(tempModal);
            
            // Загружаем данные компонента
            const response = await fetch(`/api/component/${componentId}`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const component = await response.json();
            
            // Удаляем временное модальное окно
            tempModal.remove();
            
            // Создаём постоянное модальное окно
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.style.display = 'flex';
            
            // Формируем HTML для характеристик
            let specsHtml = '';
            if (component.specifications && Object.keys(component.specifications).length > 0) {
                specsHtml = '<h4><i class="fas fa-microchip"></i> Технические характеристики</h4><ul class="specs-list">';
                
                for (const [key, value] of Object.entries(component.specifications)) {
                    if (value && key !== 'id' && key !== 'component_id') {
                        const formattedValue = this.formatSpecValue(value);
                        if (formattedValue && formattedValue !== '—') {
                            specsHtml += `<li><strong>${this.formatSpecName(key)}:</strong> ${formattedValue}</li>`;
                        }
                    }
                }
                specsHtml += '</ul>';
            } else {
                specsHtml = '<p class="empty-message">Нет дополнительных характеристик</p>';
            }
            
            // Формируем полный HTML модального окна
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 650px; max-height: 80vh; overflow-y: auto;">
                    <h3><i class="fas fa-info-circle"></i> ${this.escapeHtml(component.name)}</h3>
                    
                    <div class="component-detail-grid" style="display: flex; gap: 20px; margin-bottom: 20px; flex-wrap: wrap;">
                        <div class="component-detail-image" style="flex: 1; min-width: 150px; text-align: center;">
                            ${component.image_url ? 
                                `<img src="${this.escapeHtml(component.image_url)}" alt="${this.escapeHtml(component.name)}" style="max-width: 100%; max-height: 150px; border-radius: 8px;">` : 
                                `<div style="width: 150px; height: 150px; background: #f0f0f0; display: flex; align-items: center; justify-content: center; border-radius: 8px; margin: 0 auto;">
                                    <i class="fas fa-microchip" style="font-size: 3rem; color: #667eea;"></i>
                                </div>`
                            }
                        </div>
                        <div class="component-detail-info" style="flex: 2;">
                            <p><strong>Производитель:</strong> ${this.escapeHtml(component.manufacturer_name)}</p>
                            <p><strong>Категория:</strong> ${this.escapeHtml(component.category_name)}</p>
                            <p><strong>Цена:</strong> <span class="price">${(parseFloat(component.price) || 0).toLocaleString('ru-RU')} ₽</span></p>
                            ${component.power_consumption ? `<p><strong>Потребление:</strong> ${component.power_consumption} Вт</p>` : ''}
                            ${component.release_year ? `<p><strong>Год выпуска:</strong> ${component.release_year}</p>` : ''}
                        </div>
                    </div>
                    
                    ${component.description ? `<div class="component-description"><strong>Описание:</strong><p>${this.escapeHtml(component.description)}</p></div>` : ''}
                    
                    ${specsHtml}
                    
                    <div class="modal-actions" style="margin-top: 20px;">
                        <button class="btn btn-primary close-details-btn">Закрыть</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // Обработчик закрытия
            const closeBtn = modal.querySelector('.close-details-btn');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    modal.remove();
                });
            }
            
            // Закрытие по клику на затемнённую область
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.remove();
                }
            });
            
        } catch (error) {
            console.error('Ошибка при загрузке деталей компонента:', error);
            this.showMessage(`Ошибка при загрузке информации о компоненте: ${error.message}`, 'error');
        }
    }
    
    /**
     * Форматирует значение характеристики для отображения.
     * Обрабатывает объекты, массивы и обычные значения.
     * 
     * @param {any} value - Исходное значение
     * @returns {string} Отформатированная строка
     */
    formatSpecValue(value) {
        if (value === null || value === undefined) return '—';
        
        if (typeof value === 'object') {
            if (Array.isArray(value)) {
                return value.join(', ');
            }
            
            // Для объекта: рекурсивно форматируем
            const parts = [];
            for (const [k, v] of Object.entries(value)) {
                parts.push(`${k}: ${this.formatSpecValue(v)}`);
            }
            return parts.join('; ');
        }
        
        // Для булевых значений
        if (typeof value === 'boolean') {
            return value ? 'Да' : 'Нет';
        }
        
        return String(value);
    }
    
    /**
     * Преобразует техническое название характеристики в человеко-читаемое.
     * 
     * @param {string} key - Ключ характеристики (например, 'socket', 'cores')
     * @returns {string} Человеко-читаемое название
     */
    formatSpecName(key) {
        const names = {
            'socket': 'Сокет',
            'cores': 'Количество ядер',
            'threads': 'Количество потоков',
            'base_clock': 'Базовая частота',
            'boost_clock': 'Турбо-частота',
            'tdp': 'TDP',
            'memory_type': 'Тип памяти',
            'capacity': 'Объем',
            'cache_size': 'Объём кэша',
            'frequency': 'Частота',
            'wattage': 'Мощность',
            'form_factor': 'Форм-фактор',
            'chipset': 'Чипсет',
            'memory_slots': 'Слоты памяти',
            'max_memory': 'Макс. объем памяти',
            'gpu_clock_speed': 'Частота GPU',
            'memory_size': 'Объем видеопамяти',
            'interface': 'Интерфейс',
            'storage_type': 'Тип накопителя',
            'read_speed': 'Скорость чтения',
            'write_speed': 'Скорость записи',
            'cooler_type': 'Тип охлаждения',
            'noise_level': 'Уровень шума',
            'max_memory_frequency': 'Макс. частота памяти',
            'pcie_version': 'Версия PCI-E',
            'pcie_slots_count': 'Количество слотов PCI-E',
            'm2_slots_count': 'Количество слотов M.2',
            'lan_speed': 'Скорость сети',
            'length': 'Длина',
            'width': 'Ширина',
            'height': 'Высота',
            'dimensions': 'Размеры',
            'has_integrated_gpu': 'Встроенная графика',
            'compatible_sockets': 'Совместимые сокеты',
            'compatible_form_factors': 'Совместимые форм-факторы',
            'max_gpu_length': 'Макс. длина видеокарты',
            'max_cpu_cooler_height': 'Макс. высота кулера',
            'fan_count': 'Количество вентиляторов',
            'fan_size': 'Размер вентилятора',
            'efficiency_certification': 'Сертификат эффективности',
            'modularity': 'Модульность',
            'connectors': 'Разъёмы',
            'usb_ports': 'Порты USB',
            'sata_ports_count': 'Количество портов SATA',
            'm2_slots_count': 'Количество слотов M.2'
        };
        
        return names[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
    
    // ---------------------------------------------------------------------------------
    // ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ
    // ---------------------------------------------------------------------------------
    
    /**
     * Показывает всплывающее сообщение (toast) в правом верхнем углу.
     * Сообщение автоматически исчезает через 3 секунды.
     * 
     * @param {string} text - Текст сообщения
     * @param {string} type - Тип сообщения: 'success', 'error', 'warning', 'info'
     */
    showMessage(text, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `${type}-message toast-message`;
        
        // Выбираем иконку в зависимости от типа
        let icon = 'info-circle';
        if (type === 'success') icon = 'check-circle';
        else if (type === 'error') icon = 'exclamation-circle';
        else if (type === 'warning') icon = 'exclamation-triangle';
        
        messageDiv.innerHTML = `<i class="fas fa-${icon}"></i> ${this.escapeHtml(text)}`;
        
        // Стили для позиционирования
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideInRight 0.3s ease-out;
            max-width: 350px;
            font-size: 14px;
        `;
        
        // Добавляем анимацию в head, если её нет
        if (!document.querySelector('#toast-animations')) {
            const style = document.createElement('style');
            style.id = 'toast-animations';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes fadeOut {
                    from { opacity: 1; }
                    to { opacity: 0; }
                }
                .toast-message {
                    cursor: pointer;
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(messageDiv);
        
        // Автоматическое удаление через 3 секунды с анимацией
        setTimeout(() => {
            messageDiv.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                if (messageDiv.parentNode) messageDiv.remove();
            }, 300);
        }, 3000);
        
        // Клик по сообщению — закрыть сразу
        messageDiv.addEventListener('click', () => {
            messageDiv.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                if (messageDiv.parentNode) messageDiv.remove();
            }, 300);
        });
    }
    
    /**
     * Экранирует HTML-спецсимволы для защиты от XSS-атак.
     * 
     * @param {string} text - Исходный текст
     * @returns {string} Безопасный текст с экранированными символами
     */
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// -------------------------------------------------------------------------------------
// ЗАПУСК ПРИЛОЖЕНИЯ ПРИ ПОЛНОЙ ЗАГРУЗКЕ DOM
// -------------------------------------------------------------------------------------

/**
 * Ждём полной загрузки DOM, затем создаём глобальный экземпляр конфигуратора.
 * Глобальная переменная window.configurator нужна для доступа из консоли (отладка).
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM загружен, инициализация конфигуратора...');
    window.configurator = new PCConfigurator();
});

/**
 * Обработчик события beforeunload — предупреждение при попытке закрыть страницу
 * с несохранёнными изменениями (если есть выбранные компоненты).
 */
window.addEventListener('beforeunload', (e) => {
    if (window.configurator) {
        const hasComponents = Object.values(window.configurator.selectedComponents).some(c => c !== null);
        if (hasComponents) {
            // Стандартное сообщение браузера (кастомизировать нельзя)
            e.preventDefault();
            e.returnValue = '';
        }
    }
});