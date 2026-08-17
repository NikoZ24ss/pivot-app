export type Profile = {
  displayName: string;
  avatarColor: string;
  favoriteTeams: string[];
  memberSince: string;
  onboardingCompleted: boolean;
};

export type ProfileStats = {
  events: number;
  cities: number;
  teams: number;
};

export type FavoriteSpot = {
  watchPartyId: string;
  team: string;
  opponent: string | null;
  venueName: string | null;
};

export type ProfileBadge = {
  id: string;
  name: string;
  icon: string;
  description: string | null;
  earned: boolean;
};

export type BlockedUser = {
  userId: string;
  displayName: string;
};
