import { handleLogin } from "@/utils/auth";
import { dbConnect } from "@/utils/db";


export async function POST(req: Request) {
  try {
    await dbConnect();
    return await handleLogin(req, "admin");
  } catch (error) {
    console.error("ADMIN LOGIN ERROR:", error);

    return Response.json(
      { error: "Unable to process login" },
      { status: 500 }
    );
  }
}