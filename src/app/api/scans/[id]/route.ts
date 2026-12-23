import { deleteScan } from "@/lib/storage";

export async function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/scans/[id]">,
) {
  try {
    if (!(await deleteScan((await params).id))) {
      return Response.json({ error: "Scan not found." }, { status: 404 });
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Could not delete the scan." },
      { status: 500 },
    );
  }
}
