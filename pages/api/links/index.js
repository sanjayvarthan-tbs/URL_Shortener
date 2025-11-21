// POST /api/links
// GET  /api/links

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

function isValidUrl(s) {
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { url, code } = req.body || {};

    if (!url || !isValidUrl(url)) {
      return res.status(400).json({ error: 'Invalid or missing url' });
    }
    if (code && !CODE_REGEX.test(code)) {
      return res.status(400).json({ error: 'Invalid code format. Must match [A-Za-z0-9]{6,8}' });
    }

    const usedCode = code ? code : generateRandomCode(6);

    // check duplicate
    const existing = await prisma.link.findUnique({ where: { code: usedCode } });
    if (existing) {
      return res.status(409).json({ error: 'Code already exists' });
    }

    const result = await prisma.link.create({
      data: {
        code: usedCode,
        url
      }
    });

    return res.status(201).json({
      id: result.id,
      code: result.code,
      url: result.url,
      clicks: result.clicks,
      createdAt: result.createdAt,
      lastClicked: result.lastClicked
    });
  } else if (req.method === 'GET') {
    const data = await prisma.link.findMany({ orderBy: { createdAt: 'desc' } });
    return res.status(200).json(data);
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

function generateRandomCode(len = 6) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}
