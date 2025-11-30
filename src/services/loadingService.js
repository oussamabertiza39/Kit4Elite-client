const listeners = new Set();
let activeRequests = 0;

export const loadingService = {
  start: () => {
    if (activeRequests === 0) {
      listeners.forEach(listener => listener(true)); // true = start loading
    }
    activeRequests++;
  },

  finish: () => {
    if (activeRequests > 0) {
      activeRequests--;
      if (activeRequests === 0) {
        listeners.forEach(listener => listener(false)); // false = stop loading
      }
    }
  },

  subscribe: (callback) => {
    listeners.add(callback);
    // If subscribing while already loading (e.g. component mounts mid-load), notify immediately
    if (activeRequests > 0) {
      callback(true);
    }
    return () => listeners.delete(callback);
  }
};