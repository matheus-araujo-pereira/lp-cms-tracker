export async function GET() {
  return Response.json(
    {
      ok: true,
      service: "lp-cms-tracker",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
