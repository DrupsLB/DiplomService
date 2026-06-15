/**
 * =====================================================================================
 * ФАЙЛ: public/js/configurations.js
 * РОЛЬ: Управление страницей со списком сохранённых конфигураций.
 *       Загружает конфигурации с сервера, отображает их в виде карточек,
 *       позволяет просматривать детали, загружать в редактор, удалять и экспортировать в PDF.
 * КЛАССЫ: ConfigurationsManager — единственный класс.
 * ЗАВИСИМОСТИ: Использует fetch для вызовов к API.
 * =====================================================================================
 */

// ---------------------------------------------------------------------
// КЛАСС: ConfigurationsManager
// ---------------------------------------------------------------------
class ConfigurationsManager {
    constructor() {
        // Массив для хранения загруженных конфигураций
        this.configurations = [];
        // Текущий текст поиска (фильтр по названию)
        this.currentFilter = '';
        // Инициализация
        this.init();
    }
    
    // -----------------------------------------------------------------
    // ИНИЦИАЛИЗАЦИЯ
    // -----------------------------------------------------------------
    
    /**
     * Основной метод инициализации: навешивает обработчики и загружает данные.
     */
    init() {
        this.setupEventListeners();
        this.loadConfigurations();
    }
    
    /**
     * Навешивает обработчики событий на все элементы интерфейса.
     */
    setupEventListeners() {
        // Кнопка "Обновить" — перезагружает список конфигураций
        document.getElementById('refresh-configs').addEventListener('click', () => {
            this.loadConfigurations();
        });
        
        // Поле поиска — фильтрует конфигурации по названию в реальном времени
        document.getElementById('search-config').addEventListener('input', (e) => {
            this.currentFilter = e.target.value.toLowerCase();
            this.renderConfigurations();
        });
        
        // Кнопка "Очистить" — сбрасывает поиск
        document.getElementById('clear-search').addEventListener('click', () => {
            document.getElementById('search-config').value = '';
            this.currentFilter = '';
            this.renderConfigurations();
        });
        
        // Закрытие модального окна просмотра по кнопке
        document.getElementById('close-view-modal').addEventListener('click', () => {
            this.hideViewModal();
        });
        
        // Закрытие модального окна при клике на затемнённую область
        document.getElementById('view-config-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.hideViewModal();
            }
        });
        
        // Кнопка экспорта в PDF внутри модального окна
        document.getElementById('export-pdf').addEventListener('click', () => {
            this.exportCurrentConfigToPDF();
        });
    }
    
    // -----------------------------------------------------------------
    // ЗАГРУЗКА И ОТОБРАЖЕНИЕ КОНФИГУРАЦИЙ
    // -----------------------------------------------------------------
    
    /**
     * Загружает список конфигураций с сервера через API.
     */
    async loadConfigurations() {
        const configList = document.getElementById('configurations-list');
        const noConfigDiv = document.getElementById('no-configurations');
        
        // Показываем индикатор загрузки
        configList.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Загрузка сохраненных сборок...</div>';
        noConfigDiv.style.display = 'none';
        
        try {
            const response = await fetch('/api/configurations');
            if (!response.ok) throw new Error('Ошибка загрузки конфигураций');
            
            this.configurations = await response.json();
            this.renderConfigurations();
        } catch (error) {
            console.error('Ошибка при загрузке конфигураций:', error);
            configList.innerHTML = '<div class="error-message">Ошибка при загрузке конфигураций</div>';
        }
    }
    
    /**
     * Отображает конфигурации на странице с учётом фильтра поиска.
     */
    renderConfigurations() {
        const configList = document.getElementById('configurations-list');
        const noConfigDiv = document.getElementById('no-configurations');
        
        // Применяем фильтр по названию
        let filteredConfigs = this.configurations;
        if (this.currentFilter) {
            filteredConfigs = this.configurations.filter(config => 
                config.name.toLowerCase().includes(this.currentFilter)
            );
        }
        
        // Если конфигураций нет — показываем пустое состояние
        if (filteredConfigs.length === 0) {
            configList.style.display = 'none';
            noConfigDiv.style.display = 'block';
            return;
        }
        
        configList.style.display = 'block';
        noConfigDiv.style.display = 'none';
        configList.innerHTML = '';
        
        // Создаём карточку для каждой конфигурации
        filteredConfigs.forEach(config => {
            const configCard = document.createElement('div');
            configCard.className = 'config-card';
            configCard.innerHTML = `
                <div class="config-header">
                    <h4>${this.escapeHtml(config.name)}</h4>
                    <span class="config-date">${new Date(config.created_at).toLocaleDateString('ru-RU')}</span>
                </div>
                <div class="config-info">
                    <div class="config-stat">
                        <i class="fas fa-microchip"></i>
                        <span>${config.component_count || 0} компонентов</span>
                    </div>
                    <div class="config-stat">
                        <i class="fas fa-wallet"></i>
                        <span>${parseFloat(config.total_price || 0).toFixed(2)} руб.</span>
                    </div>
                    <div class="config-stat">
                        <i class="fas fa-bolt"></i>
                        <span>${config.total_power || 0} Вт</span>
                    </div>
                </div>
                <div class="config-actions">
                    <button class="btn btn-small btn-secondary view-config" data-id="${config.id}">
                        <i class="fas fa-eye"></i> Просмотр
                    </button>
                    <button class="btn btn-small btn-primary load-config" data-id="${config.id}">
                        <i class="fas fa-upload"></i> Загрузить
                    </button>
                    <button class="btn btn-small btn-danger delete-config" data-id="${config.id}">
                        <i class="fas fa-trash"></i> Удалить
                    </button>
                </div>
            `;
            
            configList.appendChild(configCard);
        });
        
        // Добавляем обработчики для кнопок в карточках
        this.addConfigEventListeners();
    }
    
    /**
     * Добавляет обработчики для кнопок "Просмотр", "Загрузить", "Удалить".
     */
    addConfigEventListeners() {
        // Кнопка "Просмотр" — открывает модальное окно с деталями
        document.querySelectorAll('.view-config').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const configId = btn.dataset.id;
                this.viewConfiguration(configId);
            });
        });
        
        // Кнопка "Загрузить" — сохраняет ID в localStorage и переходит на страницу конфигуратора
        document.querySelectorAll('.load-config').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const configId = btn.dataset.id;
                this.loadConfiguration(configId);
            });
        });
        
        // Кнопка "Удалить" — удаляет конфигурацию после подтверждения
        document.querySelectorAll('.delete-config').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const configId = btn.dataset.id;
                this.deleteConfiguration(configId);
            });
        });
    }
    
    // -----------------------------------------------------------------
    // ДЕЙСТВИЯ С КОНФИГУРАЦИЯМИ
    // -----------------------------------------------------------------
    
    /**
     * Показывает детали конфигурации в модальном окне.
     * @param {number|string} configId - ID конфигурации
     */
    async viewConfiguration(configId) {
        try {
            const response = await fetch(`/api/configuration/${configId}`);
            if (!response.ok) throw new Error('Ошибка загрузки конфигурации');
            
            const config = await response.json();
            this.showConfigDetails(config);
        } catch (error) {
            console.error('Ошибка при загрузке деталей конфигурации:', error);
            this.showMessage('Ошибка при загрузке деталей конфигурации', 'error');
        }
    }
    
    /**
     * Отображает детали конфигурации в модальном окне.
     * @param {Object} config - Объект конфигурации с полем components
     */
    showConfigDetails(config) {
        const modal = document.getElementById('view-config-modal');
        const content = document.getElementById('config-details-content');
        
        // Формируем HTML для списка компонентов
        let componentsHtml = '';
        if (config.components && config.components.length > 0) {
            componentsHtml = '<h4>Компоненты:</h4><ul>';
            config.components.forEach(comp => {
                componentsHtml += `
                    <li>
                        <strong>${this.escapeHtml(comp.category_name)}:</strong> ${this.escapeHtml(comp.name)}
                        ${comp.price ? ` (${parseFloat(comp.price).toFixed(2)} руб.)` : ''}
                        ${comp.power_consumption ? ` [${comp.power_consumption} Вт]` : ''}
                    </li>
                `;
            });
            componentsHtml += '</ul>';
        }
        
        content.innerHTML = `
            <div class="config-details">
                <div class="detail-section">
                    <h4>Основная информация</h4>
                    <p><strong>Название:</strong> ${this.escapeHtml(config.name)}</p>
                    <p><strong>Дата создания:</strong> ${new Date(config.created_at).toLocaleString('ru-RU')}</p>
                    <p><strong>Общая стоимость:</strong> ${parseFloat(config.total_price || 0).toFixed(2)} руб.</p>
                    <p><strong>Энергопотребление:</strong> ${config.total_power || 0} Вт</p>
                    <p><strong>Количество компонентов:</strong> ${config.components ? config.components.length : 0}</p>
                </div>
                ${componentsHtml}
            </div>
        `;
        
        // Сохраняем ID конфигурации в data-атрибутах модального окна (для экспорта PDF)
        modal.dataset.currentConfigId = config.id;
        modal.dataset.currentConfigName = config.name;
        
        modal.style.display = 'flex';
    }
    
    /**
     * Скрывает модальное окно просмотра деталей.
     */
    hideViewModal() {
        document.getElementById('view-config-modal').style.display = 'none';
    }
    
    /**
     * Загружает конфигурацию в редактор.
     * Сохраняет ID в localStorage и перенаправляет на /configurator.
     * @param {number|string} configId - ID конфигурации
     */
    loadConfiguration(configId) {
        if (confirm('Загрузить эту конфигурацию в редактор? Текущие выбранные компоненты будут сброшены.')) {
            localStorage.setItem('loadConfigId', configId);
            window.location.href = '/configurator';
        }
    }
    
    /**
     * Удаляет конфигурацию после подтверждения пользователя.
     * @param {number|string} configId - ID конфигурации
     */
    async deleteConfiguration(configId) {
        if (confirm('Вы уверены, что хотите удалить эту конфигурацию?')) {
            try {
                const response = await fetch(`/api/configuration/${configId}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    this.showMessage('Конфигурация успешно удалена', 'success');
                    this.loadConfigurations(); // Перезагружаем список
                } else {
                    throw new Error('Ошибка удаления');
                }
            } catch (error) {
                console.error('Ошибка при удалении конфигурации:', error);
                this.showMessage('Ошибка при удалении конфигурации', 'error');
            }
        }
    }
    
    /**
     * Экспортирует текущую открытую конфигурацию в PDF.
     */
    async exportCurrentConfigToPDF() {
        const modal = document.getElementById('view-config-modal');
        const configId = modal.dataset.currentConfigId;
        const configName = modal.dataset.currentConfigName;
        
        if (!configId) {
            this.showMessage('Не удалось определить конфигурацию для экспорта', 'error');
            return;
        }
        
        try {
            this.showMessage('Генерация PDF...', 'info');
            
            const response = await fetch(`/api/export-config-pdf/${configId}`);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Ошибка генерации PDF');
            }
            
            const result = await response.json();
            
            if (result.success && result.pdfUrl) {
                // Создаём временную ссылку для скачивания
                const link = document.createElement('a');
                link.href = result.pdfUrl;
                link.download = `Конфигурация_${configName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
                link.target = '_blank';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                this.showMessage('PDF файл скачивается...', 'success');
            } else {
                throw new Error('Неверный ответ от сервера');
            }
        } catch (error) {
            console.error('Ошибка при экспорте в PDF:', error);
            this.showMessage(`Ошибка при генерации PDF: ${error.message}`, 'error');
        }
    }
    
    // -----------------------------------------------------------------
    // ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ
    // -----------------------------------------------------------------
    
    /**
     * Показывает всплывающее сообщение (toast).
     * @param {string} text - Текст сообщения
     * @param {string} type - Тип: 'success', 'error', 'info', 'warning'
     */
    showMessage(text, type) {
        const messageDiv = document.createElement('div');
        const icon = type === 'success' ? 'check-circle' : 
                     type === 'error' ? 'exclamation-circle' :
                     type === 'warning' ? 'exclamation-triangle' : 'info-circle';
        messageDiv.className = `${type}-message`;
        messageDiv.innerHTML = `<i class="fas fa-${icon}"></i> ${text}`;
        messageDiv.style.cssText = `
            position: fixed; top: 20px; right: 20px; z-index: 1001;
            padding: 15px; border-radius: 5px; box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        `;
        document.body.appendChild(messageDiv);
        setTimeout(() => messageDiv.remove(), 3000);
    }
    
    /**
     * Экранирует HTML-спецсимволы для защиты от XSS.
     * @param {string} text - Исходный текст
     * @returns {string} Экранированный текст
     */
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// ---------------------------------------------------------------------
// ЗАПУСК ПРИЛОЖЕНИЯ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
// ---------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    window.configManager = new ConfigurationsManager();
});