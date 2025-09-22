

document.addEventListener("DOMContentLoaded", () => {
    const contenido = document.getElementById("contenido");
    const menuCategorias = document.getElementById("menu-categorias");
    const menuBuscar = document.getElementById("menu-buscar");
    const menuRandom = document.getElementById("menu-random");

    const CONFIG = {
        API_BASE: "https://www.themealdb.com/api/json/v1/1",
        ANIMATION_DELAY: 300,
        NOTIFICATION_DURATION: 4000,
        LOADING_MIN_TIME: 800 
    };

    
    function createParticles() {
        const particlesContainer = document.getElementById('particles');
        if (!particlesContainer) return;
        
        const particleCount = 20;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.width = Math.random() * 4 + 2 + 'px';
            particle.style.height = particle.style.width;
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 15 + 's';
            particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
            particlesContainer.appendChild(particle);
        }
    }

    function showNotification(message, type = "info", duration = CONFIG.NOTIFICATION_DURATION) {
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = 'notification';
        
        const colors = {
            success: 'linear-gradient(135deg, #27ae60, #2ecc71)',
            warning: 'linear-gradient(135deg, #f39c12, #e67e22)',
            error: 'linear-gradient(135deg, #e74c3c, #c0392b)',
            info: 'linear-gradient(135deg, var(--primary-gold), var(--secondary-gold))'
        };

        const icons = {
            success: 'fas fa-check-circle',
            warning: 'fas fa-exclamation-triangle',
            error: 'fas fa-times-circle',
            info: 'fas fa-info-circle'
        };

        notification.style.background = colors[type] || colors.info;
        notification.innerHTML = `
            <i class="${icons[type] || icons.info}"></i>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 500);
        }, duration);
    }

    function showLoading(title, subtitle = "") {
        return `
            <div class="section-title">
                <h2>${title}</h2>
                ${subtitle ? `<p class="subtitle">${subtitle}</p>` : ''}
            </div>
            <div class="loading">
                <i class="fas fa-spinner"></i>
                <h3>Cargando contenido...</h3>
                <p>Por favor espera un momento</p>
            </div>
        `;
    }

    function showError(title, message, suggestion = "") {
        return `
            <div class="section-title">
                <h2>${title}</h2>
            </div>
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error al cargar contenido</h3>
                <p>${message}</p>
                ${suggestion ? `<p>${suggestion}</p>` : ''}
            </div>
        `;
    }

    function getIngredientes(meal) {
        let ingredientes = [];
        for (let i = 1; i <= 20; i++) {
            const ingrediente = meal[`strIngredient${i}`];
            const medida = meal[`strMeasure${i}`];
            if (ingrediente && ingrediente.trim() !== "") {
                const medidaTexto = medida && medida.trim() !== "" ? medida.trim() : "Al gusto";
                ingredientes.push(`${ingrediente} - ${medidaTexto}`);
            }
        }
        return ingredientes;
    }

    function setActiveButton(activeButton) {
        document.querySelectorAll('nav a').forEach(btn => btn.classList.remove('active'));
        activeButton.classList.add('active');
    }

    function showWelcome() {
        contenido.innerHTML = `
            <div class="welcome-message">
                <h2><i class="fas fa-utensils"></i> Bienvenido a Encanto del Sabor</h2>
                <p>Explora nuestro exquisito menú digital y descubre recetas de todo el mundo</p>
                <p>Selecciona una opción del menú para comenzar tu experiencia culinaria</p>
                <div style="margin-top: 2rem;">
                  
                </div>
            </div>
        `;
    }


    async function mostrarCategorias() {
        const startTime = Date.now();
        setActiveButton(menuCategorias);
        
        contenido.innerHTML = showLoading(
            '<i class="fas fa-fish"></i> Mariscos Premium', 
            'Delicias frescas del mar para tu paladar'
        );

        try {
            const res = await fetch(`${CONFIG.API_BASE}/filter.php?c=Seafood`);
            if (!res.ok) throw new Error('Error en la respuesta del servidor');
            
            const data = await res.json();
            
            const elapsedTime = Date.now() - startTime;
            if (elapsedTime < CONFIG.LOADING_MIN_TIME) {
                await new Promise(resolve => setTimeout(resolve, CONFIG.LOADING_MIN_TIME - elapsedTime));
            }

            if (data.meals && data.meals.length > 0) {
                const dishesGrid = document.createElement("div");
                dishesGrid.className = "dishes-grid";

                data.meals.forEach((meal, index) => {
                    const dishCard = document.createElement("div");
                    dishCard.className = "dish-card";
                    dishCard.style.animationDelay = `${index * 0.1}s`;
                    dishCard.innerHTML = `
                        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="dish-image" loading="lazy">
                        <div class="dish-info">
                            <h3 class="dish-name">${meal.strMeal}</h3>
                            <span class="dish-category">Mariscos</span>
                            <div class="dish-origin">
                                <i class="fas fa-map-marker-alt"></i>
                                <span>Especialidad del Chef</span>
                            </div>
                        </div>
                    `;
                    
                    dishCard.addEventListener("click", () => {
                        mostrarDetalles(meal.idMeal, meal.strMeal);
                    });
                    
                    dishesGrid.appendChild(dishCard);
                });

                contenido.innerHTML = `
                    <div class="section-title">
                        <h2><i class="fas fa-fish"></i> Mariscos Premium</h2>
                        <p class="subtitle">Encontramos ${data.meals.length} deliciosas especialidades marinas</p>
                    </div>
                `;
                contenido.appendChild(dishesGrid);

                showNotification(`Cargados ${data.meals.length} platos de mariscos`, "success");
            } else {
                contenido.innerHTML = showError(
                    '<i class="fas fa-fish"></i> Mariscos Premium',
                    'No se encontraron platos de mariscos disponibles',
                    'Intenta nuevamente o explora otras opciones del menú'
                );
            }
        } catch (error) {
            console.error('Error al cargar categorías:', error);
            contenido.innerHTML = showError(
                '<i class="fas fa-fish"></i> Mariscos Premium',
                'No pudimos cargar los platos de mariscos',
                'Verifica tu conexión a internet e inténtalo nuevamente'
            );
            showNotification("Error al cargar categorías", "error");
        }
    }

    function mostrarBuscador() {
        setActiveButton(menuBuscar);
        
        contenido.innerHTML = `
            <div class="search-section">
                <div class="section-title">
                    <h2><i class="fas fa-search"></i> Buscar Platos</h2>
                    <p class="subtitle">Encuentra tu receta favorita por nombre</p>
                </div>
                <div class="search-container">
                    <input type="text" id="buscarInput" placeholder="Ej: Chicken, Pasta, Beef, Pizza, Salmon..." class="search-input">
                    <button id="buscarBtn" class="search-btn">
                        <i class="fas fa-search"></i> Buscar
                    </button>
                </div>
                <div class="search-suggestions" style="text-align: center; margin-top: 1rem;">
                    <p style="color: var(--text-secondary); margin-bottom: 1rem;">Sugerencias populares:</p>
                    <div id="sugerencias" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem;">
                        ${['Chicken', 'Beef', 'Pasta', 'Pizza', 'Salmon', 'Rice'].map(suggestion => 
                            `<button class="suggestion-btn" style="padding: 8px 16px; background: rgba(248, 245, 235, 0.97); color: var(--primary-gold); border: 1px solid var(--primary-gold); border-radius: 20px; cursor: pointer; transition: all 0.3s ease;">${suggestion}</button>`
                        ).join('')}
                    </div>
                </div>
            </div>
            <div id="resultadoBusqueda"></div>
        `;

        const searchBtn = document.getElementById("buscarBtn");
        const searchInput = document.getElementById("buscarInput");
        
        searchBtn.addEventListener("click", realizarBusqueda);
        searchInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") realizarBusqueda();
        });

        document.querySelectorAll('.suggestion-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                searchInput.value = btn.textContent;
                realizarBusqueda();
            });
            
            btn.addEventListener('mouseover', () => {
                btn.style.background = 'var(--primary-gold)';
                btn.style.color = 'var(--dark-bg)';
            });
            
            btn.addEventListener('mouseout', () => {
                btn.style.background = 'rgba(212, 175, 55, 0.2)';
                btn.style.color = 'var(--primary-gold)';
            });
        });

        setTimeout(() => searchInput.focus(), 100);
    }

    async function realizarBusqueda() {
        const searchInput = document.getElementById("buscarInput");
        const query = searchInput.value.trim();
        
        if (!query) {
            showNotification("Por favor, escribe el nombre de un plato", "warning");
            searchInput.focus();
            return;
        }

        const resultado = document.getElementById("resultadoBusqueda");
        const startTime = Date.now();
        
        resultado.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner"></i>
                <h3>Buscando "${query}"...</h3>
                <p>Explorando nuestra base de datos culinaria</p>
            </div>
        `;

        try {
            const res = await fetch(`${CONFIG.API_BASE}/search.php?s=${encodeURIComponent(query)}`);
            if (!res.ok) throw new Error('Error en la respuesta del servidor');
            
            const data = await res.json();
            
            const elapsedTime = Date.now() - startTime;
            if (elapsedTime < CONFIG.LOADING_MIN_TIME) {
                await new Promise(resolve => setTimeout(resolve, CONFIG.LOADING_MIN_TIME - elapsedTime));
            }

            if (data.meals && data.meals.length > 0) {
                const dishesGrid = document.createElement("div");
                dishesGrid.className = "dishes-grid";

                data.meals.forEach((meal, index) => {
                    const dishCard = document.createElement("div");
                    dishCard.className = "dish-card";
                    dishCard.style.animationDelay = `${index * 0.1}s`;
                    dishCard.innerHTML = `
                        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="dish-image" loading="lazy">
                        <div class="dish-info">
                            <h3 class="dish-name">${meal.strMeal}</h3>
                            <span class="dish-category">${meal.strCategory}</span>
                            <div class="dish-origin">
                                <i class="fas fa-globe"></i>
                                <span>${meal.strArea}</span>
                            </div>
                        </div>
                    `;
                    
                    dishCard.addEventListener("click", () => {
                        mostrarDetalles(meal.idMeal, meal.strMeal);
                    });
                    
                    dishesGrid.appendChild(dishCard);
                });

                resultado.innerHTML = `
                    <div class="section-title">
                        <h2><i class="fas fa-utensils"></i> Resultados para "${query}"</h2>
                        <p class="subtitle">Encontramos ${data.meals.length} deliciosas opciones</p>
                    </div>
                `;
                resultado.appendChild(dishesGrid);
                
                showNotification(`Se encontraron ${data.meals.length} platos`, "success");
            } else {
                resultado.innerHTML = `
                    <div class="error-message">
                        <i class="fas fa-search"></i>
                        <h3>No se encontraron resultados</h3>
                        <p>No pudimos encontrar platos con el nombre "${query}"</p>
                        <p>Intenta con otros términos como: Chicken, Beef, Pasta, Pizza, Salmon</p>
                    </div>
                `;
                showNotification("Sin resultados encontrados", "warning");
            }
        } catch (error) {
            console.error('Error en búsqueda:', error);
            resultado.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Error en la búsqueda</h3>
                    <p>Ocurrió un problema al buscar "${query}"</p>
                    <p>Verifica tu conexión e inténtalo nuevamente</p>
                </div>
            `;
            showNotification("Error en la búsqueda", "error");
        }
    }

    async function mostrarAleatorio() {
        const startTime = Date.now();
        setActiveButton(menuRandom);
        
        contenido.innerHTML = showLoading(
            '<i class="fas fa-dice"></i> Sorpresa Culinaria',
            'Deja que el destino elija por ti'
        );

        try {
            const res = await fetch(`${CONFIG.API_BASE}/random.php`);
            if (!res.ok) throw new Error('Error en la respuesta del servidor');
            
            const data = await res.json();
            
            const elapsedTime = Date.now() - startTime;
            if (elapsedTime < CONFIG.LOADING_MIN_TIME) {
                await new Promise(resolve => setTimeout(resolve, CONFIG.LOADING_MIN_TIME - elapsedTime));
            }

            if (data.meals && data.meals[0]) {
                mostrarDetalles(data.meals[0].idMeal, data.meals[0].strMeal);
                showNotification("¡Sorpresa culinaria lista! 🎲", "success");
            } else {
                contenido.innerHTML = showError(
                    '<i class="fas fa-dice"></i> Sorpresa Culinaria',
                    'No pudimos preparar tu sorpresa culinaria',
                    'Inténtalo nuevamente para descubrir algo delicioso'
                );
            }
        } catch (error) {
            console.error('Error al cargar plato aleatorio:', error);
            contenido.innerHTML = showError(
                '<i class="fas fa-dice"></i> Sorpresa Culinaria',
                'Error al preparar la sorpresa',
                'Verifica tu conexión e inténtalo nuevamente'
            );
            showNotification("Error al cargar sorpresa", "error");
        }
    }

    async function mostrarDetalles(id, nombrePlato = "este plato") {
        const startTime = Date.now();
        
        contenido.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner"></i>
                <h3>Cargando detalles de ${nombrePlato}...</h3>
                <p>Preparando la receta completa con ingredientes</p>
            </div>
        `;

        try {
            const res = await fetch(`${CONFIG.API_BASE}/lookup.php?i=${id}`);
            if (!res.ok) throw new Error('Error en la respuesta del servidor');
            
            const data = await res.json();
            
            const elapsedTime = Date.now() - startTime;
            if (elapsedTime < CONFIG.LOADING_MIN_TIME) {
                await new Promise(resolve => setTimeout(resolve, CONFIG.LOADING_MIN_TIME - elapsedTime));
            }

            if (data.meals && data.meals[0]) {
                const meal = data.meals[0];
                const ingredientes = getIngredientes(meal);
                
                contenido.innerHTML = `
                    <div class="dish-details">
                        <div class="detail-header">
                            <div class="section-title">
                                <h2>${meal.strMeal}</h2>
                                <p class="subtitle">Receta completa con ingredientes e instrucciones detalladas</p>
                            </div>
                            <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="detail-image" loading="lazy">
                        </div>

                        <div class="detail-info-grid">
                            <div class="info-card">
                                <div class="info-label">
                                    <i class="fas fa-tag"></i>
                                    Categoría
                                </div>
                                <div class="info-value">${meal.strCategory}</div>
                            </div>
                            <div class="info-card">
                                <div class="info-label">
                                    <i class="fas fa-globe"></i>
                                    Origen
                                </div>
                                <div class="info-value">${meal.strArea}</div>
                            </div>
                        </div>

                        <div class="ingredients-section">
                            <h3><i class="fas fa-list-ul"></i> Ingredientes (${ingredientes.length})</h3>
                            <div class="ingredients-grid">
                                ${ingredientes.map((ing, index) => `
                                    <div class="ingredient-item" style="animation-delay: ${index * 0.05}s">
                                        <i class="fas fa-check"></i> ${ing}
                                    </div>
                                `).join("")}
                            </div>
                        </div>

                        <div class="instructions-section">
                            <h3><i class="fas fa-clipboard-list"></i> Instrucciones de Preparación</h3>
                            <p>${meal.strInstructions}</p>
                        </div>

                        ${meal.strYoutube ? `
                            <div style="text-align: center; margin-top: 2rem;">
                                <a href="${meal.strYoutube}" target="_blank" rel="noopener noreferrer" class="youtube-link">
                                    <i class="fab fa-youtube"></i>
                                    Ver video tutorial en YouTube
                                </a>
                            </div>
                        ` : ""}

                        
                    </div>
                `;

                showNotification(`Receta de ${meal.strMeal} cargada`, "success");
            } else {
                contenido.innerHTML = showError(
                    'Detalles del Plato',
                    'No pudimos cargar los detalles del plato seleccionado',
                    'Inténtalo nuevamente o selecciona otro plato'
                );
            }
        } catch (error) {
            console.error('Error al cargar detalles:', error);
            contenido.innerHTML = showError(
                'Detalles del Plato',
                'Error al cargar la información del plato',
                'Verifica tu conexión e inténtalo nuevamente'
            );
            showNotification("Error al cargar detalles", "error");
        }
    }

   
    
    menuCategorias.addEventListener("click", (e) => {
        e.preventDefault();
        mostrarCategorias();
    });

    menuBuscar.addEventListener("click", (e) => {
        e.preventDefault();
        mostrarBuscador();
    });

    menuRandom.addEventListener("click", (e) => {
        e.preventDefault();
        mostrarAleatorio();
    });

    
    
    createParticles();
    
    showWelcome();

    window.showWelcome = showWelcome;
    window.showNotification = showNotification;

    showNotification("¡Bienvenido a Encanto del Sabor!", "info", 3000);
});


document.addEventListener('error', function(e) {
    if (e.target.tagName === 'IMG') {
        e.target.style.background = 'linear-gradient(45deg, #f0f0f0, #e0e0e0)';
        e.target.innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #999;"><i class="fas fa-image"></i></div>';
    }
}, true);

if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
}

document.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
        document.body.classList.add('using-keyboard');
    }
    
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case '1':
                e.preventDefault();
                document.getElementById('menu-categorias').click();
                break;
            case '2':
                e.preventDefault();
                document.getElementById('menu-buscar').click();
                break;
            case '3':
                e.preventDefault();
                document.getElementById('menu-random').click();
                break;
        }
    }
});

document.addEventListener('mousedown', function() {
    document.body.classList.remove('using-keyboard');
});