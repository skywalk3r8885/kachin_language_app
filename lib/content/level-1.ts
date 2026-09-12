import type { Lesson } from "./types";

/**
 * LEVEL 1 — single words.
 *
 * Kachin is written as tokens matching the recording filenames:
 *   "-" = one unit, one sound file       ("jahpawt-manap")
 *   "_" = separate units, separate files ("shani_ka-ang" = shani + ka-ang)
 * See lib/content/phrase.ts for the full grammar.
 *
 * Teaching shows 3 words per page. Image-choice and listen-choice questions
 * pick their answer at random from `pool`, so retaking a lesson tests a
 * different word without writing a second question.
 */

export const LEVEL_1_LESSONS: Lesson[] = [
  {
    id: "l1-greeting",
    title: "Greeting",
    description: "Times of day, feelings, and how to say hello.",
    audioDir: "level_1_Greeting",
    teachPageSize: 3,
    teach: [
      {
        token: "ngwi-pyaw-ai",
        english: "Good/Pleasent",
        image: "/images/words/ngwi-pyaw-ai.png",
      },
      {
        token: "jahpawt-manap",
        english: "morning",
        image: "/images/words/jahpawt-manap.png",
      },
      { token: "shani", english: "day", image: "/images/words/shani.png" },
      {
        token: "shani_ka-ang",
        english: "afternoon",
        glosses: { shani: "day", "ka-ang": "mid" },
        // "ka-ang" keeps its hyphen — it's one word spelled that way.
        unitDisplay: { "ka-ang": "ka-ang" },
        image: "/images/words/shani_ka-ang.png",
      },
      { token: "shana", english: "night", image: "/images/words/shana.png" },
      {
        token: "shana_yuptung",
        english: "mid night",
        glosses: { shana: "night", yuptung: "mid" },
        image: "/images/words/shana_yuptung.png",
      },
      {
        token: "hkam-kaja-i",
        english: "how are you",
        image: "/images/words/hkam-kaja-i.png",
      },
      { token: "kabu-ai", english: "happy", image: "/images/words/kabu-ai.png" },
      {
        token: "chyeju-kaba",
        english: "thanks",
        image: "/images/words/chyeju-kaba.png",
      },
      { token: "mying", english: "name", image: "/images/words/mying.png" },
    ],
    challenges: [
      {
        type: "IMAGE_CHOICE",
        id: "l1-greeting-img-1",
        question: "What does this image mean?",
        pool: ["jahpawt-manap", "shani_ka-ang", "shana_yuptung"],
      },
      {
        type: "IMAGE_CHOICE",
        id: "l1-greeting-img-2",
        question: "What does this image mean?",
        pool: ["kabu-ai", "chyeju-kaba", "ngwi-pyaw-ai"],
      },
      {
        type: "LISTEN_CHOICE",
        id: "l1-greeting-listen-1",
        question: "Listen and choose the correct word",
        pool: ["ngwi-pyaw-ai", "chyeju-kaba", "mying"],
      },
      {
        type: "LISTEN_CHOICE",
        id: "l1-greeting-listen-2",
        question: "Listen and choose the correct word",
        pool: ["shani_ka-ang", "hkam-kaja-i", "chyeju-kaba"],
      },
      {
        type: "SPELL",
        id: "l1-greeting-spell-mying",
        target: "mying",
        chunks: ["m", "y", "ing"],
      },
      {
        type: "SPELL",
        id: "l1-greeting-spell-chyeju-kaba",
        target: "chyeju-kaba",
        chunks: ["chye", "ju", "ka", "ba"],
      },
      {
        type: "SPELL",
        id: "l1-greeting-spell-ngwi-pyaw-ai",
        target: "ngwi-pyaw-ai",
        chunks: ["ng", "wi", "py", "aw", "ai"],
      },
      {
        type: "SPELL",
        id: "l1-greeting-spell-hkam-kaja-i",
        target: "hkam-kaja-i",
        chunks: ["hk", "am", "ka", "ja", "i"],
      },
    ],
  },

  {
    id: "l1-family",
    title: "Family",
    description: "The people at home.",
    audioDir: "level_1_Family",
    teachPageSize: 3,
    teach: [
      { token: "kahpu", english: "brother", image: "/images/words/kahpu.png" },
      {
        token: "kanau",
        english: "younger brother",
        image: "/images/words/kanau.png",
      },
      {
        token: "kahpu-kanau",
        english: "siblings",
        image: "/images/words/kahpu-kanau.png",
      },
      {
        token: "kashawng",
        english: "sister",
        image: "/images/words/kashawng.png",
      },
      { token: "anu", english: "mother", image: "/images/words/anu.png" },
      { token: "awa", english: "father", image: "/images/words/awa.png" },
    ],
    extras: [
      // Only ever a wrong answer here, and only recorded under Level 2.
      { token: "kana", english: "sister", audioDir: "level_2_Family" },
    ],
    challenges: [
      {
        type: "IMAGE_CHOICE",
        id: "l1-family-img-1",
        question: "What does this image mean?",
        pool: ["kahpu", "kashawng", "kahpu-kanau"],
      },
      {
        type: "IMAGE_CHOICE",
        id: "l1-family-img-2",
        question: "What does this image mean?",
        pool: ["anu", "awa"],
      },
      {
        type: "LISTEN_CHOICE",
        id: "l1-family-listen-1",
        question: "Listen and choose the correct word",
        pool: ["kanau", "kana", "anu"],
      },
      {
        type: "SPELL",
        id: "l1-family-spell-kahpu-kanau",
        target: "kahpu-kanau",
        chunks: ["ka", "hpu", "ka", "nau"],
      },
      {
        type: "SPELL",
        id: "l1-family-spell-kashawng",
        target: "kashawng",
        chunks: ["ka", "sh", "awng"],
      },
    ],
  },

  {
    id: "l1-school",
    title: "School",
    description: "Around the classroom.",
    audioDir: "level_1_School",
    teachPageSize: 3,
    teach: [
      { token: "jawng", english: "school", image: "/images/words/jawng.png" },
      {
        token: "jawng-up-sara-kaba",
        english: "headmaster",
        image: "/images/words/jawng-up-sara-kaba.png",
      },
      {
        token: "jawng_dat-ten",
        english: "school holiday",
        glosses: { jawng: "school", "dat-ten": "holiday" },
        image: "/images/words/jawng_dat-ten.png",
      },
      {
        token: "jawng-ma",
        english: "student",
        image: "/images/words/jawng-ma.png",
      },
      {
        token: "jawng_gawk",
        english: "classroom",
        glosses: { jawng: "school", gawk: "room" },
        image: "/images/words/jawng_gawk.png",
      },
    ],
    challenges: [
      {
        type: "IMAGE_CHOICE",
        id: "l1-school-img-1",
        question: "What does this image mean?",
        pool: ["jawng-ma", "jawng-up-sara-kaba"],
      },
      {
        type: "IMAGE_CHOICE",
        id: "l1-school-img-2",
        question: "What does this image mean?",
        pool: ["jawng", "jawng_gawk"],
      },
      {
        type: "LISTEN_CHOICE",
        id: "l1-school-listen-1",
        question: "Listen and choose the correct word",
        pool: ["jawng_dat-ten", "jawng-up-sara-kaba", "jawng-ma"],
      },
      {
        type: "SPELL",
        id: "l1-school-spell-headmaster",
        target: "jawng-up-sara-kaba",
        chunks: ["ja", "wng", "up", "sa", "ra", "ka", "ba"],
      },
      {
        type: "SPELL",
        id: "l1-school-spell-holiday",
        target: "jawng_dat-ten",
        chunks: ["ja", "wng", "dat", "ten"],
      },
    ],
  },

  {
    id: "l1-pet",
    title: "Pet",
    description: "Animals at home.",
    audioDir: "level_1_Pet",
    teachPageSize: 3,
    teach: [
      { token: "gwi", english: "dog", image: "/images/words/gwi.png" },
      { token: "nyau", english: "cat", image: "/images/words/nyau.png" },
      { token: "hkaike", english: "parrot", image: "/images/words/hkaike.png" },
    ],
    challenges: [
      {
        type: "IMAGE_CHOICE",
        id: "l1-pet-img-1",
        question: "What does this image mean?",
        pool: ["gwi", "nyau", "hkaike"],
      },
      {
        type: "LISTEN_CHOICE",
        id: "l1-pet-listen-1",
        question: "Listen and choose the correct word",
        pool: ["gwi", "nyau", "hkaike"],
      },
      {
        type: "SPELL",
        id: "l1-pet-spell-hkaike",
        target: "hkaike",
        chunks: ["hk", "ai", "ke"],
      },
    ],
  },

  {
    id: "l1-activities",
    title: "Activities",
    description: "Things to do and people to do them with.",
    audioDir: "level_1_Activities",
    teachPageSize: 3,
    teach: [
      { token: "gawdin", english: "football", image: "/images/words/gawdin.png" },
      { token: "ginsup", english: "play", image: "/images/words/ginsup.png" },
      {
        token: "nga-hkwi",
        english: "fishing",
        image: "/images/words/nga-hkwi.png",
      },
      {
        token: "sharawng",
        english: "enjoy",
        image: "/images/words/sharawng.png",
      },
      {
        token: "manang-ni",
        english: "friends",
        image: "/images/words/manang-ni.png",
      },
    ],
    challenges: [
      {
        type: "IMAGE_CHOICE",
        id: "l1-activities-img-1",
        question: "What does this image mean?",
        pool: ["nga-hkwi", "gawdin", "manang-ni"],
      },
      {
        type: "LISTEN_CHOICE",
        id: "l1-activities-listen-1",
        question: "Listen and choose the correct word",
        pool: ["manang-ni", "sharawng", "ginsup"],
      },
      {
        type: "SPELL",
        id: "l1-activities-spell-gawdin",
        target: "gawdin",
        chunks: ["gaw", "din"],
      },
      {
        type: "SPELL",
        id: "l1-activities-spell-nga-hkwi",
        target: "nga-hkwi",
        chunks: ["nga", "hk", "wi"],
      },
    ],
  },

  {
    id: "l1-food",
    title: "Food",
    description: "What's on the table, and whether you like it.",
    audioDir: "level_1_Food",
    teachPageSize: 3,
    teach: [
      { token: "nai", english: "taro", image: "/images/words/nai.png" },
      {
        token: "ra-sha-ai",
        english: "like to eat",
        image: "/images/words/ra-sha-ai.png",
      },
      {
        token: "shaba-si",
        display: "Shǎba si",
        english: "eggplant",
        image: "/images/words/shaba-si.png",
      },
      { token: "mu-ai", english: "delicious", image: "/images/words/mu-ai.png" },
      {
        token: "shakau-hkyeng",
        display: "Shǎkau Hkyeng",
        english: "onion",
        image: "/images/words/shakau-hkyeng.png",
      },
      {
        token: "nra-sha-ai",
        english: "don't like to eat",
        image: "/images/words/nra-sha-ai.png",
      },
      {
        token: "shakau-hparaw",
        display: "Shǎkau Hpǎraw",
        english: "garlic",
        image: "/images/words/shakau-hparaw.png",
      },
      {
        token: "bahkri-si",
        english: "tomato",
        image: "/images/words/bahkri-si.png",
      },
    ],
    challenges: [
      {
        type: "IMAGE_CHOICE",
        id: "l1-food-img-1",
        question: "What does this image mean?",
        pool: ["shaba-si", "shakau-hkyeng", "shakau-hparaw"],
      },
      {
        type: "LISTEN_CHOICE",
        id: "l1-food-listen-1",
        question: "Listen and choose the correct word",
        pool: ["ra-sha-ai", "nra-sha-ai", "mu-ai"],
      },
      {
        type: "LISTEN_CHOICE",
        id: "l1-food-listen-2",
        question: "Listen and choose the correct word",
        pool: ["shakau-hparaw", "nai", "shaba-si"],
      },
      {
        type: "SPELL",
        id: "l1-food-spell-onion",
        target: "shakau-hkyeng",
        chunks: ["Shǎ", "kau", "hky", "eng"],
      },
      {
        type: "SPELL",
        id: "l1-food-spell-garlic",
        target: "shakau-hparaw",
        chunks: ["Shǎ", "kau", "hpa", "raw"],
      },
      {
        type: "SPELL",
        id: "l1-food-spell-eggplant",
        target: "shaba-si",
        chunks: ["Shǎ", "ba", "si"],
      },
    ],
  },
];
