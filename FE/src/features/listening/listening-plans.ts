import type { Plan } from "./phase2-listening";

// LISTENING-010: original floor plans and maps (drawn as SVG in plan-graphic.tsx; author: this project). Each plan has a
// text version (`notes` and each area's `where`) so nobody has to rely on the picture. Plans are 100 units wide.
const area = (key: string, name: string, x: number, y: number, w: number, h: number, where: string) => ({ key, name, x, y, w, h, where });

// ---- TOEIC plans: place names are printed on the plan ----------------------------------------------------------
export const officePlan: Plan = {
  caption: "Office floor plan", height: 63, showNames: true,
  areas: [
    area("A", "Manager's office", 4, 4, 28, 20, "Top left, above the corridor."),
    area("B", "Marketing", 36, 4, 28, 20, "Top middle, above the corridor."),
    area("C", "Accounting", 68, 4, 28, 20, "Top right, above the corridor."),
    area("D", "Reception", 4, 36, 22, 20, "Bottom left, next to the entrance."),
    area("E", "Meeting room", 30, 36, 26, 20, "Bottom, between reception and the kitchen."),
    area("F", "Kitchen", 60, 36, 16, 20, "Bottom, between the meeting room and the print room."),
    area("G", "Print room", 80, 36, 16, 20, "Bottom right, at the end of the corridor."),
  ],
  fixtures: [{ label: "Corridor", x: 4, y: 26, w: 92, h: 8 }, { label: "Entrance", x: 4, y: 57, w: 22, h: 6 }],
  notes: ["The plan shows one floor of an office. The entrance is at the bottom left, next to reception.", "A long corridor runs across the middle.", "Above the corridor, from left to right: the manager's office, marketing and accounting.", "Below the corridor, from left to right: reception, the meeting room, the kitchen and the print room."],
};
export const mallPlan: Plan = {
  caption: "Shopping centre, first floor", height: 60, showNames: true,
  areas: [
    area("A", "Bookshop", 4, 4, 26, 18, "Top left, above the walkway."),
    area("B", "Shoe store", 34, 4, 26, 18, "Top middle, above the walkway."),
    area("C", "Pharmacy", 64, 4, 32, 18, "Top right, above the walkway."),
    area("D", "Café", 4, 38, 24, 18, "Bottom left, below the walkway."),
    area("E", "Electronics store", 32, 38, 30, 18, "Bottom middle, below the walkway, opposite the shoe store."),
    area("F", "Info desk", 64, 38, 12, 18, "Bottom right, next to the electronics store."),
    area("G", "Toilets", 80, 38, 16, 18, "Bottom right corner, beside the info desk."),
  ],
  fixtures: [{ label: "Walkway", x: 4, y: 24, w: 92, h: 12 }, { label: "Escalator", x: 42, y: 26, w: 16, h: 8 }],
  notes: ["The plan shows the first floor of a shopping centre. A wide walkway runs across the middle; the escalator is in the centre of the walkway.", "Above the walkway, from left to right: the bookshop, the shoe store and the pharmacy.", "Below the walkway, from left to right: the café, the electronics store, the info desk and the toilets."],
};
export const venuePlan: Plan = {
  caption: "Conference centre, ground floor", height: 63, showNames: true,
  areas: [
    area("A", "Hall A", 4, 4, 40, 28, "Top left, next to Hall B."),
    area("B", "Hall B", 48, 4, 48, 28, "Top right, the larger of the two halls."),
    area("C", "Registration", 4, 36, 22, 20, "Bottom left, next to the entrance."),
    area("D", "Lounge", 30, 36, 20, 20, "Bottom, between registration and the exhibition area."),
    area("E", "Exhibition", 54, 36, 24, 20, "Bottom, between the lounge and the toilets."),
    area("F", "Toilets", 80, 36, 16, 20, "Bottom right corner."),
  ],
  fixtures: [{ label: "Entrance", x: 4, y: 57, w: 22, h: 6 }],
  notes: ["The plan shows the ground floor of a conference centre. The entrance is at the bottom left, next to registration.", "Along the top there are two large rooms: Hall A on the left and Hall B on the right.", "Along the bottom, from left to right: registration, the lounge, the exhibition area and the toilets."],
};
export const hotelPlan: Plan = {
  caption: "Hotel ground floor", height: 63, showNames: true,
  areas: [
    area("A", "Gym", 4, 4, 28, 26, "Top left."),
    area("B", "Pool", 36, 4, 36, 26, "Top middle, between the gym and the spa."),
    area("C", "Spa", 76, 4, 20, 26, "Top right."),
    area("D", "Lobby", 4, 36, 26, 20, "Bottom left, behind the main entrance."),
    area("E", "Restaurant", 34, 36, 30, 20, "Bottom middle, next to the lobby."),
    area("F", "Business center", 68, 36, 28, 20, "Bottom right, next to the restaurant."),
  ],
  fixtures: [{ label: "Main entrance", x: 4, y: 57, w: 26, h: 6 }],
  notes: ["The plan shows the ground floor of a hotel. The main entrance is at the bottom left and opens into the lobby.", "Along the top, from left to right: the gym, the pool and the spa.", "Along the bottom, from left to right: the lobby, the restaurant and the business center."],
};

// ---- IELTS plans: only letters are printed; the learner matches places to letters ---------------------------------
// The text version of these plans uses letters and positions only. It must never name a place, or it would give the answers away.
export const parkPlan: Plan = {
  caption: "Map of Lakeside Nature Park", height: 73, showNames: false,
  areas: [
    area("A", "Visitor centre", 4, 46, 24, 20, "Bottom left, near the entrance."),
    area("B", "Picnic area", 4, 4, 24, 18, "Top left, in the north-west corner of the park."),
    area("C", "Lake viewpoint", 72, 4, 24, 18, "Top right, at the north-east end of the lake."),
    area("D", "Playground", 4, 24, 24, 18, "West side, in the middle."),
    area("E", "Bird hide", 72, 24, 24, 18, "East side of the lake, in the middle."),
    area("F", "Café", 72, 46, 24, 20, "Bottom right, near the entrance."),
    area("G", "Car park", 34, 50, 34, 16, "Bottom middle, just inside the entrance."),
  ],
  fixtures: [{ label: "Lake", x: 34, y: 14, w: 34, h: 22 }, { label: "Entrance", x: 34, y: 67, w: 34, h: 6 }],
  notes: ["The map shows a nature park. The entrance is at the bottom, in the middle. A large lake fills the centre of the map.", "On the west (left) side, from top to bottom: B, D and A.", "On the east (right) side, from top to bottom: C, E and F.", "G is at the bottom, between the two sides, next to the entrance."],
};
export const sportsPlan: Plan = {
  caption: "Plan of the Riverside Sports Centre", height: 73, showNames: false,
  areas: [
    area("A", "Reception", 30, 48, 24, 18, "Bottom middle, directly inside the entrance."),
    area("B", "Swimming pool", 4, 4, 40, 26, "Top left, a large room."),
    area("C", "Gym", 48, 4, 48, 26, "Top right, a large room."),
    area("D", "Squash courts", 4, 34, 22, 24, "Left side, in the middle."),
    area("E", "Changing rooms", 58, 34, 18, 22, "Right of the middle, below C."),
    area("F", "Café", 80, 34, 16, 22, "Right side, next to E."),
    area("G", "Dance studio", 58, 58, 38, 10, "Bottom right, a long narrow room below E and F."),
  ],
  fixtures: [{ label: "Entrance", x: 30, y: 67, w: 24, h: 6 }],
  notes: ["The plan shows a sports centre. The entrance is at the bottom, in the middle, and opens into room A.", "Along the top there are two large rooms: B on the left and C on the right.", "In the middle: D on the left, then E and F on the right.", "At the bottom right there is a long, narrow room, G."],
};
export const museumPlan: Plan = {
  caption: "Plan of the City Science Museum", height: 73, showNames: false,
  areas: [
    area("A", "Entrance hall", 30, 48, 34, 18, "Bottom middle, directly inside the entrance."),
    area("B", "Dinosaur gallery", 4, 4, 42, 26, "Top left, a large gallery."),
    area("C", "Space room", 50, 4, 46, 26, "Top right, a large gallery."),
    area("D", "Gift shop", 68, 48, 28, 18, "Bottom right, next to A."),
    area("E", "Workshop", 4, 34, 22, 26, "Left side, below B."),
    area("F", "Café", 30, 34, 34, 10, "Middle, between E and G, above A."),
    area("G", "Lift", 68, 34, 28, 10, "Right side, above D."),
  ],
  fixtures: [{ label: "Entrance", x: 30, y: 67, w: 34, h: 6 }],
  notes: ["The plan shows a museum. The entrance is at the bottom, in the middle, and opens into hall A.", "Along the top there are two large galleries: B on the left and C on the right.", "In the middle row: E on the left, F in the centre and G on the right.", "At the bottom right, next to A, is D."],
};
