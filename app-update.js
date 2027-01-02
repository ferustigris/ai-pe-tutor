'use strict';

(() => {
  const marker = document.querySelector('#build-commit');
  const banner = document.querySelector('#app-update');
  const button = document.querySelector('#apply-app-update');
  const build = marker.dataset.build;
  const commit = marker.textContent;
  if (commit.startsWith('__')) marker.textContent = 'локальная версия';
  let registration;
  let applying = false;
  let differentVersion = false;
  let checking = false;
  const workers = 'serviceWorker' in navigator && window.isSecureContext;

  if (workers) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (applying) window.location.reload();
    });
    const watch = worker => {
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && registration?.waiting) banner.hidden = false;
      });
    };
    navigator.serviceWorker.register('./service-worker.js', {updateViaCache:'none'}).then(result => {
      registration = result;
      if (registration.waiting) banner.hidden = false;
      watch(registration.installing);
      registration.addEventListener('updatefound', () => watch(registration.installing));
      checkVersion();
    }).catch(() => {});
  }

  async function checkVersion() {
    if (checking || document.visibilityState !== 'visible' || !navigator.onLine || commit.startsWith('__')) return;
    checking = true;
    try {
      const response = await fetch('./version.json?t=' + Date.now(), {cache:'no-store'});
      if (!response.ok) return;
      const server = await response.json();
      if (typeof server.commit !== 'string' || typeof server.build !== 'string') return;
      differentVersion = server.commit !== commit || server.build !== build;
      if (differentVersion) {
        if (registration) {
          try { await registration.update(); } catch { banner.hidden = false; }
          if (registration.waiting) banner.hidden = false;
        } else {
          banner.hidden = false;
        }
      } else if (!registration?.waiting) {
        banner.hidden = true;
      }
    } catch {
      // The portal can still be used while the server is unreachable.
    } finally {
      checking = false;
    }
  }

  button.addEventListener('click', () => {
    applying = true;
    button.disabled = true;
    if (registration?.waiting) {
      registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});
      window.setTimeout(() => window.location.reload(), 5000);
    } else {
      window.location.reload();
    }
  });
  document.addEventListener('visibilitychange', checkVersion);
  window.addEventListener('online', checkVersion);
  window.setInterval(checkVersion, 60 * 1000);
  checkVersion();
})();
