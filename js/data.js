/* Demo seed data for ContentFlow MVP */

const PLATFORMS = ['LinkedIn', 'X', 'Instagram', 'Blog'];
const STATUSES = ['draft', 'scheduled', 'published'];
const CATEGORIES = ['Thought Leadership', 'Product Update', 'Tips & How-to', 'Story', 'Promotion', 'News'];
const TONES = ['Professional', 'Casual', 'Witty', 'Inspirational', 'Bold', 'Friendly'];

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function getDemoSeed() {
  const userId = 'user_demo';
  const tagIds = {
    growth: 'tag_growth',
    tips: 'tag_tips',
    launch: 'tag_launch',
    brand: 'tag_brand',
    seo: 'tag_seo',
  };

  const projectIds = {
    social: 'proj_social',
    blog: 'proj_blog',
    product: 'proj_product',
  };

  return {
    users: [
      {
        id: userId,
        name: 'Alex Morgan',
        username: 'demo',
        password: 'demo123',
        bio: 'Content strategist focused on B2B storytelling.',
        createdAt: '2026-01-10T10:00:00.000Z',
      },
    ],
    tags: [
      { id: tagIds.growth, userId, name: 'Growth' },
      { id: tagIds.tips, userId, name: 'Tips' },
      { id: tagIds.launch, userId, name: 'Launch' },
      { id: tagIds.brand, userId, name: 'Brand' },
      { id: tagIds.seo, userId, name: 'SEO' },
    ],
    projects: [
      {
        id: projectIds.social,
        userId,
        name: 'Social Media Q3',
        description: 'LinkedIn and Instagram posts for the summer campaign.',
        archived: false,
        createdAt: '2026-06-01T09:00:00.000Z',
        updatedAt: '2026-07-10T14:00:00.000Z',
      },
      {
        id: projectIds.blog,
        userId,
        name: 'Blog Content Hub',
        description: 'Long-form articles and SEO-driven posts for the company blog.',
        archived: false,
        createdAt: '2026-05-15T11:00:00.000Z',
        updatedAt: '2026-07-12T09:30:00.000Z',
      },
      {
        id: projectIds.product,
        userId,
        name: 'Product Launch Series',
        description: 'Announcement and follow-up content for the new feature release.',
        archived: false,
        createdAt: '2026-06-20T08:00:00.000Z',
        updatedAt: '2026-07-08T16:00:00.000Z',
      },
    ],
    ideas: [
      {
        id: 'idea_1',
        userId,
        projectId: projectIds.social,
        title: '5 habits of high-performing content teams',
        description: 'Carousel-style tips on process, feedback loops, and measurement.',
        platform: 'LinkedIn',
        category: 'Tips & How-to',
        audience: 'Marketing managers',
        status: 'scheduled',
        scheduledDate: daysFromNow(2),
        notes: 'Use brand fonts; keep slides under 12.',
        tagIds: [tagIds.tips, tagIds.growth],
        createdAt: '2026-07-01T10:00:00.000Z',
        updatedAt: '2026-07-14T10:00:00.000Z',
      },
      {
        id: 'idea_2',
        userId,
        projectId: projectIds.social,
        title: 'Behind the scenes: how we plan a week of content',
        description: 'Short Reel showing the planning board and weekly ritual.',
        platform: 'Instagram',
        category: 'Story',
        audience: 'Creators & freelancers',
        status: 'draft',
        scheduledDate: '',
        notes: 'Film in natural light.',
        tagIds: [tagIds.brand],
        createdAt: '2026-07-03T12:00:00.000Z',
        updatedAt: '2026-07-03T12:00:00.000Z',
      },
      {
        id: 'idea_3',
        userId,
        projectId: projectIds.social,
        title: 'Hot take: consistency beats virality',
        description: 'Thread on why a steady cadence wins over one-off spikes.',
        platform: 'X',
        category: 'Thought Leadership',
        audience: 'Founders & marketers',
        status: 'scheduled',
        scheduledDate: daysFromNow(5),
        notes: '',
        tagIds: [tagIds.growth],
        createdAt: '2026-07-05T09:00:00.000Z',
        updatedAt: '2026-07-11T09:00:00.000Z',
      },
      {
        id: 'idea_4',
        userId,
        projectId: projectIds.blog,
        title: 'The complete guide to content calendars in 2026',
        description: 'Pillar post covering tools, workflows, and AI-assisted planning.',
        platform: 'Blog',
        category: 'Tips & How-to',
        audience: 'Content marketers',
        status: 'published',
        scheduledDate: daysFromNow(-10),
        notes: 'Add internal links to product pages.',
        tagIds: [tagIds.seo, tagIds.tips],
        createdAt: '2026-06-10T08:00:00.000Z',
        updatedAt: '2026-07-01T08:00:00.000Z',
      },
      {
        id: 'idea_5',
        userId,
        projectId: projectIds.blog,
        title: 'How AI title generators actually help (and when they don’t)',
        description: 'Balanced take with examples and a checklist for editors.',
        platform: 'Blog',
        category: 'Thought Leadership',
        audience: 'Editors & strategists',
        status: 'scheduled',
        scheduledDate: daysFromNow(8),
        notes: 'Include 3 real before/after title pairs.',
        tagIds: [tagIds.seo, tagIds.growth],
        createdAt: '2026-07-08T14:00:00.000Z',
        updatedAt: '2026-07-15T14:00:00.000Z',
      },
      {
        id: 'idea_6',
        userId,
        projectId: projectIds.product,
        title: 'Introducing ContentFlow: plan your next 30 days in minutes',
        description: 'Launch announcement with feature highlights and CTA.',
        platform: 'LinkedIn',
        category: 'Product Update',
        audience: 'Early adopters',
        status: 'scheduled',
        scheduledDate: daysFromNow(1),
        notes: 'Coordinate with product team for screenshots.',
        tagIds: [tagIds.launch, tagIds.brand],
        createdAt: '2026-07-09T11:00:00.000Z',
        updatedAt: '2026-07-16T11:00:00.000Z',
      },
      {
        id: 'idea_7',
        userId,
        projectId: projectIds.product,
        title: 'Feature spotlight: tags that actually organize your ideas',
        description: 'Short demo post showing multi-tag filtering.',
        platform: 'X',
        category: 'Product Update',
        audience: 'Power users',
        status: 'draft',
        scheduledDate: '',
        notes: 'Wait until tags UI ships.',
        tagIds: [tagIds.launch],
        createdAt: '2026-07-12T15:00:00.000Z',
        updatedAt: '2026-07-12T15:00:00.000Z',
      },
      {
        id: 'idea_8',
        userId,
        projectId: projectIds.product,
        title: 'Customer story: how a solo creator shipped 40 posts/month',
        description: 'Case-style narrative with metrics and workflow screenshots.',
        platform: 'Blog',
        category: 'Story',
        audience: 'Solo creators',
        status: 'published',
        scheduledDate: daysFromNow(-3),
        notes: '',
        tagIds: [tagIds.brand, tagIds.growth],
        createdAt: '2026-06-28T10:00:00.000Z',
        updatedAt: '2026-07-14T10:00:00.000Z',
      },
    ],
  };
}
