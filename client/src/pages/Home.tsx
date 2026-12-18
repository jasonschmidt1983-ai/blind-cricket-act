import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  HeartHandshake,
  MapPin,
  Square,
  Radio,
  Users,
} from "lucide-react";
import { ButtonLink, StoryCards } from "../components/SiteLayout";
import { stateTeam } from "../../../shared/siteData";

const involvement = [
  {
    title: "Play cricket",
    description: "Find your team. Discover what you can do.",
    href: "/play-cricket/get-started/",
    image: "/images/act-action.webp",
    alt: "Two ACT blind cricket players in blue and yellow running together on the field",
  },
  {
    title: "Come and try",
    description: "A bat, an audible ball and a warm welcome.",
    href: "/play-cricket/register-interest/",
    image: "/images/act-community-session.webp",
    alt: "Blind Cricket ACT players and community participants gathered outdoors in blue-and-yellow and green shirts",
  },
  {
    title: "Volunteer",
    description: "Your time can make a real difference.",
    href: "/support/volunteer/",
    image: "/images/act-current-team.webp",
    alt: "Blind Cricket ACT team together on the grass wearing blue-and-yellow uniforms",
  },
  {
    title: "Support us",
    description: "Help open the game to more people.",
    href: "/support/",
    image: "/images/act-members.webp",
    alt: "Three Blind Cricket ACT members standing together in blue-and-yellow club polo shirts",
  },
];

/**
 * Plays a short recording of a
 * blind cricket ball being bowled at a Blind Cricket ACT net session.
 * Sound only plays when someone presses the button (never autoplay).
 */
function BallSoundButton() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const stop = () => setPlaying(false);
    audio.addEventListener("ended", stop);
    audio.addEventListener("pause", stop);
    return () => {
      audio.removeEventListener("ended", stop);
      audio.removeEventListener("pause", stop);
    };
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      audio.currentTime = 0;
      return;
    }
    try {
      audio.currentTime = 0;
      await audio.play();
      setFailed(false);
      setPlaying(true);
    } catch {
      setFailed(true);
    }
  };

  return (
    <>
      <button
        type="button"
        className="ball-sound"
        aria-describedby="ball-description"
        onClick={toggle}
      >
        {playing ? (
          <Square size={20} aria-hidden="true" />
        ) : (
          <Radio size={22} aria-hidden="true" />
        )}
        {playing ? "Stop sound" : "Hear the ball"}
      </button>
      <span id="ball-description" className="sr-only">
        A three-second recording of a blind cricket ball being bowled at training.
      </span>
      <audio
        ref={audioRef}
        src="/audio/blind-cricket-ball.mp3"
        preload="none"
      />
      <p className={failed ? "sound-error" : "sr-only"} role="status" aria-live="polite">
        {failed
          ? "Sorry, the sound could not be played on this device."
          : playing
            ? "Playing the sound of a blind cricket ball."
            : ""}
      </p>
    </>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-photo">
          <img
            src="/images/act-action.webp"
            alt="Two ACT blind cricket players run onto the field together at the National Cricket Inclusion Championships"
            fetchPriority="high"
          />
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-line" /> Different vision. Same love of the game.
            </p>
            <h1 id="hero-heading">
              Blind cricket is
              {" "}<br />
              more than
              {" "}<br />
              <em>meets the eye.</em>
            </h1>
            <p className="hero-subtitle">
              A game shaped by sound, teamwork and trust.
              <br className="desktop-break" /> Open to anyone who is blind or
              has low vision.
            </p>
            <p className="hero-support">
              No experience needed. Join an inclusive cricket community in
              Canberra and the surrounding region.
            </p>
            <div className="hero-actions">
              <ButtonLink href="/contact/?topic=play#enquiry">
                Ask about playing
              </ButtonLink>
              <BallSoundButton />
            </div>
          </div>
        </div>
        <div className="hero-photo-label">
          <span className="small-dot" /> One team. Every possibility.
        </div>
      </section>
      <div className="welcome-strip">
        <div className="container welcome-inner">
          <span>
            <Users size={22} aria-hidden="true" />
            <strong>A game for you. A community for everyone.</strong>
          </span>
          <div className="welcome-links">
            <a href="/support/sponsor/">
              Sponsor the club <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a href="/support/volunteer/">
              Volunteer <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a href="/support/donate/">
              Donate <HeartHandshake size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <section
        className="section involved-section"
        aria-labelledby="involved-heading"
      >
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Your place in the team</p>
              <h2 id="involved-heading">
                There’s more than one way
                {" "}<br />
                to get involved.
              </h2>
            </div>
            <p>
              On the pitch or behind the scenes,
              {" "}<br />
              there’s a place for you here.
            </p>
          </div>
          <div className="involvement-grid">
            {involvement.map((item, index) => (
              <article className="involvement-card" key={item.title}>
                <div className="involvement-image">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                  <span className="card-number" aria-hidden="true">
                    0{index + 1}
                  </span>
                </div>
                <div className="involvement-content">
                  <h3>
                    <a className="card-link" href={item.href}>{item.title}</a>
                    <span className="card-arrow">
                      <ArrowRight size={21} aria-hidden="true" />
                    </span>
                  </h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="section explain-section"
        aria-labelledby="explain-heading"
      >
        <div className="container explain-grid">
          <div className="explain-image">
            <img
              src="/images/act-community-session.webp"
              alt="Blind Cricket ACT players and community participants together at an outdoor cricket gathering"
              loading="lazy"
            />
          </div>
          <div className="explain-copy">
            <p className="eyebrow">How blind cricket works</p>
            <h2 id="explain-heading">
              Built on sound.
              {" "}<br />
              Powered by teamwork.
            </h2>
            <p>
              Blind cricket is cricket adapted for people who are blind or have
              low vision. An audible ball and clear communication bring the game
              to life.
            </p>
            <p>
              It’s the familiar joy of a great shot, a shared celebration and
              being part of a team. You don’t need to have played before. We’ll
              help you find your feet.
            </p>
            <div className="feature-row">
              <span>
                <Radio size={19} aria-hidden="true" /> An audible ball
              </span>
              <span>
                <Users size={19} aria-hidden="true" /> A supportive team
              </span>
            </div>
            <a className="text-link" href="/play-cricket/">
              Discover blind cricket <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section
        className="section activity-section"
        aria-labelledby="activity-heading"
      >
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">See you at the crease</p>
              <h2 id="activity-heading">What’s coming up.</h2>
            </div>
            <a className="text-link" href="/fixtures/">
              Fixtures & results <ArrowRight size={19} aria-hidden="true" />
            </a>
          </div>
          <div className="activity-grid">
            <div className="activity-image">
              <img
                src="/images/act-team.webp"
                alt="ACT blind cricket players and coaches together at the National Cricket Inclusion Championships"
                loading="lazy"
              />
            </div>
            <div className="activity-list">
              <a href="/play-cricket/training/" className="activity-item">
                <span className="activity-icon">
                  <CalendarDays size={27} aria-hidden="true" />
                </span>
                <div>
                  <span className="badge">Training</span>
                  <h3>Your next session starts here</h3>
                  <p>
                    <MapPin size={14} aria-hidden="true" /> Canberra &
                    surrounding region
                  </p>
                  <span className="activity-status">
                    Ask us about current dates and locations
                  </span>
                </div>
                <ArrowRight size={21} aria-hidden="true" />
              </a>
              <a
                href="/play-cricket/register-interest/"
                className="activity-item"
              >
                <span className="activity-icon">
                  <Users size={27} aria-hidden="true" />
                </span>
                <div>
                  <span className="badge">Come and try</span>
                  <h3>Curious? Come give it a go.</h3>
                  <p>Beginners and support people welcome</p>
                  <span className="activity-status">
                    Get in touch to arrange your first visit
                  </span>
                </div>
                <ArrowRight size={21} aria-hidden="true" />
              </a>
              <a href="/state-team/" className="activity-item">
                <span className="activity-icon">
                  <Users size={27} aria-hidden="true" />
                </span>
                <div>
                  <span className="badge">
                    State team · NCIC {stateTeam.year}
                  </span>
                  <h3>Our squad for Ballarat is announced.</h3>
                  <p>
                    <MapPin size={14} aria-hidden="true" /> {stateTeam.location}
                  </p>
                  <span className="activity-status">
                    {stateTeam.dates} · Meet the 13 selected players
                  </span>
                </div>
                <ArrowRight size={21} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        className="section news-section"
        aria-labelledby="stories-heading"
      >
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">From our community</p>
              <h2 id="stories-heading">More than a game.</h2>
            </div>
            <a className="text-link" href="/news/">
              News & stories <ArrowRight size={19} aria-hidden="true" />
            </a>
          </div>
          <StoryCards />
        </div>
      </section>

      <section
        className="community-section"
        aria-labelledby="community-heading"
      >
        <div className="community-photo">
          <img
            src="/images/act-current-team.webp"
            alt="Blind Cricket ACT team smiling together outdoors in blue-and-yellow cricket uniforms"
            loading="lazy"
          />
        </div>
        <div className="community-copy">
          <p className="eyebrow">Community and inclusion</p>
          <h2 id="community-heading">
            Different backgrounds.
            {" "}<br />
            <em>One shared game.</em>
          </h2>
          <p>
            We empower people who are blind or have low vision through cricket,
            inclusion and community. Our supportive environment helps players
            develop skills, build confidence and form lasting connections.
          </p>
          <p>
            Across the ACT and our second base in Albury, we remove barriers and
            grow participation. Schools, community groups and workplaces can
            also explore communication, accessibility and inclusion through
            cricket.
          </p>
          <ButtonLink href="/programs/">Explore our programs</ButtonLink>
        </div>
      </section>

      <section
        className="section partners-section"
        aria-labelledby="partners-heading"
      >
        <div className="container">
          <div className="partners-heading">
            <p className="eyebrow">Stronger together</p>
            <h2 id="partners-heading">A community that backs inclusion.</h2>
          </div>
          <div className="club-backing">
            <div>
              <h3>Sponsors</h3>
              <a href="https://www.lordstavernersact.org.au/" className="partner-logo">
                <img src="/images/lords-taverners-act.png" alt="Lord’s Taverners ACT" loading="lazy" />
                <span>State Team sponsor</span>
              </a>
            </div>
            <div>
              <h3>Supporters</h3>
              <div className="supporter-links">
                <a href="https://www.pacefarm.com/" className="partner-logo">
                  <img src="/images/pace-logo.webp" alt="Pace Farm" loading="lazy" />
                  <span>Multicultural program</span>
                </a>
                <a href={stateTeam.cricketActUrl} className="partner-logo">
                  <img src="/images/cricket-act-logo.webp" alt="Cricket ACT" loading="lazy" />
                </a>
                <a href="https://blindsportsaustralia.com.au/blind-cricket/" className="partner-logo">
                  <img src="/images/blind-sports-logo.webp" alt="Blind Sports Australia" loading="lazy" />
                </a>
              </div>
            </div>
          </div>
          <div className="partner-bottom">
            <p>
              Help make cricket more accessible. Be part of what comes next.
            </p>
            <ButtonLink href="/support/sponsor/" secondary>
              Become a sponsor
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
