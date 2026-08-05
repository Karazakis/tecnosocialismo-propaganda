"use client";

import { useEffect, useState, type FormEvent } from "react";
import type {
  Access,
  Activity,
  Campaign,
  Channel,
  Content,
  Dashboard,
  EventItem,
  GuidedTemplate,
  Metrics,
  PublicData,
} from "@/lib/types";

type PublicView = "home" | "contenuti" | "impatto" | "attivita";
type ControlView =
  | "overview"
  | "content"
  | "calendar"
  | "publishers"
  | "events"
  | "analytics"
  | "militancy";
type Modal = "content" | "campaign" | "publisher" | "event" | "activity" | null;

const loginUrl = `https://login.tecnosocialismo.com/accesso?returnTo=${encodeURIComponent("https://propaganda.tecnosocialismo.com")}`;
const suite = [
  ["T", "Home", "https://tecnosocialismo.com"],
  ["R", "Rizoma", "https://rizoma.tecnosocialismo.com"],
  ["I", "Iskra", "https://iskra.tecnosocialismo.com"],
  ["C", "Cloud", "https://cloud.tecnosocialismo.com"],
  ["M", "Mail", "https://mail.tecnosocialismo.com"],
  ["V", "Video", "https://video.tecnosocialismo.com"],
  ["MU", "Musica", "https://musica.tecnosocialismo.com"],
  ["S", "Social", "https://social.tecnosocialismo.com"],
  ["CH", "Messaggi", "https://messaggi.tecnosocialismo.com"],
  ["SP", "Sport", "https://sport.tecnosocialismo.com"],
  ["MK", "Market", "https://market.tecnosocialismo.com"],
  ["L", "Lavoro", "https://lavoro.tecnosocialismo.com"],
  ["A", "Azienda", "https://azienda.tecnosocialismo.com"],
  ["SE", "Servizi", "https://servizi.tecnosocialismo.com"],
  ["SA", "Salute", "https://salute.tecnosocialismo.com"],
  ["ED", "Educazione", "https://educazione.tecnosocialismo.com"],
  ["LE", "Legge", "https://legge.tecnosocialismo.com"],
  ["BU", "Burocrazia", "https://burocrazia.tecnosocialismo.com"],
  ["PR", "Propaganda", "https://propaganda.tecnosocialismo.com"],
  ["B", "Biblioteca", "https://biblioteca.tecnosocialismo.com"],
  ["P", "Militant", "https://militant.tecnosocialismo.com"],
  ["AC", "Account", "https://login.tecnosocialismo.com"],
] as const;

const emptyMetrics: Metrics = {
  published: 0,
  impressions: 0,
  interactions: 0,
  shares: 0,
  clicks: 0,
  activeEvents: 0,
  connectedChannels: 0,
};
const seedPublic: PublicData = {
  metrics: {
    published: 3,
    impressions: 40100,
    interactions: 2930,
    shares: 868,
    clicks: 1552,
    activeEvents: 1,
    connectedChannels: 0,
  },
  territories: [
    { name: "Rete digitale", reach: 74, trend: "+12%" },
    { name: "Comunità locali", reach: 49, trend: "+8%" },
    { name: "Luoghi di lavoro e studio", reach: 34, trend: "+5%" },
  ],
  content: [
    {
      id: "seed-1",
      format: "card",
      contentType: "political",
      title: "La tecnologia deve liberare tempo, non consumarlo.",
      body: "Automazione e capacità scientifica possono ridurre il lavoro necessario e ampliare ciò che scegliamo di fare insieme.",
      callToAction: "Condividi l’idea",
      politicalDisclosure: true,
      channels: ["Social", "Telegram"],
      scheduledAt: "2026-08-03T10:00:00.000Z",
      metrics: {
        impressions: 18400,
        interactions: 1260,
        shares: 388,
        clicks: 640,
      },
      createdAt: "2026-08-03T10:00:00.000Z",
    },
    {
      id: "seed-2",
      format: "post",
      contentType: "editorial",
      title: "Cosa significa organizzare i bisogni reali?",
      body: "Un dato utile non è quello che sorveglia: è quello che permette a una comunità di capire cosa manca e come produrlo.",
      callToAction: "Leggi il manifesto",
      politicalDisclosure: true,
      channels: ["Social"],
      scheduledAt: "2026-08-02T10:00:00.000Z",
      metrics: {
        impressions: 9600,
        interactions: 740,
        shares: 206,
        clicks: 410,
      },
      createdAt: "2026-08-02T10:00:00.000Z",
    },
    {
      id: "seed-3",
      format: "card",
      contentType: "community",
      title: "Una rete cresce quando le persone possono usarla davvero.",
      body: "Portali aperti, strumenti comuni, formazione accessibile e organizzazione territoriale.",
      callToAction: "Scopri i portali",
      politicalDisclosure: true,
      channels: ["Instagram", "Messaggi"],
      scheduledAt: "2026-08-01T10:00:00.000Z",
      metrics: {
        impressions: 12100,
        interactions: 930,
        shares: 274,
        clicks: 502,
      },
      createdAt: "2026-08-01T10:00:00.000Z",
    },
  ],
  events: [
    {
      id: "event-1",
      socialEventId: null,
      title: "Assemblea aperta: tecnologia e bisogni",
      description:
        "Incontro pubblico con laboratorio sui servizi digitali comuni.",
      propagandaComponent:
        "Presentazione del progetto e distribuzione delle card informative.",
      location: "Spazio di quartiere · Cagliari",
      startsAt: "2026-08-10T17:30:00.000Z",
      channels: ["Social", "Telegram"],
    },
  ],
};

export function PropagandaApp({ access }: { access: Access }) {
  const [publicData, setPublicData] = useState(seedPublic),
    [publicView, setPublicView] = useState<PublicView>("home"),
    [control, setControl] = useState(false);
  const [controlView, setControlView] = useState<ControlView>("overview"),
    [dashboard, setDashboard] = useState<Dashboard | null>(null),
    [loading, setLoading] = useState(false);
  const [modal, setModal] = useState<Modal>(null),
    [notice, setNotice] = useState(""),
    [suiteOpen, setSuiteOpen] = useState(false),
    [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    fetch("/api/propaganda/public", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: PublicData | null) => data && setPublicData(data))
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!control || access.state !== "authorized" || dashboard) return;
    void loadDashboard();
  }, [control, access.state, dashboard]);
  async function loadDashboard() {
    setLoading(true);
    const data = await api<Dashboard>("dashboard").catch(() => null);
    if (data) setDashboard(data);
    setLoading(false);
  }
  async function action(payload: Record<string, unknown>) {
    const result = await api<{ message: string }>("actions", {
      method: "POST",
      body: JSON.stringify(payload),
    }).catch((error: Error) => {
      toast(error.message);
      return null;
    });
    if (result) {
      toast(result.message);
      await loadDashboard();
      return true;
    }
    return false;
  }
  function toast(value: string) {
    setNotice(value);
    window.setTimeout(() => setNotice(""), 3600);
  }
  function openControl() {
    if (access.state === "authorized") {
      setControl(true);
      return;
    }
    location.assign(
      access.state === "unauthenticated"
        ? loginUrl
        : "https://militant.tecnosocialismo.com",
    );
  }
  if (control && access.state === "authorized")
    return (
      <ControlRoom
        access={access}
        view={controlView}
        setView={setControlView}
        dashboard={dashboard}
        loading={loading}
        modal={modal}
        setModal={setModal}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onExit={() => setControl(false)}
        action={action}
        refresh={loadDashboard}
        notice={notice}
      />
    );
  return (
    <div className="public-shell">
      <header className="public-topbar">
        <Brand />
        <nav>
          <button
            className={publicView === "contenuti" ? "active" : ""}
            onClick={() => goPublic("contenuti")}
          >
            Contenuti
          </button>
          <button
            className={publicView === "impatto" ? "active" : ""}
            onClick={() => goPublic("impatto")}
          >
            Diffusione
          </button>
          <button
            className={publicView === "attivita" ? "active" : ""}
            onClick={() => goPublic("attivita")}
          >
            Attività
          </button>
        </nav>
        <div className="public-actions">
          <Suite open={suiteOpen} setOpen={setSuiteOpen} />
          <button className="control-access" onClick={openControl}>
            {access.state === "authorized"
              ? "Cabina interna"
              : "Accesso militanti"}
            <span>↗</span>
          </button>
        </div>
      </header>
      <main>
        <section className="public-hero" id="home">
          <div className="hero-copy">
            <p>
              <i /> COMUNICAZIONE POLITICA ORGANIZZATA
            </p>
            <h1>
              Le idee circolano
              <br />
              quando diventano
              <br />
              <em>condivisibili.</em>
            </h1>
            <span>
              Contenuti, campagne ed eventi per rendere comprensibile il
              progetto e trasformare l’attenzione in partecipazione.
            </span>
            <div>
              <button onClick={() => goPublic("contenuti")}>
                Esplora i contenuti <b>→</b>
              </button>
              <button className="ghost" onClick={() => goPublic("impatto")}>
                Vedi la diffusione
              </button>
            </div>
            <small>
              CONTENUTI POLITICI DICHIARATI · DATI AGGREGATI · RETE APERTA
            </small>
          </div>
          <ReachVisual metrics={publicData.metrics} />
        </section>
        <section className="signal-strip">
          <span>STATO DELLA RETE</span>
          <div>
            <b>{compact(publicData.metrics.impressions)}</b>
            <small>visualizzazioni</small>
          </div>
          <div>
            <b>{compact(publicData.metrics.interactions)}</b>
            <small>interazioni</small>
          </div>
          <div>
            <b>{compact(publicData.metrics.shares)}</b>
            <small>condivisioni</small>
          </div>
          <div>
            <b>{publicData.metrics.activeEvents}</b>
            <small>attività pubbliche</small>
          </div>
          <i>DATI AGGREGATI</i>
        </section>
        <section className="public-section content-section" id="contenuti">
          <SectionTitle
            eyebrow="PRONTI DA CONDIVIDERE"
            title="Un’idea, nel formato giusto."
            copy="Card e post pubblici per spiegare il progetto con parole concrete. Ogni contenuto politico mostra chiaramente la propria origine."
          />
          <div className="share-grid">
            {publicData.content.slice(0, 6).map((item, index) => (
              <ShareCard
                item={item}
                index={index}
                onShare={() => share(item, toast)}
                key={item.id}
              />
            ))}
          </div>
        </section>
        <section className="impact-section" id="impatto">
          <SectionTitle
            eyebrow="PENETRAZIONE DELLA RETE"
            title="Dove arrivano i contenuti."
            copy="Una lettura aggregata dell’attenzione e della partecipazione, senza profilazione politica individuale."
          />
          <div className="impact-layout">
            <div className="territory-map">
              <div className="map-grid" />
              <span className="pulse p1" />
              <span className="pulse p2" />
              <span className="pulse p3" />
              <span className="pulse p4" />
              <strong>
                RETE
                <br />
                IN ESPANSIONE
              </strong>
            </div>
            <div className="territory-list">
              {publicData.territories.map((item, index) => (
                <article key={item.name}>
                  <span>0{index + 1}</span>
                  <div>
                    <b>{item.name}</b>
                    <small>copertura relativa</small>
                    <i>
                      <em style={{ width: `${item.reach}%` }} />
                    </i>
                  </div>
                  <strong>
                    {item.reach}% <small>{item.trend}</small>
                  </strong>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="public-section activity-section" id="attivita">
          <SectionTitle
            eyebrow="DAL DIGITALE AI LUOGHI"
            title="La propaganda è anche presenza."
            copy="Assemblee, laboratori, banchetti e momenti pubblici possono entrare nel calendario Social e nel piano di diffusione."
          />
          <div className="event-grid">
            {publicData.events.map((event, index) => (
              <EventCard item={event} index={index} key={event.id} />
            ))}
            <article className="join-card">
              <span>＋</span>
              <p>HAI ORGANIZZATO UN’ATTIVITÀ?</p>
              <h3>Registrala su Militant.</h3>
              <small>
                Le attività verificate generano punti militanza e alimentano il
                quadro comune.
              </small>
              <button onClick={openControl}>Apri la cabina →</button>
            </article>
          </div>
        </section>
        <section className="transparency">
          <div>
            <p>TRASPARENZA DELLA COMUNICAZIONE</p>
            <h2>
              Organizzare la diffusione
              <br />
              senza nascondere <em>chi parla.</em>
            </h2>
          </div>
          <div>
            <p>
              I publisher automatici operano soltanto su pagine, canali e gruppi
              autorizzati. La scaletta può alternare contenuti politici,
              editoriali e di comunità; i contenuti politici mantengono
              attribuzione e tracciabilità.
            </p>
            <a href="https://tecnosocialismo.com">Leggi il manifesto →</a>
          </div>
        </section>
      </main>
      <footer className="public-footer">
        <Brand />
        <p>
          PROPAGANDA · TECNOSOCIALISMO
          <br />
          <small>COMUNICAZIONE PUBBLICA · VERSIONE ALFA</small>
        </p>
        <nav>
          <a href="#contenuti">Contenuti</a>
          <a href="#impatto">Diffusione</a>
          <a href="#attivita">Attività</a>
        </nav>
      </footer>
      {notice && <Toast text={notice} />}
    </div>
  );
  function goPublic(next: PublicView) {
    setPublicView(next);
    document
      .getElementById(next === "home" ? "home" : next)
      ?.scrollIntoView({ behavior: "smooth" });
  }
}

function ControlRoom({
  access,
  view,
  setView,
  dashboard,
  loading,
  modal,
  setModal,
  mobileOpen,
  setMobileOpen,
  onExit,
  action,
  refresh,
  notice,
}: {
  access: Extract<Access, { state: "authorized" }>;
  view: ControlView;
  setView: (v: ControlView) => void;
  dashboard: Dashboard | null;
  loading: boolean;
  modal: Modal;
  setModal: (v: Modal) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  onExit: () => void;
  action: (p: Record<string, unknown>) => Promise<boolean>;
  refresh: () => Promise<void>;
  notice: string;
}) {
  const actor = dashboard?.actor ?? access.actor,
    canCoordinate = actor.propagandaPermissions.includes("content:review"),
    canCreateContent = actor.propagandaPermissions.some((item) =>
      item.startsWith("content:create"),
    ),
    canCreateEvent = actor.propagandaPermissions.includes("events:create"),
    canManagePublishers =
      actor.propagandaPermissions.includes("publishers:manage");
  const navigation: [ControlView, string, string][] = [
    ["overview", "Quadro generale", "⌾"],
    ["content", "Contenuti", "▤"],
    ["calendar", "Scaletta", "◫"],
    ["publishers", "Publisher automatici", "⌁"],
    ["events", "Eventi e territorio", "⌖"],
    ["analytics", "Diffusione", "↗"],
    ["militancy", "Punti militanza", "✦"],
  ];
  return (
    <div className="control-shell">
      <header className="control-topbar">
        <button
          className="mobile-trigger"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          ☰
        </button>
        <Brand />
        <div className="product-name">
          <i>PR</i>
          <span>
            PROPAGANDA<small>CABINA DI COMUNICAZIONE</small>
          </span>
        </div>
        <div className="control-spacer" />
        <span className="live-state">
          <i /> SISTEMA ATTIVO
        </span>
        <Suite />
        <button className="actor" onClick={onExit}>
          <i>{initials(actor.name)}</i>
          <span>
            <b>{actor.name}</b>
            <small>
              Livello {actor.level} · {actor.points} punti
            </small>
          </span>
        </button>
      </header>
      <aside className={mobileOpen ? "control-rail open" : "control-rail"}>
        <p>CONTROLLO</p>
        <nav>
          {navigation.map(([id, label, mark]) => (
            <button
              className={view === id ? "active" : ""}
              onClick={() => {
                setView(id);
                setMobileOpen(false);
              }}
              key={id}
            >
              <i>{mark}</i>
              <span>{label}</span>
              {id === "content" &&
              dashboard?.content.filter((x) => x.status === "review").length ? (
                <b>
                  {
                    dashboard.content.filter((x) => x.status === "review")
                      .length
                  }
                </b>
              ) : null}
            </button>
          ))}
        </nav>
        <section>
          <p>AZIONI RAPIDE</p>
          {canCreateContent && (
            <button onClick={() => setModal("content")}>
              <i>＋</i>
              <span>Nuovo contenuto</span>
            </button>
          )}
          {canCreateEvent && (
            <button onClick={() => setModal("event")}>
              <i>＋</i>
              <span>Registra evento</span>
            </button>
          )}
          <button onClick={() => setModal("activity")}>
            <i>＋</i>
            <span>Segnala attività</span>
          </button>
          {canManagePublishers && (
            <button onClick={() => setModal("publisher")}>
              <i>＋</i>
              <span>Collega publisher</span>
            </button>
          )}
        </section>
        <footer>
          <span>PROGRESSIONE</span>
          <b>{actor.propagandaProfile.label}</b>
          <small>
            Militant livello {actor.level} · scelta{" "}
            {actor.propagandaProfile.depth}%
          </small>
        </footer>
      </aside>
      {mobileOpen && (
        <button className="rail-scrim" onClick={() => setMobileOpen(false)} />
      )}
      <main className="control-main">
        {view === "overview" && (
          <Overview
            data={dashboard}
            loading={loading}
            actor={actor}
            canCreateContent={canCreateContent}
            setView={setView}
            setModal={setModal}
          />
        )}{" "}
        {view === "content" && (
          <ContentView
            items={dashboard?.content ?? []}
            campaigns={dashboard?.campaigns ?? []}
            loading={loading}
            canCreate={canCreateContent}
            canCoordinate={canCoordinate}
            action={action}
            setModal={setModal}
          />
        )}{" "}
        {view === "calendar" && (
          <CalendarView
            items={dashboard?.content ?? []}
            events={dashboard?.events ?? []}
            canSchedule={actor.level >= 4}
            setModal={setModal}
          />
        )}{" "}
        {view === "publishers" && (
          <PublishersView
            items={dashboard?.channels ?? []}
            canCoordinate={canManagePublishers}
            setModal={setModal}
          />
        )}{" "}
        {view === "events" && (
          <EventsView
            items={dashboard?.events ?? []}
            canCreate={canCreateEvent}
            canCoordinate={canCoordinate}
            action={action}
            setModal={setModal}
          />
        )}{" "}
        {view === "analytics" && <AnalyticsView data={dashboard} />}{" "}
        {view === "militancy" && (
          <MilitancyView
            items={dashboard?.activities ?? []}
            actorId={actor.id}
            canCoordinate={actor.propagandaPermissions.includes(
              "activity:verify",
            )}
            action={action}
            setModal={setModal}
          />
        )}
      </main>
      {modal && (
        <ActionModal
          type={modal}
          campaigns={dashboard?.campaigns ?? []}
          templates={dashboard?.guidedTemplates ?? []}
          actorLevel={actor.level}
          onClose={() => setModal(null)}
          onSubmit={async (payload) => {
            if (await action(payload)) {
              setModal(null);
              await refresh();
            }
          }}
        />
      )}{" "}
      {notice && <Toast text={notice} />}
    </div>
  );
}

function Overview({
  data,
  loading,
  actor,
  canCreateContent,
  setView,
  setModal,
}: {
  data: Dashboard | null;
  loading: boolean;
  actor: Extract<Access, { state: "authorized" }>["actor"];
  canCreateContent: boolean;
  setView: (v: ControlView) => void;
  setModal: (v: Modal) => void;
}) {
  const next =
      data?.content
        .filter((x) => ["scheduled", "approved"].includes(x.status ?? ""))
        .slice(0, 5) ?? [],
    pending =
      data?.activities.filter((x) => x.status === "pending").length ?? 0;
  return (
    <>
      <ControlHead
        eyebrow="QUADRO GENERALE"
        title="La comunicazione, adesso."
        copy={`${actor.propagandaProfile.label} · ${actor.propagandaProfile.description}`}
        action={
          canCreateContent ? (
            <button onClick={() => setModal("content")}>
              ＋ Nuovo contenuto
            </button>
          ) : (
            <a
              className="level-link"
              href="https://militant.tecnosocialismo.com"
            >
              Avanza su Militant →
            </a>
          )
        }
      />
      <section className="level-access-band">
        <div>
          <span>PROFONDITÀ DI SCELTA</span>
          <strong>{actor.propagandaProfile.depth}%</strong>
          <i>
            <b style={{ width: `${actor.propagandaProfile.depth}%` }} />
          </i>
        </div>
        <p>{actor.propagandaProfile.capabilities.join(" · ")}</p>
      </section>
      <MetricGrid metrics={data?.metrics ?? emptyMetrics} loading={loading} />
      <div className="control-grid">
        <section className="panel schedule-panel">
          <header>
            <div>
              <span>PROSSIME USCITE</span>
              <h2>Scaletta attiva</h2>
            </div>
            <button onClick={() => setView("calendar")}>Calendario →</button>
          </header>
          {next.length ? (
            next.map((item) => <ContentRow item={item} key={item.id} />)
          ) : (
            <Empty text="La scaletta è vuota. Programma il primo contenuto." />
          )}
        </section>
        <section className="panel mix-panel">
          <header>
            <span>MIX EDITORIALE</span>
            <h2>Non tutto deve essere propaganda.</h2>
          </header>
          <MixBar political={40} editorial={40} community={20} />
          <div>
            <p>
              <i className="political" />
              Politico <b>40%</b>
            </p>
            <p>
              <i className="editorial" />
              Tematico/editoriale <b>40%</b>
            </p>
            <p>
              <i className="community" />
              Comunità <b>20%</b>
            </p>
          </div>
          <small>Il mix si configura per ogni pagina o gruppo.</small>
        </section>
        <section className="panel points-panel">
          <span>IL TUO PROFILO</span>
          <div>
            <i>
              LV
              <br />
              <b>{actor.level}</b>
            </i>
            <section>
              <small>PUNTI MILITANZA</small>
              <strong>{actor.points}</strong>
              <em>
                <b style={{ width: `${actor.propagandaProfile.depth}%` }} />
              </em>
              <p>{actor.propagandaProfile.label}</p>
            </section>
          </div>
          <button onClick={() => setView("militancy")}>
            {pending
              ? `${pending} attività da verificare`
              : `Registra un’attività`}{" "}
            →
          </button>
        </section>
      </div>
    </>
  );
}

function ContentView({
  items,
  campaigns,
  loading,
  canCreate,
  canCoordinate,
  action,
  setModal,
}: {
  items: Content[];
  campaigns: Campaign[];
  loading: boolean;
  canCreate: boolean;
  canCoordinate: boolean;
  action: (p: Record<string, unknown>) => Promise<boolean>;
  setModal: (v: Modal) => void;
}) {
  const [filter, setFilter] = useState("all"),
    [query, setQuery] = useState("");
  const visible = items.filter(
    (x) =>
      (filter === "all" || x.status === filter) &&
      [x.title, x.body, x.authorName ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <ControlHead
        eyebrow="REDAZIONE"
        title="Contenuti e approvazioni"
        copy="Crea, revisiona e distribuisci contenuti politici, tematici e di comunità."
        action={
          canCreate ? (
            <button onClick={() => setModal("content")}>
              ＋ Nuovo contenuto
            </button>
          ) : (
            <a
              className="level-link"
              href="https://militant.tecnosocialismo.com"
            >
              Sblocca la creazione →
            </a>
          )
        }
      />
      <div className="toolbar">
        <label>
          ⌕
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca nella redazione"
          />
        </label>
        {["all", "draft", "review", "approved", "scheduled", "published"].map(
          (x) => (
            <button
              className={filter === x ? "active" : ""}
              onClick={() => setFilter(x)}
              key={x}
            >
              {statusLabel(x)}{" "}
              {x !== "all" && (
                <i>{items.filter((y) => y.status === x).length}</i>
              )}
            </button>
          ),
        )}
      </div>
      <section className="content-table">
        <header>
          <span>CONTENUTO</span>
          <span>TIPO</span>
          <span>CAMPAGNA</span>
          <span>USCITA</span>
          <span>STATO</span>
          <span />
        </header>
        {loading ? (
          <div className="skeleton-row" />
        ) : (
          visible.map((item) => (
            <article key={item.id}>
              <div>
                <i>{formatMark(item.format)}</i>
                <span>
                  <b>{item.title}</b>
                  <small>
                    {item.authorName ?? "Redazione"} ·{" "}
                    {item.channels.join(" · ") || "Canali da scegliere"}
                  </small>
                </span>
              </div>
              <span className={`type ${item.contentType}`}>
                {typeLabel(item.contentType)}
              </span>
              <span>
                {campaigns.find((x) => x.id === item.campaignId)?.title ?? "—"}
              </span>
              <time>
                {item.scheduledAt
                  ? shortDate(item.scheduledAt)
                  : "Da pianificare"}
              </time>
              <span className={`status ${item.status}`}>
                {statusLabel(item.status ?? "draft")}
              </span>
              <div>
                {canCoordinate && item.status === "review" && (
                  <button
                    onClick={() =>
                      void action({
                        action: "update-content",
                        id: item.id,
                        status: "approved",
                      })
                    }
                  >
                    Approva
                  </button>
                )}
                {canCoordinate && item.status === "approved" && (
                  <button
                    onClick={() =>
                      void action({
                        action: "update-content",
                        id: item.id,
                        status: "published",
                      })
                    }
                  >
                    Pubblica
                  </button>
                )}
              </div>
            </article>
          ))
        )}
        {!loading && !visible.length && (
          <Empty text="Nessun contenuto in questa vista." />
        )}
      </section>
    </>
  );
}

function CalendarView({
  items,
  events,
  canSchedule,
  setModal,
}: {
  items: Content[];
  events: EventItem[];
  canSchedule: boolean;
  setModal: (v: Modal) => void;
}) {
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
  return (
    <>
      <ControlHead
        eyebrow="PIANIFICAZIONE"
        title="Scaletta editoriale"
        copy="La sequenza completa di contenuti ed eventi, su tutti i canali autorizzati."
        action={canSchedule ? (
          <button onClick={() => setModal("content")}>＋ Programma</button>
        ) : undefined}
      />
      <section className="calendar">
        <header>
          {days.slice(0, 7).map((d) => (
            <div key={d.toISOString()}>
              <span>{d.toLocaleDateString("it-IT", { weekday: "short" })}</span>
              <b>{d.getDate()}</b>
            </div>
          ))}
        </header>
        <div>
          {days.slice(0, 7).map((d, index) => (
            <section
              className={index === 0 ? "today" : ""}
              key={d.toISOString()}
            >
              <small>{index === 0 ? "OGGI" : ""}</small>
              {items
                .filter(
                  (x) => x.scheduledAt && sameDay(new Date(x.scheduledAt), d),
                )
                .map((x) => (
                  <article className={x.contentType} key={x.id}>
                    <i>{formatMark(x.format)}</i>
                    <b>{x.title}</b>
                    <span>{x.channels[0] ?? "Canale"}</span>
                  </article>
                ))}
              {events
                .filter((x) => x.startsAt && sameDay(new Date(x.startsAt), d))
                .map((x) => (
                  <article className="event" key={x.id}>
                    <i>EV</i>
                    <b>{x.title}</b>
                    <span>{x.location}</span>
                  </article>
                ))}
            </section>
          ))}
        </div>
      </section>
    </>
  );
}

function PublishersView({
  items,
  canCoordinate,
  setModal,
}: {
  items: Channel[];
  canCoordinate: boolean;
  setModal: (v: Modal) => void;
}) {
  return (
    <>
      <ControlHead
        eyebrow="DISTRIBUZIONE AUTORIZZATA"
        title="Publisher automatici"
        copy="Pagine, canali e gruppi collegati tramite autorizzazione del proprietario, con scaletta e mix editoriale configurabili."
        action={
          canCoordinate ? (
            <button onClick={() => setModal("publisher")}>
              ＋ Collega publisher
            </button>
          ) : undefined
        }
      />
      <div className="publisher-notice">
        <i>i</i>
        <p>
          <b>Automazione controllata</b>
          <span>
            I publisher pubblicano soltanto su spazi autorizzati, rispettano
            cadenza e limiti della piattaforma e conservano il registro di ogni
            uscita.
          </span>
        </p>
      </div>
      <section className="publisher-grid">
        {items.map((item) => (
          <article key={item.id}>
            <header>
              <i>{platformMark(item.platform)}</i>
              <span>
                <b>{item.name}</b>
                <small>
                  {item.platform} ·{" "}
                  {item.externalHandle || "handle da configurare"}
                </small>
              </span>
              <em className={item.status}>{item.status}</em>
            </header>
            <div>
              <span>CADENZA</span>
              <b>{item.cadence || "Manuale"}</b>
            </div>
            <MixBar {...item.editorialMix} />
            <footer>
              <span className={item.autoGeneration ? "on" : "off"}>
                <i />
                Autogenerazione {item.autoGeneration ? "attiva" : "spenta"}
              </span>
              <button>Gestisci →</button>
            </footer>
          </article>
        ))}
        {!items.length && canCoordinate && (
          <button
            className="new-publisher"
            onClick={() => setModal("publisher")}
          >
            <i>＋</i>
            <b>Collega la prima pagina o gruppo</b>
            <span>OAuth, pubblicazione manuale o feed opt-in</span>
          </button>
        )}
      </section>
    </>
  );
}

function EventsView({
  items,
  canCreate,
  canCoordinate,
  action,
  setModal,
}: {
  items: EventItem[];
  canCreate: boolean;
  canCoordinate: boolean;
  action: (p: Record<string, unknown>) => Promise<boolean>;
  setModal: (v: Modal) => void;
}) {
  return (
    <>
      <ControlHead
        eyebrow="TERRITORIO + SOCIAL"
        title="Eventi e attività reali"
        copy="Un evento può contenere una componente di propaganda e venire distribuito dai publisher dedicati agli eventi."
        action={canCreate ? (
          <button onClick={() => setModal("event")}>＋ Registra evento</button>
        ) : undefined}
      />
      <section className="event-list">
        {items.map((item) => (
          <article key={item.id}>
            <time>
              <b>{item.startsAt ? new Date(item.startsAt).getDate() : "—"}</b>
              <span>
                {item.startsAt
                  ? new Date(item.startsAt)
                      .toLocaleDateString("it-IT", { month: "short" })
                      .toUpperCase()
                  : ""}
              </span>
            </time>
            <div>
              <span className={`status ${item.status}`}>
                {statusLabel(item.status ?? "draft")}
              </span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <small>
                ⌖ {item.location || "Luogo da definire"} ·{" "}
                {item.channels.join(" · ") || "Nessun canale"}
              </small>
            </div>
            <aside>
              <span>COMPONENTE DI PROPAGANDA</span>
              <p>{item.propagandaComponent || "Da definire"}</p>
              {item.socialEventId && (
                <a
                  href={`https://social.tecnosocialismo.com/eventi/${item.socialEventId}`}
                >
                  Apri su Social ↗
                </a>
              )}
              {canCoordinate && item.status === "draft" && (
                <button
                  onClick={() =>
                    void action({
                      action: "update-event",
                      id: item.id,
                      status: "approved",
                    })
                  }
                >
                  Approva evento
                </button>
              )}
            </aside>
          </article>
        ))}
        {!items.length && <Empty text="Nessun evento registrato." />}
      </section>
    </>
  );
}

function AnalyticsView({ data }: { data: Dashboard | null }) {
  const metrics = data?.metrics ?? emptyMetrics,
    items = data?.content ?? [];
  return (
    <>
      <ControlHead
        eyebrow="RISPOSTA DELLA RETE"
        title="Diffusione e coinvolgimento"
        copy="Metriche aggregate per contenuto e canale, utili a capire cosa viene compreso, condiviso e trasformato in partecipazione."
      />
      <MetricGrid metrics={metrics} />
      <div className="analytics-grid">
        <section className="panel chart-panel">
          <header>
            <span>INTERAZIONI · ULTIMI 30 GIORNI</span>
            <b>+18,4%</b>
          </header>
          <div className="bars">
            {[28, 44, 36, 62, 54, 78, 71, 88, 66, 92, 84, 96].map((v, i) => (
              <i style={{ height: `${v}%` }} key={i} />
            ))}
          </div>
          <footer>
            <span>4 LUG</span>
            <span>OGGI</span>
          </footer>
        </section>
        <section className="panel ranking">
          <header>
            <span>CONTENUTI PIÙ EFFICACI</span>
            <h2>Per interazioni</h2>
          </header>
          {[...items]
            .sort(
              (a, b) =>
                (b.metrics.interactions ?? 0) - (a.metrics.interactions ?? 0),
            )
            .slice(0, 6)
            .map((item, index) => (
              <article key={item.id}>
                <i>0{index + 1}</i>
                <span>
                  <b>{item.title}</b>
                  <small>{typeLabel(item.contentType)}</small>
                </span>
                <strong>{compact(item.metrics.interactions ?? 0)}</strong>
              </article>
            ))}
          {!items.length && (
            <Empty text="Le metriche compariranno dopo le prime pubblicazioni." />
          )}
        </section>
      </div>
    </>
  );
}

function MilitancyView({
  items,
  actorId,
  canCoordinate,
  action,
  setModal,
}: {
  items: Activity[];
  actorId: string;
  canCoordinate: boolean;
  action: (p: Record<string, unknown>) => Promise<boolean>;
  setModal: (v: Modal) => void;
}) {
  const own = items.filter((x) => x.actorId === actorId),
    earned = own
      .filter((x) => x.status === "verified")
      .reduce((s, x) => s + x.points, 0);
  return (
    <>
      <ControlHead
        eyebrow="INTEGRAZIONE MILITANT"
        title="Attività e punti militanza"
        copy="Produzione, diffusione ed eventi generano punti dopo una verifica, lasciando una traccia leggibile del contributo."
        action={
          <button onClick={() => setModal("activity")}>
            ＋ Registra attività
          </button>
        }
      />
      <section className="points-summary">
        <div>
          <span>PUNTI VERIFICATI</span>
          <strong>{earned}</strong>
          <small>da attività di propaganda</small>
        </div>
        <div>
          <span>IN VERIFICA</span>
          <strong>{own.filter((x) => x.status === "pending").length}</strong>
          <small>attività inviate</small>
        </div>
        <div>
          <span>RETE COMPLESSIVA</span>
          <strong>{items.filter((x) => x.status === "verified").length}</strong>
          <small>contributi verificati</small>
        </div>
      </section>
      <section className="activity-table">
        <header>
          <span>ATTIVITÀ</span>
          <span>PERSONA</span>
          <span>DATA</span>
          <span>PUNTI</span>
          <span>STATO</span>
          <span />
        </header>
        {items.map((item) => (
          <article key={item.id}>
            <div>
              <i>{activityMark(item.kind)}</i>
              <span>
                <b>{item.title}</b>
                <small>
                  {item.kind} · {item.evidence || "nessun allegato"}
                </small>
              </span>
            </div>
            <span>{item.actorName}</span>
            <time>{item.createdAt ? shortDate(item.createdAt) : "—"}</time>
            <strong>+{item.points}</strong>
            <span className={`status ${item.status}`}>
              {statusLabel(item.status)}
            </span>
            <div>
              {canCoordinate && item.status === "pending" && (
                <>
                  <button
                    onClick={() =>
                      void action({
                        action: "verify-activity",
                        id: item.id,
                        approved: true,
                      })
                    }
                  >
                    Verifica
                  </button>
                  <button
                    className="reject"
                    onClick={() =>
                      void action({
                        action: "verify-activity",
                        id: item.id,
                        approved: false,
                      })
                    }
                  >
                    ×
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
        {!items.length && <Empty text="Nessuna attività registrata." />}
      </section>
    </>
  );
}

function ActionModal({
  type,
  campaigns,
  templates,
  actorLevel,
  onClose,
  onSubmit,
}: {
  type: Exclude<Modal, null>;
  campaigns: Campaign[];
  templates: GuidedTemplate[];
  actorLevel: number;
  onClose: () => void;
  onSubmit: (p: Record<string, unknown>) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const form = new FormData(event.currentTarget),
      values = Object.fromEntries(form.entries()) as Record<string, unknown>;
    if (type === "publisher")
      values.editorialMix = {
        political: Number(form.get("political")),
        editorial: Number(form.get("editorial")),
      };
    values.autoGeneration = form.get("autoGeneration") === "on";
    const action = {
      content: "create-content",
      campaign: "create-campaign",
      publisher: "create-channel",
      event: "create-event",
      activity: "log-activity",
    }[type];
    await onSubmit({ ...values, action });
    setBusy(false);
  }
  const titles = {
    content: ["NUOVA USCITA", "Crea un contenuto"],
    campaign: ["PIANO STRATEGICO", "Nuova campagna"],
    publisher: ["DISTRIBUZIONE AUTORIZZATA", "Collega un publisher"],
    event: ["SOCIAL + TERRITORIO", "Registra un evento"],
    activity: ["PUNTI MILITANZA", "Segnala un’attività"],
  }[type];
  return (
    <div
      className="modal-scrim"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section className="action-modal">
        <header>
          <div>
            <span>{titles[0]}</span>
            <h2>{titles[1]}</h2>
          </div>
          <button onClick={onClose}>×</button>
        </header>
        <form onSubmit={submit}>
          {type === "content" && (
            <>
              {actorLevel < 4 ? (
                <label className="full">
                  Modello approvato
                  <select name="templateId" required autoFocus>
                    <option value="">Scegli un modello</option>
                    {templates.map((template) => (
                      <option value={template.id} key={template.id}>
                        {template.title}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className="full">
                  Titolo
                  <input name="title" required autoFocus />
                </label>
              )}
              <label>
                Formato
                <select name="format">
                  <option value="post">Post</option>
                  <option value="card">Card</option>
                  {actorLevel >= 3 && <option value="thread">Thread</option>}
                  {actorLevel >= 4 && <option value="video">Video</option>}
                  {actorLevel >= 4 && <option value="message">Messaggio</option>}
                </select>
              </label>
              {actorLevel >= 4 && <label>
                  Tipo editoriale
                  <select name="contentType">
                    <option value="political">Politico</option>
                    <option value="editorial">Tematico/editoriale</option>
                    <option value="community">Comunità</option>
                  </select>
                </label>}
              {actorLevel >= 4 && <label className="full">
                  Testo
                  <textarea name="body" rows={6} />
                </label>}
              {actorLevel >= 5 && <label>
                  Campagna
                  <select name="campaignId">
                    <option value="">Nessuna</option>
                    {campaigns.map((x) => (
                      <option value={x.id} key={x.id}>{x.title}</option>
                    ))}
                  </select>
                </label>}
              <label>
                {actorLevel === 2 ? "Canale" : "Canali"}
                <input
                  name="channels"
                  placeholder={actorLevel === 2 ? "Un solo canale" : "Instagram, Telegram, Social"}
                />
              </label>
              {actorLevel >= 4 && <label>
                  Programmazione
                  <input name="scheduledAt" type="datetime-local" />
                </label>}
              {actorLevel >= 3 && <label>
                Invito all’azione
                <input
                  name="callToAction"
                  placeholder="Scopri, partecipa, condividi…"
                />
              </label>}
              {actorLevel >= 4 && <label>
                Stato
                <select name="status">
                  <option value="draft">Bozza</option>
                  <option value="review">In revisione</option>
                </select>
              </label>}
              <p className="form-note full">
                Livello {actorLevel}: {actorLevel < 4 ? "il testo del modello non può essere modificato e la bozza passa automaticamente in revisione." : "puoi proporre testo originale e programmazione."} I contenuti politici mantengono sempre l’attribuzione al progetto.
              </p>
            </>
          )}
          {type === "campaign" && (
            <>
              <label className="full">
                Nome campagna
                <input name="title" required autoFocus />
              </label>
              <label className="full">
                Obiettivo
                <textarea name="objective" rows={4} />
              </label>
              <label>
                Pubblico e contesto
                <input name="audience" />
              </label>
              <label>
                Stato
                <select name="status">
                  <option value="draft">Bozza</option>
                  <option value="active">Attiva</option>
                </select>
              </label>
            </>
          )}
          {type === "publisher" && (
            <>
              <label className="full">
                Nome pagina, canale o gruppo
                <input name="name" required autoFocus />
              </label>
              <label>
                Piattaforma
                <select name="platform">
                  <option>Instagram</option>
                  <option>Facebook</option>
                  <option>TikTok</option>
                  <option>Telegram</option>
                  <option>YouTube</option>
                  <option>Mastodon</option>
                  <option>Social Tecnosocialismo</option>
                </select>
              </label>
              <label>
                Handle o URL
                <input name="externalHandle" placeholder="@pagina" />
              </label>
              <label>
                Connessione
                <select name="mode">
                  <option value="oauth">Account autorizzato (OAuth)</option>
                  <option value="manual">Pubblicazione assistita</option>
                  <option value="opt-in-feed">Feed per gruppi opt-in</option>
                </select>
              </label>
              <label>
                Cadenza
                <input
                  name="cadence"
                  placeholder="Es. 2 post al giorno, 18:30"
                />
              </label>
              <label>
                Quota politica %
                <input
                  name="political"
                  type="number"
                  min="0"
                  max="100"
                  defaultValue="40"
                />
              </label>
              <label>
                Quota tematica %
                <input
                  name="editorial"
                  type="number"
                  min="0"
                  max="100"
                  defaultValue="40"
                />
              </label>
              <label className="check full">
                <input name="autoGeneration" type="checkbox" />
                <span>
                  Consenti la generazione automatica delle bozze secondo la
                  scaletta
                </span>
              </label>
              <label className="full">
                Nota pubblica di attribuzione
                <textarea
                  name="transparencyNote"
                  placeholder="Pagina gestita da…"
                />
              </label>
            </>
          )}
          {type === "event" && (
            <>
              <label className="full">
                Titolo evento
                <input name="title" required autoFocus />
              </label>
              <label className="full">
                Descrizione
                <textarea name="description" rows={4} />
              </label>
              <label>
                Data e ora
                <input name="startsAt" type="datetime-local" required />
              </label>
              <label>
                Luogo
                <input name="location" />
              </label>
              <label>
                ID evento Social
                <input name="socialEventId" placeholder="Facoltativo" />
              </label>
              <label>
                Canali di diffusione
                <input name="channels" placeholder="Telegram, Instagram…" />
              </label>
              <label className="full">
                Componente di propaganda
                <textarea
                  name="propagandaComponent"
                  placeholder="Intervento, card, banchetto, presentazione…"
                />
              </label>
            </>
          )}
          {type === "activity" && (
            <>
              <label>
                Tipo
                <select name="kind">
                  <option value="share">
                    Condivisione verificabile · 3 pt
                  </option>
                  <option value="outreach">
                    Contatto o distribuzione · 8 pt
                  </option>
                  <option value="production">
                    Produzione contenuto · 12 pt
                  </option>
                  <option value="event">Attività reale · 20 pt</option>
                  <option value="report">Report dati · 5 pt</option>
                </select>
              </label>
              <label className="full">
                Attività svolta
                <input name="title" required autoFocus />
              </label>
              <label className="full">
                Evidenza o riferimento
                <textarea
                  name="evidence"
                  rows={4}
                  placeholder="Link, evento, materiale o breve resoconto"
                />
              </label>
              <p className="form-note full">
                I punti vengono assegnati dopo la verifica di un coordinatore.
              </p>
            </>
          )}
          <footer>
            <button type="button" className="secondary" onClick={onClose}>
              Annulla
            </button>
            <button disabled={busy}>
              {busy ? "Salvataggio…" : "Salva e continua →"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function ReachVisual({ metrics }: { metrics: Metrics }) {
  return (
    <div className="reach-visual" aria-hidden="true">
      <div className="orbit o1" />
      <div className="orbit o2" />
      <div className="orbit o3" />
      <div className="core">
        <i />
        <span>PROPAGANDA</span>
      </div>
      <div className="node n1">
        <i />
        CONTENUTI
      </div>
      <div className="node n2">
        <i />
        EVENTI
      </div>
      <div className="node n3">
        <i />
        RETE
      </div>
      <aside>
        <span>DIFFUSIONE AGGREGATA</span>
        <b>{compact(metrics.impressions)}</b>
        <small>persone raggiunte dai contenuti</small>
      </aside>
    </div>
  );
}
function ShareCard({
  item,
  index,
  onShare,
}: {
  item: Content;
  index: number;
  onShare: () => void;
}) {
  return (
    <article className={`share-card c${index % 3} ${item.contentType}`}>
      <div className="card-art">
        <header>
          <span>
            TECNO
            <br />
            SOCIALISMO
          </span>
          <i>0{index + 1}</i>
        </header>
        <p>
          {item.contentType === "political"
            ? "IDEA POLITICA"
            : item.contentType === "editorial"
              ? "APPROFONDIMENTO"
              : "DALLA RETE"}
        </p>
        <h3>{item.title}</h3>
        <div className="card-signal">
          <i />
          <i />
          <i />
        </div>
        <footer>PROPAGANDA.TECNOSOCIALISMO.COM</footer>
      </div>
      <section>
        <span>
          {item.politicalDisclosure
            ? "COMUNICAZIONE POLITICA DICHIARATA"
            : "CONTENUTO EDITORIALE"}
        </span>
        <p>{item.body}</p>
        <div>
          <small>
            {compact(item.metrics.interactions ?? 0)} interazioni ·{" "}
            {compact(item.metrics.shares ?? 0)} condivisioni
          </small>
          <button onClick={onShare}>Condividi ↗</button>
        </div>
      </section>
    </article>
  );
}
function EventCard({ item, index }: { item: EventItem; index: number }) {
  const date = item.startsAt ? new Date(item.startsAt) : null;
  return (
    <article className="event-card">
      <span>0{index + 1}</span>
      <time>
        <b>{date?.getDate() ?? "—"}</b>
        <small>
          {date?.toLocaleDateString("it-IT", { month: "short" }).toUpperCase()}
        </small>
      </time>
      <div>
        <p>ATTIVITÀ PUBBLICA</p>
        <h3>{item.title}</h3>
        <span>{item.description}</span>
        <small>⌖ {item.location}</small>
      </div>
      <a href="https://social.tecnosocialismo.com">Dettagli →</a>
    </article>
  );
}
function MetricGrid({
  metrics,
  loading,
}: {
  metrics: Metrics;
  loading?: boolean;
}) {
  return (
    <section className="metric-grid">
      {loading ? (
        [1, 2, 3, 4].map((x) => <div className="metric skeleton" key={x} />)
      ) : (
        <>
          <Metric
            label="Contenuti pubblicati"
            value={metrics.published}
            detail="nel catalogo pubblico"
          />
          <Metric
            label="Impression"
            value={compact(metrics.impressions)}
            detail={`${compact(metrics.interactions)} interazioni`}
          />
          <Metric
            label="Publisher connessi"
            value={metrics.connectedChannels}
            detail="pagine e gruppi autorizzati"
          />
          <Metric
            label="Eventi attivi"
            value={metrics.activeEvents}
            detail="nel piano di diffusione"
          />
        </>
      )}
    </section>
  );
}
function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail: string;
}) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>
        <i />
        {detail}
      </small>
    </div>
  );
}
function MixBar({
  political = 40,
  editorial = 40,
  community = 20,
}: {
  political?: number;
  editorial?: number;
  community?: number;
}) {
  return (
    <div className="mix-bar">
      <i className="political" style={{ width: `${political}%` }} />
      <i className="editorial" style={{ width: `${editorial}%` }} />
      <i className="community" style={{ width: `${community}%` }} />
    </div>
  );
}
function ContentRow({ item }: { item: Content }) {
  return (
    <article className="content-row">
      <i>{formatMark(item.format)}</i>
      <div>
        <b>{item.title}</b>
        <small>{item.channels.join(" · ") || "Canali da scegliere"}</small>
      </div>
      <time>
        {item.scheduledAt ? shortDate(item.scheduledAt) : "Da pianificare"}
      </time>
      <span className={`status ${item.status}`}>
        {statusLabel(item.status ?? "draft")}
      </span>
    </article>
  );
}
function SectionTitle({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <header className="section-title">
      <div>
        <span>{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      <p>{copy}</p>
    </header>
  );
}
function ControlHead({
  eyebrow,
  title,
  copy,
  action,
}: {
  eyebrow: string;
  title: string;
  copy: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="control-head">
      <div>
        <span>{eyebrow}</span>
        <h1>{title}</h1>
        <p>{copy}</p>
      </div>
      {action}
    </header>
  );
}
function Brand() {
  return (
    <a className="brand" href="https://tecnosocialismo.com">
      <i />
      <span>
        TECNO
        <br />
        SOCIALISMO
      </span>
    </a>
  );
}
function Suite({
  open,
  setOpen,
}: {
  open?: boolean;
  setOpen?: (v: boolean) => void;
}) {
  return (
    <details
      className="suite"
      open={open}
      onToggle={(e) => setOpen?.((e.currentTarget as HTMLDetailsElement).open)}
    >
      <summary>
        Servizi <span>＋</span>
      </summary>
      <div>
        <header>
          <b>ECOSISTEMA</b>
          <small>Un account · tutti i portali</small>
        </header>
        <section>
          {suite.map(([mark, label, url]) => (
            <a
              className={label === "Propaganda" ? "current" : ""}
              href={url}
              key={label}
            >
              <i>{mark}</i>
              <span>{label}</span>
              <b>↗</b>
            </a>
          ))}
        </section>
      </div>
    </details>
  );
}
function Toast({ text }: { text: string }) {
  return (
    <div className="toast">
      <i /> {text}
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return (
    <div className="empty">
      <i>◎</i>
      <span>{text}</span>
    </div>
  );
}
async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/propaganda/${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  const body = (await response.json().catch(() => ({}))) as T & {
    error?: string;
  };
  if (!response.ok) throw new Error(body.error || "Operazione non riuscita.");
  return body;
}
async function share(item: Content, toast: (v: string) => void) {
  const text = `${item.title}\n\n${item.body}\n\nhttps://propaganda.tecnosocialismo.com`;
  try {
    if (navigator.share) {
      await navigator.share({
        title: item.title,
        text,
        url: "https://propaganda.tecnosocialismo.com",
      });
      return;
    }
    await navigator.clipboard.writeText(text);
    toast("Testo copiato: ora puoi condividerlo.");
  } catch {}
}
function compact(value: number) {
  return new Intl.NumberFormat("it-IT", {
    notation: value >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}
function shortDate(value: string) {
  return new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((x) => x[0])
      .join("")
      .toUpperCase() || "?"
  );
}
function statusLabel(value: string) {
  return (
    (
      {
        all: "Tutti",
        draft: "Bozza",
        review: "In revisione",
        approved: "Approvato",
        scheduled: "Programmato",
        published: "Pubblicato",
        archived: "Archiviato",
        active: "Attiva",
        paused: "In pausa",
        completed: "Completato",
        cancelled: "Annullato",
        pending: "Da verificare",
        verified: "Verificata",
        rejected: "Respinta",
        connected: "Connesso",
      } as Record<string, string>
    )[value] ?? value
  );
}
function typeLabel(value: string) {
  return (
    (
      {
        political: "Politico",
        editorial: "Tematico",
        community: "Comunità",
      } as Record<string, string>
    )[value] ?? value
  );
}
function formatMark(value: string) {
  return (
    (
      {
        card: "CA",
        post: "PO",
        thread: "TH",
        video: "VI",
        message: "ME",
      } as Record<string, string>
    )[value] ?? "CO"
  );
}
function platformMark(value: string) {
  return value.slice(0, 2).toUpperCase();
}
function activityMark(value: string) {
  return (
    (
      {
        share: "SH",
        event: "EV",
        outreach: "OR",
        report: "RP",
        production: "PR",
      } as Record<string, string>
    )[value] ?? "AT"
  );
}
