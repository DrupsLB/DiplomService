/**
 * =====================================================================================
 * ФАЙЛ: public/js/masters.js
 * РОЛЬ: Управление страницей мастеров по сборке ПК.
 *       Данные о мастерах хранятся в статическом массиве (не в БД),
 *       так как это демонстрационный проект.
 *       Позволяет фильтровать мастеров по городу, опыту и имени,
 *       а также отображать контактную информацию в модальном окне.
 * КЛАССЫ: MastersManager — единственный класс.
 * =====================================================================================
 */

// ---------------------------------------------------------------------
// СТАТИЧЕСКИЕ ДАННЫЕ О МАСТЕРАХ
// ---------------------------------------------------------------------
const mastersData = [
    {
        id: 1,
        name: "Алексей Смирнов",
        experience: "expert",        // expert, experienced, beginner
        experienceYears: 5,
        city: "Москва",
        phone: "+7 (495) 123-45-67",
        email: "alexey@pc-master.ru",
        specialties: ["Игровые ПК", "Водяное охлаждение", "Разгон"],
        avatar: "fa-user-astronaut"
    },
    {
        id: 2,
        name: "Дмитрий Козлов",
        experience: "experienced",
        experienceYears: 2,
        city: "Санкт-Петербург",
        phone: "+7 (812) 234-56-78",
        email: "dmitry@pc-master.ru",
        specialties: ["Офисные ПК", "Ремонт", "Апгрейд"],
        avatar: "fa-user-ninja"
    },
    {
        id: 3,
        name: "Екатерина Власова",
        experience: "expert",
        experienceYears: 4,
        city: "Москва",
        phone: "+7 (495) 345-67-89",
        email: "ekaterina@pc-master.ru",
        specialties: ["Рабочие станции", "Серверы", "3D моделирование"],
        avatar: "fa-user-tie"
    },
    {
        id: 4,
        name: "Иван Новиков",
        experience: "beginner",
        experienceYears: 0.5,
        city: "Новосибирск",
        phone: "+7 (383) 456-78-90",
        email: "ivan@pc-master.ru",
        specialties: ["Бюджетные сборки", "Замена компонентов"],
        avatar: "fa-user-graduate"
    },
    {
        id: 5,
        name: "Михаил Соколов",
        experience: "expert",
        experienceYears: 7,
        city: "Екатеринбург",
        phone: "+7 (343) 567-89-01",
        email: "mikhail@pc-master.ru",
        specialties: ["Майнинг фермы", "Серверные решения", "Сетевые технологии"],
        avatar: "fa-user-secret"
    },
    {
        id: 6,
        name: "Ольга Морозова",
        experience: "experienced",
        experienceYears: 3,
        city: "Казань",
        phone: "+7 (843) 678-90-12",
        email: "olga@pc-master.ru",
        specialties: ["Игровые ПК", "Кабельный менеджмент", "Моддинг"],
        avatar: "fa-user-friends"
    },
    {
        id: 7,
        name: "Павел Федотов",
        experience: "expert",
        experienceYears: 6,
        city: "Нижний Новгород",
        phone: "+7 (831) 789-01-23",
        email: "pavel@pc-master.ru",
        specialties: ["Водяное охлаждение", "Разгон", "Диагностика"],
        avatar: "fa-user-cog"
    },
    {
        id: 8,
        name: "Сергей Белов",
        experience: "beginner",
        experienceYears: 0.8,
        city: "Самара",
        phone: "+7 (846) 890-12-34",
        email: "sergey@pc-master.ru",
        specialties: ["Простая сборка", "Установка ПО"],
        avatar: "fa-user"
    }
];

// ---------------------------------------------------------------------
// КЛАСС: MastersManager
// ---------------------------------------------------------------------
class MastersManager {
    constructor() {
        // Данные о мастерах (копия, чтобы не изменять оригинал при фильтрации)
        this.masters = mastersData;
        
        // Объект текущих фильтров
        this.currentFilter = {
            city: '',        // Город
            experience: '',  // Опыт (beginner/experienced/expert)
            search: ''       // Поиск по имени
        };
        
        this.init();
    }
    
    // -----------------------------------------------------------------
    // ИНИЦИАЛИЗАЦИЯ
    // -----------------------------------------------------------------
    
    /**
     * Инициализация: загружает города в фильтр, навешивает обработчики, отображает мастеров.
     */
    init() {
        this.loadCities();          // Заполняем выпадающий список городов
        this.setupEventListeners(); // Навешиваем обработчики на фильтры
        this.renderMasters();       // Отображаем всех мастеров
    }
    
    /**
     * Заполняет выпадающий список городов уникальными значениями из данных.
     */
    loadCities() {
        // Получаем уникальные города через Set
        const cities = [...new Set(this.masters.map(m => m.city))];
        const cityFilter = document.getElementById('city-filter');
        
        cities.forEach(city => {
            const option = document.createElement('option');
            option.value = city;
            option.textContent = city;
            cityFilter.appendChild(option);
        });
    }
    
    /**
     * Навешивает обработчики событий на фильтры и кнопки.
     */
    setupEventListeners() {
        const cityFilter = document.getElementById('city-filter');
        const expFilter = document.getElementById('experience-filter');
        const searchInput = document.getElementById('search-master');
        const resetBtn = document.getElementById('reset-filters');
        const closeBtns = document.querySelectorAll('.close-modal');
        const modal = document.getElementById('contact-modal');
        
        // Фильтр по городу
        if (cityFilter) {
            cityFilter.addEventListener('change', (e) => {
                this.currentFilter.city = e.target.value;
                this.renderMasters();
            });
        }
        
        // Фильтр по опыту
        if (expFilter) {
            expFilter.addEventListener('change', (e) => {
                this.currentFilter.experience = e.target.value;
                this.renderMasters();
            });
        }
        
        // Поиск по имени (событие input для实时ного поиска)
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.currentFilter.search = e.target.value.toLowerCase();
                this.renderMasters();
            });
        }
        
        // Кнопка сброса всех фильтров
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.currentFilter = { city: '', experience: '', search: '' };
                if (cityFilter) cityFilter.value = '';
                if (expFilter) expFilter.value = '';
                if (searchInput) searchInput.value = '';
                this.renderMasters();
            });
        }
        
        // Закрытие модального окна по кнопкам "Закрыть"
        closeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (modal) modal.style.display = 'none';
            });
        });
        
        // Закрытие модального окна при клике на затемнённую область
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        }
    }
    
    // -----------------------------------------------------------------
    // ФИЛЬТРАЦИЯ И ОТОБРАЖЕНИЕ
    // -----------------------------------------------------------------
    
    /**
     * Возвращает текстовое представление опыта мастера.
     * @param {string} exp - Код опыта (beginner/experienced/expert)
     * @param {number} years - Количество лет
     * @returns {string} Текст для отображения
     */
    getExperienceText(exp, years) {
        const texts = {
            'beginner': `🟢 Начинающий (${years} лет)`,
            'experienced': `🟠 Опытный (${years} лет)`,
            'expert': `🔴 Эксперт (${years} лет)`
        };
        return texts[exp] || `Опыт: ${years} лет`;
    }
    
    /**
     * Фильтрует мастеров по текущим критериям.
     * @returns {Array} Отфильтрованный массив мастеров
     */
    filterMasters() {
        return this.masters.filter(master => {
            // Фильтр по городу
            if (this.currentFilter.city && master.city !== this.currentFilter.city) return false;
            // Фильтр по опыту
            if (this.currentFilter.experience && master.experience !== this.currentFilter.experience) return false;
            // Поиск по имени
            if (this.currentFilter.search && !master.name.toLowerCase().includes(this.currentFilter.search)) return false;
            return true;
        });
    }
    
    /**
     * Отображает мастеров на странице с учётом фильтров.
     */
    renderMasters() {
        const container = document.getElementById('masters-container');
        if (!container) return;
        
        const filtered = this.filterMasters();
        
        if (filtered.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-users fa-3x"></i><h3>Мастера не найдены</h3><p>Попробуйте изменить параметры поиска</p></div>';
            return;
        }
        
        // Генерируем HTML для каждого мастера
        container.innerHTML = filtered.map(master => `
            <div class="master-card" data-id="${master.id}">
                <div class="master-avatar">
                    <i class="fas ${master.avatar}"></i>
                </div>
                <div class="master-info">
                    <div class="master-name">${this.escapeHtml(master.name)}</div>
                    <div class="master-detail">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${this.escapeHtml(master.city)}</span>
                    </div>
                    <div class="master-detail">
                        <i class="fas fa-briefcase"></i>
                        <span>${this.getExperienceText(master.experience, master.experienceYears)}</span>
                    </div>
                    <div class="master-detail">
                        <i class="fas fa-code-branch"></i>
                        <div>
                            ${master.specialties.map(s => `<span class="city-badge">${this.escapeHtml(s)}</span>`).join(' ')}
                        </div>
                    </div>
                    <button class="btn btn-primary contact-btn" data-id="${master.id}">
                        <i class="fas fa-phone-alt"></i> Связаться
                    </button>
                </div>
            </div>
        `).join('');
        
        // Добавляем обработчики для кнопок "Связаться"
        document.querySelectorAll('.contact-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                this.showContact(id);
            });
        });
    }
    
    // -----------------------------------------------------------------
    // МОДАЛЬНОЕ ОКНО С КОНТАКТАМИ
    // -----------------------------------------------------------------
    
    /**
     * Показывает модальное окно с контактной информацией мастера.
     * @param {number} masterId - ID мастера
     */
    showContact(masterId) {
        const master = this.masters.find(m => m.id === masterId);
        if (!master) return;
        
        const modal = document.getElementById('contact-modal');
        const content = document.getElementById('contact-details');
        
        if (!modal || !content) return;
        
        content.innerHTML = `
            <div style="padding: 1rem 0;">
                <div class="master-detail" style="margin-bottom: 1rem;">
                    <i class="fas fa-user"></i>
                    <strong>${this.escapeHtml(master.name)}</strong>
                </div>
                <div class="master-detail" style="margin-bottom: 1rem;">
                    <i class="fas fa-phone"></i>
                    <a href="tel:${master.phone}">${master.phone}</a>
                </div>
                <div class="master-detail" style="margin-bottom: 1rem;">
                    <i class="fas fa-envelope"></i>
                    <a href="mailto:${master.email}">${master.email}</a>
                </div>
                <div class="master-detail">
                    <i class="fas fa-city"></i>
                    <span>${master.city}</span>
                </div>
                <hr style="margin: 1rem 0;">
                <p><strong>Специализации:</strong></p>
                <div>${master.specialties.map(s => `<span class="city-badge">${this.escapeHtml(s)}</span>`).join(' ')}</div>
            </div>
        `;
        
        modal.style.display = 'flex';
    }
    
    // -----------------------------------------------------------------
    // ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ
    // -----------------------------------------------------------------
    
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
    window.mastersManager = new MastersManager();
});