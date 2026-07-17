/* ContentFlow app: routing & interactions */

const App = (() => {
  const viewState = {
    projects: { q: '', filter: 'active' },
    project: { q: '', status: '', platform: '', tagId: '', sort: 'updated' },
    calendar: { year: null, month: null },
  };

  let currentProjectId = null;

  function parseHash() {
    const raw = (location.hash || '#/dashboard').replace(/^#/, '');
    const parts = raw.split('/').filter(Boolean);
    const route = parts[0] || 'dashboard';
    const param = parts[1] || null;
    return { route, param };
  }

  function updateSidebarUser(user) {
    if (!user) return;
    document.getElementById('sidebar-name').textContent = user.name;
    document.getElementById('sidebar-handle').textContent = `@${user.username}`;
    document.getElementById('sidebar-avatar').textContent = UI.initials(user.name);
  }

  function setActiveNav(route) {
    document.querySelectorAll('.nav-item').forEach((el) => {
      const r = el.dataset.route;
      const active =
        r === route ||
        (r === 'projects' && route === 'project') ||
        (r === 'login' && false);
      el.classList.toggle('active', active);
    });
  }

  function showAuth(which = 'login') {
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('login-form').classList.toggle('hidden', which !== 'login');
    document.getElementById('register-form').classList.toggle('hidden', which !== 'register');
    document.getElementById('login-error').textContent = '';
    document.getElementById('register-error').textContent = '';
  }

  function showApp() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
  }

  function render() {
    const user = Store.currentUser();
    const { route, param } = parseHash();

    if (!user) {
      if (route === 'register') showAuth('register');
      else showAuth('login');
      return;
    }

    showApp();
    updateSidebarUser(user);
    UI.closeSidebar();

    const publicAuth = route === 'login' || route === 'register';
    if (publicAuth) {
      location.hash = '#/dashboard';
      return;
    }

    setActiveNav(route);
    const main = document.getElementById('main-content');
    // Restart enter animation
    main.style.animation = 'none';
    void main.offsetWidth;
    main.style.animation = '';

    switch (route) {
      case 'dashboard':
        main.innerHTML = Views.dashboard(user);
        break;
      case 'projects':
        main.innerHTML = Views.projects(user, viewState.projects);
        bindProjects();
        break;
      case 'project':
        currentProjectId = param;
        main.innerHTML = Views.projectDetail(user, param, viewState.project);
        bindProjectDetail();
        break;
      case 'calendar': {
        const now = new Date();
        if (viewState.calendar.year == null) {
          viewState.calendar.year = now.getFullYear();
          viewState.calendar.month = now.getMonth();
        }
        main.innerHTML = Views.calendar(user, viewState.calendar);
        bindCalendar();
        break;
      }
      case 'ai-titles':
        main.innerHTML = Views.aiTitles();
        bindAI();
        break;
      case 'tags':
        main.innerHTML = Views.tags(user);
        bindTags();
        break;
      case 'profile':
        main.innerHTML = Views.profile(user);
        bindProfile();
        break;
      default:
        location.hash = '#/dashboard';
        return;
    }

    // Global project edit buttons in topbar / cards
    bindGlobalActions();
  }

  function bindGlobalActions() {
    document.querySelectorAll('[data-edit-project]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.editProject));
    });
  }

  /* —— Projects —— */
  function bindProjects() {
    const search = document.getElementById('project-search');
    const filter = document.getElementById('project-filter');
    search?.addEventListener('input', () => {
      viewState.projects.q = search.value;
      debounceRender();
    });
    filter?.addEventListener('change', () => {
      viewState.projects.filter = filter.value;
      render();
    });
    document.getElementById('btn-new-project')?.addEventListener('click', () => openProjectModal());
    document.getElementById('btn-new-project-empty')?.addEventListener('click', () => openProjectModal());

    document.querySelectorAll('[data-archive-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = Store.getProject(btn.dataset.archiveProject);
        if (!p) return;
        Store.updateProject(p.id, { archived: !p.archived });
        UI.toast(p.archived ? 'Project restored' : 'Project archived', 'success');
        render();
      });
    });

    document.querySelectorAll('[data-delete-project]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await UI.confirmDialog({
          title: 'Delete project?',
          message: 'This will permanently delete the project and all of its content ideas.',
          confirmLabel: 'Delete',
        });
        if (!ok) return;
        Store.deleteProject(btn.dataset.deleteProject);
        UI.toast('Project deleted', 'success');
        render();
      });
    });
  }

  function openProjectModal(projectId = null) {
    const project = projectId ? Store.getProject(projectId) : null;
    UI.showModal({
      title: project ? 'Edit project' : 'New project',
      body: Views.projectFormHtml(project),
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="button" class="btn btn-primary" id="modal-save-project">Save</button>
      `,
    });
    document.getElementById('modal-save-project').addEventListener('click', () => {
      const form = document.getElementById('form-project');
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      try {
        if (project) {
          Store.updateProject(project.id, { name: data.name, description: data.description });
          UI.toast('Project updated', 'success');
        } else {
          const user = Store.currentUser();
          Store.createProject(user.id, data);
          UI.toast('Project created', 'success');
        }
        UI.closeModal();
        render();
      } catch (e) {
        UI.toast(e.message, 'error');
      }
    });
  }

  /* —— Project detail / ideas —— */
  function bindProjectDetail() {
    const sync = () => {
      viewState.project.q = document.getElementById('idea-search')?.value || '';
      viewState.project.status = document.getElementById('idea-status')?.value || '';
      viewState.project.platform = document.getElementById('idea-platform')?.value || '';
      viewState.project.tagId = document.getElementById('idea-tag')?.value || '';
      viewState.project.sort = document.getElementById('idea-sort')?.value || 'updated';
      render();
    };
    document.getElementById('idea-search')?.addEventListener('input', () => {
      viewState.project.q = document.getElementById('idea-search').value;
      debounceRender();
    });
    ['idea-status', 'idea-platform', 'idea-tag', 'idea-sort'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', sync);
    });

    document.getElementById('btn-new-idea')?.addEventListener('click', () => openIdeaModal());
    document.getElementById('btn-new-idea-empty')?.addEventListener('click', () => openIdeaModal());

    document.querySelectorAll('[data-edit-idea]').forEach((btn) => {
      btn.addEventListener('click', () => openIdeaModal(btn.dataset.editIdea));
    });
    document.querySelectorAll('[data-dup-idea]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.duplicateIdea(btn.dataset.dupIdea);
        UI.toast('Idea duplicated', 'success');
        render();
      });
    });
    document.querySelectorAll('[data-delete-idea]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await UI.confirmDialog({
          title: 'Delete idea?',
          message: 'This content idea will be permanently removed.',
          confirmLabel: 'Delete',
        });
        if (!ok) return;
        Store.deleteIdea(btn.dataset.deleteIdea);
        UI.toast('Idea deleted', 'success');
        render();
      });
    });
  }

  function openIdeaModal(ideaId = null) {
    const user = Store.currentUser();
    const idea = ideaId ? Store.getIdea(ideaId) : null;
    UI.showModal({
      title: idea ? 'Edit content idea' : 'New content idea',
      body: Views.ideaFormHtml(user, idea, currentProjectId || ''),
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="button" class="btn btn-primary" id="modal-save-idea">Save</button>
      `,
      wide: true,
    });
    document.getElementById('modal-save-idea').addEventListener('click', () => {
      const form = document.getElementById('form-idea');
      if (!form.reportValidity()) return;
      const fd = new FormData(form);
      const tagIds = fd.getAll('tagIds');
      const data = Object.fromEntries(fd.entries());
      data.tagIds = tagIds;
      if (data.status === 'scheduled' && !data.scheduledDate) {
        UI.toast('Please set a scheduled date for scheduled ideas', 'error');
        return;
      }
      try {
        if (idea) {
          Store.updateIdea(idea.id, data);
          UI.toast('Idea updated', 'success');
        } else {
          Store.createIdea(user.id, data);
          UI.toast('Idea created', 'success');
        }
        UI.closeModal();
        // If project changed, navigate there
        if (data.projectId && data.projectId !== currentProjectId) {
          location.hash = `#/project/${data.projectId}`;
        } else {
          render();
        }
      } catch (e) {
        UI.toast(e.message, 'error');
      }
    });
  }

  /* —— Calendar —— */
  function bindCalendar() {
    document.getElementById('cal-prev')?.addEventListener('click', () => {
      let { year, month } = viewState.calendar;
      month -= 1;
      if (month < 0) {
        month = 11;
        year -= 1;
      }
      viewState.calendar = { year, month };
      render();
    });
    document.getElementById('cal-next')?.addEventListener('click', () => {
      let { year, month } = viewState.calendar;
      month += 1;
      if (month > 11) {
        month = 0;
        year += 1;
      }
      viewState.calendar = { year, month };
      render();
    });
  }

  /* —— AI —— */
  function bindAI() {
    document.getElementById('form-ai')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const topic = fd.get('topic');
      const audience = fd.get('audience');
      const tone = fd.get('tone');
      const results = document.getElementById('ai-results');
      results.innerHTML = `<div class="ai-loading"><div class="spinner"></div> Generating titles…</div>`;
      const titles = await AI.generateTitles({ topic, audience, tone, count: 5 });
      results.innerHTML = `
        <div class="title-suggestions">
          ${titles
            .map(
              (t, i) => `
            <div class="suggestion" style="animation-delay:${i * 0.06}s">
              <div class="suggestion-num">${i + 1}</div>
              <div class="suggestion-text">${UI.escapeHtml(t)}</div>
              <button type="button" class="btn btn-ghost btn-sm" data-copy="${UI.escapeHtml(t)}">Copy</button>
              <button type="button" class="btn btn-secondary btn-sm" data-use-title="${UI.escapeHtml(t)}">Use</button>
            </div>`
            )
            .join('')}
        </div>`;
      results.querySelectorAll('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(btn.dataset.copy);
            UI.toast('Copied to clipboard', 'success');
          } catch {
            UI.toast('Could not copy', 'error');
          }
        });
      });
      results.querySelectorAll('[data-use-title]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const user = Store.currentUser();
          const projects = Store.getProjects(user.id, { includeArchived: false });
          if (!projects.length) {
            UI.toast('Create a project first', 'error');
            location.hash = '#/projects';
            return;
          }
          currentProjectId = projects[0].id;
          openIdeaModal();
          // Prefill after modal opens
          requestAnimationFrame(() => {
            const titleInput = document.querySelector('#form-idea [name="title"]');
            if (titleInput) titleInput.value = btn.dataset.useTitle;
          });
        });
      });
    });
  }

  /* —— Tags —— */
  function bindTags() {
    document.getElementById('form-tag')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = new FormData(e.target).get('name');
      try {
        Store.createTag(Store.currentUser().id, name);
        UI.toast('Tag created', 'success');
        render();
      } catch (err) {
        UI.toast(err.message, 'error');
      }
    });
    document.querySelectorAll('[data-delete-tag]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await UI.confirmDialog({
          title: 'Delete tag?',
          message: 'This tag will be removed from all content ideas.',
          confirmLabel: 'Delete',
        });
        if (!ok) return;
        Store.deleteTag(btn.dataset.deleteTag);
        UI.toast('Tag deleted', 'success');
        render();
      });
    });
  }

  /* —— Profile —— */
  function bindProfile() {
    document.getElementById('form-profile')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = Store.currentUser();
      const data = Object.fromEntries(new FormData(e.target).entries());
      try {
        Store.updateUser(user.id, {
          name: data.name,
          username: data.username,
          bio: data.bio,
        });
        UI.toast('Profile updated', 'success');
        render();
      } catch (err) {
        UI.toast(err.message, 'error');
      }
    });

    document.getElementById('form-password')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('password-error');
      errEl.textContent = '';
      const data = Object.fromEntries(new FormData(e.target).entries());
      if (data.next !== data.confirm) {
        errEl.textContent = 'New passwords do not match';
        return;
      }
      try {
        Store.changePassword(Store.currentUser().id, data.current, data.next);
        e.target.reset();
        UI.toast('Password updated', 'success');
      } catch (err) {
        errEl.textContent = err.message;
      }
    });

    document.getElementById('btn-reset-demo')?.addEventListener('click', async () => {
      const ok = await UI.confirmDialog({
        title: 'Reset demo data?',
        message: 'This restores the original demo projects and ideas. Your account stays signed in if it is the demo user; otherwise you may need to sign in again.',
        confirmLabel: 'Reset',
        danger: true,
      });
      if (!ok) return;
      const current = Store.currentUser();
      Store.resetDemo();
      // Keep session if demo user still exists
      const demo = Store.findUserByUsername('demo');
      if (current?.username === 'demo' && demo) {
        Store.setSession(demo.id);
      } else if (current && Store.findUserByUsername(current.username)) {
        // custom user wiped — go to login
        Auth.logout();
        location.hash = '#/login';
        UI.toast('Demo data reset. Please sign in again.', 'success');
        render();
        return;
      } else {
        Store.setSession(demo.id);
      }
      UI.toast('Demo data restored', 'success');
      location.hash = '#/dashboard';
      render();
    });
  }

  /* —— Auth forms —— */
  function bindAuth() {
    document.querySelectorAll('[data-show]').forEach((btn) => {
      btn.addEventListener('click', () => {
        location.hash = btn.dataset.show === 'register' ? '#/register' : '#/login';
      });
    });

    document.getElementById('form-login')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = document.getElementById('login-error');
      err.textContent = '';
      const data = Object.fromEntries(new FormData(e.target).entries());
      try {
        Auth.login(data.username, data.password);
        location.hash = '#/dashboard';
        render();
        UI.toast('Welcome back!', 'success');
      } catch (ex) {
        err.textContent = ex.message;
      }
    });

    document.getElementById('form-register')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = document.getElementById('register-error');
      err.textContent = '';
      const data = Object.fromEntries(new FormData(e.target).entries());
      try {
        Auth.register(data);
        location.hash = '#/dashboard';
        render();
        UI.toast('Account created — let’s plan some content', 'success');
      } catch (ex) {
        err.textContent = ex.message;
      }
    });

    document.getElementById('btn-logout')?.addEventListener('click', () => {
      Auth.logout();
      location.hash = '#/login';
      render();
      UI.toast('Signed out');
    });
  }

  function bindShell() {
    document.getElementById('btn-menu')?.addEventListener('click', () => UI.openSidebar());
    document.getElementById('sidebar-overlay')?.addEventListener('click', () => UI.closeSidebar());
    document.getElementById('modal-root')?.addEventListener('click', (e) => {
      if (e.target.matches('[data-close-modal]')) UI.closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') UI.closeModal();
    });
  }

  let debounceTimer;
  function debounceRender() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(render, 180);
  }

  function init() {
    // Ensure demo data exists
    Store.load();
    bindAuth();
    bindShell();
    window.addEventListener('hashchange', render);
    if (!location.hash) location.hash = Auth.isLoggedIn() ? '#/dashboard' : '#/login';
    else render();
  }

  return { init, render, openIdeaModal, openProjectModal };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
