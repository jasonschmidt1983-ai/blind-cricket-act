import React, { useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AccessibilityToolbar } from "./AccessibilityToolbar";
import { searchPublicPages } from "../lib/publicSearch";
import { ArrowRight, MapPin, Menu, Search, Settings2, X } from "lucide-react";
import {
  facebookUrl,
  navItems,
  pages,
  stories,
} from "../../../shared/siteData";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a
      className={`brand${light ? " brand-light" : ""}`}
      href="/"
      aria-label="Blind Cricket ACT home"
    >
      <img
        className="official-logo"
        src="/images/blind-cricket-act-logo.webp"
        alt="Blind Cricket ACT"
        width="448"
        height="448"
      />
    </a>
  );
}

export function ButtonLink({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <a href={href} className={`button${secondary ? " button-outline" : ""}`}>
      {children}
      <ArrowRight size={18} aria-hidden="true" />
    </a>
  );
}

export function SiteLayout({
  children,
  path,
}: {
  children: ReactNode;
  path: string;
}) {
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const settingsButtonRef = useRef<HTMLButtonElement>(null);
  const settingsOpenerRef = useRef<HTMLButtonElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const matches = searchPublicPages(query);
  const isActive = (href: string) =>
    href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="site-page">
        <div className="utility-bar" role="region" aria-label="Club and accessibility">
          <div className="container utility-inner">
            <span>Cricket. Connection. Community.</span>
            <div>
              <span className="utility-location">
                <MapPin size={13} aria-hidden="true" /> Canberra & surrounding
                region
              </span>
              <button
                ref={settingsButtonRef}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={settingsOpen}
                aria-controls="accessibility-toolbar"
                onClick={event => {
                  settingsOpenerRef.current = event.currentTarget;
                  setSettingsOpen(true);
                }}
              >
                <Settings2 size={14} aria-hidden="true" /> Accessibility
              </button>
            </div>
          </div>
        </div>
        <header className="site-header">
          <div className="container header-inner">
            <Logo />
            <nav className="desktop-nav" aria-label="Main navigation">
              {navItems.map(item => (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={path === item.href ? "page" : isActive(item.href) ? "true" : undefined}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="header-tools">
              <button
                ref={searchButtonRef}
                className="icon-button"
                aria-label="Search this website"
                onClick={() => setSearchOpen(true)}
              >
                <Search size={21} />
              </button>
              <details
                className="mobile-nav-disclosure"
                onBlur={event => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    event.currentTarget.open = false;
                  }
                }}
                onKeyDown={event => {
                  if (event.key !== "Escape" || !event.currentTarget.open) return;
                  event.preventDefault();
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }}
              >
                <summary
                  className="icon-button mobile-menu-trigger"
                  aria-label="Main navigation menu"
                >
                  <Menu aria-hidden="true" />
                </summary>
                <nav
                  id="mobile-navigation"
                  className="mobile-nav"
                  aria-label="Mobile navigation"
                >
                  {navItems.map(item => (
                    <a
                      key={item.href}
                      href={item.href}
                      aria-current={path === item.href ? "page" : isActive(item.href) ? "true" : undefined}
                    >
                      {item.label}
                      <ArrowRight size={17} aria-hidden="true" />
                    </a>
                  ))}
                </nav>
              </details>
            </div>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="site-footer">
          <div className="container">
            <div className="footer-top">
              <div>
                <p className="eyebrow">A place for every player</p>
                <h2>
                  Part of a team.
                  {" "}<br />
                  Part of something more.
                </h2>
              </div>
              <ButtonLink href="/play-cricket/get-started/">
                Find your place
              </ButtonLink>
            </div>
            <div className="footer-links-row">
              <div className="footer-links">
                <a href="/contact/">Contact</a>
                <a href="/members/">Members area</a>
                <a href="/governance/">Governance & Policies</a>
                <a href={facebookUrl}>
                  Facebook{" "}
                  <span className="sr-only">
                    — official Blind Cricket ACT page
                  </span>
                </a>
                <a href="/safety/">Report a Safety Issue</a>
              </div>
              <Logo light />
            </div>
            <p className="country-acknowledgment">
              We acknowledge the Ngunnawal people, the Traditional Custodians of
              the Canberra region, and respect all people and families with a
              connection to this Country. We pay our respects to Elders past and
              present.
            </p>
            <AccessibilityToolbar
              open={settingsOpen}
              onOpenChange={setSettingsOpen}
              openerRef={settingsOpenerRef}
            />
            <div className="footer-bottom">
              <span>© {new Date().getFullYear()} Blind Cricket ACT</span>
              <div>
                <a href="/accessibility/">Accessibility statement</a>
                <a href="/photo-credits/">Photo credits</a>
                <span>Everyone belongs.</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
      <Dialog.Root open={searchOpen} onOpenChange={setSearchOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay" />
          <Dialog.Content
            className="dialog-content"
            onCloseAutoFocus={event => {
              event.preventDefault();
              searchButtonRef.current?.focus();
            }}
          >
            <Dialog.Title>Find your way</Dialog.Title>
            <Dialog.Description>
              Search programs, playing information and community stories. Your
              search stays in your browser.
            </Dialog.Description>
            <label htmlFor="site-search" className="search-label">
              What are you looking for?
            </label>
            <div className="search-input-wrap">
              <Search size={20} aria-hidden="true" />
              <input
                id="site-search"
                type="search"
                autoComplete="off"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Try training, volunteering or juniors"
              />
            </div>
            <p className="search-count" role="status">
              {query
                ? `${matches.length} matching pages${matches.length === 8 ? " shown" : ""}`
                : "Popular places to start"}
            </p>
            <div className="search-results">
              {(query
                ? matches
                : Object.entries(pages).filter(([key]) =>
                    [
                      "/play-cricket/get-started",
                      "/play-cricket/training",
                      "/programs",
                      "/support/volunteer",
                    ].includes(key)
                  )
              ).map(([href, page]) => (
                <a key={href} href={`${href}/`}>
                  <span>
                    {page.title}
                    <small>{page.description}</small>
                  </span>
                  <ArrowRight size={19} aria-hidden="true" />
                </a>
              ))}
              {query && matches.length === 0 && (
                <p>
                  No pages found. Try a shorter search, or{" "}
                  <a href="/contact/">visit our contact page</a>.
                </p>
              )}
            </div>
            <Dialog.Close className="dialog-close" aria-label="Close search">
              <X />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

export function StoryCards({ limit }: { limit?: number }) {
  return (
    <div className="story-grid">
      {stories.slice(0, limit ?? stories.length).map(story => (
        <article className="story-card" key={story.href}>
          <div className="story-image">
            <img src={story.image} alt={story.alt} loading="lazy" />
          </div>
          <div className="story-content">
            <span className="story-category">{story.category}</span>
            <h3>
              <a className="card-link" href={`${story.href}/`}>{story.title}</a>
            </h3>
            <p>{story.description}</p>
            <div className="story-foot">
              <span>{story.readTime}</span>
              <ArrowRight size={20} aria-hidden="true" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
