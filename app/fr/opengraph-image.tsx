import { SHARE_IMAGE_SIZE, shareImage } from '@/lib/shareImage';

export const alt = 'SPORTTIMES. Le plus simple pour organiser les matchs de ton groupe.';
export const size = SHARE_IMAGE_SIZE;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return shareImage(['Le plus simple pour organiser', 'les matchs de ton groupe.'], {
    fontSize: 48,
    textWidth: 640,
  });
}
