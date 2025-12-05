export enum Unit {
  FEET = 'Feet',
  METERS = 'Meters',
}

export interface Room {
  name: string;
  dimensions: string;
  area: string;
  description: string;
}

export interface MaterialItem {
  material: string;
  quantity: string;
  estimatedCost: string;
}

export interface ConstructionTip {
  category: string;
  tip: string;
}

export interface LayoutVariation {
  name: string;
  description: string;
  keyFeature: string;
}

export interface PlanData {
  totalArea: string;
  architecturalStyle: string;
  rooms: Room[];
  materialRequirements: MaterialItem[];
  estimatedCostRange: string;
  constructionTips: ConstructionTip[];
  summary: string;
  unit: Unit;
  layoutVariations: LayoutVariation[];
}

export interface UserInput {
  length: number;
  width: number;
  unit: Unit;
  floors: number;
  style: string;
  requirements: string;
  selectedRooms: string[];
}