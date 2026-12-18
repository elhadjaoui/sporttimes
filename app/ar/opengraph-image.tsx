import { SHARE_IMAGE_SIZE, shareImage } from '@/lib/shareImage';

export const alt = 'SPORTTIMES. أسهل طريقة لتنظيم مباريات مجتمعك كل أسبوع.';
export const size = SHARE_IMAGE_SIZE;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return shareImage(['أسهل طريقة لتنظيم', 'مباريات مجتمعك كل أسبوع.'], {
    fontSize: 48,
    textWidth: 640,
    rtl: true,
  });
}
