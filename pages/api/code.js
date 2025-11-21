import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export async function getServerSideProps({ params }) {
  const code = params.code;
  const link = await prisma.link.findUnique({ where: { code } });

  if (!link) {
    return { notFound: true }; // Next will return 404
  }

  // increment clicks and update lastClicked atomically
  await prisma.link.update({
    where: { code },
    data: { clicks: { increment: 1 }, lastClicked: new Date() }
  });

  return {
    redirect: {
      destination: link.url,
      permanent: false,
    }
  };
}

export default function RedirectPage() {
  return null;
}
