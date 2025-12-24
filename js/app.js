// app.js - Logika utama aplikasi dan event handling
import { taskManager } from './data.js';
import { renderer } from './render.js';

class TodoApp {
    constructor() {
        // Elemen input dan tombol
        this.taskInput = document.getElementById('task-input');
        this.addTaskBtn = document.getElementById('add-task-btn');
        this.clearCompletedBtn = document.getElementById('clear-completed-btn');
        this.clearAllBtn = document.getElementById('clear-all-btn');
        
        // Inisialisasi aplikasi
        this.init();
    }

    init() {
        // Render tugas saat pertama kali load
        renderer.renderTasks();
        renderer.updateActiveFilter();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Berikan fokus ke input
        this.taskInput.focus();
    }

    setupEventListeners() {
        // Tambah tugas ketika tombol diklik
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        
        // Tambah tugas ketika tombol Enter ditekan
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });
        
        // Filter tasks ketika filter button diklik
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.currentTarget.dataset.filter;
                this.setFilter(filter);
            });
        });
        
        // Hapus tugas yang sudah selesai
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        
        // Hapus semua tugas
        this.clearAllBtn.addEventListener('click', () => this.clearAll());
        
        // Event delegation untuk tugas yang dibuat dinamis
        document.getElementById('tasks-container').addEventListener('click', (e) => {
            // Cek jika tombol hapus diklik
            if (e.target.closest('.delete-btn')) {
                const taskElement = e.target.closest('.task-item');
                const taskId = parseInt(taskElement.dataset.id);
                this.deleteTask(taskId);
                return;
            }
            
            // Cek jika checkbox diklik
            if (e.target.type === 'checkbox') {
                const taskElement = e.target.closest('.task-item');
                const taskId = parseInt(taskElement.dataset.id);
                this.toggleTask(taskId);
                return;
            }
        });
    }

    // Menambahkan tugas baru
    addTask() {
        const taskText = this.taskInput.value.trim();
        
        if (taskText) {
            // Tambahkan tugas ke data
            taskManager.addTask(taskText);
            
            // Render ulang daftar tugas
            renderer.renderTasks();
            renderer.updateActiveFilter();
            
            // Reset input
            this.taskInput.value = '';
            this.taskInput.focus();
            
            // Tampilkan feedback visual
            this.showFeedback('Tugas berhasil ditambahkan!', 'success');
        } else {
            // Tampilkan peringatan jika input kosong
            this.showFeedback('Masukkan teks tugas terlebih dahulu', 'error');
            this.taskInput.focus();
        }
    }

    // Menghapus tugas
    deleteTask(taskId) {
        if (confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
            const success = taskManager.deleteTask(taskId);
            
            if (success) {
                renderer.renderTasks();
                renderer.updateActiveFilter();
                this.showFeedback('Tugas berhasil dihapus', 'success');
            }
        }
    }

    // Mengubah status tugas (selesai/belum selesai)
    toggleTask(taskId) {
        taskManager.toggleTask(taskId);
        renderer.renderTasks();
    }

    // Mengatur filter
    setFilter(filter) {
        taskManager.setFilter(filter);
        renderer.renderTasks();
        renderer.updateActiveFilter();
    }

    // Menghapus semua tugas yang sudah selesai
    clearCompleted() {
        const hasCompleted = taskManager.getStats().completed > 0;
        
        if (!hasCompleted) {
            this.showFeedback('Tidak ada tugas yang selesai untuk dihapus', 'info');
            return;
        }
        
        if (confirm('Apakah Anda yakin ingin menghapus semua tugas yang sudah selesai?')) {
            const success = taskManager.clearCompletedTasks();
            
            if (success) {
                renderer.renderTasks();
                renderer.updateActiveFilter();
                this.showFeedback('Semua tugas selesai telah dihapus', 'success');
            }
        }
    }

    // Menghapus semua tugas
    clearAll() {
        const hasTasks = taskManager.getStats().total > 0;
        
        if (!hasTasks) {
            this.showFeedback('Tidak ada tugas untuk dihapus', 'info');
            return;
        }
        
        if (confirm('Apakah Anda yakin ingin menghapus SEMUA tugas? Tindakan ini tidak dapat dibatalkan.')) {
            const success = taskManager.clearAllTasks();
            
            if (success) {
                renderer.renderTasks();
                renderer.updateActiveFilter();
                this.showFeedback('Semua tugas telah dihapus', 'success');
            }
        }
    }

    // Menampilkan feedback kepada pengguna
    showFeedback(message, type = 'info') {
        // Hapus feedback sebelumnya jika ada
        const existingFeedback = document.querySelector('.feedback-message');
        if (existingFeedback) {
            existingFeedback.remove();
        }
        
        // Tentukan warna berdasarkan jenis feedback
        let bgColor, textColor;
        switch (type) {
            case 'success':
                bgColor = 'bg-green-100';
                textColor = 'text-green-800';
                break;
            case 'error':
                bgColor = 'bg-red-100';
                textColor = 'text-red-800';
                break;
            case 'info':
                bgColor = 'bg-blue-100';
                textColor = 'text-blue-800';
                break;
            default:
                bgColor = 'bg-indigo-100';
                textColor = 'text-indigo-800';
        }
        
        // Buat elemen feedback
        const feedbackEl = document.createElement('div');
        feedbackEl.className = `feedback-message fixed top-6 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-lg ${bgColor} ${textColor} font-medium transition-all duration-300`;
        feedbackEl.textContent = message;
        
        // Tambahkan ke body
        document.body.appendChild(feedbackEl);
        
        // Hilangkan setelah 3 detik
        setTimeout(() => {
            feedbackEl.style.opacity = '0';
            feedbackEl.style.transform = 'translate(-50%, -20px)';
            
            setTimeout(() => {
                feedbackEl.remove();
            }, 300);
        }, 3000);
    }
}

// Inisialisasi aplikasi ketika halaman selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});