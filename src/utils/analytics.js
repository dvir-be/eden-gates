import { countIntent } from './metrics.js';

export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined') return;

  const payload = {
    event: eventName,
    page_path: window.location.pathname,
    timestamp: new Date().toISOString(),
    ...params,
  };

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, { ...params, page_path: payload.page_path });
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push(payload);
  }

  try {
    window.dispatchEvent(new CustomEvent('eden_gates_analytics', { detail: payload }));
  } catch {
    // Ignore CustomEvent issues in restricted environments
  }
}

export function trackPhoneClick(source) {
  countIntent('phone', source);
  trackEvent('tel_click', {
    contact_method: 'phone',
    source,
  });
}

export function trackWhatsAppClick(source, context = '') {
  countIntent('whatsapp', source);
  trackEvent('whatsapp_click', {
    contact_method: 'whatsapp',
    source,
    context,
  });
}

export function trackFormSubmit(source, method = 'whatsapp') {
  trackEvent('contact_form_submit', {
    source,
    delivery_method: method,
  });
}
