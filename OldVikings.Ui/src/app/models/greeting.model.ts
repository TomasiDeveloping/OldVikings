export interface GreetingModel {
  id?: string;
  serverNumber: number;
  allianceName: string;
  playerName: string;
  comment: string;
  createdAt?: Date | string;
}

export interface CreateGreetingDto {
  serverNumber: number;
  allianceName: string;
  playerName: string;
  comment: string;
}
