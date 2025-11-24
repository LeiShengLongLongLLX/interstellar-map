export interface StarData {
  id: string;
  name: string;
  englishName: string;
  distance: number; // Light years
  rightAscension: number; // Degrees (0-360)
  declination: number; // Degrees (-90 to 90)
  spectralClass: string;
  color: string; // Hex code
  radius: number; // Relative to Sun
  description: string;
  position?: [number, number, number]; // Calculated [x, y, z]
}

export interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
}
