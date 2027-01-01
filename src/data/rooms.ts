// src/data/rooms.ts — furnished rooms of the home page. Every piece is a model of the catalogue: the
// button under the picture puts the whole room into the calculation.
import bedroom from "@/assets/scene/room-bedroom.webp";
import meeting from "@/assets/scene/room-meeting.webp";
import office from "@/assets/scene/room-office.webp";
import reception from "@/assets/scene/room-reception.webp";
import team from "@/assets/scene/room-team.webp";
import type { DecorId } from "@/lib/decor";

export interface RoomPiece {
  slug: string;
  size: string;
  quantity: number;
}

export interface Room {
  id: "office" | "meeting" | "team" | "reception" | "bedroom";
  image: string;
  decor: DecorId;
  /** The picture in mm: its size and the place of its left lower corner. */
  width: number;
  height: number;
  left: number;
  bottom: number;
  /** The piece measured above the picture: its width, where it starts and how high it reaches, mm. */
  measured: { width: number; from: number; top: number };
  pieces: RoomPiece[];
}

const ALTO_CABINET = "shkaf-dlya-dokumentov-nisha-2-dveri-alto-42";

export const ROOMS: Room[] = [
  {
    id: "office",
    image: office,
    decor: "wo",
    width: 4742,
    height: 2542,
    left: -160,
    bottom: -170,
    measured: { width: 1722, from: 2700, top: 1199 },
    pieces: [
      { slug: ALTO_CABINET, size: "800*456*1968", quantity: 2 },
      { slug: "shkaf-dlya-dokumentov-2-stekl-dveri-alto-43", size: "800*456*1968", quantity: 1 },
      { slug: "tumba-ofisnaya-alto-37", size: "1722*490*835", quantity: 1 },
      { slug: "stol-ofisnyy-alto-31", size: "2000*900*750", quantity: 1 },
      { slug: "tumba-mobilnaya-alto-36", size: "465*452*647", quantity: 1 },
    ],
  },
  {
    id: "meeting",
    image: meeting,
    decor: "oo",
    width: 6343,
    height: 1354,
    left: -160,
    bottom: -170,
    measured: { width: 4000, from: 0, top: 1041 },
    pieces: [
      { slug: "stol-dlya-peregovorov-negoziatore-209", size: "4000*1600*750", quantity: 1 },
      { slug: "tumba-ofisnaya-alto-37", size: "1722*490*835", quantity: 1 },
    ],
  },
  {
    id: "team",
    image: team,
    decor: "aw",
    width: 6304,
    height: 1675,
    left: -160,
    bottom: -170,
    measured: { width: 3240, from: 0, top: 1241 },
    pieces: [
      { slug: "modul-dvoynoy-stol-na-metal-karkase-genesis-158", size: "1600*1400*750", quantity: 2 },
      { slug: "nastolnyy-ekran-peregorodka-new-line-90", size: "1500*375", quantity: 2 },
      { slug: "shkaf-ofisnyy-nisha-2-dveri-alto-40", size: "800*456*1200", quantity: 3 },
    ],
  },
  {
    id: "reception",
    image: reception,
    decor: "wh",
    width: 5021,
    height: 2327,
    left: -160,
    bottom: -170,
    measured: { width: 2005, from: 0, top: 1372 },
    pieces: [
      { slug: "resepshen-genesis-170", size: "2005*800*1210", quantity: 1 },
      { slug: "stol-zhurnalnyy-alto-35", size: "1000*500*500", quantity: 1 },
      { slug: ALTO_CABINET, size: "800*456*1968", quantity: 1 },
    ],
  },
  {
    id: "bedroom",
    image: bedroom,
    decor: "sw",
    width: 5469,
    height: 2594,
    left: -160,
    bottom: -170,
    measured: { width: 1650, from: 620, top: 1380 },
    pieces: [
      { slug: "krovat-dvuspalnaya-s-myagk-obivkoy-malm-262", size: "1650*2100*1000", quantity: 1 },
      { slug: "tumba-prikrovatnaya-malm-272", size: "400*480*550", quantity: 2 },
      { slug: "komod-malm-273", size: "803*480*1000", quantity: 1 },
      { slug: "shkaf-dlya-odezhdy-malm-274", size: "1050*570*2000", quantity: 1 },
    ],
  },
];
