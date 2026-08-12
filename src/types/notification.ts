export type AppNotification = {
  id: string;
  watchPartyId: string | null;
  kind: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};
