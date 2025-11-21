import { PrismaClient } from '@prisma/client';
import Link from 'next/link';
const prisma = new PrismaClient();

export async function getServerSideProps({ params }) {
  const link = await prisma.link.findUnique({ where: { code: params.code } });

  if (!link) {
    return { notFound: true };
  }

  return { props: { link: JSON.parse(JSON.stringify(link)) } };
}

export default function CodeStats({ link }) {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="max-w-4xl mx-auto mb-6">
        <h1 className="text-2xl font-semibold">Stats for <span className="font-mono">{link.code}</span></h1>
      </header>
      <main className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
        <div className="mb-4">
          <label className="font-semibold">Target URL</label>
          <div className="truncate mt-1">{link.url}</div>
        </div>
        <div className="mb-4">
          <label className="font-semibold">Total clicks</label>
          <div className="mt-1">{link.clicks}</div>
        </div>
        <div className="mb-4">
          <label className="font-semibold">Last clicked</label>
          <div className="mt-1">{link.lastClicked ? new Date(link.lastClicked).toLocaleString() : 'Never'}</div>
        </div>
        <div className="flex gap-2">
          <a href={`/${link.code}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-blue-600 text-white rounded">Open link</a>
          <Link href="/"><a className="px-4 py-2 bg-gray-200 rounded">Back to Dashboard</a></Link>
        </div>
      </main>
    </div>
  );
}
