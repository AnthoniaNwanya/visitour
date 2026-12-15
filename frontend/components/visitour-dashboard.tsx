"use client";

import { useEffect, useMemo, useState } from "react";

type View =
  | "home"
  | "search"
  | "chats"
  | "tours"
  | "visas"
  | "settings"
  | "unread"
  | "booked-tours"
  | "booked-visas"
  | "in-motion";

type SearchItem = {
  id: number;
  kind: "tour" | "visa";
  title: string;
  description: string;
  country: string;
  image: string;
  price?: number;
  processing_time?: string;
};

type IconName =
  | "search"
  | "home"
  | "chat"
  | "tour"
  | "visa"
  | "settings"
  | "unread"
  | "booked-tours"
  | "booked-visas"
  | "in-motion";

const navItems: Array<{ id: View; label: string; icon: string }> = [
  { id: "search", label: "Search", icon: "search" },
  { id: "home", label: "Home", icon: "home" },
  { id: "chats", label: "Chats", icon: "chat" },
];

const moreItems: Array<{ id: View; label: string; icon: string }> = [
  { id: "tours", label: "Tours", icon: "tour" },
  { id: "visas", label: "Visas", icon: "visa" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const homeCards: Array<{
  id: View;
  label: string;
  value: string;
  detail: string;
  tone: string;
  icon: IconName;
}> = [
  {
    id: "unread",
    label: "Unread",
    value: "4",
    detail: "Across your conversations",
    tone: "peach",
    icon: "unread",
  },
  {
    id: "booked-tours",
    label: "Booked tours",
    value: "1",
    detail: "Ready when you are",
    tone: "yellow",
    icon: "booked-tours",
  },
  {
    id: "booked-visas",
    label: "Booked visas",
    value: "0",
    detail: "No bookings yet",
    tone: "pink",
    icon: "booked-visas",
  },
  {
    id: "in-motion",
    label: "In motion",
    value: "1",
    detail: "Currently being prepared",
    tone: "blue",
    icon: "in-motion",
  },
];

const homePanels: Array<{
  id: View;
  label: string;
  detail: string;
  tone: string;
  icon: IconName;
}> = [
  {
    id: "chats",
    label: "Conversations",
    detail: "Open your chat conversations",
    tone: "peach",
    icon: "chat",
  },
  {
    id: "booked-tours",
    label: "Visa reservations",
    detail: "Review your booked tours",
    tone: "yellow",
    icon: "booked-tours",
  },
  {
    id: "booked-visas",
    label: "Visa reservations",
    detail: "Review your visa reservations",
    tone: "pink",
    icon: "booked-visas",
  },
  {
    id: "in-motion",
    label: "Drafts",
    detail: "Continue work in progress",
    tone: "blue",
    icon: "in-motion",
  },
];

const fallbackItems: SearchItem[] = [
  {
    id: 1,
    kind: "tour",
    title: "Coastal escape",
    description: "A sunlit itinerary built around hidden beaches and local culture.",
    country: "The Maldives",
    image:
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=85",
    price: 780,
  },
  {
    id: 2,
    kind: "tour",
    title: "Alpine weekender",
    description: "Mountain trails, quiet villages, and unforgettable views.",
    country: "The Italian Alps",
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=85",
    price: 640,
  },
  {
    id: 3,
    kind: "visa",
    title: "Visitor visa support",
    description: "Guided visa application support from start to submission.",
    country: "United Kingdom",
    image:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=85",
    processing_time: "10–15 days",
  },
  {
    id: 4,
    kind: "visa",
    title: "Schengen visa assistance",
    description: "Documents, appointment guidance, and application review.",
    country: "France",
    image:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=85",
    processing_time: "15–30 days",
  },
];

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="5.5" />
        <path d="m15 15 4.2 4.2" />
      </>
    ),
    home: (
      <>
        <path d="m3 11 9-7 9 7" />
        <path d="M5.5 9.5V20h13V9.5M9 20v-6h6v6" />
      </>
    ),
    chat: (
      <>
        <path d="M4 5.5h16v11H9l-5 3v-14Z" />
        <path d="M8 10h8M8 13h5" />
      </>
    ),
    tour: (
      <>
        <path d="m12 3 8 5-8 5-8-5 8-5Z" />
        <path d="m4 12 8 5 8-5M4 16l8 5 8-5" />
      </>
    ),
    visa: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <circle cx="12" cy="9" r="2.5" />
        <path d="M8.5 16c.8-1.7 2-2.5 3.5-2.5s2.7.8 3.5 2.5" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
      </>
    ),
    unread: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    "booked-tours": (
      <>
        <path d="M6 3h12v18l-6-4-6 4V3Z" />
        <path d="M9 7h6" />
      </>
    ),
    "booked-visas": (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <circle cx="12" cy="9" r="2.5" />
        <path d="M8.5 16c.8-1.7 2-2.5 3.5-2.5s2.7.8 3.5 2.5" />
      </>
    ),
    "in-motion": (
      <>
        <path d="M4 17h11v-7H4v7ZM15 12h3l3 3v2h-6v-5Z" />
        <circle cx="7" cy="18" r="2" />
        <circle cx="18" cy="18" r="2" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="dashboard-icon"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

function SearchGrid({
  items,
  query,
  setQuery,
  category,
  setCategory,
}: {
  items: SearchItem[];
  query: string;
  setQuery: (value: string) => void;
  category: "all" | "tour" | "visa";
  setCategory: (value: "all" | "tour" | "visa") => void;
}) {
  const visibleItems = items.filter((item) => {
    const matchesCategory = category === "all" || item.kind === category;
    const haystack =
      `${item.title} ${item.description} ${item.country}`.toLowerCase();
    return matchesCategory && haystack.includes(query.toLowerCase());
  });

  return (
    <div className="search-view">
      <div className="search-toolbar">
        <label>
          <span>⌕</span>
          <input
            aria-label="Search tours and visas"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search destinations, tours, or visa support"
            value={query}
          />
        </label>
        <div className="filter-tabs" aria-label="Search categories">
          {(["all", "tour", "visa"] as const).map((value) => (
            <button
              className={category === value ? "active" : ""}
              key={value}
              onClick={() => setCategory(value)}
              type="button"
            >
              {value === "all"
                ? "Everything"
                : value === "tour"
                  ? "Tours"
                  : "Visas"}
            </button>
          ))}
        </div>
      </div>
      {visibleItems.length ? (
        <div className="explore-grid">
          {visibleItems.map((item) => (
            <article className="explore-card" key={`${item.kind}-${item.id}`}>
              <img alt="" src={item.image} />
              <div className="explore-card-shade" />
              <div className="explore-card-copy">
                <span className="explore-type">
                  {item.kind === "tour" ? "Tour" : "Visa application"}
                </span>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                <div>
                  <span>{item.country}</span>
                  <strong>
                    {item.kind === "tour"
                      ? item.price
                        ? `$${item.price}`
                        : "View tour"
                      : item.processing_time || "View visa"}
                  </strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <strong>No matches yet</strong>
          <span>Try another destination or category.</span>
        </div>
      )}
    </div>
  );
}

function HomeView({
  accountName,
  setView,
}: {
  accountName: string;
  setView: (view: View) => void;
}) {
  return (
    <div className="home-view">
      <div className="home-heading">
        <p>MONDAY, AUGUST 10</p>
        <h1>Welcome back{accountName ? `, ${accountName}` : ""}</h1>
      </div>
      <div className="metric-grid">
        {homeCards.map((card) => (
          <div className="metric-column" key={card.id}>
            <button
              className={`metric-card ${card.tone}`}
              onClick={() => setView(card.id)}
              type="button"
            >
              <span className="metric-icon">
                <Icon name={card.icon} />
              </span>
              <span className="metric-label">{card.label}</span>
              <strong>{card.value}</strong>
              <small>{card.detail}</small>
            </button>
          </div>
        ))}
      </div>
      <div className="home-panel-grid">
        {homePanels.map((panel) => (
          <button
            className={`home-panel ${panel.tone}`}
            key={panel.id}
            onClick={() => setView(panel.id)}
            type="button"
          >
            <span className="home-panel-icon">
              <Icon name={panel.icon} />
            </span>
            <span className="home-panel-copy">
              <strong>{panel.label}</strong>
              <small>{panel.detail}</small>
            </span>
            <b>›</b>
          </button>
        ))}
      </div>
    </div>
  );
}

function ChatsView() {
  return (
    <div className="split-view">
      <div className="conversation-list">
        <div className="view-heading">
          <p>MESSAGES</p>
          <h1>Chats</h1>
        </div>
        {["amanda", "alexsmith", "james", "mira"].map((name, index) => (
          <button className={index === 0 ? "active" : ""} key={name}>
            <span>{name.charAt(0).toUpperCase()}</span>
            <div>
              <strong>{name}</strong>
              <small>
                {index === 0
                  ? "The itinerary looks perfect."
                  : "Direct message"}
              </small>
            </div>
            <time>{index === 0 ? "Now" : `${index + 1}h`}</time>
          </button>
        ))}
      </div>
      <section className="chat-panel">
        <header>
          <span>A</span>
          <div>
            <strong>amanda</strong>
            <small>Active now</small>
          </div>
        </header>
        <div className="chat-thread">
          <p className="incoming">
            Hi! I would like to know more about the coastal tour.
          </p>
          <p className="outgoing">
            Absolutely. I can help you choose the right itinerary.
          </p>
          <p className="incoming">That sounds great. Are flights included?</p>
        </div>
        <div className="chat-compose">
          <input aria-label="Message" placeholder="Write a message..." />
          <button type="button">Send</button>
        </div>
      </section>
    </div>
  );
}

function ListView({
  kind,
  items,
}: {
  kind: "tour" | "visa";
  items: SearchItem[];
}) {
  const filtered = items.filter((item) => item.kind === kind);
  return (
    <div className="collection-view">
      <div className="view-heading">
        <p>{kind === "tour" ? "TRAVEL EXPERIENCES" : "TRAVEL SUPPORT"}</p>
        <h1>{kind === "tour" ? "Tours" : "Visas"}</h1>
        <span>
          {kind === "tour"
            ? "Your available tour collection."
            : "Your available visa applications."}
        </span>
      </div>
      <div className="collection-list">
        {filtered.map((item) => (
          <article key={`${kind}-${item.id}`}>
            <img alt="" src={item.image} />
            <div>
              <span>{item.country}</span>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </div>
            <strong>
              {kind === "tour"
                ? item.price
                  ? `$${item.price}`
                  : "View"
                : item.processing_time || "View"}
            </strong>
          </article>
        ))}
      </div>
    </div>
  );
}

function DetailView({ view }: { view: View }) {
  const content: Record<string, { label: string; title: string; copy: string }> =
    {
      unread: {
        label: "INBOX",
        title: "Unread conversations",
        copy: "You have 4 conversations waiting for a reply.",
      },
      "booked-tours": {
        label: "TOURS",
        title: "Booked tours",
        copy: "One tour booking is ready for you to review.",
      },
      "booked-visas": {
        label: "VISAS",
        title: "Booked visas",
        copy: "No visa bookings have been added yet.",
      },
      "in-motion": {
        label: "IN MOTION",
        title: "Currently in motion",
        copy: "One application is being prepared and will be ready soon.",
      },
    };
  const item = content[view];
  return (
    <div className="detail-view">
      <p>{item.label}</p>
      <h1>{item.title}</h1>
      <span>{item.copy}</span>
      <button type="button">Open details</button>
    </div>
  );
}

function SettingsView() {
  return (
    <div className="settings-view">
      <div className="view-heading">
        <p>PREFERENCES</p>
        <h1>Settings</h1>
      </div>
      <section>
        <div>
          <strong>Notifications</strong>
          <span>Receive updates about bookings and conversations.</span>
        </div>
        <button type="button" aria-label="Toggle notifications">
          On
        </button>
      </section>
      <section>
        <div>
          <strong>Account privacy</strong>
          <span>Control the details visible to other Visitour users.</span>
        </div>
        <button type="button" aria-label="Open account privacy">
          Manage
        </button>
      </section>
    </div>
  );
}

export default function VisitourDashboard() {
  const [view, setView] = useState<View>("home");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | "tour" | "visa">("all");
  const [items, setItems] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [accountName, setAccountName] = useState("");

  useEffect(() => {
    setAccountName(window.localStorage.getItem("visitour_account_name") || "");
  }, []);

  useEffect(() => {
    if (view !== "search" && view !== "tours" && view !== "visas") {
      return;
    }
    if (items.length || loading) {
      return;
    }

    let active = true;
    setLoading(true);
    setError("");
    fetch("/api/travel/search", { cache: "no-store" })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) {
          throw new Error(body.detail || "Could not load search results.");
        }
        return body.items as SearchItem[];
      })
      .then((nextItems) => {
        if (active) setItems(nextItems);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load search results.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [view, items.length, loading]);

  const currentItems = useMemo(
    () => (items.length ? items : fallbackItems),
    [items],
  );

  function renderView() {
    if (view === "home") {
      return <HomeView accountName={accountName} setView={setView} />;
    }
    if (view === "search") {
      return (
        <>
          {error && <div className="api-error">{error}</div>}
          <SearchGrid
            category={category}
            items={currentItems}
            query={query}
            setCategory={setCategory}
            setQuery={setQuery}
          />
        </>
      );
    }
    if (view === "chats") return <ChatsView />;
    if (view === "tours") return <ListView kind="tour" items={currentItems} />;
    if (view === "visas") return <ListView kind="visa" items={currentItems} />;
    if (view === "settings") return <SettingsView />;
    return <DetailView view={view} />;
  }

  return (
    <main className="visitour-dashboard">
      <aside>
        <a
          className="dashboard-brand"
          href="/dashboard"
          aria-label="Visitour home"
        >
          <img alt="" src="/brand/visitour-mark.png" />
          <span>
            visi<span className="brand-accent">tour</span>
          </span>
        </a>
        <nav aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              className={view === item.id ? "active" : ""}
              key={item.id}
              onClick={() => setView(item.id)}
              type="button"
            >
              <Icon name={item.icon as IconName} />
              {item.label}
            </button>
          ))}
        </nav>
        <p className="nav-label">MORE</p>
        <nav aria-label="More navigation">
          {moreItems.map((item) => (
            <button
              className={view === item.id ? "active" : ""}
              key={item.id}
              onClick={() => setView(item.id)}
              type="button"
            >
              <Icon name={item.icon as IconName} />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="profile">
          <span>{accountName ? accountName.charAt(0).toUpperCase() : "V"}</span>
          <div>
            <strong>{accountName || "Your account"}</strong>
            <small>Visitour member</small>
          </div>
        </div>
      </aside>
      <section className="dashboard-content">{renderView()}</section>
      <style jsx global>{`
        :root {
          --dashboard-ink: #17202f;
          --dashboard-muted: #73808f;
          --dashboard-line: #e6e9ed;
          --dashboard-teal: #13877f;
        }

        .visitour-dashboard {
          display: grid;
          grid-template-columns: 248px minmax(0, 1fr);
          min-height: 100svh;
          background: #f7f8f7;
          color: var(--dashboard-ink);
          font-family: "DM Sans", sans-serif;
        }

        .visitour-dashboard > aside {
          position: sticky;
          top: 0;
          display: flex;
          height: 100svh;
          flex-direction: column;
          padding: 28px 20px 20px;
          border-right: 1px solid var(--dashboard-line);
          background: #fff;
        }

        .dashboard-brand {
          display: flex;
          align-items: center;
          gap: 2px;
          margin: 0 12px 40px;
          color: var(--dashboard-ink);
          font-family: "Inter", sans-serif;
          font-size: 23px;
          font-weight: 600;
          line-height: 1;
          text-decoration: none;
        }

        .dashboard-brand img {
          width: 23px;
          height: 23px;
          object-fit: contain;
          vertical-align: middle;
        }

        .brand-accent {
          color: var(--teal);
          font-weight: 700;
        }

        .visitour-dashboard nav {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .visitour-dashboard nav button {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 11px 12px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #566273;
          font-size: 13px;
          text-align: left;
          cursor: pointer;
        }

        .visitour-dashboard nav button:hover,
        .visitour-dashboard nav button.active {
          background: #f1f4f2;
          color: var(--dashboard-ink);
        }

        .dashboard-icon {
          width: 20px;
          height: 20px;
          fill: none;
          stroke: currentColor;
          stroke-linecap: round;
          stroke-linejoin: round;
          stroke-width: 1.7;
          color: #768394;
        }

        .nav-label {
          margin: 28px 12px 8px;
          color: #9aa2ad;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.4px;
        }

        .profile {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: auto;
          padding: 14px 10px 2px;
          border-top: 1px solid var(--dashboard-line);
        }

        .profile > span {
          display: grid;
          width: 34px;
          height: 34px;
          place-items: center;
          border-radius: 50%;
          background: #d6ece8;
          color: #0f716b;
          font-weight: 700;
        }

        .profile div,
        .profile strong,
        .profile small {
          display: block;
        }

        .profile strong {
          max-width: 150px;
          overflow: hidden;
          font-size: 12px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .profile small {
          margin-top: 2px;
          color: #8a94a3;
          font-size: 10px;
        }

        .dashboard-content {
          min-width: 0;
          padding: 56px clamp(28px, 5vw, 78px);
        }

        .home-heading,
        .view-heading {
          margin-bottom: 28px;
        }

        .home-heading p,
        .view-heading p,
        .detail-view > p {
          margin: 0 0 9px;
          color: #8a93a1;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.6px;
        }

        .home-heading h1,
        .view-heading h1,
        .detail-view h1 {
          margin: 0;
          font-family: "Manrope", sans-serif;
          font-size: clamp(32px, 4vw, 49px);
          font-weight: 400;
          letter-spacing: -2.2px;
          line-height: 1.05;
        }

        .home-heading h1 {
          font-size: 40px;
        }

        .home-heading > span,
        .view-heading > span,
        .detail-view > span {
          display: block;
          margin-top: 10px;
          color: var(--dashboard-muted);
          font-size: 13px;
        }

        .metric-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 13px;
          margin-bottom: 24px;
        }

        .metric-column {
          display: grid;
          gap: 10px;
        }

        .metric-card {
          position: relative;
          min-height: 112px;
          padding: 17px 18px;
          border: 0;
          border-radius: 17px;
          color: var(--dashboard-ink);
          text-align: left;
          cursor: pointer;
          transition: transform 160ms ease, box-shadow 160ms ease;
        }

        .metric-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgb(27 38 52 / 10%);
        }

        .metric-card.peach {
          background: #f4a887;
        }

        .metric-card.yellow {
          background: #e8cb78;
        }

        .metric-card.pink {
          background: #e8baca;
        }

        .metric-card.blue {
          background: #98c7de;
        }

        .metric-icon {
          position: absolute;
          top: 15px;
          left: 16px;
          display: grid;
          width: 20px;
          height: 20px;
          place-items: center;
        }

        .metric-icon .dashboard-icon {
          width: 18px;
          height: 18px;
          color: #2f3948;
        }

        .metric-label {
          display: block;
          margin-bottom: 21px;
          padding-left: 18px;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.2px;
          text-align: center;
          text-transform: uppercase;
        }

        .metric-card strong {
          display: block;
          font-family: "Manrope", sans-serif;
          font-size: 27px;
          line-height: 1;
        }

        .metric-card small {
          display: block;
          margin-top: 8px;
          font-size: 10px;
        }

        .home-panel-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .home-panel {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 132px;
          padding: 22px;
          border: 0;
          border-radius: 17px;
          color: var(--dashboard-ink);
          text-align: left;
          cursor: pointer;
          transition: transform 160ms ease, box-shadow 160ms ease;
        }

        .home-panel:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgb(27 38 52 / 10%);
        }

        .home-panel.peach {
          background: #fde3d7;
        }

        .home-panel.yellow {
          background: #fbf1c9;
        }

        .home-panel.pink {
          background: #fae6ed;
        }

        .home-panel.blue {
          background: #dcecf5;
        }

        .home-panel-icon {
          display: grid;
          width: 38px;
          height: 38px;
          flex: 0 0 auto;
          place-items: center;
          border-radius: 11px;
          background: rgb(255 255 255 / 58%);
        }

        .home-panel-icon .dashboard-icon {
          width: 20px;
          height: 20px;
          color: #3b4653;
        }

        .home-panel-copy {
          flex: 1;
        }

        .home-panel strong,
        .home-panel small {
          display: block;
        }

        .home-panel strong {
          font-family: "Manrope", sans-serif;
          font-size: 13px;
        }

        .home-panel small {
          margin-top: 5px;
          color: #6f7986;
          font-size: 9px;
          line-height: 1.35;
        }

        .home-panel b {
          color: #71808c;
          font-size: 20px;
          font-weight: 400;
        }

        .home-panels {
          display: grid;
          grid-template-columns: 1.7fr 1fr;
          gap: 14px;
        }

        .activity-panel,
        .quick-panel {
          padding: 22px;
          border: 1px solid var(--dashboard-line);
          border-radius: 16px;
          background: #fff;
        }

        .activity-panel header,
        .quick-panel header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }

        .activity-panel header span,
        .quick-panel header span {
          display: block;
          font-size: 12px;
          font-weight: 700;
        }

        .activity-panel header strong {
          display: block;
          margin-top: 2px;
          color: #909aa7;
          font-size: 9px;
          font-weight: 500;
        }

        .activity-panel header button,
        .quick-panel header button {
          border: 0;
          background: transparent;
          color: #7f8997;
          font-size: 10px;
          cursor: pointer;
        }

        .activity-list {
          display: grid;
          gap: 9px;
        }

        .activity-list button,
        .quick-panel > button {
          display: flex;
          align-items: center;
          width: 100%;
          padding: 12px;
          border: 1px solid #edf0f2;
          border-radius: 12px;
          background: #fff;
          color: var(--dashboard-ink);
          text-align: left;
          cursor: pointer;
        }

        .activity-list button:hover,
        .quick-panel > button:hover {
          background: #f8faf9;
        }

        .activity-list button > span,
        .quick-panel > button > span {
          display: grid;
          width: 34px;
          height: 34px;
          margin-right: 11px;
          place-items: center;
          border-radius: 9px;
          background: #f1f5f3;
          color: #69877e;
        }

        .activity-list button div,
        .quick-panel > button div {
          flex: 1;
        }

        .activity-list strong,
        .quick-panel strong {
          display: block;
          font-size: 11px;
        }

        .activity-list small,
        .quick-panel small {
          display: block;
          margin-top: 3px;
          color: #8a94a2;
          font-size: 9px;
        }

        .activity-list time {
          color: #9aa3af;
          font-size: 9px;
        }

        .quick-panel > button + button {
          margin-top: 10px;
        }

        .search-toolbar {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          margin: 48px 0 30px;
        }

        .search-toolbar > label {
          display: flex;
          align-items: center;
          width: min(520px, 100%);
          padding: 0 15px;
          border: 1px solid #dde2e5;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 14px 35px rgb(30 45 60 / 14%);
        }

        .search-toolbar > label span {
          color: #8d96a2;
          font-size: 20px;
        }

        .search-toolbar input {
          width: 100%;
          height: 48px;
          padding: 0 10px;
          border: 0;
          outline: 0;
          background: transparent;
          color: var(--dashboard-ink);
          font-size: 12px;
        }

        .filter-tabs {
          display: flex;
          gap: 5px;
          padding: 4px;
          border-radius: 10px;
          background: #ecf0ed;
        }

        .filter-tabs button {
          padding: 8px 13px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #65717e;
          font-size: 10px;
          cursor: pointer;
        }

        .filter-tabs button.active {
          background: #fff;
          color: var(--dashboard-ink);
          box-shadow: 0 2px 8px rgb(30 45 60 / 8%);
        }

        .explore-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .explore-card {
          position: relative;
          min-height: 330px;
          overflow: hidden;
          border-radius: 18px;
          background: #d8dde0;
        }

        .explore-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 400ms ease;
        }

        .explore-card:hover img {
          transform: scale(1.035);
        }

        .explore-card-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            0deg,
            rgb(10 18 28 / 82%),
            transparent 66%
          );
        }

        .explore-card-copy {
          position: absolute;
          right: 22px;
          bottom: 22px;
          left: 22px;
          color: #fff;
        }

        .explore-type {
          display: inline-block;
          margin-bottom: 8px;
          padding: 5px 8px;
          border-radius: 999px;
          background: rgb(255 255 255 / 18%);
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          backdrop-filter: blur(8px);
        }

        .explore-card h2 {
          margin: 0;
          font-family: "Manrope", sans-serif;
          font-size: 22px;
          letter-spacing: -0.7px;
        }

        .explore-card p {
          max-width: 80%;
          margin: 7px 0 13px;
          color: rgb(255 255 255 / 78%);
          font-size: 11px;
          line-height: 1.45;
        }

        .explore-card-copy > div {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 10px;
        }

        .explore-card-copy > div strong {
          font-size: 11px;
        }

        .api-error {
          margin-bottom: 15px;
          padding: 11px 14px;
          border-radius: 10px;
          background: #fff0ed;
          color: #9c3f35;
          font-size: 11px;
        }

        .empty-state {
          display: grid;
          min-height: 220px;
          place-items: center;
          border: 1px dashed #d9dedc;
          border-radius: 16px;
          background: #fff;
          color: #8a94a1;
          text-align: center;
        }

        .empty-state strong,
        .empty-state span {
          display: block;
        }

        .split-view {
          display: grid;
          grid-template-columns: 300px minmax(0, 1fr);
          min-height: calc(100svh - 112px);
          overflow: hidden;
          border: 1px solid var(--dashboard-line);
          border-radius: 18px;
          background: #fff;
        }

        .conversation-list {
          padding: 24px 14px;
          border-right: 1px solid var(--dashboard-line);
        }

        .conversation-list .view-heading {
          padding: 0 8px;
        }

        .conversation-list .view-heading h1 {
          font-size: 28px;
          letter-spacing: -1.2px;
        }

        .conversation-list > button {
          display: flex;
          align-items: center;
          gap: 9px;
          width: 100%;
          padding: 12px 10px;
          border: 0;
          border-radius: 10px;
          background: transparent;
          color: var(--dashboard-ink);
          text-align: left;
          cursor: pointer;
        }

        .conversation-list > button.active {
          background: #f1f5f3;
        }

        .conversation-list > button > span,
        .chat-panel header > span {
          display: grid;
          width: 36px;
          height: 36px;
          place-items: center;
          border-radius: 50%;
          background: #d7ece8;
          color: #0f716b;
          font-size: 12px;
          font-weight: 700;
        }

        .conversation-list button div {
          flex: 1;
        }

        .conversation-list strong,
        .conversation-list small {
          display: block;
        }

        .conversation-list strong {
          font-size: 11px;
        }

        .conversation-list small {
          margin-top: 3px;
          color: #8a94a1;
          font-size: 9px;
        }

        .conversation-list time {
          color: #9aa3af;
          font-size: 9px;
        }

        .chat-panel {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .chat-panel header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 18px 22px;
          border-bottom: 1px solid var(--dashboard-line);
        }

        .chat-panel header strong,
        .chat-panel header small {
          display: block;
        }

        .chat-panel header strong {
          font-size: 12px;
        }

        .chat-panel header small {
          margin-top: 2px;
          color: #8a94a1;
          font-size: 9px;
        }

        .chat-thread {
          display: flex;
          flex: 1;
          flex-direction: column;
          justify-content: flex-end;
          gap: 9px;
          padding: 24px;
        }

        .chat-thread p {
          max-width: 70%;
          margin: 0;
          padding: 11px 14px;
          border-radius: 14px;
          font-size: 11px;
          line-height: 1.45;
        }

        .chat-thread .incoming {
          align-self: flex-start;
          background: #f1f4f2;
        }

        .chat-thread .outgoing {
          align-self: flex-end;
          background: #d8ece8;
        }

        .chat-compose {
          display: flex;
          gap: 9px;
          padding: 16px 20px;
          border-top: 1px solid var(--dashboard-line);
        }

        .chat-compose input {
          flex: 1;
          height: 39px;
          padding: 0 13px;
          border: 1px solid #dde2e5;
          border-radius: 10px;
          outline: 0;
        }

        .chat-compose button {
          padding: 0 16px;
          border: 0;
          border-radius: 10px;
          background: var(--dashboard-teal);
          color: #fff;
          font-size: 10px;
          cursor: pointer;
        }

        .collection-list {
          display: grid;
          gap: 12px;
        }

        .collection-list article {
          display: grid;
          grid-template-columns: 150px minmax(0, 1fr) auto;
          align-items: center;
          gap: 18px;
          padding: 12px;
          border: 1px solid var(--dashboard-line);
          border-radius: 14px;
          background: #fff;
        }

        .collection-list img {
          width: 150px;
          height: 96px;
          border-radius: 10px;
          object-fit: cover;
        }

        .collection-list span {
          color: #8a94a1;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .collection-list h2 {
          margin: 5px 0;
          font-family: "Manrope", sans-serif;
          font-size: 18px;
        }

        .collection-list p {
          margin: 0;
          color: #788391;
          font-size: 11px;
        }

        .collection-list article > strong {
          padding-right: 10px;
          font-size: 12px;
        }

        .detail-view {
          display: grid;
          min-height: calc(100svh - 112px);
          place-content: center;
          text-align: center;
        }

        .detail-view button {
          width: fit-content;
          margin: 24px auto 0;
          padding: 11px 18px;
          border: 0;
          border-radius: 9px;
          background: var(--dashboard-teal);
          color: #fff;
          font-size: 11px;
          cursor: pointer;
        }

        .settings-view {
          max-width: 780px;
        }

        .settings-view section {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 12px;
          padding: 18px;
          border: 1px solid var(--dashboard-line);
          border-radius: 13px;
          background: #fff;
        }

        .settings-view strong,
        .settings-view span {
          display: block;
        }

        .settings-view strong {
          font-size: 12px;
        }

        .settings-view span {
          margin-top: 4px;
          color: #87909d;
          font-size: 10px;
        }

        .settings-view section button {
          padding: 8px 12px;
          border: 1px solid #dde2e5;
          border-radius: 8px;
          background: #fff;
          color: #566273;
          font-size: 10px;
          cursor: pointer;
        }

        @media (max-width: 980px) {
          .visitour-dashboard {
            grid-template-columns: 82px minmax(0, 1fr);
          }

          .visitour-dashboard > aside {
            padding: 24px 12px;
          }

          .dashboard-brand {
            justify-content: center;
            margin: 0 0 34px;
          }

          .dashboard-brand span,
          .visitour-dashboard nav button:not(.active) {
            font-size: 0;
          }

          .visitour-dashboard nav button {
            justify-content: center;
            padding: 11px 6px;
          }

          .visitour-dashboard nav button .dashboard-icon {
            font-size: 18px;
          }

          .nav-label,
          .profile div {
            display: none;
          }

          .profile {
            justify-content: center;
            padding: 14px 0 2px;
          }

          .metric-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 720px) {
          .visitour-dashboard {
            display: block;
          }

          .visitour-dashboard > aside {
            position: fixed;
            z-index: 10;
            top: auto;
            right: 0;
            bottom: 0;
            left: 0;
            display: grid;
            width: auto;
            height: 68px;
            grid-template-columns: repeat(6, 1fr);
            padding: 8px;
            border-top: 1px solid var(--dashboard-line);
            border-right: 0;
          }

          .dashboard-brand,
          .nav-label,
          .profile,
          .visitour-dashboard aside nav[aria-label="More navigation"] {
            display: none;
          }

          .visitour-dashboard aside nav[aria-label="Primary navigation"] {
            display: contents;
          }

          .visitour-dashboard nav button {
            display: grid;
            place-items: center;
            padding: 5px;
          }

          .visitour-dashboard nav button.active {
            background: transparent;
            color: var(--dashboard-teal);
          }

          .dashboard-content {
            padding: 32px 18px 92px;
          }

          .metric-grid,
          .home-panel-grid,
          .explore-grid,
          .split-view {
            grid-template-columns: 1fr;
          }

          .search-toolbar {
            align-items: stretch;
            flex-direction: column;
            margin-top: 24px;
          }

          .filter-tabs {
            justify-content: space-between;
          }

          .explore-card {
            min-height: 310px;
          }

          .split-view {
            display: block;
          }

          .conversation-list {
            display: none;
          }

          .collection-list article {
            grid-template-columns: 88px minmax(0, 1fr);
          }

          .collection-list img {
            width: 88px;
            height: 78px;
          }

          .collection-list article > strong {
            grid-column: 2;
            padding: 0;
          }
        }
      `}</style>
    </main>
  );
}
