// GET /api/projects returns every project, in display order
import { Router } from 'express';
import type { Project } from '../../../shared/types.ts';
import { query } from '../db/pool.ts';

export const projectsRouter = Router();

projectsRouter.get('/', async (_req, res) => {
  // Column list matches the Project type, so rows need no mapping
  const projects = await query<Project>(
    'SELECT id, title, kind, summary, tags, tech, highlights, repo, image FROM projects ORDER BY position, title',
  );
  res.json(projects);
});
