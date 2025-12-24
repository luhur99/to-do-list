// data.js - Mengelola data dan LocalStorage
export class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
    }

    // Memuat tugas dari LocalStorage
    loadTasks() {
        const tasksJson = localStorage.getItem('todo-tasks');
        return tasksJson ? JSON.parse(tasksJson) : [];
    }

    // Menyimpan tugas ke LocalStorage
    saveTasks() {
        localStorage.setItem('todo-tasks', JSON.stringify(this.tasks));
    }

    // Menambahkan tugas baru
    addTask(text) {
        if (!text || text.trim() === '') return null;

        const newTask = {
            id: Date.now(), // ID unik berdasarkan timestamp
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(newTask);
        this.saveTasks();
        return newTask;
    }

    // Menghapus tugas berdasarkan ID
    deleteTask(id) {
        const initialLength = this.tasks.length;
        this.tasks = this.tasks.filter(task => task.id !== id);
        
        if (this.tasks.length !== initialLength) {
            this.saveTasks();
            return true;
        }
        return false;
    }

    // Mengubah status selesai/belum selesai
    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            return task.completed;
        }
        return false;
    }

    // Menghapus semua tugas yang sudah selesai
    clearCompletedTasks() {
        const initialLength = this.tasks.length;
        this.tasks = this.tasks.filter(task => !task.completed);
        
        if (this.tasks.length !== initialLength) {
            this.saveTasks();
            return true;
        }
        return false;
    }

    // Menghapus semua tugas
    clearAllTasks() {
        const hadTasks = this.tasks.length > 0;
        this.tasks = [];
        
        if (hadTasks) {
            this.saveTasks();
            return true;
        }
        return false;
    }

    // Mengatur filter aktif
    setFilter(filter) {
        if (['all', 'active', 'completed'].includes(filter)) {
            this.currentFilter = filter;
        }
    }

    // Mendapatkan tugas berdasarkan filter aktif
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            default:
                return this.tasks;
        }
    }

    // Mendapatkan statistik tugas
    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const active = total - completed;
        
        return { total, completed, active };
    }
}

// Buat instance global TaskManager
export const taskManager = new TaskManager();