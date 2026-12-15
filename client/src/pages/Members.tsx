import React, { useEffect, useState } from "react";
import { validConfig } from "../lib/library";
import { pages } from "../../../shared/siteData";

export default function Members() {
  const [library, setLibrary] = useState<React.ReactNode>(null);
  const [notice, setNotice] = useState("Checking library availability…");
  useEffect(() => {
    let active = true;
    async function load() {
      const response = await fetch("/club-library.json", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const config: unknown = await response.json();
      if (config === null) {
        if (active)
          setNotice(
            "Online access is not open yet. Contact the club if you need a document in an accessible format."
          );
        return;
      }
      if (!validConfig(config)) throw new Error();
      const { default: Library } = await import("../components/MemberLibrary");
      if (active) setLibrary(<Library config={config} />);
    }
    load().catch(() => {
      if (active)
        setNotice(
          "The library couldn’t load. Refresh the page or contact the club."
        );
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="container members-area">
      <p className="eyebrow">Blind Cricket ACT</p>
      <h1>{pages["/members"].title}</h1>
      <p>Private club documents for approved members.</p>
      {library ?? <p role="status">{notice}</p>}
      <noscript>
        Enable JavaScript to use the library or contact the club.
      </noscript>
      <a className="text-link" href="/contact/#enquiry">
        Contact the club about access
      </a>
    </section>
  );
}
