let tasks = JSON.parse(localStorage.getItem('my_tasks_v2')) || [];
let currentFilter = 'all';

const taskInput = document.getElementById('taskInput');
const startDateInput = document.getElementById('startDate');
const endDateInput = document.getElementById('endDate');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const completedCount = document.getElementById('completedCount');
const totalCount = document.getElementById('totalCount');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompleted');

function getCurrentDateTimeString() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
}

function setDefaultDates() {
    if (startDateInput && endDateInput) {
        const currentNow = getCurrentDateTimeString();
        startDateInput.value = currentNow;
        endDateInput.value = currentNow;
    }
}

function saveTasks() {
    localStorage.setItem('my_tasks_v2', JSON.stringify(tasks));
}

function formatDate(dateTimeString) {
    if (!dateTimeString) return null;
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-GB', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function renderTasks() {
    taskList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    filteredTasks.forEach(task => {
        const taskEl = document.createElement('div');
        taskEl.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const startFormatted = formatDate(task.startDate);
        const endFormatted = formatDate(task.endDate);

        taskEl.innerHTML = `
            <div class="task-left">
                <div class="check-circle" onclick="toggleTask(${task.id})"></div>
                <div class="task-content">
                    <span class="task-text" onclick="editTask(${task.id}, this)" title="اضغط للتعديل">${task.text}</span>
                    <div class="task-dates">
                        ${startFormatted ? `<span>📅 Start: ${startFormatted}</span>` : ''}
                        ${endFormatted ? `<span>📅 End: ${endFormatted}</span>` : ''}
                    </div>
                </div>
            </div>
            <button class="btn-delete" onclick="deleteTask(${task.id})">
                <i class="fa-regular fa-trash-can"></i>
            </button>
        `;
        taskList.appendChild(taskEl);
    });

    updateCounters();
}

function addTask() {
    const text = taskInput.value.trim();
    const startDate = startDateInput.value || getCurrentDateTimeString();
    const endDate = endDateInput.value || getCurrentDateTimeString();

    if (text !== '') {
        tasks.push({
            id: Date.now(),
            text: text,
            startDate: startDate,
            endDate: endDate,
            completed: false
        });

        taskInput.value = '';
        setDefaultDates(); 
        saveTasks();
        renderTasks();
    }
}

function editTask(id, element) {
    const currentText = element.textContent;
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentText;
    input.className = 'form-control form-control-sm my-1';
    
    element.replaceWith(input);
    input.focus();

    function saveEdit() {
        const newText = input.value.trim();
        if (newText !== '') {
            tasks = tasks.map(t => t.id === id ? { ...t, text: newText } : t);
            saveTasks();
        }
        renderTasks();
    }

    input.addEventListener('blur', saveEdit);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveEdit();
    });
}

function toggleTask(id) {
    tasks = tasks.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

function updateCounters() {
    const completed = tasks.filter(t => t.completed).length;
    completedCount.textContent = completed;
    totalCount.textContent = tasks.length;
}

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

clearCompletedBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
});

setDefaultDates();
renderTasks();