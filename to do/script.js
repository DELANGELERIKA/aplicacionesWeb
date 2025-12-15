document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');

    let tasks = JSON.parse(localStorage.getItem('premiumTasks')) || [];

    function saveTasks() {
        localStorage.setItem('premiumTasks', JSON.stringify(tasks));
        checkEmptyState();
    }

    function checkEmptyState() {
        if (tasks.length === 0) {
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
        }
    }

    function renderTasks() {
        taskList.innerHTML = '';
        tasks.forEach(task => {
            createTaskElement(task);
        });
        checkEmptyState();
    }

    function createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        li.innerHTML = `
            <div class="checkbox-wrapper">
                <input type="checkbox" class="custom-checkbox" ${task.completed ? 'checked' : ''}>
            </div>
            <span class="task-text">${escapeHtml(task.text)}</span>
            <button class="action-btn edit-btn" title="Editar">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="action-btn delete-btn" title="Eliminar">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
        `;

        // Checkbox listener
        const checkbox = li.querySelector('.custom-checkbox');
        checkbox.addEventListener('change', () => toggleComplete(task.id));

        // Delete button listener
        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        // Edit button listener
        const editBtn = li.querySelector('.edit-btn');
        editBtn.addEventListener('click', () => enableEditMode(li, task));
        
        // Double click to edit
        const textSpan = li.querySelector('.task-text');
        textSpan.addEventListener('dblclick', () => enableEditMode(li, task));

        taskList.prepend(li);
    }

    function addTask() {
        const text = taskInput.value.trim();
        if (text === '') return;

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };

        tasks.push(newTask);
        saveTasks();
        renderTasks(); // Re-rendering whole list to keep order or just prepend could work too, but full render is safer for sync
        taskInput.value = '';
    }

    function deleteTask(id) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    }

    function toggleComplete(id) {
        tasks = tasks.map(t => {
            if (t.id === id) {
                return { ...t, completed: !t.completed };
            }
            return t;
        });
        saveTasks();
        renderTasks();
    }

    function enableEditMode(li, task) {
        if(li.classList.contains('edit-mode')) return;

        li.classList.add('edit-mode');
        const span = li.querySelector('.task-text');
        const input = document.createElement('input');
        input.type = 'text';
        input.value = task.text;
        input.className = 'edit-input';
        
        // Replace span with input
        li.insertBefore(input, span);
        input.focus();

        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                tasks = tasks.map(t => t.id === task.id ? { ...t, text: newText } : t);
                saveTasks();
            }
            renderTasks(); // Will remove edit mode by re-rendering
        };

        input.addEventListener('blur', saveEdit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') saveEdit();
            if (e.key === 'Escape') renderTasks(); // Redisplay without saving
        });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addTask();
    });

    // Initial Render
    renderTasks();
});
