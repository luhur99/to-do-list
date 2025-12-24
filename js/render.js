// render.js - Mengelola rendering ke DOM
import { taskManager } from './data.js';

export class Renderer {
    constructor() {
        // Elemen DOM utama
        this.tasksContainer = document.getElementById('tasks-container');
        this.emptyState = document.getElementById('empty-state');
        
        // Elemen statistik
        this.totalTasksEl = document.getElementById('total-tasks');
        this.completedTasksEl = document.getElementById('completed-tasks');
        this.activeTasksEl = document.getElementById('active-tasks');
        
        // Filter buttons
        this.filterButtons = document.querySelectorAll('.filter-btn');
    }

    // Memperbarui statistik di header
    updateStats() {
        const stats = taskManager.getStats();
        
        this.totalTasksEl.textContent = stats.total;
        this.completedTasksEl.textContent = stats.completed;
        this.activeTasksEl.textContent = stats.active;
    }

    // Merender daftar tugas
    renderTasks() {
        const tasks = taskManager.getFilteredTasks();
        
        // Kosongkan container
        this.tasksContainer.innerHTML = '';
        
        // Jika tidak ada tugas, tampilkan empty state
        if (tasks.length === 0) {
            this.showEmptyState();
            this.updateStats();
            return;
        }
        
        // Sembunyikan empty state
        this.hideEmptyState();
        
        // Render setiap tugas
        tasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.tasksContainer.appendChild(taskElement);
        });
        
        // Update statistik
        this.updateStats();
    }

    // Membuat elemen DOM untuk satu tugas
    createTaskElement(task) {
        const taskEl = document.createElement('div');
        taskEl.className = `task-item bg-white p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition duration-200 task-completed ${task.completed ? 'opacity-80' : ''}`;
        taskEl.dataset.id = task.id;
        
        taskEl.innerHTML = `
            <div class="flex items-start gap-4">
                <!-- Checkbox -->
                <div class="flex items-start pt-1">
                    <input 
                        type="checkbox" 
                        ${task.completed ? 'checked' : ''}
                        class="custom-checkbox h-5 w-5 rounded border-2 border-slate-300 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0 cursor-pointer transition duration-200"
                        id="task-${task.id}"
                    >
                </div>
                
                <!-- Teks Tugas -->
                <div class="flex-grow">
                    <label for="task-${task.id}" class="cursor-pointer">
                        <p class="text-slate-800 ${task.completed ? 'line-through text-slate-500' : ''}">
                            ${this.escapeHtml(task.text)}
                        </p>
                        <p class="text-xs text-slate-500 mt-1">
                            Dibuat: ${this.formatDate(task.createdAt)}
                            ${task.completed ? ' • Selesai' : ' • Belum selesai'}
                        </p>
                    </label>
                </div>
                
                <!-- Tombol Hapus -->
                <button class="delete-btn text-slate-400 hover:text-red-500 transition duration-200 p-1 rounded-lg hover:bg-red-50">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                    </svg>
                </button>
            </div>
        `;
        
        return taskEl;
    }

    // Menampilkan empty state
    showEmptyState() {
        this.emptyState.classList.remove('hidden');
        
        // Custom message berdasarkan filter
        let message = "Tambahkan tugas pertama Anda menggunakan form di atas";
        
        if (taskManager.currentFilter === 'active') {
            message = "Tidak ada tugas aktif. Selamat!";
        } else if (taskManager.currentFilter === 'completed') {
            message = "Belum ada tugas yang selesai. Yuk kerjakan tugas Anda!";
        }
        
        this.emptyState.querySelector('p:nth-child(3)').textContent = message;
        
        // Tampilkan empty state di container
        this.tasksContainer.appendChild(this.emptyState);
    }

    // Menyembunyikan empty state
    hideEmptyState() {
        this.emptyState.classList.add('hidden');
    }

    // Memperbarui tampilan filter yang aktif
    updateActiveFilter() {
        this.filterButtons.forEach(btn => {
            const filter = btn.dataset.filter;
            
            if (filter === taskManager.currentFilter) {
                btn.classList.add('active', 'text-indigo-600', 'border-indigo-600');
                btn.classList.remove('text-slate-600', 'hover:text-indigo-600');
            } else {
                btn.classList.remove('active', 'text-indigo-600', 'border-indigo-600');
                btn.classList.add('text-slate-600', 'hover:text-indigo-600');
            }
        });
    }

    // Format tanggal untuk ditampilkan
    formatDate(isoString) {
        const date = new Date(isoString);
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Escape HTML untuk mencegah XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Buat instance global Renderer
export const renderer = new Renderer();