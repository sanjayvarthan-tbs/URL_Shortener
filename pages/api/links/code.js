// GET /api/links/:code  -> stats for code
// DELETE /api/links/:code

import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function handler(req, res) {
  const { code } = req.query;
  if (req.method === 'GET') {
    const link = await prisma.link.findUnique({ where: { code } });
    if (!link) return res.status(404).json({ error: 'Not found' });
    return res.status(200).json(link);
  } else if (req.method === 'DELETE') {
    const link = await prisma.link.findUnique({ where: { code } });
    if (!link) return res.status(404).json({ error: 'Not found' });
    await prisma.link.delete({ where: { code } });
    return res.status(200).json({ ok: true });
  } else {
    res.setHeader('Allow', ['GET', 'DELETE']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
