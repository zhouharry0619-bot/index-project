/**
 * SyncLife - 任务管理应用
 * MVP 版本
 */

// ==================== Storage 类 ====================
class Storage {
    static KEY = 'synclife_tasks';

    static save(tasks) {
        try {
            localStorage.setItem(this.KEY, JSON.stringify(tasks));
            return true;
        } catch (e) {
            console.error('保存失败:', e);
            return false;
        }
    }

    static load() {
        try {
            const data = localStorage.getItem(this.KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('加载失败:', e);
            return [];
        }
    }
}

// ==================== TaskManager 类 ====================
class TaskManager {
    constructor() {
        this.tasks = Storage.load();
    }

    addTask(text) {
        const task = {
            id: Date.now(),
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };
        this.tasks.unshift(task); // 新任务添加到顶部
        this.save();
        return task;
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.save();
            return task;
        }
        return null;
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.save();
    }

    getAllTasks() {
        return this.tasks;
    }

    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        return { total, completed };
    }

    save() {
        Storage.save(this.tasks);
    }
}

// ==================== UI 类 ====================
class UI {
    constructor(taskManager) {
        this.taskManager = taskManager;
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.totalCount = document.getElementById('totalCount');
        this.completedCount = document.getElementById('completedCount');
        this.toast = document.getElementById('toast');
    }

    renderTasks() {
        this.taskList.innerHTML = '';

        const tasks = this.taskManager.getAllTasks();

        if (tasks.length === 0) {
            this.emptyState.classList.remove('hidden');
        } else {
            this.emptyState.classList.add('hidden');

            tasks.forEach(task => {
                const li = this.createTaskElement(task);
                this.taskList.appendChild(li);
            });
        }

        this.updateStats();
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item${task.completed ? ' completed' : ''}`;
        li.dataset.id = task.id;

        const checkbox = document.createElement('div');
        checkbox.className = 'task-checkbox';
        checkbox.addEventListener('click', () => this.handleToggle(task.id));

        const text = document.createElement('span');
        text.className = 'task-text';
        text.textContent = task.text;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '×';
        deleteBtn.title = '删除任务';
        deleteBtn.addEventListener('click', () => this.handleDelete(task.id));

        li.appendChild(checkbox);
        li.appendChild(text);
        li.appendChild(deleteBtn);

        return li;
    }

    updateStats() {
        const stats = this.taskManager.getStats();
        this.totalCount.textContent = stats.total;
        this.completedCount.textContent = stats.completed;
    }

    handleToggle(id) {
        const task = this.taskManager.toggleTask(id);
        if (task) {
            this.renderTasks();
            if (task.completed) {
                this.showToast('任务完成！', 'success');
            }
        }
    }

    handleDelete(id) {
        this.taskManager.deleteTask(id);
        this.renderTasks();
        this.showToast('任务已删除');
    }

    showToast(message, type = 'default') {
        this.toast.textContent = message;
        this.toast.className = 'toast show';

        if (type === 'success') {
            this.toast.classList.add('success');
        } else if (type === 'error') {
            this.toast.classList.add('error');
        }

        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 2000);
    }
}

// ==================== App 初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
    const taskManager = new TaskManager();
    const ui = new UI(taskManager);

    // 初始渲染
    ui.renderTasks();

    // 表单提交
    const taskForm = document.getElementById('taskForm');
    const taskInput = document.getElementById('taskInput');

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const text = taskInput.value.trim();

        if (!text) {
            ui.showToast('请输入任务内容', 'error');
            return;
        }

        taskManager.addTask(text);
        ui.renderTasks();

        taskInput.value = '';
        taskInput.focus();

        ui.showToast('任务已添加', 'success');
    });
});
