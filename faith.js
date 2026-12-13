'use strict';
/*
  The faith content: plain Christianity from the Bible.
  Scripture is Douay-Rheims (Challoner revision), which is in the public domain.
  Psalms are numbered as in Douay-Rheims, with the usual number in brackets.
  Nothing here is fetched from the internet.
*/
window.FAITH = (() => {
  // ---------- verses for the top of the page ----------
  const VERSES = [
    ['For God so loved the world, as to give his only begotten Son; that whosoever believeth in him, may not perish, but may have life everlasting.', 'John 3:16'],
    ['Thou shalt love the Lord thy God with thy whole heart, and with thy whole soul, and with thy whole mind.', 'Matthew 22:37'],
    ['Thou shalt love thy neighbour as thyself.', 'Matthew 22:39'],
    ['I am the way, and the truth, and the life. No man cometh to the Father, but by me.', 'John 14:6'],
    ['Be still and see that I am God.', 'Psalm 45:11 (46:10)'],
    ['Pray without ceasing.', '1 Thessalonians 5:17'],
    ['Ask, and it shall be given you: seek, and you shall find: knock, and it shall be opened to you.', 'Matthew 7:7'],
    ['But thou when thou shalt pray, enter into thy chamber, and having shut the door, pray to thy Father in secret: and thy Father who seeth in secret will repay thee.', 'Matthew 6:6'],
    ['Come to me, all you that labour, and are burdened, and I will refresh you.', 'Matthew 11:28'],
    ['Cast thy care upon the Lord, and he shall sustain thee.', 'Psalm 54:23 (55:22)'],
    ['Be not therefore solicitous for to morrow; for the morrow will be solicitous for itself. Sufficient for the day is the evil thereof.', 'Matthew 6:34'],
    ['And you shall know the truth, and the truth shall make you free.', 'John 8:32'],
    ['I can do all these things in him who strengtheneth me.', 'Philippians 4:13'],
    ['And we know that to them that love God, all things work together unto good.', 'Romans 8:28'],
    ['For by grace you are saved through faith, and that not of yourselves, for it is the gift of God.', 'Ephesians 2:8'],
    ['Charity is patient, is kind: charity envieth not, dealeth not perversely; is not puffed up.', '1 Corinthians 13:4'],
    ['Create a clean heart in me, O God: and renew a right spirit within my bowels.', 'Psalm 50:12 (51:10)'],
    ['And why seest thou the mote that is in thy brother’s eye; and seest not the beam that is in thy own eye?', 'Matthew 7:3'],
    ['If any man will come after me, let him deny himself, and take up his cross daily, and follow me.', 'Luke 9:23'],
    ['I am the vine; you the branches: he that abideth in me, and I in him, the same beareth much fruit: for without me you can do nothing.', 'John 15:5'],
    ['My grace is sufficient for thee; for power is made perfect in infirmity.', '2 Corinthians 12:9'],
    ['The Lord ruleth me: and I shall want nothing.', 'Psalm 22:1 (23:1)'],
    ['Have confidence in the Lord with all thy heart, and lean not upon thy own prudence.', 'Proverbs 3:5'],
    ['Blessed are the clean of heart: for they shall see God.', 'Matthew 5:8'],
    ['Know you not, that your members are the temple of the Holy Ghost, who is in you, whom you have from God; and you are not your own?', '1 Corinthians 6:19'],
    ['Be not conformed to this world; but be reformed in the newness of your mind.', 'Romans 12:2'],
    ['But be ye doers of the word, and not hearers only, deceiving your own selves.', 'James 1:22'],
    ['If we confess our sins, he is faithful and just, to forgive us our sins, and to cleanse us from all iniquity.', '1 John 1:9'],
    ['And I live, now not I; but Christ liveth in me.', 'Galatians 2:20'],
    ['For what doth it profit a man, if he gain the whole world, and suffer the loss of his own soul?', 'Matthew 16:26'],
    ['Peace I leave with you, my peace I give unto you: not as the world giveth, do I give unto you. Let not your heart be troubled, nor let it be afraid.', 'John 14:27'],
    ['Fear not, for I have redeemed thee, and called thee by thy name: thou art mine.', 'Isaiah 43:1'],
    ['You thought evil against me: but God turned it into good.', 'Genesis 50:20'],
    ['So let your light shine before men, that they may see your good works, and glorify your Father who is in heaven.', 'Matthew 5:16'],
    ['Whatsoever you do, do it from the heart, as to the Lord, and not to men.', 'Colossians 3:23'],
    ['Prove me, O God, and know my heart: examine me, and know my paths.', 'Psalm 138:23 (139:23)'],
    ['Take heed that you do not your justice before men, to be seen by them.', 'Matthew 6:1']
  ];

  // ---------- the prayer Jesus taught ----------
  const OUR_FATHER = {
    t: 'Our Father', ref: 'Matthew 6:9–13',
    p: 'Our Father, who art in heaven,\nhallowed be thy name;\nthy kingdom come;\nthy will be done on earth as it is in heaven.\nGive us this day our daily bread;\nand forgive us our trespasses,\nas we forgive those who trespass against us;\nand lead us not into temptation,\nbut deliver us from evil.\nAmen.',
    note: 'The prayer Jesus gave his disciples when they asked him how to pray, in the words you grew up with.'
  };

  // ---------- prayers straight from the Bible (Douay-Rheims) ----------
  const BIBLE_PRAYERS = [
    { t: 'The Lord is my shepherd', ref: 'Psalm 22 (23)', p: 'The Lord ruleth me: and I shall want nothing.\nHe hath set me in a place of pasture.\nHe hath brought me up, on the water of refreshment:\nhe hath converted my soul.\nHe hath led me on the paths of justice, for his own name’s sake.\nFor though I should walk in the midst of the shadow of death,\nI will fear no evils, for thou art with me.\nThy rod and thy staff, they have comforted me.\nThou hast prepared a table before me against them that afflict me.\nThou hast anointed my head with oil;\nand my chalice which inebriateth me, how goodly is it!\nAnd thy mercy will follow me all the days of my life.\nAnd that I may dwell in the house of the Lord unto length of days.' },
    { t: 'Have mercy on me', ref: 'Psalm 50 (51)', p: 'Have mercy on me, O God, according to thy great mercy.\nAnd according to the multitude of thy tender mercies blot out my iniquity.\nWash me yet more from my iniquity, and cleanse me from my sin.\nCreate a clean heart in me, O God:\nand renew a right spirit within my bowels.\nCast me not away from thy face;\nand take not thy holy spirit from me.\nRestore unto me the joy of thy salvation,\nand strengthen me with a perfect spirit.' },
    { t: 'The tax collector’s prayer', ref: 'Luke 18:13', p: 'O God, be merciful to me a sinner.', note: 'Jesus said this man went home justified, because he didn’t pretend.' },
    { t: 'Help my unbelief', ref: 'Mark 9:24', p: 'I do believe, Lord: help my unbelief.' },
    { t: 'Thy will be done', ref: 'Luke 22:42', p: 'Father, if thou wilt, remove this chalice from me: but yet not my will, but thine be done.', note: 'Jesus in the garden, the night before he died.' },
    { t: 'Into thy hands', ref: 'Luke 23:46', p: 'Father, into thy hands I commend my spirit.', note: 'Jesus’s last words on the cross. A good prayer before sleep.' },
    { t: 'Search me, O God', ref: 'Psalm 138:23–24 (139:23–24)', p: 'Prove me, O God, and know my heart:\nexamine me, and know my paths.\nAnd see if there be in me the way of iniquity:\nand lead me in the eternal way.' },
    { t: 'My help is from the Lord', ref: 'Psalm 120:1–2 (121:1–2)', p: 'I have lifted up my eyes to the mountains,\nfrom whence help shall come to me.\nMy help is from the Lord,\nwho made heaven and earth.' },
    { t: 'The Lord is my light', ref: 'Psalm 26:1 (27:1)', p: 'The Lord is my light and my salvation, whom shall I fear?\nThe Lord is the protector of my life: of whom shall I be afraid?' },
    { t: 'Bless the Lord, O my soul', ref: 'Psalm 102:1–2 (103:1–2)', p: 'Bless the Lord, O my soul:\nand let all that is within me bless his holy name.\nBless the Lord, O my soul,\nand never forget all he hath done for thee.' },
    { t: 'At break of day', ref: 'Psalm 62:2 (63:1)', p: 'O God, my God, to thee do I watch at break of day.\nFor thee my soul hath thirsted;\nfor thee my flesh, O how many ways!', note: 'A morning prayer.' },
    { t: 'Speak, Lord', ref: '1 Samuel 3:10', p: 'Speak, Lord, for thy servant heareth.', note: 'Young Samuel’s answer when God called him in the night.' },
    { t: 'The blessing', ref: 'Numbers 6:24–26', p: 'The Lord bless thee, and keep thee.\nThe Lord shew his face to thee, and have mercy on thee.\nThe Lord turn his countenance to thee, and give thee peace.', note: 'God gave this to Moses for blessing his people. Pray it over someone by name.' },
    { t: 'In peace I will sleep', ref: 'Psalm 4:9 (4:8)', p: 'In peace in the selfsame I will sleep, and I will rest.', note: 'A night prayer.' },
    { t: 'Now let thy servant go in peace', ref: 'Luke 2:29–32', p: 'Now thou dost dismiss thy servant, O Lord, according to thy word in peace;\nBecause my eyes have seen thy salvation,\nWhich thou hast prepared before the face of all peoples:\nA light to the revelation of the Gentiles, and the glory of thy people Israel.', note: 'Simeon’s prayer when he held the baby Jesus. Prayed at the end of the day.' },
    { t: 'Come, Lord Jesus', ref: 'Revelation 22:20', p: 'Amen. Come, Lord Jesus.', note: 'The last prayer in the Bible.' }
  ];
  const GRACE = { t: 'The Grace', ref: '2 Corinthians 13:13', p: 'The grace of our Lord Jesus Christ, and the charity of God, and the communication of the Holy Ghost be with you all. Amen.' };
  const STILL = [['Lord, teach us to pray.', 'Luke 11:1'], ['Be still and see that I am God.', 'Psalm 45:11 (46:10)']];

  // ---------- reading plan: the New Testament, a chapter a day ----------
  const BOOKS = [['Mark', 16], ['Matthew', 28], ['Luke', 24], ['John', 21], ['Acts', 28], ['Romans', 16], ['1 Corinthians', 16], ['2 Corinthians', 13], ['Galatians', 6], ['Ephesians', 6], ['Philippians', 4], ['Colossians', 4], ['1 Thessalonians', 5], ['2 Thessalonians', 3], ['1 Timothy', 6], ['2 Timothy', 4], ['Titus', 3], ['Philemon', 1], ['Hebrews', 13], ['James', 5], ['1 Peter', 5], ['2 Peter', 3], ['1 John', 5], ['2 John', 1], ['3 John', 1], ['Jude', 1], ['Revelation', 22]];
  const PLAN = BOOKS.flatMap(([b, n]) => Array.from({ length: n }, (_, i) => n === 1 ? b : `${b} ${i + 1}`));

  // ---------- the big days: Good Friday, Easter, Christmas ----------
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
  }
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function bigDays(from, days) {
    const [y0, m0, d0] = from.split('-').map(Number), end = new Date(y0, m0 - 1, d0 + days), last = iso(end), out = [];
    for (let y = y0; y <= end.getFullYear(); y++) {
      const e = easter(y), gf = new Date(y, e.getMonth(), e.getDate() - 2);
      out.push({ date: iso(gf), name: 'Good Friday' }, { date: iso(e), name: 'Easter Sunday' }, { date: `${y}-12-25`, name: 'Christmas Day' });
    }
    return out.filter(x => x.date >= from && x.date <= last).sort((a, b) => a.date.localeCompare(b.date));
  }

  // ---------- the fruit of the Spirit (Galatians 5:22–23) ----------
  const FRUIT = ['Love', 'Joy', 'Peace', 'Patience', 'Kindness', 'Goodness', 'Faithfulness', 'Gentleness', 'Self-control'];

  // ---------- a question for each day ----------
  const QUESTIONS = [
    'What are you most thankful for today?',
    'Who do you need to forgive?',
    'Where are you trying to be seen, rather than to be good?',
    'What would you do today if you trusted God completely?',
    'Who could you help today without anyone knowing?',
    'What’s worrying you that you could hand over to God?',
    'Who has got under your skin lately? Is there any of it in you?',
    'What do you admire in someone else that God may be asking of you?',
    'What did you avoid today, and what were you protecting yourself from?',
    'Is there anything you need to put right with someone?',
    'What keeps repeating in your life? What might God be asking through it?',
    'Who needs your prayers today?',
    'What would love do here?',
    'What part of yourself do you hide from people?'
  ];

  return { VERSES, OUR_FATHER, BIBLE_PRAYERS, GRACE, STILL, PLAN, bigDays, FRUIT, QUESTIONS };
})();
