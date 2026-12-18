import { Mail, Copy } from "lucide-react";
import React, { useEffect, useState } from "react";
import { clubContact } from "../../../shared/siteData";
import { enquiryEmail, enquiryTopics } from "../lib/enquiries";

export function ClubEmail() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setSearch(window.location.search);
    setReady(true);
  }, []);
  const {subject, question, suffix} = enquiryEmail(search);
  async function copy() {
    try {
      await navigator.clipboard.writeText(clubContact.email);
      setStatus("Club email address copied.");
    } catch {
      setStatus("Select the email address above and copy it manually.");
    }
  }
  return (
    <section id="enquiry" className="club-email" tabIndex={-1} aria-labelledby="email-title">
      <h1 id="email-title">{subject === enquiryTopics.play ? "Try your first session" : subject === enquiryTopics.sponsor ? "Support Blind Cricket ACT" : subject || "Email Blind Cricket ACT"}</h1>
      <p>{question ? "Your draft will start with this question. Edit it before you send." : "Ask about playing, volunteering, programs or supporting the club."}</p>
      {question && <blockquote>{question}</blockquote>}
      <p className="club-address">{clubContact.email}</p>
      <div className="journey-actions">
        <a className="button button-primary" href={clubContact.emailUrl + suffix}><Mail size={20} aria-hidden="true" />Open email app</a>
        {ready && <button type="button" className="text-link" onClick={copy}><Copy size={18} aria-hidden="true" />Copy email address</button>}
      </div>
      <p role="status">{status}</p>
      <p className="email-privacy">Leave out medical records, ID documents, payment details and private information about children.</p>
    </section>
  );
}
