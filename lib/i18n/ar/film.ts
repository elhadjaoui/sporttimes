import type { Dictionary } from '@/lib/i18n';

const film: Dictionary['film'] = {
  progressLabel: 'الفيلم',
  eyebrow: 'فيلم الإطلاق',
  // 30 ثانية: the time it takes to organise a match in the app, not the
  // film's length. first and accent can't wrap.
  headline: {
    first: '30',
    middle: ' ثانية ويبدأ',
    accent: 'الماتش.',
  },
  // The film opens on finding a game; written from the side of a player
  // joining a match, never as finding matches around you.
  sub: 'انضمّ إلى مباراة. شاهد من سيلعب. نظّم مباراتك، أو تحدَّ فريقًا آخر. التطبيق كاملًا، من الألف إلى الياء.',
  runtime: { before: 'المدة ', after: '' },
  youtube: 'شاهده على YouTube ↖',
  videoLabel: 'فيلم إطلاق SPORTTIMES',
  poster: {
    play: 'شغّل فيلم إطلاق SPORTTIMES، {duration}',
    replay: 'أعد تشغيل فيلم إطلاق SPORTTIMES، {duration}',
    watch: 'شاهد الفيلم',
    watchAgain: 'شاهده مجددًا',
    meta: '{runtime} · شغّل الصوت',
  },
  controls: {
    play: 'تشغيل',
    pause: 'إيقاف مؤقت',
    mute: 'كتم الصوت',
    unmute: 'تشغيل الصوت',
    fullScreen: 'ملء الشاشة',
    exitFullScreen: 'الخروج من ملء الشاشة',
    seek: 'موضع التشغيل',
    seekValue: '{current} من {total}',
  },
  // Arabic plurals, chosen by Intl.PluralRules('ar'): zero 0, one 1,
  // two 2 (the dual carries no number), few 3–10, many 11–99, other 100+.
  duration: {
    minutes: {
      zero: '{count} دقيقة',
      one: 'دقيقة واحدة',
      two: 'دقيقتان',
      few: '{count} دقائق',
      many: '{count} دقيقة',
      other: '{count} دقيقة',
    },
    seconds: {
      zero: '{count} ثانية',
      one: 'ثانية واحدة',
      two: 'ثانيتان',
      few: '{count} ثوانٍ',
      many: '{count} ثانية',
      other: '{count} ثانية',
    },
    minutesAndSeconds: '{minutes} و{seconds}',
  },
  chaptersLabel: 'فصول الفيلم',
  playFrom: 'شغّل من {time}: {title}',
  chapters: [
    'ضربة البداية',
    'الانضمام إلى مباراة',
    'التنظيم أو التحدّي',
    'تقييم اللاعبين',
    'مجتمعك',
    'القادم',
  ],
};

export default film;
