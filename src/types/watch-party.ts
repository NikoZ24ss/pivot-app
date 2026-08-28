export type WatchPartyVenue = {
  name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
};

export type WatchPartyPerk = {
  title: string;
};

export type WatchParty = {
  id: string;
  hostId: string;
  team: string;
  opponent: string | null;
  startsAt: string;
  isVip: boolean;
  isLive: boolean;
  attendeeCount: number;
  venue: WatchPartyVenue | null;
  perks: WatchPartyPerk[];
};

export type WatchPartyDetailPerk = {
  title: string;
  description: string | null;
};

export type WatchPartyDetail = {
  id: string;
  hostId: string;
  venueId: string;
  team: string;
  opponent: string | null;
  startsAt: string;
  isVip: boolean;
  isLive: boolean;
  vipInfo: string | null;
  venue: WatchPartyVenue | null;
  perks: WatchPartyDetailPerk[];
};

export type AttendeePreview = {
  userId: string;
  displayName: string;
  avatarColor: string;
};

export type FeedPost = {
  id: string;
  message: string;
  createdAt: string;
  userId: string;
  posterName: string;
  likeCount: number;
  likedByMe: boolean;
  reportedByMe: boolean;
};
