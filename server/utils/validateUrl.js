/**
 * Validates that a string is a properly formatted HTTP/HTTPS URL.
 * @param {string} value
 * @returns {{ valid: boolean, normalizedUrl?: string, error?: string }}
 */
const validateUrl = (value) => {
  if (!value || typeof value !== 'string') {
    return { valid: false, error: 'Please provide a URL' };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return { valid: false, error: 'URL cannot be empty' };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        valid: false,
        error: 'URL must start with http:// or https://',
      };
    }

    const hostname = parsed.hostname;
    if (!hostname || (!hostname.includes('.') && hostname !== 'localhost')) {
      return { valid: false, error: 'Please enter a valid domain name' };
    }

    return { valid: true, normalizedUrl: parsed.toString() };
  } catch {
    return {
      valid: false,
      error: 'Please enter a valid URL (e.g. https://example.com)',
    };
  }
};

module.exports = validateUrl;
