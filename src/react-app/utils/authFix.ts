export const clearCorruptedAuthData = () => {
  console.log('🧹 Cleaning up authentication data...');
  
  try {
    // Clear ALL authentication-related localStorage entries
    const keysToRemove = [];
    
    // Collect all localStorage keys
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        // Remove any auth-related keys or corrupted dev keys
        if (key.includes('auth') || key.startsWith('dev_admin_') || key.includes('session') || key.includes('token')) {
          keysToRemove.push(key);
        }
      }
    }
    
    // Remove collected keys
    keysToRemove.forEach(key => {
      try {
        localStorage.removeItem(key);
      } catch {
        console.warn(`Failed to remove key: ${key}`);
      }
    });
    
    // Clear authentication cookies if in browser
    if (typeof document !== 'undefined') {
      console.log('🍪 Authentication cookies cleaned up');
      document.cookie.split(";").forEach(cookie => {
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
        if (name.includes('auth') || name.includes('session') || name.includes('token')) {
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
        }
      });
    }
    
    console.log('✅ Authentication cleanup completed');
  } catch (error) {
    console.error('Error during auth cleanup:', error);
  }
};
