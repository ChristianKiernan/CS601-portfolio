/*
 * GET /api/projects      → every project, in display order
 * GET /api/projects/:id  → one project, or 404
 */
import { Router } from 'express';
import type { ApiError, Project } from '../../../shared/types.ts';
import { query } from '../db/pool.ts';

// Column list matches the Project type, so rows need no mapping
const COLUMNS = 'id, title, kind, summary, tags, tech, highlights, repo, image';

export const projectsRouter = Router();

projectsRouter.get('/', async (_req, res) => {
  const projects = await query<Project>(`SELECT ${COLUMNS} FROM projects ORDER BY position, title`);
  res.json(projects);
});

projectsRouter.get('/:id', async (req, res) => {
  const [project] = await query<Project>(`SELECT ${COLUMNS} FROM projects WHERE id = $1`, [req.params.id]);
  if (!project) {
    res.status(404).json({ error: 'Project not found.' } satisfies ApiError);
    return;
  }
  res.json(project);
});
