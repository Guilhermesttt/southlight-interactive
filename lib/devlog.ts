/**
 * Guilty development log. All entries are real in-engine captures and
 * character work supplied by the studio; they are labelled as
 * work-in-progress on the site and do not represent the final game.
 *
 * Videos were re-encoded from the studio's 1080p masters to 720p H.264
 * (full) plus a 6-second muted 480p loop (preview) and a poster frame.
 */

export type DevlogEntry =
  | {
      kind: "video";
      id: string;
      title: string;
      tag: string;
      duration: string;
      src: string;
      preview: string;
      poster: string;
    }
  | {
      kind: "image";
      id: string;
      title: string;
      tag: string;
      src: string;
    };

const V = "/assets/video/devlog/";
const I = "/assets/images/devlog/";

const video = (id: string, title: string, tag: string, duration: string): DevlogEntry => ({
  kind: "video",
  id,
  title,
  tag,
  duration,
  src: `${V}${id}.mp4`,
  preview: `${V}${id}-preview.mp4`,
  poster: `${I}${id}-poster.webp`,
});

export const devlog: DevlogEntry[] = [
  video("the-beginning", "The Beginning", "Opening blockout", "1:14"),
  { kind: "image", id: "character-study-01", title: "Character study 01", tag: "Character · WIP", src: `${I}character-study-01.webp` },
  video("weapon-pickup", "Weapon pick-up", "Gameplay system", "0:30"),
  video("note-system", "Note system", "Narrative system", "0:17"),
  { kind: "image", id: "character-study-02", title: "Character study 02", tag: "Character · WIP", src: `${I}character-study-02.webp` },
  video("explosive-barrels", "Explosive barrels", "Physics & FX", "0:22"),
  video("ground-particles", "Ground particles", "Atmosphere FX", "0:20"),
  video("movement-system", "Movement system", "Early prototype", "0:38"),
];

/** Talk by the game's director about Guilty (YouTube, loaded on click only). */
export const directorVideo = {
  youtubeId: "uUs5TxUGoh8",
  title: "MEU JOGO SURVIVAL HORROR com CARA DE PS2 NO BRASIL!",
  director: "DevHito",
  channelUrl: "https://www.youtube.com/@UnrealHito5",
};
