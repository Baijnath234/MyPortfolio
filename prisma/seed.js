import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const skills = [
  ['HTML 5', 'Advanced', '/assets/img/html-1.svg'], ['CSS 3', 'Advanced', '/assets/img/css-3.svg'],
  ['React', 'Advanced', '/assets/img/react-2.svg'], ['JavaScript', 'Advanced', '/assets/img/logo-javascript.svg'],
  ['Node.js', 'Advanced', '/assets/img/nodejs-1.svg'], ['MongoDB', 'Advanced', '/assets/img/mongodb-svgrepo-com.svg'],
  ['Git', 'Advanced', '/assets/img/git-icon.svg'], ['Azure', 'Advanced', '/assets/img/azure.png'],
  ['Java', 'Advanced', null], ['Spring Boot', 'Advanced', null], ['Hibernate', 'Advanced', null],
  ['Microservices', 'Advanced', null], ['AWS', 'Advanced', null], ['Jenkins', 'Advanced', null]
];
const projects = [
  { title: 'Shadi Expert', type: 'Product design', image: '/assets/img/Shadi-expert.png', url: 'https://shadiexpert.com/', number: '01' },
  { title: 'Njoy Holidays', type: 'Web application', image: '/assets/img/NjoyHolidayz.jpeg', url: 'https://njoy-holidays-frontend.vercel.app/', number: '02' },
  { title: 'SyncUp', type: 'Web application', image: '/assets/img/syncup-cover.svg', url: 'https://syncup-frontend-zeta.vercel.app/', number: '03' },
  { title: 'Murec', type: 'Web application', image: '/assets/img/murec.jpeg', url: 'https://murec-frontend.vercel.app/', number: '04' }
];
const achievements = [
  { title: '3+ years of experience', detail: 'Designing and developing thoughtful digital products.', year: '2021 — Present' },
  { title: '8+ completed projects', detail: 'Websites, web applications, and product experiences delivered.', year: 'Selected work' },
  { title: 'Full stack toolkit', detail: 'Frontend, backend, cloud, and delivery skills in one workflow.', year: 'Java + MERN + AWS' }
];

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required before seeding.');
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({ where: { email }, update: { passwordHash }, create: { email, passwordHash } });
  if ((await prisma.skill.count()) === 0) await prisma.skill.createMany({ data: skills.map(([name, level, icon], sortOrder) => ({ name, level, icon, sortOrder })) });
  await prisma.project.deleteMany();
  await prisma.project.createMany({ data: projects.map((project, sortOrder) => ({ ...project, sortOrder })) });
  if ((await prisma.achievement.count()) === 0) await prisma.achievement.createMany({ data: achievements.map((achievement, sortOrder) => ({ ...achievement, sortOrder })) });
}

main().finally(() => prisma.$disconnect());