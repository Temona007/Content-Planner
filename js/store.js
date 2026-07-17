/* localStorage persistence layer */

const Store = (() => {
  const KEY = 'contentflow_db_v1';
  const SESSION_KEY = 'contentflow_session';

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        const seed = getDemoSeed();
        save(seed);
        return structuredClone(seed);
      }
      return JSON.parse(raw);
    } catch {
      const seed = getDemoSeed();
      save(seed);
      return structuredClone(seed);
    }
  }

  function save(db) {
    localStorage.setItem(KEY, JSON.stringify(db));
  }

  function resetDemo() {
    localStorage.removeItem(KEY);
    return load();
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function setSession(userId) {
    if (!userId) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify({ userId }));
  }

  function currentUser() {
    const session = getSession();
    if (!session) return null;
    const db = load();
    return db.users.find((u) => u.id === session.userId) || null;
  }

  /* Users */
  function findUserByUsername(username) {
    return load().users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  }

  function createUser({ name, username, password }) {
    const db = load();
    if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      throw new Error('Username is already taken');
    }
    const user = {
      id: uid('user'),
      name: name.trim(),
      username: username.trim().toLowerCase(),
      password,
      bio: '',
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    save(db);
    return { ...user, password: undefined };
  }

  function updateUser(userId, patch) {
    const db = load();
    const idx = db.users.findIndex((u) => u.id === userId);
    if (idx < 0) throw new Error('User not found');
    if (patch.username) {
      const taken = db.users.some(
        (u) => u.id !== userId && u.username.toLowerCase() === patch.username.toLowerCase()
      );
      if (taken) throw new Error('Username is already taken');
      patch.username = patch.username.trim().toLowerCase();
    }
    db.users[idx] = { ...db.users[idx], ...patch };
    save(db);
    const { password, ...safe } = db.users[idx];
    return safe;
  }

  function changePassword(userId, currentPassword, newPassword) {
    const db = load();
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new Error('User not found');
    if (user.password !== currentPassword) throw new Error('Current password is incorrect');
    if (newPassword.length < 6) throw new Error('New password must be at least 6 characters');
    user.password = newPassword;
    save(db);
  }

  /* Projects */
  function getProjects(userId, { includeArchived = true } = {}) {
    let list = load().projects.filter((p) => p.userId === userId);
    if (!includeArchived) list = list.filter((p) => !p.archived);
    return list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  function getProject(id) {
    return load().projects.find((p) => p.id === id) || null;
  }

  function createProject(userId, data) {
    const db = load();
    const now = new Date().toISOString();
    const project = {
      id: uid('proj'),
      userId,
      name: data.name.trim(),
      description: (data.description || '').trim(),
      archived: false,
      createdAt: now,
      updatedAt: now,
    };
    db.projects.push(project);
    save(db);
    return project;
  }

  function updateProject(id, patch) {
    const db = load();
    const idx = db.projects.findIndex((p) => p.id === id);
    if (idx < 0) throw new Error('Project not found');
    db.projects[idx] = {
      ...db.projects[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    save(db);
    return db.projects[idx];
  }

  function deleteProject(id) {
    const db = load();
    db.projects = db.projects.filter((p) => p.id !== id);
    db.ideas = db.ideas.filter((i) => i.projectId !== id);
    save(db);
  }

  /* Ideas */
  function getIdeas(userId, filters = {}) {
    let list = load().ideas.filter((i) => i.userId === userId);
    if (filters.projectId) list = list.filter((i) => i.projectId === filters.projectId);
    if (filters.status) list = list.filter((i) => i.status === filters.status);
    if (filters.platform) list = list.filter((i) => i.platform === filters.platform);
    if (filters.tagId) list = list.filter((i) => (i.tagIds || []).includes(filters.tagId));
    if (filters.q) {
      const q = filters.q.toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          (i.description || '').toLowerCase().includes(q) ||
          (i.audience || '').toLowerCase().includes(q) ||
          (i.category || '').toLowerCase().includes(q)
      );
    }
    const sort = filters.sort || 'updated';
    list.sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title);
      if (sort === 'date') {
        const da = a.scheduledDate || '';
        const db_ = b.scheduledDate || '';
        return da.localeCompare(db_);
      }
      if (sort === 'status') return a.status.localeCompare(b.status);
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });
    return list;
  }

  function getIdea(id) {
    return load().ideas.find((i) => i.id === id) || null;
  }

  function createIdea(userId, data) {
    const db = load();
    const now = new Date().toISOString();
    const idea = {
      id: uid('idea'),
      userId,
      projectId: data.projectId,
      title: data.title.trim(),
      description: (data.description || '').trim(),
      platform: data.platform || 'LinkedIn',
      category: data.category || 'Tips & How-to',
      audience: (data.audience || '').trim(),
      status: data.status || 'draft',
      scheduledDate: data.scheduledDate || '',
      notes: (data.notes || '').trim(),
      tagIds: data.tagIds || [],
      createdAt: now,
      updatedAt: now,
    };
    db.ideas.push(idea);
    save(db);
    return idea;
  }

  function updateIdea(id, patch) {
    const db = load();
    const idx = db.ideas.findIndex((i) => i.id === id);
    if (idx < 0) throw new Error('Idea not found');
    db.ideas[idx] = {
      ...db.ideas[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    save(db);
    return db.ideas[idx];
  }

  function duplicateIdea(id) {
    const original = getIdea(id);
    if (!original) throw new Error('Idea not found');
    return createIdea(original.userId, {
      ...original,
      title: `${original.title} (copy)`,
      status: 'draft',
      scheduledDate: '',
    });
  }

  function deleteIdea(id) {
    const db = load();
    db.ideas = db.ideas.filter((i) => i.id !== id);
    save(db);
  }

  /* Tags */
  function getTags(userId) {
    return load()
      .tags.filter((t) => t.userId === userId)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  function createTag(userId, name) {
    const db = load();
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Tag name is required');
    if (db.tags.some((t) => t.userId === userId && t.name.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error('Tag already exists');
    }
    const tag = { id: uid('tag'), userId, name: trimmed };
    db.tags.push(tag);
    save(db);
    return tag;
  }

  function deleteTag(id) {
    const db = load();
    db.tags = db.tags.filter((t) => t.id !== id);
    db.ideas = db.ideas.map((idea) => ({
      ...idea,
      tagIds: (idea.tagIds || []).filter((tid) => tid !== id),
    }));
    save(db);
  }

  function getStats(userId) {
    const projects = getProjects(userId, { includeArchived: false });
    const ideas = getIdeas(userId);
    return {
      projects: projects.length,
      ideas: ideas.length,
      scheduled: ideas.filter((i) => i.status === 'scheduled').length,
      draft: ideas.filter((i) => i.status === 'draft').length,
      published: ideas.filter((i) => i.status === 'published').length,
    };
  }

  return {
    load,
    save,
    resetDemo,
    getSession,
    setSession,
    currentUser,
    findUserByUsername,
    createUser,
    updateUser,
    changePassword,
    getProjects,
    getProject,
    createProject,
    updateProject,
    deleteProject,
    getIdeas,
    getIdea,
    createIdea,
    updateIdea,
    duplicateIdea,
    deleteIdea,
    getTags,
    createTag,
    deleteTag,
    getStats,
  };
})();
