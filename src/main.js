import { GlobeScene } from './globe.js';
import { DataStore } from './store.js';
import { UIManager } from './ui.js';
import { onAuthChange, isRegistered, currentUser, waitForRegisteredUser } from './auth.js';
import { isFirebaseConfigured } from './firebase.js';

document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('globe-container');
  const store = new DataStore();

  let ui = null;

  // Initialize Globe
  const globe = new GlobeScene(container, (entryId) => {
    if (ui) {
      ui.showAuthorModal(entryId);
    }
  });

  // Initialize UI Manager
  ui = new UIManager(store, globe);

  // Render initial entries from the cache (seeds are available immediately)
  globe.renderEntries(store.getAllEntries());

  // Re-render live whenever entries change (Firestore realtime or local fallback)
  store.subscribe((entries) => {
    globe.renderEntries(entries);
  });

  // Focus Switcher: Earth vs Moon tabs at top
  const targetBtns = document.querySelectorAll('.target-btn');
  targetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      targetBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.target;
      globe.setFocusTarget(target);
    });
  });

  // Reset View to User Location button
  const resetBtn = document.getElementById('reset-view-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      // Set Earth active in tabs
      targetBtns.forEach((b) => {
        if (b.dataset.target === 'earth') b.classList.add('active');
        else b.classList.remove('active');
      });
      globe.resetToUserLocation();
    });
  }

  // Filter controls (All vs Recent/Today)
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      globe.setRecencyFilter(filter);
    });
  });

  window.__globe = globe;
  window.__store = store;
  window.__ui = ui;

  // Connect to the backend, but only behind a real signed-in user: Firestore
  // rules require authentication and anonymous sign-in is disabled, so a
  // signed-out visitor must pass the sign-in gate first. When Firebase is not
  // configured we skip the gate entirely and fall back to the local store.
  if (isFirebaseConfigured && !isRegistered(currentUser())) {
    ui.showAuthModal('signin');
    try {
      await waitForRegisteredUser();
      // A persisted session may finish restoring right after load — drop the
      // gate so it doesn't cover the app for an already-signed-in user.
      ui.dismissAuthGate();
    } catch (error) {
      console.warn('Sign-in unavailable — continuing without the backend.', error);
    }
  }

  // --- Admin dashboard access ---
  // To make a user an admin, add a document in the Firestore `admins` collection:
  //   admins/${uid}  with  { role: 'projectOwner' }
  // This can be created via Firebase CLI or Console.
  // For quick setup, the dashboard checks the signed-in user's UID below.
  const ADMIN_UID = 'vjcyI3HNmvNEPp3DVICO1qBctKm2';

  /** Check if the current user is the admin and update the header button. */
  function updateAdminButton() {
    const user = currentUser();
    const isAdmin = isRegistered(user)
      && user.uid
      && user.uid === ADMIN_UID;

    const header = document.querySelector('.auth-user');
    if (!header) return;

    // Remove existing admin button if present
    const existingBtn = header.querySelector('.admin-dashboard-btn');
    if (existingBtn) existingBtn.remove();

    if (isAdmin) {
      const adminBtn = document.createElement('button');
      adminBtn.className = 'view-btn admin-dashboard-btn';
      adminBtn.title = 'Open admin dashboard';
      adminBtn.innerHTML = '<span>🔧</span><span>Dashboard</span>';
      adminBtn.addEventListener('click', () => showAdminDashboard(ui, store));
      const existingAvatar = header.querySelector('.auth-avatar');
      if (existingAvatar) {
        existingAvatar.parentElement.appendChild(adminBtn);
      } else {
        header.appendChild(adminBtn);
      }
    }
  }

  // Initial check
  updateAdminButton();

  // Re-check whenever auth state changes
  onAuthChange((user) => {
    if (!isRegistered(user)) return;
    updateAdminButton();
    // Also re-init store when register state changes
    store.init();
  });
  console.log(`🌍 Globe Diary data mode: ${mode}`);

  // Re-establish the realtime stream whenever a REGISTERED identity changes.
  // A signed-out (null) user never reconnects — the sign-in gate takes over
  // instead, so we don't spin retries for a ghost/anonymous session.
  onAuthChange((user) => {
    if (!isRegistered(user)) return;
    let attempts = 0;
    const tryReconnect = () => {
      if (store.reconnect() || ++attempts > 20) return;
      setTimeout(tryReconnect, 250);
    };
    setTimeout(tryReconnect, 150);
  });
});
