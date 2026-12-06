/**
 * Content model for the club website.
 *
 * Every field marked optional may be left out. The site hides the related
 * part of the layout instead of showing an empty box.
 */

export type MatchStatus =
  | "scheduled"
  | "completed"
  | "postponed"
  | "cancelled"
  | "abandoned";

export type Opponent = {
  name: string;
  /** Two or three letters shown in the badge when no logo exists, e.g. "NF". */
  abbreviation?: string;
};

export type Extras = {
  byes?: number;
  legByes?: number;
  wides?: number;
  noBalls?: number;
  penalties?: number;
};

export type BattingEntry = {
  name: string;
  /** Official dismissal wording, e.g. "c Das b Malik" or "not out". */
  dismissal: string;
  runs: number;
  balls?: number;
  fours?: number;
  sixes?: number;
};

export type BowlingEntry = {
  name: string;
  /** Legal deliveries bowled. 24 legal balls in a six-ball over format = 4 overs. */
  legalBalls: number;
  maidens?: number;
  runs: number;
  wickets: number;
};

export type Innings = {
  /** Which side batted in this innings. */
  battingSide: "club" | "opponent";
  runs: number;
  wickets: number;
  /** Legal deliveries faced. Stored as a count so overs are always formatted correctly. */
  legalBalls: number;
  extras?: Extras;
  batting?: BattingEntry[];
  bowling?: BowlingEntry[];
};

export type Match = {
  /** URL segment, e.g. "2026-12-13-northfield-cc". Must be unique. */
  slug: string;
  opponent: Opponent;
  /** ISO 8601 date-time with the club's UTC offset, e.g. "2026-12-13T14:30:00+06:00". */
  startsAt: string;
  status: MatchStatus;
  /** e.g. "T20", "30 overs". */
  format?: string;
  /** e.g. "League match", "Friendly". */
  competition?: string;
  venue?: string;
  /** Short explanation shown with postponed, cancelled or abandoned matches. */
  statusNote?: string;
  /** Balls per over for this format. Defaults to 6. */
  ballsPerOver?: number;
  /** Optional preview or summary paragraphs. */
  summary?: string[];
  /** Official result wording, kept exactly as given, e.g. "Ayan Tech won by 6 runs". */
  result?: string;
  /** Innings in batting order. The scorecard shows only when this has entries. */
  innings?: Innings[];
  /** Slug of a news article with the match report. */
  reportSlug?: string;
};

export type PlayerRole = "Batter" | "Bowler" | "All-rounder" | "Wicketkeeper";

export type Photo = {
  /** Path under /public, e.g. "/players/rafi-ahmed.jpg". */
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Player = {
  slug: string;
  name: string;
  role: PlayerRole;
  jerseyNumber?: number;
  photo?: Photo;
  battingStyle?: string;
  bowlingStyle?: string;
  bio?: string[];
  /** Verified statistics only. Leave out anything the club has not confirmed. */
  stats?: { label: string; value: string }[];
  /** Optional heading for the statistics, e.g. "2026–27 season". */
  statsLabel?: string;
};

export type Article = {
  slug: string;
  title: string;
  /** Publication date, "YYYY-MM-DD". */
  date: string;
  summary: string;
  /** Optional label such as "Match report". */
  category?: string;
  body: string[];
  image?: Photo & { caption?: string };
};

export type Leader = { role: string; name: string };

/** The one person shown in the home page management card. */
export type OwnerProfile = {
  name: string;
  /** Defaults to "Team Owner & Manager". */
  title?: string;
  photo?: Photo;
};

/** One tile in the home page gallery. Leave photo out to show a branded placeholder. */
export type GalleryItem = {
  id: string;
  title: string;
  /** Short caption shown under the title. */
  caption?: string;
  /** "YYYY-MM-DD". */
  date?: string;
  photo?: Photo;
  /** Slug of a news article. The tile becomes a story link when set. */
  articleSlug?: string;
  /** "match" for match-day photos, "story" for club story photos. */
  kind?: "match" | "story";
};

/** A dated moment in the club's history. Verified facts only. */
export type HistoryEntry = {
  /** e.g. "2019" or "2024–25". */
  year: string;
  title: string;
  text?: string;
};

/** A tournament finish the club has confirmed. Never add unverified honours. */
export type TournamentResult = {
  season: string;
  tournament: string;
  /** Official finish, e.g. "Winners", "Runners-up", "Semi-finalists". */
  finish: string;
  note?: string;
};

export type TournamentStatus = "upcoming" | "ongoing" | "completed";

/** An upcoming or running tournament, managed from the admin dashboard. */
export type TournamentUpdate = {
  id: string;
  name: string;
  season?: string;
  status: TournamentStatus;
  /** "YYYY-MM-DD". */
  startsOn?: string;
  endsOn?: string;
  venue?: string;
  /** Latest update text, one paragraph per entry. */
  details?: string[];
};

export type ClubContent = {
  matches: Match[];
  players: Player[];
  articles: Article[];
  about: {
    story?: string[];
    ground?: { name: string; address?: string; mapUrl?: string; photo?: Photo };
    /** Club officials, e.g. captain, coach. Shown on the About page. */
    leadership?: Leader[];
    /** Team Owner & Manager, shown in the home page management card. */
    owner?: OwnerProfile;
  };
  gallery?: GalleryItem[];
  history?: HistoryEntry[];
  tournaments?: TournamentResult[];
  /** Upcoming and ongoing tournaments with their latest news. */
  tournamentUpdates?: TournamentUpdate[];
};
