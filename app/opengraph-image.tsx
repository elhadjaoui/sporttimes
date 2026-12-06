import { SHARE_IMAGE_SIZE, shareImage } from '@/lib/shareImage';

export const alt = "SPORTTIMES. The easiest way to run your community's weekly games.";
export const size = SHARE_IMAGE_SIZE;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return shareImage(['The easiest way to run your', 'community’s weekly games.'], {
    fontSize: 50,
    textWidth: 640,
  });
}
