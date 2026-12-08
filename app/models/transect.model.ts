export interface TransectEntry {
  id: number;
  time: string;
  speciesId: number;
  count: number;
  comment?: string;
}

export interface TransectLocation {
  id: number;
  timestamp: string;
  coordinates: string;
  label?: string;
  comment?: string;
}

export interface Transect {
  id: string;
  date: string;
  duration: string;
  entries: TransectEntry[];
  locations: TransectLocation[];
  createdAt: string;
  updatedAt: string;
}

export interface TransectMetadata {
  date: string;
  duration: string;
}
