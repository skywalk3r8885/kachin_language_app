import type { Lesson } from "./types";

/**
 * LEVEL 3 — testing only, no teaching stage.
 *
 * Two question types:
 *  - MATCH_MEANING: pick which of three Kachin phrases carries an English
 *    meaning. Every option has a play button so the learner can listen to all
 *    three before choosing.
 *  - BUILD_SENTENCE: assemble a sentence from scattered words. The bank holds
 *    distractors that shouldn't be used, so the learner presses Check when
 *    ready. On success the whole sentence plays and stays replayable.
 *
 * Phrases used only as wrong answers live in `extras`.
 */

export const LEVEL_3_LESSONS: Lesson[] = [
  {
    id: "l3-greeting",
    title: "Greeting",
    description: "Match phrases to their meaning, then build them yourself.",
    audioDir: "level_3_Greeting",
    teachPageSize: 1,
    teach: [],
    extras: [
      {
        token: "ngai-na_mying_gaw_nawki_re",
        english: "My name is Naw Ki",
        unitDisplay: { nawki: "Naw Ki" },
      },
      { token: "ngwi-pyaw-ai_jahpawt", english: "Good morning" },
      { token: "chyeju-kaba-sai", english: "Thanks" },
      { token: "hkam-kaja-ai", english: "I am well" },
      { token: "shat-sha-ngut_sai-i", english: "Have you eaten yet?" },
      {
        token: "hkrum-zup_lu-ai-majaw_kabu-ai",
        english: "It is nice to meet you",
      },
      { token: "nang_shat-sha-ngut_sai-i", english: "Have you eaten yet?" },
      { token: "ngwi-pyaw-ai_shana_rai-u-ga", english: "Have a good night" },
    ],
    challenges: [
      {
        type: "MATCH_MEANING",
        id: "l3-greeting-match-1",
        question:
          'Which phrase below is matched with "Sha-Chyen Sha-ga ai (introducing)"?',
        options: [
          "ngai-na_mying_gaw_nawki_re",
          "ngwi-pyaw-ai_jahpawt",
          "chyeju-kaba-sai",
        ],
        answer: "ngai-na_mying_gaw_nawki_re",
      },
      {
        type: "MATCH_MEANING",
        id: "l3-greeting-match-2",
        question: 'Which phrase below is matched with "Chyeju dum ai (gratitude)"?',
        options: ["hkam-kaja-ai", "chyeju-kaba-sai", "shat-sha-ngut_sai-i"],
        answer: "chyeju-kaba-sai",
      },
      {
        type: "BUILD_SENTENCE",
        id: "l3-greeting-build-1",
        target: "hkrum-zup_lu-ai-majaw_kabu-ai",
        words: [
          "pyaw",
          "hkrum-zup",
          "jahpawt",
          "lu-ai-majaw",
          "shana",
          "kabu-ai",
          "mying",
        ],
      },
      {
        type: "BUILD_SENTENCE",
        id: "l3-greeting-build-2",
        target: "nang_shat-sha-ngut_sai-i",
        words: ["mying", "shat-sha-ngut", "sai-i", "gaw", "nang"],
      },
      {
        type: "BUILD_SENTENCE",
        id: "l3-greeting-build-3",
        target: "ngwi-pyaw-ai_shana_rai-u-ga",
        words: ["ngwi-pyaw-ai", "hkrum-zup", "shana", "rai-u-ga"],
      },
    ],
  },

  {
    id: "l3-family",
    title: "Family",
    description: "Match phrases to their meaning, then build them yourself.",
    audioDir: "level_3_Family",
    teachPageSize: 1,
    teach: [],
    extras: [
      { token: "kahpu-kanau", english: "siblings" },
      { token: "jawng-sara", english: "a teacher" },
      { token: "shaba-si", display: "Shǎba si", english: "eggplant" },
      { token: "nang-kaw_kahpu-kanau_nga-ai_i", english: "Do you have siblings?" },
      {
        token: "ngai-na_anu_gaw_asak_malishi-manga_ning_re",
        english: "My mother is 45 years old.",
      },
    ],
    challenges: [
      {
        type: "MATCH_MEANING",
        id: "l3-family-match-1",
        question: 'Which phrase below is matched with "Nta masha (family members)"?',
        options: ["kahpu-kanau", "jawng-sara", "shaba-si"],
        answer: "kahpu-kanau",
      },
      {
        type: "BUILD_SENTENCE",
        id: "l3-family-build-1",
        target: "nang-kaw_kahpu-kanau_nga-ai_i",
        words: ["i", "anu", "kahpu-kanau", "nga-ai", "nang-kaw", "asak"],
      },
      {
        type: "BUILD_SENTENCE",
        id: "l3-family-build-2",
        target: "ngai-na_anu_gaw_asak_malishi-manga_ning_re",
        words: [
          "anu",
          "malishi-manga",
          "ning",
          "gaw",
          "kahpu",
          "ngai-na",
          "asak",
          "re",
          "langai",
        ],
      },
    ],
  },

  {
    id: "l3-school",
    title: "School",
    description: "Match phrases to their meaning, then build them yourself.",
    audioDir: "level_3_School",
    teachPageSize: 1,
    teach: [],
    extras: [
      { token: "jawng-ma", english: "student" },
      { token: "gawdin", english: "football" },
      { token: "wanleng", english: "train" },
      {
        token: "ngai_jawng_dat-ten_hta_grai_pyaw-ai",
        english: "I am so happy during the school holidays",
      },
      { token: "ngai_jawng_gawk_de_sa_na", english: "I will go to the classroom" },
    ],
    challenges: [
      {
        type: "MATCH_MEANING",
        id: "l3-school-match-1",
        question: 'Which phrase/word below is matched with "Jawng (school)"?',
        options: ["jawng-ma", "gawdin", "wanleng"],
        answer: "jawng-ma",
      },
      {
        type: "BUILD_SENTENCE",
        id: "l3-school-build-1",
        target: "ngai_jawng_dat-ten_hta_grai_pyaw-ai",
        words: ["pyaw-ai", "gawk", "ngai", "dat-ten", "jawng", "grai", "hta"],
      },
      {
        type: "BUILD_SENTENCE",
        id: "l3-school-build-2",
        target: "ngai_jawng_gawk_de_sa_na",
        words: ["sa", "gawk", "ngai", "wanleng", "hte", "jawng", "de", "na"],
      },
    ],
  },

  {
    id: "l3-pet",
    title: "Pet",
    description: "Match words to their meaning, then build a sentence.",
    audioDir: "level_3_Pet",
    teachPageSize: 1,
    teach: [],
    extras: [
      { token: "gwi", english: "dog" },
      { token: "nyau", english: "cat" },
      { token: "hkaike", english: "parrot" },
      { token: "ngai-kaw_gwi_langai_nga-ai", english: "I have a dog" },
    ],
    challenges: [
      {
        type: "MATCH_MEANING",
        id: "l3-pet-match-1",
        question: "Which phrase/word below is a pet that can fly?",
        options: ["gwi", "nyau", "hkaike"],
        answer: "hkaike",
      },
      {
        type: "BUILD_SENTENCE",
        id: "l3-pet-build-1",
        target: "ngai-kaw_gwi_langai_nga-ai",
        words: ["langai", "re", "nga-ai", "ngai-kaw", "gwi", "na", "mying", "gaw"],
      },
    ],
  },

  {
    id: "l3-activities",
    title: "Activities",
    description: "Match words to their meaning, then build a sentence.",
    audioDir: "level_3_Activities",
    teachPageSize: 1,
    teach: [],
    extras: [
      { token: "nga-hkwi", english: "fishing" },
      { token: "computer-game", english: "computer game" },
      { token: "daini", english: "today" },
      {
        token: "daini_awa_hte_nga-hkwi_sa-ai",
        english: "I went fishing with my father today",
      },
    ],
    challenges: [
      {
        type: "MATCH_MEANING",
        id: "l3-activities-match-1",
        question: "Which phrase/word below is an outdoor natural activity?",
        options: ["nga-hkwi", "computer-game", "daini"],
        answer: "nga-hkwi",
      },
      {
        type: "BUILD_SENTENCE",
        id: "l3-activities-build-1",
        target: "daini_awa_hte_nga-hkwi_sa-ai",
        words: [
          "nga-hkwi",
          "sa-ai",
          "gawdin",
          "awa",
          "daini",
          "hte",
          "computer-game",
        ],
      },
    ],
  },

  {
    id: "l3-food",
    title: "Food",
    description: "Match words to their meaning, then build a sentence.",
    audioDir: "level_3_Food",
    teachPageSize: 1,
    teach: [],
    extras: [
      { token: "bahkri-si", english: "tomato" },
      { token: "burger", english: "burger" },
      { token: "nai", english: "taro" },
      {
        token: "ngai_shakau-hparaw_sha-ai",
        english: "I eat garlic",
        unitDisplay: { "shakau-hparaw": "shǎkau hpǎraw" },
      },
    ],
    challenges: [
      {
        type: "MATCH_MEANING",
        id: "l3-food-match-1",
        question: "Which phrase/word below is used for making salad?",
        options: ["bahkri-si", "burger", "nai"],
        answer: "bahkri-si",
      },
      {
        type: "BUILD_SENTENCE",
        id: "l3-food-build-1",
        target: "ngai_shakau-hparaw_sha-ai",
        words: ["ngai", "shakau-hparaw", "sha-ai", "kaw", "ginsup-ai"],
      },
    ],
  },
];
