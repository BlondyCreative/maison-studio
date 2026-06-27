import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { verifyPassword, createSession } from "@/lib/auth";

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
}

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Correo y contraseña son obligatorios." },
      { status: 400 },
    );
  }

  try {
    const pool = getPool();
    const result = await pool.query(
      "SELECT id, name, email, password_hash FROM users WHERE email = $1 LIMIT 1",
      [email],
    );
    const user = result.rows[0] as UserRow | undefined;

    // Mismo mensaje para usuario inexistente o contraseña mala.
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return NextResponse.json(
        { error: "Correo o contraseña incorrectos." },
        { status: 401 },
      );
    }

    await createSession({ sub: user.id, email: user.email, name: user.name });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json(
      { error: "No se pudo conectar con la base de datos." },
      { status: 500 },
    );
  }
}
