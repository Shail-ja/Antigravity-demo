/**
 * Utility functions for FreshCart frontend.
 */
const Utils = {
  /** Format a number as USD currency */
  formatPrice(price) {
    return '$' + Number(price).toFixed(2);
  },

  /** Show a toast notification */
  showToast(message, icon = '✅') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  },

  /** Return a gradient CSS class name based on category */
  getCategoryGradient(category) {
    const map = {
      'fruits & vegetables': 'var(--grad-fruits)',
      'dairy & eggs': 'var(--grad-dairy)',
      'bakery': 'var(--grad-bakery)',
      'meat & seafood': 'var(--grad-meat)',
      'pantry staples': 'var(--grad-pantry)',
      'beverages': 'var(--grad-beverages)',
      'frozen foods': 'var(--grad-frozen)',
      'snacks': 'var(--grad-snacks)'
    };
    return map[(category || '').toLowerCase()] || 'var(--grad-pantry)';
  },

  /** Debounce function calls */
  debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  /** Render loading spinner */
  spinner() {
    return '<div class="loading-spinner"><div class="spinner"></div></div>';
  }
};
