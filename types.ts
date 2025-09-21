export interface Source {
  uri: string;
  title: string;
}

export interface BriefingItem {
  interest: string;
  summary: string;
  sources: Source[];
  tweets?: string[];
}