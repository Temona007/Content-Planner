/* View renderers for each route */

const Views = (() => {
  const { escapeHtml: esc, formatDate, statusLabel, platformClass, tagBadges, optionList } = UI;

  function setTopbar(actionsHtml = '') {
    document.getElementById('topbar-actions').innerHTML = actionsHtml;
  }

  function setTitle(title) {
    document.getElementById('page-title').textContent = title;
  }

  /* —— Dashboard —— */
  function dashboard(user) {
    setTitle('Dashboard');
    setTopbar(`<a href="#/projects" class="btn btn-primary btn-sm">New project</a>`);
    const stats = Store.getStats(user.id);
    const ideas = Store.getIdeas(user.id).slice(0, 5);
    const projects = Store.getProjects(user.id, { includeArchived: false }).slice(0, 4);
    const tags = Store.getTags(user.id);
    const upcoming = Store.getIdeas(user.id)
      .filter((i) => i.status === 'scheduled' && i.scheduledDate)
      .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
      .slice(0, 5);

    return `
      <div class="section-gap">
        <div class="demo-hint">Signed in as <strong>${esc(user.name)}</strong>. Demo account: username <strong>demo</strong> / password <strong>demo123</strong></div>
        <div class="stats-grid">
          <div class="stat-card accent"><div class="stat-label">Projects</div><div class="stat-value">${stats.projects}</div></div>
          <div class="stat-card"><div class="stat-label">Content ideas</div><div class="stat-value">${stats.ideas}</div></div>
          <div class="stat-card"><div class="stat-label">Scheduled</div><div class="stat-value">${stats.scheduled}</div></div>
          <div class="stat-card"><div class="stat-label">Drafts</div><div class="stat-value">${stats.draft}</div></div>
          <div class="stat-card"><div class="stat-label">Published</div><div class="stat-value">${stats.published}</div></div>
        </div>
        <div class="two-col">
          <div class="panel">
            <div class="panel-header">
              <h2>Recent ideas</h2>
              <a href="#/projects" class="link-btn text-sm">View projects</a>
            </div>
            <div class="panel-body">
              ${
                ideas.length
                  ? `<div class="idea-list">${ideas
                      .map(
                        (i) => `
                    <div class="idea-row">
                      <div class="idea-row-main">
                        <h3>${esc(i.title)}</h3>
                        <p class="card-desc">${esc(i.description)}</p>
                        <div class="idea-meta-line">
                          <span class="badge platform">${esc(i.platform)}</span>
                          <span class="badge status-${esc(i.status)}">${statusLabel(i.status)}</span>
                          ${tagBadges(i.tagIds, tags)}
                        </div>
                      </div>
                      <div class="idea-row-side">
                        <span class="meta-date">${i.scheduledDate ? formatDate(i.scheduledDate) : 'No date'}</span>
                        <a href="#/project/${i.projectId}" class="btn btn-ghost btn-sm">Open</a>
                      </div>
                    </div>`
                      )
                      .join('')}</div>`
                  : `<div class="empty-state"><h3>No ideas yet</h3><p>Create a project and add your first content idea.</p></div>`
              }
            </div>
          </div>
          <div class="section-gap">
            <div class="panel">
              <div class="panel-header"><h2>Upcoming scheduled</h2><a href="#/calendar" class="link-btn text-sm">Calendar</a></div>
              <div class="panel-body">
                ${
                  upcoming.length
                    ? `<div class="upcoming-list">${upcoming
                        .map((i) => {
                          const d = new Date(i.scheduledDate + 'T12:00:00');
                          return `
                        <a class="upcoming-item" href="#/project/${i.projectId}">
                          <div class="upcoming-date">
                            <div class="day">${d.getDate()}</div>
                            <div class="mon">${d.toLocaleString(undefined, { month: 'short' })}</div>
                          </div>
                          <div>
                            <div style="font-weight:600;font-size:0.9rem">${esc(i.title)}</div>
                            <div class="text-sm muted">${esc(i.platform)} · ${esc(i.audience || 'General')}</div>
                          </div>
                        </a>`;
                        })
                        .join('')}</div>`
                    : `<p class="muted text-sm">Nothing scheduled yet.</p>`
                }
              </div>
            </div>
            <div class="panel">
              <div class="panel-header"><h2>Quick links</h2></div>
              <div class="panel-body">
                <div class="quick-links">
                  <a class="chip-link" href="#/ai-titles">Generate titles</a>
                  <a class="chip-link" href="#/calendar">Open calendar</a>
                  <a class="chip-link" href="#/tags">Manage tags</a>
                  ${projects.map((p) => `<a class="chip-link" href="#/project/${p.id}">${esc(p.name)}</a>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* —— Projects list —— */
  function projects(user, state = {}) {
    setTitle('Projects');
    setTopbar(`<button type="button" class="btn btn-primary btn-sm" id="btn-new-project">New project</button>`);
    const q = (state.q || '').toLowerCase();
    const filter = state.filter || 'active';
    let list = Store.getProjects(user.id, { includeArchived: true });
    if (filter === 'active') list = list.filter((p) => !p.archived);
    if (filter === 'archived') list = list.filter((p) => p.archived);
    if (q) {
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
      );
    }
    const ideaCounts = {};
    Store.getIdeas(user.id).forEach((i) => {
      ideaCounts[i.projectId] = (ideaCounts[i.projectId] || 0) + 1;
    });

    return `
      <div class="toolbar">
        <div class="search-wrap">
          <input type="search" id="project-search" placeholder="Search projects…" value="${esc(state.q || '')}" />
        </div>
        <select id="project-filter">
          <option value="active" ${filter === 'active' ? 'selected' : ''}>Active</option>
          <option value="archived" ${filter === 'archived' ? 'selected' : ''}>Archived</option>
          <option value="all" ${filter === 'all' ? 'selected' : ''}>All</option>
        </select>
      </div>
      ${
        list.length
          ? `<div class="card-grid">${list
              .map(
                (p) => `
            <article class="project-card ${p.archived ? 'archived' : ''}" data-id="${p.id}">
              <div class="card-top">
                <h3 class="card-title"><a href="#/project/${p.id}">${esc(p.name)}</a></h3>
                ${p.archived ? '<span class="badge archived">Archived</span>' : ''}
              </div>
              <p class="card-desc">${esc(p.description || 'No description')}</p>
              <div class="card-meta">
                <span class="badge">${ideaCounts[p.id] || 0} ideas</span>
                <span class="badge">Updated ${formatDate(p.updatedAt.slice(0, 10))}</span>
              </div>
              <div class="card-actions">
                <a href="#/project/${p.id}" class="btn btn-secondary btn-sm">Open</a>
                <button type="button" class="btn btn-ghost btn-sm" data-edit-project="${p.id}">Edit</button>
                <button type="button" class="btn btn-ghost btn-sm" data-archive-project="${p.id}">${p.archived ? 'Unarchive' : 'Archive'}</button>
                <button type="button" class="btn btn-ghost btn-sm" data-delete-project="${p.id}" style="color:var(--danger)">Delete</button>
              </div>
            </article>`
              )
              .join('')}</div>`
          : `<div class="panel"><div class="empty-state"><h3>No projects found</h3><p>Create a project to start organizing content ideas.</p><button type="button" class="btn btn-primary" id="btn-new-project-empty">New project</button></div></div>`
      }`;
  }

  function projectFormHtml(project = null) {
    return `
      <form id="form-project" class="form-grid">
        <label><span>Project name</span>
          <input type="text" name="name" required maxlength="80" value="${esc(project?.name || '')}" placeholder="e.g. Summer campaign" />
        </label>
        <label><span>Description</span>
          <textarea name="description" rows="3" placeholder="What is this project for?">${esc(project?.description || '')}</textarea>
        </label>
      </form>`;
  }

  /* —— Project detail / ideas —— */
  function projectDetail(user, projectId, state = {}) {
    const project = Store.getProject(projectId);
    if (!project || project.userId !== user.id) {
      setTitle('Project');
      setTopbar('');
      return `<div class="panel"><div class="empty-state"><h3>Project not found</h3><a href="#/projects" class="btn btn-primary">Back to projects</a></div></div>`;
    }
    setTitle(project.name);
    setTopbar(`
      <button type="button" class="btn btn-secondary btn-sm" data-edit-project="${project.id}">Edit</button>
      <button type="button" class="btn btn-primary btn-sm" id="btn-new-idea">New idea</button>
    `);

    const tags = Store.getTags(user.id);
    const filters = {
      projectId,
      q: state.q || '',
      status: state.status || '',
      platform: state.platform || '',
      tagId: state.tagId || '',
      sort: state.sort || 'updated',
    };
    const ideas = Store.getIdeas(user.id, filters);

    return `
      <p class="muted text-sm mb-1" style="margin-bottom:1rem">${esc(project.description || '')}</p>
      ${project.archived ? '<div class="demo-hint" style="background:var(--warn-soft);color:var(--warn)">This project is archived.</div>' : ''}
      <div class="toolbar">
        <div class="search-wrap">
          <input type="search" id="idea-search" placeholder="Search ideas…" value="${esc(state.q || '')}" />
        </div>
        <select id="idea-status">
          <option value="">All statuses</option>
          ${STATUSES.map((s) => `<option value="${s}" ${state.status === s ? 'selected' : ''}>${statusLabel(s)}</option>`).join('')}
        </select>
        <select id="idea-platform">
          <option value="">All platforms</option>
          ${optionList(PLATFORMS, state.platform || '')}
        </select>
        <select id="idea-tag">
          <option value="">All tags</option>
          ${optionList(tags, state.tagId || '', 'id', 'name')}
        </select>
        <select id="idea-sort">
          <option value="updated" ${state.sort === 'updated' ? 'selected' : ''}>Sort: Updated</option>
          <option value="title" ${state.sort === 'title' ? 'selected' : ''}>Sort: Title</option>
          <option value="date" ${state.sort === 'date' ? 'selected' : ''}>Sort: Schedule date</option>
          <option value="status" ${state.sort === 'status' ? 'selected' : ''}>Sort: Status</option>
        </select>
      </div>
      ${
        ideas.length
          ? `<div class="idea-list">${ideas
              .map(
                (i) => `
            <article class="idea-row" data-idea="${i.id}">
              <div class="idea-row-main">
                <h3>${esc(i.title)}</h3>
                <p class="card-desc">${esc(i.description)}</p>
                <div class="idea-meta-line">
                  <span class="badge platform">${esc(i.platform)}</span>
                  <span class="badge">${esc(i.category)}</span>
                  <span class="badge status-${esc(i.status)}">${statusLabel(i.status)}</span>
                  ${i.audience ? `<span class="badge">${esc(i.audience)}</span>` : ''}
                  ${tagBadges(i.tagIds, tags)}
                  ${i.scheduledDate ? `<span class="meta-date">${formatDate(i.scheduledDate)}</span>` : ''}
                </div>
              </div>
              <div class="idea-row-side">
                <div class="card-actions" style="border:none;padding:0">
                  <button type="button" class="btn btn-ghost btn-sm" data-edit-idea="${i.id}">Edit</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-dup-idea="${i.id}">Duplicate</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-delete-idea="${i.id}" style="color:var(--danger)">Delete</button>
                </div>
              </div>
            </article>`
              )
              .join('')}</div>`
          : `<div class="panel"><div class="empty-state"><h3>No ideas match</h3><p>Try adjusting filters or create a new content idea.</p><button type="button" class="btn btn-primary" id="btn-new-idea-empty">New idea</button></div></div>`
      }`;
  }

  function ideaFormHtml(user, idea = null, defaultProjectId = '') {
    const projects = Store.getProjects(user.id, { includeArchived: false });
    const tags = Store.getTags(user.id);
    const selectedTags = new Set(idea?.tagIds || []);
    return `
      <form id="form-idea" class="form-grid">
        <label><span>Title</span>
          <input type="text" name="title" required maxlength="160" value="${esc(idea?.title || '')}" placeholder="Content title" />
        </label>
        <label><span>Description</span>
          <textarea name="description" rows="3" placeholder="Brief summary of the idea">${esc(idea?.description || '')}</textarea>
        </label>
        <div class="form-grid two">
          <label><span>Project</span>
            <select name="projectId" required>
              ${optionList(projects, idea?.projectId || defaultProjectId, 'id', 'name')}
            </select>
          </label>
          <label><span>Platform</span>
            <select name="platform">${optionList(PLATFORMS, idea?.platform || 'LinkedIn')}</select>
          </label>
        </div>
        <div class="form-grid two">
          <label><span>Category</span>
            <select name="category">${optionList(CATEGORIES, idea?.category || 'Tips & How-to')}</select>
          </label>
          <label><span>Target audience</span>
            <input type="text" name="audience" value="${esc(idea?.audience || '')}" placeholder="e.g. Founders" />
          </label>
        </div>
        <div class="form-grid two">
          <label><span>Status</span>
            <select name="status">${STATUSES.map((s) => `<option value="${s}" ${(idea?.status || 'draft') === s ? 'selected' : ''}>${statusLabel(s)}</option>`).join('')}</select>
          </label>
          <label><span>Scheduled date</span>
            <input type="date" name="scheduledDate" value="${esc(idea?.scheduledDate || '')}" />
          </label>
        </div>
        <label><span>Notes <span class="field-hint">(optional)</span></span>
          <textarea name="notes" rows="2" placeholder="Internal notes">${esc(idea?.notes || '')}</textarea>
        </label>
        <div>
          <div class="text-sm muted" style="margin-bottom:0.5rem">Tags</div>
          <div class="tag-checkboxes">
            ${
              tags.length
                ? tags
                    .map(
                      (t) => `
              <label class="tag-check">
                <input type="checkbox" name="tagIds" value="${t.id}" ${selectedTags.has(t.id) ? 'checked' : ''} />
                ${esc(t.name)}
              </label>`
                    )
                    .join('')
                : '<span class="muted text-sm">No tags yet. Create some in Tags.</span>'
            }
          </div>
        </div>
      </form>`;
  }

  /* —— Calendar —— */
  function calendar(user, state = {}) {
    setTitle('Calendar');
    setTopbar('');
    const now = new Date();
    const year = state.year ?? now.getFullYear();
    const month = state.month ?? now.getMonth();
    const monthStart = new Date(year, month, 1);
    const monthName = monthStart.toLocaleString(undefined, { month: 'long', year: 'numeric' });

    const ideas = Store.getIdeas(user.id).filter((i) => i.scheduledDate);
    const byDate = {};
    ideas.forEach((i) => {
      (byDate[i.scheduledDate] ||= []).push(i);
    });

    const startPad = (monthStart.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const cells = [];
    for (let i = 0; i < startPad; i++) {
      const day = prevDays - startPad + i + 1;
      cells.push({ day, other: true, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, other: false, dateStr });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: cells.length - (startPad + daysInMonth) + 1, other: true, dateStr: null });
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const upcoming = ideas
      .filter((i) => i.scheduledDate >= todayStr)
      .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
      .slice(0, 8);

    const dows = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    return `
      <div class="two-col">
        <div>
          <div class="cal-nav">
            <button type="button" class="btn btn-secondary btn-sm" id="cal-prev">← Prev</button>
            <h2>${esc(monthName)}</h2>
            <button type="button" class="btn btn-secondary btn-sm" id="cal-next">Next →</button>
          </div>
          <div class="cal-grid">
            ${dows.map((d) => `<div class="cal-dow">${d}</div>`).join('')}
            ${cells
              .map((c) => {
                const events = c.dateStr ? byDate[c.dateStr] || [] : [];
                const isToday = c.dateStr === todayStr;
                return `
                <div class="cal-day ${c.other ? 'other' : ''} ${isToday ? 'today' : ''} ${events.length ? 'has-events' : ''}" data-date="${c.dateStr || ''}">
                  <div class="cal-day-num">${c.day}</div>
                  ${events
                    .slice(0, 3)
                    .map(
                      (e) =>
                        `<a class="cal-event ${platformClass(e.platform)}" href="#/project/${e.projectId}" title="${esc(e.title)}">${esc(e.title)}</a>`
                    )
                    .join('')}
                  ${events.length > 3 ? `<span class="meta-date">+${events.length - 3} more</span>` : ''}
                </div>`;
              })
              .join('')}
          </div>
        </div>
        <div class="panel">
          <div class="panel-header"><h2>Upcoming posts</h2></div>
          <div class="panel-body">
            ${
              upcoming.length
                ? `<div class="upcoming-list">${upcoming
                    .map((i) => {
                      const d = new Date(i.scheduledDate + 'T12:00:00');
                      return `
                    <a class="upcoming-item" href="#/project/${i.projectId}">
                      <div class="upcoming-date">
                        <div class="day">${d.getDate()}</div>
                        <div class="mon">${d.toLocaleString(undefined, { month: 'short' })}</div>
                      </div>
                      <div>
                        <div style="font-weight:600;font-size:0.9rem">${esc(i.title)}</div>
                        <div class="text-sm muted">${esc(i.platform)} · ${statusLabel(i.status)}</div>
                      </div>
                    </a>`;
                    })
                    .join('')}</div>`
                : `<p class="muted text-sm">No upcoming scheduled posts. Assign dates to your ideas to see them here.</p>`
            }
          </div>
        </div>
      </div>`;
  }

  /* —— AI Titles —— */
  function aiTitles() {
    setTitle('AI Title Generator');
    setTopbar('');
    return `
      <div class="ai-layout">
        <div class="panel">
          <div class="panel-header"><h2>Generate titles</h2></div>
          <div class="panel-body">
            <form id="form-ai" class="ai-form">
              <label><span>Topic</span>
                <input type="text" name="topic" required placeholder="e.g. content calendars for small teams" />
              </label>
              <label><span>Audience</span>
                <input type="text" name="audience" placeholder="e.g. marketing managers" />
              </label>
              <label><span>Writing tone</span>
                <select name="tone">${optionList(TONES, 'Professional')}</select>
              </label>
              <button type="submit" class="btn btn-primary">Generate suggestions</button>
            </form>
            <p class="muted text-sm mt-1" style="margin-top:1rem">Mock AI for this MVP — realistic sample titles with a short delay.</p>
          </div>
        </div>
        <div class="panel">
          <div class="panel-header"><h2>Suggestions</h2></div>
          <div class="panel-body" id="ai-results">
            <div class="empty-state" style="padding:2rem 1rem">
              <h3>Ready when you are</h3>
              <p>Enter a topic and tone to get title ideas you can copy or use in a new content idea.</p>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* —— Tags —— */
  function tags(user) {
    setTitle('Tags');
    setTopbar('');
    const list = Store.getTags(user.id);
    const ideas = Store.getIdeas(user.id);
    const counts = {};
    ideas.forEach((i) => (i.tagIds || []).forEach((id) => (counts[id] = (counts[id] || 0) + 1)));

    return `
      <div class="panel" style="max-width:640px">
        <div class="panel-header"><h2>Your tags</h2></div>
        <div class="panel-body">
          <form id="form-tag" class="toolbar" style="margin-bottom:1.25rem">
            <div class="search-wrap" style="max-width:none;flex:1">
              <input type="text" name="name" required maxlength="32" placeholder="New tag name…" />
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Add tag</button>
          </form>
          ${
            list.length
              ? `<div class="tag-cloud">${list
                  .map(
                    (t) => `
                <span class="tag-pill">
                  ${esc(t.name)}
                  <span class="muted" style="font-weight:500;font-size:0.75rem">(${counts[t.id] || 0})</span>
                  <button type="button" data-delete-tag="${t.id}" aria-label="Delete tag">×</button>
                </span>`
                  )
                  .join('')}</div>
                <p class="muted text-sm">Assign tags when creating or editing content ideas. Use them to filter within projects.</p>`
              : `<div class="empty-state" style="padding:1.5rem"><h3>No tags yet</h3><p>Create tags to organize and filter your content ideas.</p></div>`
          }
        </div>
      </div>`;
  }

  /* —— Profile —— */
  function profile(user) {
    setTitle('Profile');
    setTopbar('');
    return `
      <div class="profile-layout">
        <div class="panel">
          <div class="panel-header"><h2>Personal information</h2></div>
          <div class="panel-body">
            <div class="profile-avatar-lg">${esc(UI.initials(user.name))}</div>
            <form id="form-profile" class="form-grid">
              <label><span>Full name</span>
                <input type="text" name="name" required value="${esc(user.name)}" />
              </label>
              <label><span>Username</span>
                <input type="text" name="username" required value="${esc(user.username)}" />
              </label>
              <label><span>Bio</span>
                <textarea name="bio" rows="3" placeholder="A short bio">${esc(user.bio || '')}</textarea>
              </label>
              <button type="submit" class="btn btn-primary">Save changes</button>
            </form>
          </div>
        </div>
        <div class="panel">
          <div class="panel-header"><h2>Change password</h2></div>
          <div class="panel-body">
            <form id="form-password" class="form-grid">
              <label><span>Current password</span>
                <input type="password" name="current" required autocomplete="current-password" />
              </label>
              <label><span>New password</span>
                <input type="password" name="next" required minlength="6" autocomplete="new-password" placeholder="At least 6 characters" />
              </label>
              <label><span>Confirm new password</span>
                <input type="password" name="confirm" required minlength="6" autocomplete="new-password" />
              </label>
              <p class="form-error" id="password-error"></p>
              <button type="submit" class="btn btn-secondary">Update password</button>
            </form>
            <div class="divider"></div>
            <p class="muted text-sm">Need a fresh demo dataset?</p>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-demo" style="margin-top:0.5rem">Reset demo data</button>
          </div>
        </div>
      </div>`;
  }

  return {
    dashboard,
    projects,
    projectFormHtml,
    projectDetail,
    ideaFormHtml,
    calendar,
    aiTitles,
    tags,
    profile,
    setTopbar,
    setTitle,
  };
})();
