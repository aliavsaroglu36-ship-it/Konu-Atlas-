
// Türkçe karakter desteği için UTF-8 base64 şifreleme
export const hashPassword = (password: string): string => {
  try {
    const utf8Bytes = new TextEncoder().encode(password);
    const base64 = btoa(String.fromCharCode(...utf8Bytes));
    return base64.split('').reverse().join('');
  } catch (e) {
    // Fallback if TextEncoder fails
    return btoa(password).split('').reverse().join('');
  }
};

export const verifyPassword = (password: string, hash: string): boolean => {
  return hashPassword(password) === hash;
};

export const generateId = () => Math.random().toString(36).substr(2, 9);
