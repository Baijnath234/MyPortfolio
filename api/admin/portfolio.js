import { prisma } from '../_lib/db.js';
import { requireAuth } from '../_lib/auth.js';
import { json, methodNotAllowed, readJson } from '../_lib/http.js';

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizePayload(payload) {
  const skills = Array.isArray(payload.skills) ? payload.skills.map(([name, level, icon], sortOrder) => ({ name: cleanString(name), level: cleanString(level) || 'Advanced', icon: icon || null, sortOrder })).filter((skill) => skill.name) : [];
  const projects = Array.isArray(payload.projects) ? payload.projects.map((project, sortOrder) => ({ title: cleanString(project.title), type: cleanString(project.type) || 'Web experience', image: cleanString(project.image) || '/assets/img/project1.jpg', url: cleanString(project.url), number: String(project.number || String(sortOrder + 1).padStart(2, '0')), sortOrder })).filter((project) => project.title && project.url) : [];
  const achievements = Array.isArray(payload.achievements) ? payload.achievements.map((achievement, sortOrder) => ({ title: cleanString(achievement.title), detail: cleanString(achievement.detail), year: cleanString(achievement.year), sortOrder })).filter((achievement) => achievement.title) : [];
  return { skills, projects, achievements };
}

export default async function handler(req, res) {
  const admin = await requireAuth(req);
  if (!admin) return json(res, 401, { error: 'Please sign in to manage portfolio content.' });
  if (req.method === 'GET') {
    const [skills, projects, achievements] = await Promise.all([
      prisma.skill.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.project.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.achievement.findMany({ orderBy: { sortOrder: 'asc' } })
    ]);
    return json(res, 200, { skills: skills.map(({ name, level, icon }) => [name, level, icon]), projects, achievements });
  }
  if (req.method !== 'PUT') return methodNotAllowed(res, ['GET', 'PUT']);
  const data = normalizePayload(await readJson(req));
  await prisma.$transaction(async (transaction) => {
    await transaction.skill.deleteMany();
    await transaction.project.deleteMany();
    await transaction.achievement.deleteMany();
    await transaction.skill.createMany({ data: data.skills });
    await transaction.project.createMany({ data: data.projects });
    await transaction.achievement.createMany({ data: data.achievements });
  });
  json(res, 200, data);
}
