import type { Question } from './types';

/**
 * Every piece of copy lives here.
 *
 * The wording is final — edit it here rather than inside components.
 */

/* ------------------------------------------------------------------ */
/* Section 1 — Welcome                                                 */
/* ------------------------------------------------------------------ */

export const WELCOME_LINES = [
  'Hey Sakshi! 🎄',
  'Merry Christmas! ❤️',
  'Waise, aaj bore ho raha tha isliye tere liye kuch banaya hai.',
  'Ab banaya hai toh pura dekh lena',
];

export const WELCOME_CTA = 'Next';

/* ------------------------------------------------------------------ */
/* Section 2 — Secret password                                         */
/* ------------------------------------------------------------------ */

export const LOCK_INTRO = `Achha ji, kya laga itna easy hoga aage jana!

Ek secret password guess karna padega.

Hint bhi diya hai, ab dekhte hain kitni smart hai!`;

export const LOCK_WRONG = 'Nahi nahi, thoda aur dimaag laga! Ek baar phir try kar.';

export const LOCK_CORRECT = `Correct, Bhai teri guessing skills toh achhi hain.`;

/* ------------------------------------------------------------------ */
/* Section 3 — Christmas letter                                        */
/* ------------------------------------------------------------------ */

export const LETTER_PROMPT = 'Tere liye ek chhota sa letter hai.';

/**
 * EDIT ME — put your real letter for Sakshi here.
 */
export const LETTER_FALLBACK = `Hey Sakshi!

Sabse pehle toh, itna sab dekh ke zyada emotional mat ho jaana. Itna bhi kuch extraordinary nahi kiya hai.

Waise, mujhe laga Christmas pe Santa sabko gifts deta hai, toh socha iss baar main bhi thoda Santa ban jaata hoon.

I hope tujhe ye chhota sa surprise dekh ke maza aayega. Aur haan, patience rakhna, har cheez mein jaldi karne ki zarurat nahi hai. Waise bhi tu busy toh rehti hi hai!

Chal, ab jaldi kar abhi nahi toh important chizo ke liye late ho jaaega.

Enjoy! ❤️`;

/* ------------------------------------------------------------------ */
/* Section 4 — Gift boxes                                              */
/* ------------------------------------------------------------------ */

export const GIFTS_PROMPT = `Achha, ab gifts ki baari! 🎁

Teen chhote surprises hain.

Dekhte hain tujhe kaunsa pasand aata hai!`;

export const GIFTS = [
  {
    title: 'Gift No. 1 🎁',
    message:
      'A little reminder that you deserve all the happiness, beautiful moments and ofc the best momo. ❤️',
  },
  {
    title: 'Gift No. 2 🎁',
    message: `Ek baat toh hai, teri smile mast hai.

Bas aise hi smile karti rehna!`,
  },
  {
    title: 'Gift No. 3 🎁',
    message: `Official certificate:

Certified interesting person.

Valid till: Forever (No renewal required!)`,
  },
];

/* ------------------------------------------------------------------ */
/* Section 5 — Getting to know you                                     */
/* ------------------------------------------------------------------ */

export const QUESTIONS_EYEBROW = "Let's get to know you";

export const QUESTION_PLAYFUL = {
  two: 'Hmm, interesting choices!',
  three: 'Achhaaa, options badhte ja rahe hain!',
  four: 'Madam, choices toh kaafi saari hain!',
  nearlyAll: 'Abhi kya saare select karegi kya? Thoda toh choose kar!',
} as const;

export const QUESTIONS: Question[] = [
  {
    key: 'cuisine',
    eyebrow: QUESTIONS_EYEBROW,
    prompt: `Sabse pehle, food ki baat karte hain!

Waise teri favourite cuisine kaunsi hai?`,
    options: ['Italian', 'Chinese', 'Indian', 'Momo','Mexican', 'Japanese', 'Anything tasty!', 'Other'],
    commentLabel: 'Kuch aur bhi kehna hai?',
    commentPlaceholder: 'Favourite dish bhi bata sakti ho...',
  },
  {
    key: 'travel',
    prompt: `Ek important sawaal!

Agar kahin ghoomne jaana ho, toh beaches ya mountains?`,
    options: ['Beaches', 'Mountains', 'Both!', 'Depends on the mood'],
    commentLabel: 'Kuch aur bhi kehna hai?',
    commentPlaceholder: 'Koi favourite place ya destination?',
  },
  {
    key: 'evening',
    prompt: `Imagine kar, ek free evening hai aur koi tension nahi.

Toh ideal evening kaise spend karna pasand karegi?`,
    options: [
      'Long drive with good music',
      'Good food and endless conversations',
      'Movie and a cozy blanket',
      'Exploring a new place',
      'Something completely spontaneous',
    ],
    commentLabel: 'Kuch aur bhi kehna hai?',
    commentPlaceholder: 'Apni ideal evening describe kar sakti hai...',
  },
  {
    key: 'drinks',
    prompt: `Achha, ek aur important choice!

Peene me kya pasand hai?`,
    options: ['Chai', 'Coffee', 'Diet Coke', 'Cocktails', 'Beer', 'Whisky on the rocks', 'Depends on the mood', 'All of the above!'],
    commentLabel: 'Kuch aur bhi kehna hai?',
    commentPlaceholder: 'Favourite drink bhi bata sakti ho...',
  },
  {
    key: 'plans',
    prompt: 'Outings ke maamle mein tum kaisi hai?',
    options: [
      'Spontaneous plans!',
      'Proper planning is necessary.',
      'A little bit of both.',
      'Depends on the people and situation.',
    ],
    commentLabel: 'Kuch aur bhi kehna hai?',
    commentPlaceholder: 'Koi funny experience ya example?',
  },
  {
    key: 'talk',
    prompt: 'Achha, teri conversation style kaisi hai?',
    options: [
      'Mostly silly and funny conversations.',
      'Deep conversations about life.',
      'Gossip and random stories.',
      'A little bit of everything.',
      'Depends on the person.',
    ],
    commentLabel: 'If depends on the person, then mere saath?',
    commentPlaceholder: 'Genuinely bata...',
  },
  {
    key: 'dream',
    prompt: `Last question for this section!

Agar abhi ek free trip milegi agar, toh duniya mein kahaan jaana chahegi?`,
    options: [],
    writtenLabel: 'Dream destination bata...',
    writtenPlaceholder: 'Dream destination bata...',
    commentLabel: 'Kuch aur bhi kehna hai?',
    commentPlaceholder: 'Kyun jaana hai wahan? Koi particular reason?',
  },
];

export const QUESTIONS_COMPLETE = 'Ho gaya! Saare sawaal complete.';

/* ------------------------------------------------------------------ */
/* Section 6 — Dating apps                                             */
/* ------------------------------------------------------------------ */

export const DATING_EYEBROW = 'Thoda different sawaal';

export const DATING_PROMPT = `Achha, ek interesting question hai...

Waise dating apps ko lekar tere kya thoughts hain?

Like, do you think dating apps are actually a good way to meet someone, ya phir naturally kisi se milna is better?`;

export const DATING_OPTIONS = [
  'Dating apps are actually good.',
  'Not really my thing.',
  'Depends on the person.',
  'Prefer meeting someone naturally.',
  'Never thought about it.',
];

export const DATING_OPINION_LABEL = 'Achha, apna opinion bhi batao!';
export const DATING_OPINION_PLACEHOLDER = "Jo genuinely lagta hai, woh batao... I'm curious!";
export const DATING_COMMENT_LABEL = 'Kuch aur add karna hai?';
export const DATING_COMMENT_PLACEHOLDER = 'Jo mann mein aaye, yahan likh sakti hai...';

export const DATING_AFTER = `Interesting! Is topic pe toh kabhi properly baat karni padegi.`;

/* ------------------------------------------------------------------ */
/* Section feedback (shown only after the hidden star game)             */
/* ------------------------------------------------------------------ */

export const FEEDBACK_HEADING = 'Achha, ye chhota sa game kaisa laga?';

export const FEEDBACK_REACTIONS = ['Bahut achha laga', 'Achha laga', 'Theek tha', 'Zyada pasand nahi aaya'];

export const FEEDBACK_LABEL = 'Kuch aur bolna hai?';
export const FEEDBACK_PLACEHOLDER = 'Apna feedback ya koi random thought likh sakti hai...';

/* ------------------------------------------------------------------ */
/* Section 7 — Hidden star game                                        */
/* ------------------------------------------------------------------ */

export const STARS_PROMPT = `Okay, ab ek chhota sa game! ⭐

Screen par kahin teen hidden stars chhupe hue hain.

Dhoondh paaegi?`;

export const STARS_TOTAL = 3;

/** Percent coordinates inside `.sky` — all comfortably inside the frame. */
export const STAR_POSITIONS: Array<{ x: number; y: number; label: string }> = [
  { x: 16, y: 22, label: 'Hidden star, top left' },
  { x: 79, y: 34, label: 'Hidden star, middle right' },
  { x: 46, y: 72, label: 'Hidden star, lower middle' },
];

export const STARS_COMPLETE = `Yay! ❤️

Ye toh obvious tha ekk star baki ke stars toh dhoondh hi leta.

Ismein surprise hone wali kya baat hai?`;

/* ------------------------------------------------------------------ */
/* Section 8 — Personal appreciation                                   */
/* ------------------------------------------------------------------ */

export const APPRECIATION_LINES = [
  'Ek baat bolun?',
  'Bhai tu mere lame jokes pe bhi kitna jyada hasti hai',
  "And haan, you're pretty too. Tab complements handeling sikhne ke liye bola tha, but abhi genuinely bol raha hu.",
  'Baaki abhi toh ek dusre ko jaan hi rahe hain. Abhi kaafi kuch jaan-na baaki hai.',
  "But jitni bhi baatein hoti hain, I genuinely enjoy them.",
  'Bas, socha bol doon.',
];

/* ------------------------------------------------------------------ */
/* Section 9 — The pending meetup                                      */
/* ------------------------------------------------------------------ */

export const MEETUP_PROMPT = `Waise, meetup is still pending...

Ek minute, mujhe ekk baat bta tu kya itna busy rehti hai ki tere paas meetup ke liye time nahi hai?

And calls and whatsapp thik hai but milke jyada jaan paaenge ekk dusre ko. Atleast me. 

Maine jitni bhi baat ki hai tujhse, you seem to be very interesting, and I would like to know you better!

Mene ekk jagah dhundhi hai bohot mast hai woh, waha jaate hai kuch accha sa khaate hain, I mean momo, and humara drinks ka bhi decide hua tha, so woh bhi.

Ik dono ke schedules kaafi busy chal rahe hai.

But jaate hai yaar jaldi!`;

export const MEETUP_OPTION_YES = 'Next weekend pakka!';
export const MEETUP_OPTION_LATER = 'Next weekend pakka! Tumhare paas koi aur option nahi hai, just like I do not have one either(Am I not or am I not ref).';

export const MEETUP_RESPONSE_YES = `Yay! ❤️`;

export const MEETUP_RESPONSE_LATER = `Yay! ❤️`;

/* ------------------------------------------------------------------ */
/* Section 10 — Final surprise                                         */
/* ------------------------------------------------------------------ */

export const FINAL_PROMPT = 'Ek last surprise baaki hai! 🎁';

export const FINAL_MESSAGE = `Merry Christmas, Sakshi! ❤️

Me nahi karta ye sab kisike liye, but aaj bore ho raha tha isliye banaya.😏

I hope tujhe accha laga hoga ye sab.

Honestly, ye banane mein mera mast timepass hogaya.

So, enjoy your Christmas, have lots of good food again momo, keep smiling and take care!

Aur thoda kam busy raha kar.

Merry Christmas once again! 🎄`;

export const FINAL_REPLAY = 'Once again? 🎄';

/* ------------------------------------------------------------------ */
/* Disclosure + submission                                             */
/* ------------------------------------------------------------------ */

export const DISCLOSURE =
  'Waise, jo answers degi that I can see, so dhyaan se answer karna.';

export const SUBMIT_CTA = 'Submit';
export const SUBMIT_SUCCESS = `Submitted ❤️`;
export const SUBMIT_ERROR = 'Submit nahi hua!';
export const SUBMIT_NETWORK_ERROR = 'Network thik kar pehle😏';
