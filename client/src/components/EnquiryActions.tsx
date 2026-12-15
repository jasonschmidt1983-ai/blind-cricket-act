import React from "react";
import { ArrowRight, Printer } from "lucide-react";
import type { enquiryTopics } from "../lib/enquiries";

export function EnquiryActions({ path }: { path: string }) {
  let topic: keyof typeof enquiryTopics;
  let label: string;
  const sponsor = path === "/support/sponsor";
  const team = path === "/state-team";
  const playing = path === "/play-cricket" || path.startsWith("/play-cricket/");
  if (playing) {
    topic = "play";
    label = "Ask about a first session";
  } else if (sponsor || path === "/support/donate") {
    topic = "sponsor";
    label = sponsor ? "Become a sponsor" : "Ask about giving";
  } else if (team) {
    topic = "team";
    label = "Ask about the State Team";
  } else if (path === "/support/volunteer") {
    topic = "volunteer";
    label = "Ask about volunteering";
  } else if (path.startsWith("/programs/")) {
    topic = "programs";
    label = "Ask about this program";
  } else return null;

  return (
    <div className="journey-actions">
      {team && (
        <a className="button" href="#selected-squad">
          Meet the squad
        </a>
      )}
      <a
        className={team ? "text-link" : "button"}
        href={`/contact/?topic=${topic}#enquiry`}
      >
        {label} <ArrowRight size={18} aria-hidden="true" />
      </a>
      {playing && path !== "/play-cricket/get-started" && (
        <a className="text-link" href="/play-cricket/get-started/">
          What to expect
        </a>
      )}
      {sponsor && (
        <button
          type="button"
          className="text-link"
          onClick={() => window.print()}
        >
          <Printer size={18} aria-hidden="true" /> Print or save prospectus
        </button>
      )}
    </div>
  );
}
