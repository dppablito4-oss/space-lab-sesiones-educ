import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.8";
import nodemailer from "npm:nodemailer@6.9.16";
import { corsHeaders, jsonResponse, preflightResponse, readJsonWithLimit } from "../_shared/cors.ts";

const MAX_MAILER_BODY_BYTES = 256 * 1024;
const ALLOWED_SMTP_PORTS = new Set([25, 465, 587]);
const SINGLE_EMAIL_REGEX = /^[^\s@,;<>()[\]\\"]{1,64}@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
const PUBLIC_HOSTNAME_REGEX = /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/;
const PRIVATE_OR_LOCAL_HOST_REGEX = /(?:^localhost$|\.local$|\.internal$|^0\.0\.0\.0$|^127\.|^10\.|^192\.168\.|^169\.254\.|^172\.(?:1[6-9]|2\d|3[01])\.|:)/i;

function hasHeaderControlChars(value: string): boolean {
  return /[\r\n\0]/.test(value);
}

function isValidSingleEmail(value: unknown): value is string {
  return typeof value === "string" && !hasHeaderControlChars(value) && SINGLE_EMAIL_REGEX.test(value.trim());
}

function isValidPublicSmtpHost(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const host = value.trim().toLowerCase();
  if (!host || hasHeaderControlChars(host)) return false;
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return false;
  if (PRIVATE_OR_LOCAL_HOST_REGEX.test(host)) return false;
  return PUBLIC_HOSTNAME_REGEX.test(host);
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim();
}

Deno.serve(async (req) => {
  // Preflight
  const preflight = preflightResponse(req);
  if (preflight) return preflight;
  if (req.method !== "POST") {
    return jsonResponse(
      req,
      { error: "Método no permitido.", code: "METHOD_NOT_ALLOWED" },
      405,
      { "Allow": "POST, OPTIONS" }
    );
  }

  try {
    // 1. Validar autenticación y permisos de Administrador
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Cabecera de autorización faltante." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 401 }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseClient = createClient(supabaseUrl, supabaseServiceKey);

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Token inválido o usuario no autenticado." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 401 }
      );
    }

    const { data: profile, error: profileError } = await supabaseClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || (profile.role !== "admin" && profile.role !== "superadmin")) {
      return new Response(
        JSON.stringify({ error: "Acceso denegado: Se requiere rol de administrador." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 403 }
      );
    }

    const parsedBody = await readJsonWithLimit(req, MAX_MAILER_BODY_BYTES);
    if (!parsedBody.ok) {
      return new Response(
        JSON.stringify({ error: parsedBody.error, code: parsedBody.code }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: parsedBody.status }
      );
    }
    const input = parsedBody.data && typeof parsedBody.data === "object" && !Array.isArray(parsedBody.data)
      ? parsedBody.data as Record<string, unknown>
      : {};
    const { action, payload } = input;
    if (
      !payload ||
      typeof payload !== "object" ||
      Array.isArray(payload) ||
      typeof action !== "string" ||
      !["MANUAL_BLAST", "GET_SMTP_CONFIG", "UPDATE_SMTP_CONFIG"].includes(action)
    ) {
      return new Response(
        JSON.stringify({ error: "Acción no soportada o payload vacío." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 400 }
      );
    }
    const safePayload = payload as Record<string, unknown>;

    // Legacy mail endpoints must respect current account controls and step-up
    // authentication too. The service key is never used to authorize the actor.
    const actorClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: permissionError } = await actorClient.rpc("admin_cc_authorize", {
      p_permission: "operators.manage", p_step_up: action !== "GET_SMTP_CONFIG",
    });
    if (permissionError) {
      return new Response(JSON.stringify({ error: "Se requiere propietario activo y segundo factor para modificar correo." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 403 });
    }

    if (action === "GET_SMTP_CONFIG") {
      const { data, error } = await supabaseClient
        .from("corporate_email_settings")
        .select("smtp_email, smtp_host, smtp_port, smtp_secure")
        .eq("id", 1)
        .maybeSingle();
      if (error) throw error;
      return new Response(JSON.stringify(data || {}), { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 200 });
    }

    if (action === "UPDATE_SMTP_CONFIG") {
      const { email, password, host, port, secure } = safePayload;
      const numericPort = Number(port);
      if (
        !isValidSingleEmail(email) ||
        typeof password !== "string" ||
        password.length < 8 ||
        !isValidPublicSmtpHost(host) ||
        !Number.isInteger(numericPort) ||
        !ALLOWED_SMTP_PORTS.has(numericPort)
      ) {
        return new Response(JSON.stringify({ error: "Configuración SMTP inválida." }), { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 400 });
      }
      const { error } = await supabaseClient.from("corporate_email_settings").upsert({
        id: 1,
        smtp_email: email.trim(),
        smtp_app_password: password,
        smtp_host: host.trim().toLowerCase(),
        smtp_port: numericPort,
        smtp_secure: Boolean(secure),
        updated_at: new Date().toISOString()
      });
      if (error) throw error;
      return new Response(JSON.stringify({ message: "Configuración SMTP actualizada." }), { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 200 });
    }

    const { target, subject, customHtml } = safePayload;
    if (
      typeof subject !== "string" ||
      typeof customHtml !== "string" ||
      hasHeaderControlChars(subject) ||
      !subject.trim() ||
      !customHtml.trim() ||
      subject.length > 200 ||
      customHtml.length > 50_000
    ) {
      return new Response(
        JSON.stringify({ error: "Asunto o contenido de correo inválido." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 400 }
      );
    }

    // 2. Cargar configuración SMTP corporativa de la BD
    const { data: smtpConfig, error: smtpError } = await supabaseClient
      .from("corporate_email_settings")
      .select("smtp_email, smtp_app_password, smtp_host, smtp_port, smtp_secure")
      .eq("id", 1)
      .single();

    if (smtpError || !smtpConfig) {
      return new Response(
        JSON.stringify({ error: "Configuración SMTP corporativa no configurada en la base de datos." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 500 }
      );
    }

    const {
      smtp_email: smtpEmail,
      smtp_app_password: smtpAppPassword,
      smtp_host: smtpHost,
      smtp_port: smtpPort,
      smtp_secure: smtpSecure
    } = smtpConfig;

    if (!isValidSingleEmail(smtpEmail) || !isValidPublicSmtpHost(smtpHost) || !ALLOWED_SMTP_PORTS.has(Number(smtpPort))) {
      return new Response(
        JSON.stringify({ error: "La configuración SMTP almacenada no es válida." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 500 }
      );
    }

    // 3. Cargar destinatarios
    let emails: string[] = [];
    if (target === "ALL") {
      const { data: profiles, error: listError } = await supabaseClient
        .from("profiles")
        .select("email");

      if (listError || !profiles) {
        throw new Error("No se pudo obtener la lista de usuarios.");
      }
      emails = profiles
        .map((p) => p.email)
        .filter((addr): addr is string => isValidSingleEmail(addr))
        .map((addr) => addr.trim());
    } else if (isValidSingleEmail(target)) {
      emails = [target.trim()];
    } else {
      return new Response(
        JSON.stringify({ error: "Destinatario de correo inválido." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 400 }
      );
    }

    if (emails.length === 0) {
      return new Response(
        JSON.stringify({ message: "No hay destinatarios registrados." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 200 }
      );
    }
    if (emails.length > 500) {
      return new Response(
        JSON.stringify({ error: "El envío masivo supera el límite de 500 destinatarios." }),
        { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 400 }
      );
    }

    // 4. Configurar Nodemailer y enviar correos
    const isGmail = smtpHost.toLowerCase() === "smtp.gmail.com" || smtpHost.toLowerCase().endsWith(".gmail.com");
    const transporterConfig = isGmail
      ? {
          service: "gmail",
          auth: {
            user: smtpEmail.trim(),
            pass: smtpAppPassword,
          },
        }
      : {
          host: smtpHost.trim().toLowerCase(),
          port: Number(smtpPort),
          secure: Boolean(smtpSecure),
          auth: {
            user: smtpEmail.trim(),
            pass: smtpAppPassword,
          },
        };

    const transporter = nodemailer.createTransport(transporterConfig);
    let sentCount = 0;
    try {
      console.log(`[Mailer] Enviando ${emails.length} correos...`);
      for (const toEmail of emails) {
        try {
          await transporter.sendMail({
            from: `"Space Lab" <${smtpEmail.trim()}>`,
            to: toEmail,
            subject: subject.trim(),
            text: stripHtml(customHtml),
            html: customHtml,
          });
          sentCount++;
        } catch (sendErr) {
          console.error("[Mailer] Error enviando un correo:", sendErr);
        }
      }
    } finally {
      transporter.close();
    }

    return new Response(
      JSON.stringify({ message: `¡Despacho completado! Se enviaron ${sentCount} de ${emails.length} correos con éxito.` }),
      { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 200 }
    );

  } catch (error) {
    console.error("Error en pablito-mailer:", error);
    return new Response(
      JSON.stringify({ error: "No se pudo procesar la operación de correo." }),
      { headers: { ...corsHeaders(req), "Content-Type": "application/json" }, status: 500 }
    );
  }
});
