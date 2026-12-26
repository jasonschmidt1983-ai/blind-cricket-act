import React, { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { pdfName, type LibraryConfig } from "../lib/library";

const pageSize = 20;

export default function MemberLibrary({ config }: { config: LibraryConfig }) {
  const [client] = useState(() =>
    createClient(config.url, config.publishableKey, {
      auth: {
        persistSession: false,
        detectSessionInUrl: false,
        autoRefreshToken: false,
      },
    })
  );
  const store = client.storage.from("club-documents");
  const [step, setStep] = useState<"email" | "code" | "library">("email");
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState<{ text: string } | null>(null);
  const errorCount = useRef(0);
  const [files, setFiles] = useState<string[]>([]);
  const [offset, setOffset] = useState(0);

  const heading = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);

  // A new key each time makes screen readers announce a repeated error again.
  function failField(text: string) {
    errorCount.current += 1;
    setFieldError({ text });
  }

  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current !== step) heading.current?.focus();
    lastStep.current = step;
  }, [step]);

  // Runs after the error is on the page, and after the heading effect above, so the field wins.
  useEffect(() => {
    if (fieldError) field.current?.focus();
  }, [fieldError]);

  useEffect(() => {
    // Prevent a restored browser history entry from showing the last reader’s library.
    function restored(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", restored);
    return () => window.removeEventListener("pageshow", restored);
  }, []);

  async function run(action: () => Promise<void>, failure: string) {
    if (busy) return;
    setMessage("");
    setBusy(true);
    try {
      await action();
    } catch {
      setMessage(failure);
    } finally {
      setBusy(false);
    }
  }

  async function list(start: number) {
    const { data, error } = await store.list("", {
      limit: pageSize + 1,
      offset: start,
      sortBy: { column: "created_at", order: "desc" },
    });
    if (error) throw error;
    setFiles(data.map(file => file.name));
    setOffset(start);

    setMessage(
      data.length ? "Document list updated." : "No documents available."
    );
  }

  async function signIn() {
    if (busy) return;
    if (!field.current?.checkValidity()) {
      failField(
        step === "email"
          ? "Enter your club email address, like name@example.com."
          : "Enter the code from your email."
      );
      return;
    }
    setFieldError(null);
    setMessage("");
    setBusy(true);
    try {
      await login();
    } catch {
      failField(
        step === "email"
          ? "Couldn’t send a code. Check your club email address or contact the club."
          : "Couldn’t sign in. Check the code or request a new one."
      );
    } finally {
      setBusy(false);
    }
  }

  async function login() {
    if (step === "email") {
      const { error } = await client.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: false },
      });
      if (error) throw error;
      setStep("code");
      return;
    }
    const { data, error } = await client.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "email",
    });
    if (error || !data.user || !data.session) throw new Error();
    setCode("");
    const membership = await client
      .from("club_members")
      .select("role")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (membership.error || !membership.data) {
      await client.auth.signOut({ scope: "local" });
      setStep("email");
      failField(
        "Library access could not be confirmed. Contact the club for help."
      );
      return;
    }
    setAdmin(membership.data.role === "admin");
    setStep("library");
    try {
      await list(0);
    } catch {
      setMessage("Couldn’t load the documents. Try Refresh documents.");
    }
  }

  async function download(name: string) {
    const { data, error } = await store.download(name);
    if (error) throw error;
    const url = URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    setMessage("Download started for " + name);
  }

  async function upload(form: HTMLFormElement) {
    const file = new FormData(form).get("document");
    const name = file instanceof File && pdfName(file.name, file.size);
    if (
      !(file instanceof File) ||
      !name ||
      (await file.slice(0, 5).text()) !== "%PDF-"
    ) {
      setMessage("Choose a PDF up to 10 MB with a valid filename.");
      return;
    }
    const { error } = await store.upload(name, file, {
      contentType: "application/pdf",
      upsert: false,
      cacheControl: "0",
    });
    if (error) throw error;
    form.reset();
    try {
      await list(0);
      setMessage(name + " uploaded.");
    } catch {
      setMessage("Upload complete. Refresh to see the new list.");
    }
  }

  const refresh = (start: number, newPage = false) =>
    run(async () => {
      await list(start);
      // The paging button may have gone, so start the new page at its heading.
      if (newPage) heading.current?.focus();
    }, "Couldn’t load documents. Sign out and try again.");
  return (
    <div className="club-library">
      <h2 tabIndex={-1} ref={heading}>
        {step === "library"
          ? "Club documents"
          : step === "code"
            ? "Check your email"
            : "Member sign-in"}
      </h2>
      <p role="status" aria-atomic="true">
        {busy ? "Please wait…" : message}
      </p>
      {step !== "library" ? (
        <form
          className="contact-form"
          noValidate
          onSubmit={event => {
            event.preventDefault();
            void signIn();
          }}
        >
          {step === "email" ? (
            <div className="contact-field">
              <p>
                Supabase sends a one-time code to your registered email. Only
                use this library on a trusted device. Reloading the page ends
                your local session.
              </p>
              <label htmlFor="member-email">
                Email registered with the club
              </label>
              {fieldError && (
                <p
                  id="sign-in-error"
                  className="contact-error"
                  role="alert"
                  key={errorCount.current}
                >
                  Error: {fieldError.text}
                </p>
              )}
              <input
                id="member-email"
                name="email"
                ref={field}
                type="email"
                autoComplete="email"
                required
                value={email}
                readOnly={busy}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-invalid={!!fieldError}
                aria-describedby={fieldError ? "sign-in-error" : undefined}
                onChange={e => {
                  setEmail(e.target.value);
                  setFieldError(null);
                }}
              />
            </div>
          ) : (
            <div className="contact-field">
              <label htmlFor="member-code">One-time code sent to {email}</label>
              {fieldError && (
                <p
                  id="sign-in-error"
                  className="contact-error"
                  role="alert"
                  key={errorCount.current}
                >
                  Error: {fieldError.text}
                </p>
              )}
              <input
                id="member-code"
                name="code"
                ref={field}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                value={code}
                readOnly={busy}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-invalid={!!fieldError}
                aria-describedby={fieldError ? "sign-in-error" : undefined}
                onChange={e => {
                  setCode(e.target.value);
                  setFieldError(null);
                }}
              />
            </div>
          )}
          <button className="button" type="submit" aria-disabled={busy}>
            {step === "email" ? "Email me a code" : "Sign in"}
          </button>
          {step === "code" && (
            <button
              type="button"
              className="text-link"
              aria-disabled={busy}
              onClick={() => {
                if (busy) return;
                setStep("email");
                setCode("");
                setFieldError(null);
                setMessage("");
              }}
            >
              Change email or request another code
            </button>
          )}
        </form>
      ) : (
        <>
          <div className="journey-actions">
            <button
              type="button"
              className="button"
              onClick={() => {
                setFiles([]);
                setEmail("");
                setMessage("");
                setStep("email");
                setBusy(true);
                void client.auth
                  .signOut({ scope: "local" })
                  .finally(() => window.location.reload());
              }}
            >
              Sign out
            </button>
            <button
              type="button"
              className="text-link"
              aria-disabled={busy}
              onClick={() => refresh(0)}
            >
              Refresh documents
            </button>
          </div>
          <p>Sign out when finished. Downloads stay on this device.</p>
          {files.length > 0 && (
            <ul>
              {files.slice(0, pageSize).map(name => (
                <li key={name}>
                  <button
                    type="button"
                    aria-disabled={busy}
                    className="text-link"
                    onClick={() =>
                      void run(
                        () => download(name),
                        "Download failed. Check your access and try again."
                      )
                    }
                  >
                    Download {name}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {offset > 0 && (
            <button
              className="text-link"
              aria-disabled={busy}
              onClick={() => refresh(offset - pageSize, true)}
            >
              Previous documents
            </button>
          )}
          {files.length > pageSize && (
            <button
              className="text-link"
              aria-disabled={busy}
              onClick={() => refresh(offset + pageSize, true)}
            >
              Next documents
            </button>
          )}
          {admin && (
            <form
              className="contact-form"
              onSubmit={event => {
                event.preventDefault();
                const form = event.currentTarget;
                void run(
                  () => upload(form),
                  "Upload failed. Check your access and use a unique filename."
                );
              }}
            >
              <div className="contact-field">
                <label htmlFor="document">
                  Add an accessible PDF for all members
                </label>
                <p id="pdf-help">
                  Up to 10 MB. Start with a letter or number. Use up to 90
                  letters, numbers, spaces, hyphens or underscores before .pdf.
                  Do not include personal records.
                </p>
                <input
                  id="document"
                  name="document"
                  type="file"
                  required
                  accept="application/pdf,.pdf"
                  aria-describedby="pdf-help"
                />
              </div>
              <button className="button" aria-disabled={busy} type="submit">
                Upload PDF
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
