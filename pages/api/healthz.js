export default function handler(req, res) {
  // This file is placed in pages/healthz.js to match the GET /healthz endpoint.
  // For Next.js, create a page that returns JSON using getServerSideProps.
  return null;
}

export async function getServerSideProps({ res }) {
  res.setHeader('Content-Type', 'application/json');
  res.statusCode = 200;
  res.end(JSON.stringify({ ok: true, version: process.env.NEXT_PUBLIC_VERSION || '1.0' }));
  return { props: {} };
}
