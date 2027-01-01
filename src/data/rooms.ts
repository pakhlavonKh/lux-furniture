// src/data/rooms.ts — furnished rooms. Every piece of the pictures is a model of the catalogue in its
// real size: a dot on it opens the model, the button puts the whole room into the calculation.
import bedroom from "@/assets/rooms/room-bedroom.webp";
import bedroomTall from "@/assets/rooms/room-bedroom-tall.webp";
import meeting from "@/assets/rooms/room-meeting.webp";
import meetingTall from "@/assets/rooms/room-meeting-tall.webp";
import office from "@/assets/rooms/room-office.webp";
import officeTall from "@/assets/rooms/room-office-tall.webp";
import reception from "@/assets/rooms/room-reception.webp";
import receptionTall from "@/assets/rooms/room-reception-tall.webp";
import team from "@/assets/rooms/room-team.webp";
import teamTall from "@/assets/rooms/room-team-tall.webp";
import type { DecorId } from "@/lib/decor";

/** The centre of a piece in a picture: thousandths of its width and height. */
type Spot = [x: number, y: number];

export interface RoomPiece {
  slug: string;
  size: string;
  quantity: number;
  wide?: Spot;
  /** In the picture of a phone; some pieces are out of it. */
  tall?: Spot;
}

export interface Room {
  id: "office" | "meeting" | "team" | "reception" | "bedroom";
  wide: string;
  tall: string;
  decor: DecorId;
  pieces: RoomPiece[];
}

export const ROOMS: Room[] = [
  {
    id: "office",
    wide: office,
    tall: officeTall,
    decor: "wo",
    pieces: [
      { slug: "shkaf-dlya-dokumentov-nisha-2-dveri-alto-42", size: "800*456*1968", quantity: 2, wide: [485, 530], tall: [477, 560] },
      { slug: "shkaf-dlya-dokumentov-2-stekl-dveri-alto-43", size: "800*456*1968", quantity: 1, wide: [370, 530], tall: [300, 560] },
      { slug: "tumba-ofisnaya-alto-37", size: "1722*490*835", quantity: 1, wide: [703, 673], tall: [892, 610] },
      { slug: "stol-ofisnyy-alto-31", size: "2000*900*750", quantity: 1, wide: [505, 737], tall: [508, 705] },
      { slug: "tumba-mobilnaya-alto-36", size: "465*452*647", quantity: 1, wide: [735, 741], tall: [854, 722] },
    ],
  },
  {
    id: "meeting",
    wide: meeting,
    tall: meetingTall,
    decor: "oo",
    pieces: [
      { slug: "stol-dlya-peregovorov-negoziatore-209", size: "4000*1600*750", quantity: 1, wide: [408, 765], tall: [359, 689] },
      { slug: "tumba-ofisnaya-alto-37", size: "1722*490*835", quantity: 1, wide: [792, 699], tall: [948, 643] },
    ],
  },
  {
    id: "team",
    wide: team,
    tall: teamTall,
    decor: "aw",
    pieces: [
      { slug: "modul-dvoynoy-stol-na-metal-karkase-genesis-158", size: "1600*1400*750", quantity: 2, wide: [433, 727], tall: [508, 665] },
      { slug: "nastolnyy-ekran-peregorodka-new-line-90", size: "1500*375", quantity: 2, wide: [438, 580], tall: [508, 564] },
      { slug: "shkaf-ofisnyy-nisha-2-dveri-alto-40", size: "800*456*1200", quantity: 3, wide: [648, 630], tall: [814, 599] },
    ],
  },
  {
    id: "bedroom",
    wide: bedroom,
    tall: bedroomTall,
    decor: "oo",
    pieces: [
      { slug: "krovat-dvuspalnaya-s-myagk-obivkoy-malm-262", size: "1650*2100*1000", quantity: 1, wide: [324, 704], tall: [421, 693] },
      { slug: "tumba-prikrovatnaya-malm-272", size: "400*480*550", quantity: 2, wide: [491, 713], tall: [668, 700] },
      { slug: "komod-malm-273", size: "803*480*1000", quantity: 1, wide: [612, 662], tall: [873, 661] },
      { slug: "shkaf-dlya-odezhdy-malm-274", size: "1050*570*2000", quantity: 1, wide: [771, 550] },
    ],
  },
  {
    id: "reception",
    wide: reception,
    tall: receptionTall,
    decor: "wh",
    pieces: [
      { slug: "resepshen-genesis-170", size: "2005*800*1210", quantity: 1, wide: [339, 650], tall: [254, 637] },
      { slug: "stol-zhurnalnyy-alto-35", size: "1000*500*500", quantity: 1, wide: [653, 762], tall: [735, 715] },
      { slug: "shkaf-dlya-dokumentov-nisha-2-dveri-alto-42", size: "800*456*1968", quantity: 1, wide: [763, 537], tall: [903, 559] },
    ],
  },
];
