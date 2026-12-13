/**
 * =============================================================================
 * ROBOX 2026 OFFICIAL POST-EVENT RESULTS, TEAM ROSTERS & BRACKET DATA
 * =============================================================================
 * Privacy Rule: Strictly Team IDs, Team Names, Member Names, Roll Numbers, and
 * final verified timings / match outcomes ONLY. Never store or expose mobile
 * numbers or email addresses in this public dataset.
 */

export interface RoboxTeamMember {
  name: string;
  roll: string;
}

export interface RoboxTeamProfile {
  id: string;
  teamName: string;
  members: RoboxTeamMember[];
}

export type RoboxEventKey = "robo_rush" | "robo_maze" | "robo_soccer";

export interface RoboxRankedEntry {
  teamId: string;
  rank: number | null; // null for Not Completed / Did Not Participate
  status: "RANKED" | "NOT_COMPLETED" | "DNP";
  finalTiming?: string; // Formatted display timing (e.g. "4m 35s", "3m 22s") for Rush/Maze
  achievementLabel?: string; // For Soccer bracket placement (e.g. "Champion", "Runner-Up", "Semi-Finalist")
}

export interface RoboxSoccerMatch {
  matchNo: number;
  round: "First Round" | "Second Round" | "Semi-Finals" | "Final";
  team1Id: string;
  team2Id: string;
  winnerId: string;
  note?: string;
}

export const ROBOX_TEAMS: Record<string, RoboxTeamProfile> = {
  "1101": {
    id: "1101",
    teamName: "MECHVION",
    members: [
      { name: "S. J. V. V. Santosh", roll: "26BF104410" },
      { name: "B. Yashokarthik", roll: "26BF103011" },
      { name: "Navaneeth Sharma", roll: "26BF103053" },
    ],
  },
  "1102": {
    id: "1102",
    teamName: "Tsunami Warriors",
    members: [
      { name: "Chilakala Akash", roll: "26BF133056" },
      { name: "Gantala Pardhu Nivas", roll: "26BF112046" },
      { name: "Atturu Yashwanth Reddy", roll: "26BF133056" },
    ],
  },
  "1103": {
    id: "1103",
    teamName: "ZyneX",
    members: [
      { name: "Rasineni Bhavya Sree", roll: "26BF105347" },
      { name: "S. Sree Lakshmi Likitha", roll: "26BF105354" },
      { name: "R. C. Praveen", roll: "26BF105342" },
    ],
  },
  "1104": {
    id: "1104",
    teamName: "Fearless Falcons",
    members: [
      { name: "S. M. Usman Gani", roll: "26BF104422" },
      { name: "S. Amulya", roll: "26BF104429" },
      { name: "K. Jasmin", roll: "26BF104169" },
    ],
  },
  "1105": {
    id: "1105",
    teamName: "VOLTEX",
    members: [
      { name: "S. Rupesh Raghava", roll: "26BF104402" },
      { name: "Thondamala Lahari", roll: "26BF104475" },
      { name: "Challuru Rakshitha", roll: "26BF10408" },
    ],
  },
  "1106": {
    id: "1106",
    teamName: "TechTronix",
    members: [
      { name: "Sedde Poojitha", roll: "26BF104416" },
      { name: "Thummala Varshini", roll: "26BF104479" },
    ],
  },
  "1107": {
    id: "1107",
    teamName: "Zenon",
    members: [{ name: "Hemalatha Chundu", roll: "25BFA03011" }],
  },
  "1108": {
    id: "1108",
    teamName: "Aurix",
    members: [
      { name: "J. Jeevan Teja", roll: "26BF104113" },
      { name: "B. Naga Chinmayi", roll: "26BF104075" },
      { name: "C. Bhargavi", roll: "26BF104084" },
    ],
  },
  "1109": {
    id: "1109",
    teamName: "Kaisel",
    members: [{ name: "Monish", roll: "25BFA4407" }],
  },
  "1110": {
    id: "1110",
    teamName: "Astra Doom",
    members: [
      { name: "Tejasvi Pasupuleti", roll: "25BFA02199" },
      { name: "Pabbi Bhavyuktha", roll: "25BFA02163" },
      { name: "Boya Vinay Kumar", roll: "25BFA02190" },
    ],
  },
  "1111": {
    id: "1111",
    teamName: "Rebal",
    members: [
      { name: "Gireesh", roll: "25BFA33151" },
      { name: "Pavani", roll: "25BFA33172" },
    ],
  },
  "1112": {
    id: "1112",
    teamName: "Nexora",
    members: [
      { name: "Thamatam Mohitha", roll: "26BF112155" },
      { name: "G. Likitha", roll: "26BF133094" },
      { name: "K. Reddy Kushal Sai", roll: "26BF104159" },
    ],
  },
  "1113": {
    id: "1113",
    teamName: "Stormbreaker",
    members: [
      { name: "Venkat Sai", roll: "26BF104040" },
      { name: "Pavan", roll: "26BF104219" },
      { name: "Navaneeth", roll: "26BF103053" },
    ],
  },
  "1114": {
    id: "1114",
    teamName: "VAJRA",
    members: [
      { name: "O. Sri Sai Anirudh", roll: "25BFA33195" },
      { name: "N. Revanth", roll: "25BFA37045" },
      { name: "T. Lakshmi Vanditha", roll: "26BF103057" },
    ],
  },
  "1115": {
    id: "1115",
    teamName: "Troika",
    members: [
      { name: "Yarram Mokshith", roll: "23BFA37132" },
      { name: "Dimpu Amarnath", roll: "23BFA37103" },
      { name: "U.S.A. Venkata Subramanyam", roll: "23BFA37127" },
    ],
  },
  "1116": {
    id: "1116",
    teamName: "Thunder",
    members: [
      { name: "P. Triveda", roll: "25BFA04355" },
      { name: "K. C. Dhathri Sree", roll: "25BFA04271" },
      { name: "P. Nisha", roll: "25BFA04340" },
    ],
  },
  "1117": {
    id: "1117",
    teamName: "BOLTEX",
    members: [
      { name: "Gundala Hemasai", roll: "25BFA04152" },
      { name: "Kandanuru Bhanu Teja Reddy", roll: "25BFA04183" },
      { name: "G. Pavan Kalyan", roll: "25BFA04148" },
    ],
  },
  "1118": {
    id: "1118",
    teamName: "Chitti Rover",
    members: [
      { name: "K. Poojitha Poojitha", roll: "26BF137100" },
      { name: "Shaik Mubeena", roll: "26BF104423" },
    ],
  },
  "1119": {
    id: "1119",
    teamName: "Dragon Warriors",
    members: [
      { name: "Sasidhar Konayagari", roll: "26BF104204" },
      { name: "K. DivyaBushan", roll: "26BF104197" },
      { name: "Jaswanth", roll: "26BF104329" },
    ],
  },
  "1120": {
    id: "1120",
    teamName: "Nitrobots",
    members: [
      { name: "V. Jothendra Kumar Reddy", roll: "25BFA04328" },
      { name: "M. L. V. Krishnam Raju", roll: "25BFA04297" },
      { name: "M. Lohith Reddy", roll: "25BFA04300" },
    ],
  },
};

/**
 * EVENT 1: ROBO RUSH (Day 1 • 11 December 2026)
 * Final Timings Only (No Try 1 / Try 2 / Penalties shown)
 */
export const ROBO_RUSH_RESULTS: RoboxRankedEntry[] = [
  { teamId: "1105", rank: 1, status: "RANKED", finalTiming: "4m 35s" },
  { teamId: "1111", rank: 2, status: "RANKED", finalTiming: "6m 02s" },
  { teamId: "1113", rank: 3, status: "RANKED", finalTiming: "7m 03s" },
  { teamId: "1116", rank: 4, status: "RANKED", finalTiming: "7m 07s" },
  { teamId: "1104", rank: 5, status: "RANKED", finalTiming: "7m 33s" },
  { teamId: "1106", rank: 6, status: "RANKED", finalTiming: "7m 56s" },
  { teamId: "1114", rank: 7, status: "RANKED", finalTiming: "8m 09s" },
  { teamId: "1115", rank: 8, status: "RANKED", finalTiming: "8m 39s" },
  { teamId: "1119", rank: 9, status: "RANKED", finalTiming: "8m 49s" },
  { teamId: "1120", rank: 10, status: "RANKED", finalTiming: "9m 52s" },
  { teamId: "1108", rank: 11, status: "RANKED", finalTiming: "11m 10s" },
  { teamId: "1103", rank: 12, status: "RANKED", finalTiming: "11m 34s" },
  { teamId: "1117", rank: 13, status: "RANKED", finalTiming: "11m 56s" },
  { teamId: "1118", rank: 14, status: "RANKED", finalTiming: "14m 03s" },
  { teamId: "1101", rank: 15, status: "RANKED", finalTiming: "14m 54s" },
  { teamId: "1102", rank: null, status: "NOT_COMPLETED" },
  { teamId: "1109", rank: null, status: "NOT_COMPLETED" },
  { teamId: "1110", rank: null, status: "NOT_COMPLETED" },
  { teamId: "1112", rank: null, status: "NOT_COMPLETED" },
  { teamId: "1107", rank: null, status: "DNP" },
];

/**
 * EVENT 2: ROBO MAZE (Day 2 • 12 December 2026)
 * Final Timings Only (No Try 1 / Try 2 / Help Penalties shown)
 */
export const ROBO_MAZE_RESULTS: RoboxRankedEntry[] = [
  { teamId: "1105", rank: 1, status: "RANKED", finalTiming: "3m 22s" },
  { teamId: "1115", rank: 2, status: "RANKED", finalTiming: "3m 57s" },
  { teamId: "1113", rank: 3, status: "RANKED", finalTiming: "4m 11s" },
  { teamId: "1117", rank: 4, status: "RANKED", finalTiming: "4m 14s" },
  { teamId: "1119", rank: 5, status: "RANKED", finalTiming: "4m 19s" },
  { teamId: "1111", rank: 6, status: "RANKED", finalTiming: "4m 32s" },
  { teamId: "1110", rank: 7, status: "RANKED", finalTiming: "5m 41s" },
  { teamId: "1101", rank: 8, status: "RANKED", finalTiming: "5m 50s" },
  { teamId: "1109", rank: 9, status: "RANKED", finalTiming: "6m 01s" },
  { teamId: "1120", rank: 10, status: "RANKED", finalTiming: "7m 35s" },
  { teamId: "1104", rank: 11, status: "RANKED", finalTiming: "7m 40s" },
  { teamId: "1102", rank: 12, status: "RANKED", finalTiming: "7m 47s" },
  { teamId: "1114", rank: 13, status: "RANKED", finalTiming: "8m 25s" },
  { teamId: "1118", rank: 14, status: "RANKED", finalTiming: "10m 09s" },
  { teamId: "1108", rank: 15, status: "RANKED", finalTiming: "10m 50s" },
  { teamId: "1106", rank: 16, status: "RANKED", finalTiming: "11m 20s" },
  { teamId: "1103", rank: null, status: "NOT_COMPLETED" },
  { teamId: "1112", rank: null, status: "NOT_COMPLETED" },
  { teamId: "1107", rank: null, status: "DNP" },
];

/**
 * EVENT 3: ROBO SOCCER (Day 2 • 12 December 2026)
 * Full 14-Match Knockout Bracket + Official Ranked Leaderboard (1–14)
 */
export const ROBO_SOCCER_BRACKET: RoboxSoccerMatch[] = [
  // First Round (Heats — 7 Face-Offs)
  { matchNo: 1, round: "First Round", team1Id: "1114", team2Id: "1111", winnerId: "1114" },
  { matchNo: 2, round: "First Round", team1Id: "1110", team2Id: "1106", winnerId: "1110" },
  { matchNo: 3, round: "First Round", team1Id: "1117", team2Id: "1119", winnerId: "1119" },
  { matchNo: 4, round: "First Round", team1Id: "1104", team2Id: "1115", winnerId: "1104" },
  { matchNo: 5, round: "First Round", team1Id: "1109", team2Id: "1108", winnerId: "1108" },
  { matchNo: 6, round: "First Round", team1Id: "1102", team2Id: "1101", winnerId: "1101" },
  { matchNo: 7, round: "First Round", team1Id: "1120", team2Id: "1112", winnerId: "1120" },

  // Second Round (Quarter-Finals — 4 Face-Offs)
  { matchNo: 8, round: "Second Round", team1Id: "1114", team2Id: "1110", winnerId: "1114" },
  { matchNo: 9, round: "Second Round", team1Id: "1119", team2Id: "1104", winnerId: "1104" },
  { matchNo: 10, round: "Second Round", team1Id: "1108", team2Id: "1101", winnerId: "1101" },
  {
    matchNo: 11,
    round: "Second Round",
    team1Id: "1108",
    team2Id: "1120",
    winnerId: "1120",
    note: "Play-In / Wildcard Bracket Slot",
  },

  // Semi-Finals (2 Face-Offs)
  { matchNo: 12, round: "Semi-Finals", team1Id: "1114", team2Id: "1104", winnerId: "1114" },
  { matchNo: 13, round: "Semi-Finals", team1Id: "1120", team2Id: "1101", winnerId: "1101" },

  // Grand Final
  { matchNo: 14, round: "Final", team1Id: "1114", team2Id: "1101", winnerId: "1101" },
];

export const ROBO_SOCCER_RESULTS: RoboxRankedEntry[] = [
  { teamId: "1101", rank: 1, status: "RANKED", achievementLabel: "Champion • 4-0 Undefeated" },
  { teamId: "1114", rank: 2, status: "RANKED", achievementLabel: "Runner-Up • Finalist" },
  { teamId: "1120", rank: 3, status: "RANKED", achievementLabel: "Semi-Finalist" },
  { teamId: "1104", rank: 4, status: "RANKED", achievementLabel: "Semi-Finalist" },
  { teamId: "1108", rank: 5, status: "RANKED", achievementLabel: "Round 2 Qualifier" },
  { teamId: "1119", rank: 6, status: "RANKED", achievementLabel: "Round 2 Quarterfinalist" },
  { teamId: "1110", rank: 7, status: "RANKED", achievementLabel: "Round 2 Quarterfinalist" },
  { teamId: "1112", rank: 8, status: "RANKED", achievementLabel: "First Round Heat" },
  { teamId: "1102", rank: 9, status: "RANKED", achievementLabel: "First Round Heat" },
  { teamId: "1109", rank: 10, status: "RANKED", achievementLabel: "First Round Heat" },
  { teamId: "1115", rank: 11, status: "RANKED", achievementLabel: "First Round Heat" },
  { teamId: "1117", rank: 12, status: "RANKED", achievementLabel: "First Round Heat" },
  { teamId: "1106", rank: 13, status: "RANKED", achievementLabel: "First Round Heat" },
  { teamId: "1111", rank: 14, status: "RANKED", achievementLabel: "First Round Heat" },
];

export const ROBOX_EVENTS_META: Record<
  RoboxEventKey,
  {
    key: RoboxEventKey;
    title: string;
    subtitle: string;
    dateLabel: string;
    arenaBadge: string;
    metricLabel: string;
    description: string;
    entries: RoboxRankedEntry[];
  }
> = {
  robo_rush: {
    key: "robo_rush",
    title: "Robo Rush",
    subtitle: "Obstacle Time Trial Arena",
    dateLabel: "Day 1 • 11 Dec 2026",
    arenaBadge: "ARENA 1",
    metricLabel: "Final Timing",
    description:
      "4-wheel robot rovers navigated tight chicanes, speed gates, and ramps. Ranked strictly by verified final run timing.",
    entries: ROBO_RUSH_RESULTS,
  },
  robo_maze: {
    key: "robo_maze",
    title: "Robo Maze",
    subtitle: "Balloon Pop Labyrinth",
    dateLabel: "Day 2 • 12 Dec 2026",
    arenaBadge: "ARENA 2",
    metricLabel: "Final Timing",
    description:
      "Teams piloted through sequential checkpoint turns and balloon targets. Ranked strictly by verified final timing.",
    entries: ROBO_MAZE_RESULTS,
  },
  robo_soccer: {
    key: "robo_soccer",
    title: "Robo Soccer",
    subtitle: "1-on-1 Head-to-Head Knockout",
    dateLabel: "Day 2 • 12 Dec 2026",
    arenaBadge: "ARENA 3",
    metricLabel: "Standing",
    description:
      "14-match direct elimination robot soccer tournament — from First Round heats straight to the Grand Final clash.",
    entries: ROBO_SOCCER_RESULTS,
  },
};
