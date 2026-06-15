/**
 * =====================================================================================
 * ФАЙЛ: public/js/prebuilt-builds.js
 * РОЛЬ: Управление страницей готовых сборок ПК.
 *       Загружает категории и сборки с сервера, отображает их в виде карточек,
 *       позволяет просматривать детали, загружать в конфигуратор и экспортировать в PDF.
 * КЛАССЫ: PrebuiltBuildsManager — единственный класс.
 * ЗАВИСИМОСТИ: Использует fetch для вызовов к API.
 * =====================================================================================
 */

// ---------------------------------------------------------------------
// КЛАСС: PrebuiltBuildsManager
// ---------------------------------------------------------------------
class PrebuiltBuildsManager {
    constructor() {
        // Текущая выбранная сборка (для модального окна)
        this.currentBuild = null;
        this.init();
    }
    
    // -----------------------------------------------------------------
    // ИНИЦИАЛИЗАЦИЯ
    // -----------------------------------------------------------------
    
    /**
     * Инициализация: навешивает обработчики и загружает сборки.
     */
    async init() {
        this.setupEventListeners();
        await this.loadAllBuilds();
    }
    
    /**
     * Навешивает обработчики событий на элементы модального окна.
     */
    setupEventListeners() {
        const closeBtn = document.getElementById('close-build-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideModal());
        }
        
        const loadBtn = document.getElementById('load-build');
        if (loadBtn) {
            loadBtn.addEventListener('click', () => this.loadToConfigurator());
        }
        
        const exportBtn = document.getElementById('export-build-pdf');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportToPDF());
        }
        
        const modal = document.getElementById('build-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.hideModal();
            });
        }
    }
    
    // -----------------------------------------------------------------
    // ЗАГРУЗКА И ОТОБРАЖЕНИЕ СБОРОК
    // -----------------------------------------------------------------
    
    /**
     * Загружает все категории и сборки с сервера и отображает их.
     */
    async loadAllBuilds() {
        const container = document.getElementById('builds-container');
        if (!container) return;
        
        try {
            // 1. Загружаем категории
            const response = await fetch('/api/prebuilt/categories');
            const categories = await response.json();
            
            let html = '';
            
            // 2. Для каждой категории загружаем сборки
            for (const category of categories) {
                const buildsResponse = await fetch(`/api/prebuilt/builds/${category.name}`);
                const builds = await buildsResponse.json();
                
                if (builds.length === 0) continue;
                
                // Определяем иконку и заголовок в зависимости от категории
                let categoryTitle = '';
                let categoryDesc = '';
                let icon = category.icon || 'fa-box';
                
                switch(category.name) {
                    case 'gaming':
                        categoryTitle = 'Игровые сборки';
                        categoryDesc = 'Мощные ПК для комфортной игры в современные игры';
                        break;
                    case 'office':
                        categoryTitle = 'Офисные сборки';
                        categoryDesc = 'Надёжные решения для работы и повседневных задач';
                        break;
                    case 'workstation':
                        categoryTitle = 'Рабочие станции';
                        categoryDesc = 'Профессиональные ПК для 3D, монтажа и разработки';
                        break;
                    default:
                        categoryTitle = category.name;
                        categoryDesc = '';
                }
                
                // Заголовок категории
                html += `
                    <div class="category-section">
                        <div class="category-header">
                            <i class="fas ${icon}"></i>
                            <div>
                                <h2>${this.escapeHtml(categoryTitle)}</h2>
                                ${categoryDesc ? `<p>${this.escapeHtml(categoryDesc)}</p>` : ''}
                            </div>
                        </div>
                        <div class="builds-grid">
                `;
                
                // Карточки сборок
                for (const build of builds) {
                    const difficultyClass = build.difficulty === 'Beginner' ? 'difficulty-beginner' :
                                           build.difficulty === 'Intermediate' ? 'difficulty-intermediate' :
                                           'difficulty-advanced';
                    
                    const difficultyText = build.difficulty === 'Beginner' ? 'Начальный' :
                                          build.difficulty === 'Intermediate' ? 'Средний' :
                                          'Продвинутый';
                    
                    html += `
                        <div class="build-card" data-build-id="${build.id}">
                            <div class="build-image">
                                <i class="fas fa-desktop"></i>
                            </div>
                            <div class="build-content">
                                <h3 class="build-name">${this.escapeHtml(build.name)}</h3>
                                <p class="build-description">${this.escapeHtml(build.description)}</p>
                                <div class="build-meta">
                                    <span class="build-price">${parseFloat(build.price).toFixed(2)} руб.</span>
                                    <span class="build-power"><i class="fas fa-bolt"></i> ${build.total_power || 0} Вт</span>
                                    <span class="build-difficulty ${difficultyClass}">${difficultyText}</span>
                                </div>
                                <div class="build-actions">
                                    <button class="btn btn-small btn-secondary view-build" data-id="${build.id}">
                                        <i class="fas fa-eye"></i> Подробнее
                                    </button>
                                    <button class="btn btn-small btn-primary load-build-btn" data-id="${build.id}">
                                        <i class="fas fa-upload"></i> Загрузить
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                }
                
                html += `</div></div>`;
            }
            
            container.innerHTML = html;
            this.addBuildEventListeners();
            
        } catch (error) {
            console.error('Ошибка при загрузке сборок:', error);
            container.innerHTML = '<div class="error-message"><i class="fas fa-exclamation-circle"></i> Ошибка при загрузке сборок</div>';
        }
    }
    
    /**
     * Добавляет обработчики для кнопок "Подробнее" и "Загрузить" в карточках.
     */
    addBuildEventListeners() {
        document.querySelectorAll('.view-build').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.dataset.id;
                this.viewBuildDetails(id);
            });
        });
        
        document.querySelectorAll('.load-build-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.dataset.id;
                this.loadBuildDirectly(id);
            });
        });
    }
    
    // -----------------------------------------------------------------
    // ДЕЙСТВИЯ СО СБОРКАМИ
    // -----------------------------------------------------------------
    
    /**
     * Загружает детали сборки и показывает модальное окно.
     * @param {number|string} buildId - ID сборки
     */
    async viewBuildDetails(buildId) {
        try {
            const response = await fetch(`/api/prebuilt/build/${buildId}`);
            const build = await response.json();
            this.currentBuild = build;
            this.showBuildDetails(build);
        } catch (error) {
            console.error('Ошибка при загрузке деталей:', error);
            this.showMessage('Ошибка при загрузке деталей сборки', 'error');
        }
    }
    
    /**
     * Отображает детали сборки в модальном окне.
     * @param {Object} build - Объект сборки с полем components
     */
    showBuildDetails(build) {
        const modal = document.getElementById('build-modal');
        const content = document.getElementById('build-details-content');
        const modalTitle = document.getElementById('modal-title');
        
        if (!modal || !content) return;
        
        modalTitle.innerHTML = `<i class="fas fa-desktop"></i> ${this.escapeHtml(build.name)}`;
        
        // Формируем таблицу с фиксированной структурой
        let componentsHtml = `
            <table class="build-components-table" style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr>
                        <th style="text-align: left; padding: 8px; border-bottom: 1px solid #ddd;">Компонент</th>
                        <th style="text-align: left; padding: 8px; border-bottom: 1px solid #ddd;">Название</th>
                        <th style="text-align: right; padding: 8px; border-bottom: 1px solid #ddd;">Цена</th>
                        <th style="text-align: right; padding: 8px; border-bottom: 1px solid #ddd;">Мощность</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        let totalPrice = parseFloat(build.price);
        let totalPower = parseInt(build.total_power) || 0;
        
        if (build.components && build.components.length > 0) {
            for (const comp of build.components) {
                const price = parseFloat(comp.price) || 0;
                const power = parseInt(comp.power_consumption) || 0;
                const categoryName = comp.category_name || '';
                const componentFullName = comp.component_name || comp.name || '';
                
                componentsHtml += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>${this.escapeHtml(categoryName)}</strong></td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee;">${this.escapeHtml(componentFullName)}<br><small>${this.escapeHtml(comp.manufacturer_name || '')}</small></td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${price.toLocaleString()} руб.</td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${power > 0 ? power + ' Вт' : '—'}</td>
                    </tr>
                `;
            }
        }
        
        componentsHtml += `
                </tbody>
            </table>
            <div class="build-total" style="margin-top: 15px; padding-top: 10px; border-top: 2px solid #667eea; text-align: right;">
                <strong>ИТОГО:</strong> ${totalPrice.toLocaleString()} руб. | ${totalPower} Вт
            </div>
        `;
        
        content.innerHTML = `
            <div class="build-description-full" style="margin-bottom: 15px;">
                <p>${this.escapeHtml(build.description)}</p>
            </div>
            ${componentsHtml}
        `;
        
        modal.style.display = 'flex';
    }
    
    /**
     * Загружает сборку напрямую в конфигуратор.
     * @param {number|string} buildId - ID сборки
     */
    async loadBuildDirectly(buildId) {
        if (confirm('Загрузить эту сборку в конфигуратор? Текущие выбранные компоненты будут заменены.')) {
            localStorage.setItem('loadPrebuiltId', buildId);
            window.location.href = '/configurator';
        }
    }
    
    /**
     * Загружает текущую открытую сборку в конфигуратор.
     */
    async loadToConfigurator() {
        if (this.currentBuild) {
            await this.loadBuildDirectly(this.currentBuild.id);
        }
    }
    
    /**
     * Экспортирует текущую открытую сборку в PDF.
     */
    async exportToPDF() {
        if (!this.currentBuild) return;
        
        try {
            this.showMessage('Генерация PDF...', 'info');
            
            const response = await fetch(`/api/prebuilt/export-pdf/${this.currentBuild.id}`);
            const result = await response.json();
            
            if (result.success && result.pdfUrl) {
                const link = document.createElement('a');
                link.href = result.pdfUrl;
                link.download = `Сборка_${this.currentBuild.name.replace(/\s+/g, '_')}.pdf`;
                link.target = '_blank';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                this.showMessage('PDF файл скачивается...', 'success');
            }
        } catch (error) {
            console.error('Ошибка при экспорте PDF:', error);
            this.showMessage('Ошибка при генерации PDF', 'error');
        }
    }
    
    /**
     * Скрывает модальное окно.
     */
    hideModal() {
        const modal = document.getElementById('build-modal');
        if (modal) modal.style.display = 'none';
        this.currentBuild = null;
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
    window.prebuiltBuilds = new PrebuiltBuildsManager();
});