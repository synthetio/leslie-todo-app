// Leslie's To-Do App
// Data stored in localStorage per date

// Default persistent tasks (repeat every work day)
const DEFAULT_PERSISTENT_TASKS = [
    { id: 'wash-hands', name: 'Wash Hands with New Foaming Soap - 30 seconds before food prep', completed: false, note: '' },
    { id: 'put-away', name: 'Put away groceries when they arrive', completed: false, note: '' }
];

const DEFAULT_TRAINING_TASKS = [
    { id: 'syd-checkin', name: 'Check in with Syd about Ollie airchecks', completed: false, note: '' },
    { id: 'miracle-made', name: 'Work on Miracle Made airchecks - new spots for January', completed: false, note: '' }
];

const DEFAULT_GENERAL_TASKS = [
    { id: 'boxes', name: 'Ask Glenn for box to break down boxes and take to box pile', completed: false, note: '' },
    { id: 'cleanup', name: 'Vacuum and/or sweep floor when done cooking', completed: false, note: '' }
];

// Sample recipes (would be populated from Google Drive)
const SAMPLE_RECIPES = [
    { id: 'kimchi-rice', name: 'Vegan WFPB Kimchi Fried Rice', url: 'https://docs.google.com/document/d/1UMwapymqrBPaUumRKCMeT26y-M0T4FGBl8jyn1Wh1ng/edit', ingredients: ['firm tofu', 'tempeh', 'kale', 'broccoli', 'basmati rice', 'vegan kimchi', 'garlic', 'ginger', 'green onions', 'onion', 'soy sauce', 'rice vinegar', 'gochugaru', 'sesame oil', 'maple syrup', 'edamame', 'sesame seeds', 'nori', 'lime'] },
    { id: 'cauli-wings', name: 'Cauliflower Wings', url: '', ingredients: ['cauliflower', 'flour', 'plant milk', 'garlic powder', 'paprika', 'hot sauce'] },
    { id: 'green-sauce', name: 'Del Taco-Style Green Sauce', url: '', ingredients: ['jalapenos', 'green chilies', 'garlic', 'onion', 'cumin', 'apple cider vinegar'] },
    { id: 'chickpea-potpie', name: 'Chickpea Pot Pie', url: '', ingredients: ['chickpeas', 'carrots', 'peas', 'celery', 'onion', 'vegetable broth', 'plant milk', 'flour', 'thyme'] },
    { id: 'chorizo', name: 'Vegan "Chorizo" Taco Filling', url: '', ingredients: ['walnuts', 'mushrooms', 'tomato paste', 'cumin', 'paprika', 'oregano', 'garlic'] },
    { id: 'cashew-cream', name: 'Cashew Cream', url: '', ingredients: ['cashews', 'cashew milk', 'lemon juice'] }
];

// State
let currentDate = new Date();
let dayData = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeDate();
    loadDayData();
    renderAll();
    setupEventListeners();
    populateRecipeDropdown();
});

function initializeDate() {
    const dateInput = document.getElementById('currentDate');
    dateInput.valueAsDate = currentDate;
    updateDayOfWeek();
}

function updateDayOfWeek() {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    document.getElementById('dayOfWeek').textContent = days[currentDate.getDay()];
}

function getDateKey() {
    return currentDate.toISOString().split('T')[0];
}

function loadDayData() {
    const key = `leslie-todo-${getDateKey()}`;
    const saved = localStorage.getItem(key);
    
    if (saved) {
        dayData = JSON.parse(saved);
    } else {
        // Initialize with defaults
        dayData = {
            persistent: JSON.parse(JSON.stringify(DEFAULT_PERSISTENT_TASKS)),
            training: JSON.parse(JSON.stringify(DEFAULT_TRAINING_TASKS)),
            lunch: [],
            makeahead: [],
            general: JSON.parse(JSON.stringify(DEFAULT_GENERAL_TASKS)),
            shoppingList: ''
        };
    }
}

function saveDayData() {
    const key = `leslie-todo-${getDateKey()}`;
    localStorage.setItem(key, JSON.stringify(dayData));
}

function renderAll() {
    renderTaskList('persistent-tasks', dayData.persistent);
    renderTaskList('training-tasks', dayData.training);
    renderTaskList('lunch-tasks', dayData.lunch, true);
    renderTaskList('makeahead-tasks', dayData.makeahead, true);
    renderTaskList('general-tasks', dayData.general, true);
    document.getElementById('shoppingList').value = dayData.shoppingList || '';
}

function renderTaskList(containerId, tasks, showDelete = false) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    tasks.forEach((task, index) => {
        const taskEl = document.createElement('div');
        taskEl.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskEl.dataset.index = index;
        
        taskEl.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask('${containerId}', ${index})"></div>
            <div class="task-content">
                <span class="task-name">${task.name}</span>
                ${task.url ? `<a href="${task.url}" target="_blank" class="task-link">📄 View Recipe</a>` : ''}
            </div>
            <input type="text" class="task-note" placeholder="Add note..." value="${task.note || ''}" onchange="updateNote('${containerId}', ${index}, this.value)">
            ${showDelete ? `<button class="task-delete" onclick="deleteTask('${containerId}', ${index})">×</button>` : ''}
        `;
        
        container.appendChild(taskEl);
    });
    
    // Add empty state if no tasks
    if (tasks.length === 0) {
        container.innerHTML = '<div class="empty-state" style="color: #999; font-size: 0.9rem; padding: 8px 0;">No items yet</div>';
    }
}

function toggleTask(containerId, index) {
    const listMap = {
        'persistent-tasks': 'persistent',
        'training-tasks': 'training',
        'lunch-tasks': 'lunch',
        'makeahead-tasks': 'makeahead',
        'general-tasks': 'general'
    };
    
    const listKey = listMap[containerId];
    dayData[listKey][index].completed = !dayData[listKey][index].completed;
    saveDayData();
    renderAll();
}

function updateNote(containerId, index, note) {
    const listMap = {
        'persistent-tasks': 'persistent',
        'training-tasks': 'training',
        'lunch-tasks': 'lunch',
        'makeahead-tasks': 'makeahead',
        'general-tasks': 'general'
    };
    
    const listKey = listMap[containerId];
    dayData[listKey][index].note = note;
    saveDayData();
}

function deleteTask(containerId, index) {
    const listMap = {
        'persistent-tasks': 'persistent',
        'training-tasks': 'training',
        'lunch-tasks': 'lunch',
        'makeahead-tasks': 'makeahead',
        'general-tasks': 'general'
    };
    
    const listKey = listMap[containerId];
    dayData[listKey].splice(index, 1);
    saveDayData();
    renderAll();
}

function addTask(listKey, name, url = '') {
    const task = {
        id: Date.now().toString(),
        name: name,
        url: url,
        completed: false,
        note: ''
    };
    
    // Find recipe ingredients if adding to makeahead
    if (listKey === 'makeahead') {
        const recipe = SAMPLE_RECIPES.find(r => r.name === name);
        if (recipe) {
            task.ingredients = recipe.ingredients;
            task.url = recipe.url;
        }
    }
    
    dayData[listKey].push(task);
    saveDayData();
    renderAll();
}

function setupEventListeners() {
    // Date navigation
    document.getElementById('prevDay').addEventListener('click', () => {
        currentDate.setDate(currentDate.getDate() - 1);
        document.getElementById('currentDate').valueAsDate = currentDate;
        updateDayOfWeek();
        loadDayData();
        renderAll();
    });
    
    document.getElementById('nextDay').addEventListener('click', () => {
        currentDate.setDate(currentDate.getDate() + 1);
        document.getElementById('currentDate').valueAsDate = currentDate;
        updateDayOfWeek();
        loadDayData();
        renderAll();
    });
    
    document.getElementById('currentDate').addEventListener('change', (e) => {
        currentDate = new Date(e.target.value + 'T12:00:00');
        updateDayOfWeek();
        loadDayData();
        renderAll();
    });
    
    // Recipe modal
    document.getElementById('addRecipeBtn').addEventListener('click', () => {
        document.getElementById('recipeModal').classList.remove('hidden');
    });
    
    document.getElementById('cancelRecipe').addEventListener('click', () => {
        document.getElementById('recipeModal').classList.add('hidden');
        clearRecipeModal();
    });
    
    document.getElementById('confirmRecipe').addEventListener('click', () => {
        const select = document.getElementById('recipeSelect');
        const custom = document.getElementById('customRecipe').value.trim();
        const url = document.getElementById('recipeUrl').value.trim();
        
        if (select.value) {
            addTask('makeahead', select.value, url);
        } else if (custom) {
            addTask('makeahead', custom, url);
        }
        
        document.getElementById('recipeModal').classList.add('hidden');
        clearRecipeModal();
    });
    
    // Add task button
    document.getElementById('addTaskBtn').addEventListener('click', () => {
        const name = prompt('Enter task:');
        if (name && name.trim()) {
            addTask('general', name.trim());
        }
    });
    
    // Shopping list
    document.getElementById('generateShoppingList').addEventListener('click', generateShoppingList);
    document.getElementById('copyShoppingList').addEventListener('click', copyShoppingList);
    
    document.getElementById('shoppingList').addEventListener('input', (e) => {
        dayData.shoppingList = e.target.value;
        saveDayData();
    });
}

function clearRecipeModal() {
    document.getElementById('recipeSelect').value = '';
    document.getElementById('customRecipe').value = '';
    document.getElementById('recipeUrl').value = '';
}

function populateRecipeDropdown() {
    const select = document.getElementById('recipeSelect');
    SAMPLE_RECIPES.forEach(recipe => {
        const option = document.createElement('option');
        option.value = recipe.name;
        option.textContent = recipe.name;
        select.appendChild(option);
    });
}

function generateShoppingList() {
    const allIngredients = new Set();
    
    // Gather ingredients from lunch
    dayData.lunch.forEach(task => {
        if (task.ingredients) {
            task.ingredients.forEach(i => allIngredients.add(i));
        }
        // Check if matches a known recipe
        const recipe = SAMPLE_RECIPES.find(r => r.name === task.name);
        if (recipe) {
            recipe.ingredients.forEach(i => allIngredients.add(i));
        }
    });
    
    // Gather ingredients from make-ahead
    dayData.makeahead.forEach(task => {
        if (task.ingredients) {
            task.ingredients.forEach(i => allIngredients.add(i));
        }
        const recipe = SAMPLE_RECIPES.find(r => r.name === task.name);
        if (recipe) {
            recipe.ingredients.forEach(i => allIngredients.add(i));
        }
    });
    
    if (allIngredients.size === 0) {
        showToast('No recipes with ingredients found');
        return;
    }
    
    // Format shopping list
    const list = Array.from(allIngredients).sort().map(i => `• ${i}`).join('\n');
    
    const header = `Shopping List for ${getDateKey()}\n${'─'.repeat(30)}\n\n`;
    const footer = `\n\n${'─'.repeat(30)}\nGenerated from today's recipes`;
    
    dayData.shoppingList = header + list + footer;
    document.getElementById('shoppingList').value = dayData.shoppingList;
    saveDayData();
    showToast('Shopping list generated!');
}

function copyShoppingList() {
    const text = document.getElementById('shoppingList').value;
    if (!text) {
        showToast('Shopping list is empty');
        return;
    }
    
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!');
    }).catch(() => {
        // Fallback
        const textarea = document.getElementById('shoppingList');
        textarea.select();
        document.execCommand('copy');
        showToast('Copied to clipboard!');
    });
}

function toggleSection(contentId) {
    const content = document.getElementById(contentId);
    const section = content.closest('.collapsible');
    const icon = section.querySelector('.collapse-icon');
    
    if (content.classList.contains('collapsed')) {
        content.classList.remove('collapsed');
        content.style.maxHeight = content.scrollHeight + 'px';
        icon.style.transform = 'rotate(0deg)';
    } else {
        content.classList.add('collapsed');
        content.style.maxHeight = '0';
        icon.style.transform = 'rotate(-90deg)';
    }
}

function showToast(message) {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Make functions available globally
window.toggleTask = toggleTask;
window.updateNote = updateNote;
window.deleteTask = deleteTask;
window.toggleSection = toggleSection;
