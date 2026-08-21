import { prisma } from './_lib/db.js';
import { json, methodNotAllowed } from './_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);
  try {
    const [skills, projects, achievements] = await Promise.all([
      prisma.skill.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.project.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.achievement.findMany({ orderBy: { sortOrder: 'asc' } })
    ]);
    json(res, 200, { skills, projects, achievements });
  } catch (error) {
    console.error('Public portfolio read failed', error);
    json(res, 500, { error: 'Portfolio data is not available yet.' });
  }
}
