import type { Lesson } from "./types";

/**
 * LEVEL 4 — longer passages, then write them from memory.
 *
 * Teaching cards hold two or three sentences at once (`extraTokens`). Every
 * word is tappable for its own sound and gloss, and each sentence has its own
 * play button, because each sentence is its own recording.
 *
 * The test is TYPE_SENTENCE: one blank per word, a full stop between
 * sentences, and the sentences on separate lines. Typing is checked loosely —
 * hyphens, spaces and case are ignored — so "ngai na", "ngaina" and "Ngai-na"
 * are all accepted for `ngai-na`.
 */

export const LEVEL_4_LESSONS: Lesson[] = [
  {
    id: "l4-greeting",
    title: "Greeting",
    description: "Introduce yourself properly, and say it's good to meet.",
    audioDir: "level_4_Greeting",
    teachPageSize: 1,
    teach: [
      {
        token: "ngai-na_mying_gaw_nawki_re",
        extraTokens: ["ngai-na_amyu_mying_gaw_lahtaw_re"],
        english: "My name is Naw Ki. My family name is Lahtaw.",
        glosses: {
          "ngai-na": "my",
          mying: "name",
          gaw: "is",
          re: "is",
          amyu: "family name",
          nawki: "Naw Ki",
          lahtaw: "Lahtaw",
        },
        unitDisplay: { nawki: "Naw Ki", lahtaw: "Lahtaw" },
        linked: [["gaw", "re"]],
        image: "/images/words/mying.png",
      },
      {
        token: "nang-hte_hkrum-zup_lu-ai-majaw_kabu-ai",
        extraTokens: ["bai_hkrum_ga-i"],
        english: "It is nice to meet you. Let's meet again.",
        glosses: {
          "nang-hte": "you (with)",
          "hkrum-zup": "meet",
          "lu-ai-majaw": "to",
          "kabu-ai": "it is nice",
          bai: "again",
          hkrum: "meet",
          "ga-i": "let's",
        },
        image: "/images/sentences/hkrum-zup.png",
      },
    ],
    challenges: [
      {
        type: "TYPE_SENTENCE",
        id: "l4-greeting-type-1",
        prompt: "My family name is Lahtaw.",
        answer: ["ngai-na_amyu_mying_gaw_lahtaw_re"],
      },
      {
        type: "TYPE_SENTENCE",
        id: "l4-greeting-type-2",
        prompt: "It is nice to meet you.",
        answer: ["nang-hte_hkrum-zup_lu-ai-majaw_kabu-ai"],
      },
      {
        type: "TYPE_SENTENCE",
        id: "l4-greeting-type-3",
        prompt: "Good morning.",
        answer: ["ngwi-pyaw-ai_jahpawt"],
      },
      {
        type: "TYPE_SENTENCE",
        id: "l4-greeting-type-4",
        prompt: "Have a good night.",
        answer: ["ngwi-pyaw-ai_shana"],
      },
    ],
  },

  {
    id: "l4-family",
    title: "Family",
    description: "Talk about your siblings and what your parents do.",
    audioDir: "level_4_Family",
    teachPageSize: 1,
    teach: [
      {
        token: "nang-kaw_kahpu-kanau_nga-ai_i",
        extraTokens: ["ngai-kaw_kahpu_langai_hte_kana_langai_nga-ai"],
        english: "Do you have any siblings? I have a brother and a sister.",
        glosses: {
          "nang-kaw": "you",
          "kahpu-kanau": "siblings",
          "nga-ai": "have",
          i: "Do?",
          "ngai-kaw": "I",
          kahpu: "brother",
          langai: "a (one)",
          hte: "and",
          kana: "sister",
        },
        image: "/images/words/kahpu-kanau.png",
      },
      {
        token: "ngai-na_awa_gaw_jawng-sara_re",
        extraTokens: ["ngai-na_anu_gaw_tsi-sarama_re"],
        english: "My father is a teacher. My mother is a nurse.",
        glosses: {
          "ngai-na": "my",
          awa: "father",
          gaw: "is",
          re: "is",
          "jawng-sara": "a teacher",
          anu: "mother",
          "tsi-sarama": "a nurse",
        },
        linked: [["gaw", "re"]],
        image: "/images/sentences/jawng-sara.png",
      },
    ],
    challenges: [
      {
        type: "TYPE_SENTENCE",
        id: "l4-family-type-1",
        prompt: "My father is a teacher. My mother is a nurse.",
        answer: ["ngai-na_awa_gaw_jawng-sara_re", "ngai-na_anu_gaw_tsi-sarama_re"],
      },
      {
        type: "TYPE_SENTENCE",
        id: "l4-family-type-2",
        prompt: "Do you have siblings?",
        answer: ["nang-kaw_kahpu-kanau_nga-ai_i"],
      },
      {
        type: "TYPE_SENTENCE",
        id: "l4-family-type-3",
        prompt: "I have an elder brother.",
        answer: ["ngai-kaw_kahpu_langai_nga-ai"],
      },
    ],
  },

  {
    id: "l4-school",
    title: "School",
    description: "Getting to school, and what you do in the holidays.",
    audioDir: "level_4_School",
    teachPageSize: 1,
    teach: [
      {
        token: "nang_jawng_de_gara-hku_sa-ai_i",
        extraTokens: ["ngai_wanleng_hte_jawng_sa-ai"],
        english: "How do you go to school? I go to school by train.",
        glosses: {
          nang: "you",
          jawng: "school",
          de: "to",
          "gara-hku": "how",
          "sa-ai": "go",
          i: "do?",
          ngai: "I",
          wanleng: "train",
          hte: "by",
        },
        image: "/images/sentences/wanleng.png",
      },
      {
        token: "ngai_jawng_dat-ten_hta_gawdin_ginsup-ai",
        english: "I play football during school holidays.",
        glosses: {
          ngai: "I",
          jawng: "school",
          "dat-ten": "holidays",
          hta: "during",
          gawdin: "football",
          "ginsup-ai": "play",
        },
        image: "/images/words/gawdin.png",
      },
    ],
    challenges: [
      {
        type: "TYPE_SENTENCE",
        id: "l4-school-type-1",
        prompt: "I am a student.",
        answer: ["ngai-gaw_jawng-ma_langai_re"],
      },
      {
        type: "TYPE_SENTENCE",
        id: "l4-school-type-2",
        prompt: "How do you go to school? I go to school by train.",
        answer: ["nang_jawng_de_gara-hku_sa-ai_i", "ngai_wanleng_hte_jawng_sa-ai"],
      },
      {
        type: "TYPE_SENTENCE",
        id: "l4-school-type-3",
        prompt: "I play football during school holidays.",
        answer: ["ngai_jawng_dat-ten_hta_gawdin_ginsup-ai"],
      },
    ],
  },

  {
    id: "l4-pet",
    title: "Pet",
    description: "Introduce your animals by name.",
    audioDir: "level_4_Pet",
    teachPageSize: 1,
    teach: [
      {
        token: "ngai-kaw_gwi_langai_nga-ai",
        extraTokens: ["shi-na_mying_gaw_molly_re"],
        english: "I have a dog. Her name is Molly.",
        glosses: {
          "ngai-kaw": "I",
          gwi: "dog",
          langai: "a (one)",
          "nga-ai": "have",
          "shi-na": "her (its)",
          mying: "name",
          gaw: "is",
          re: "is",
          molly: "Molly",
        },
        unitDisplay: { molly: "Molly" },
        linked: [["gaw", "re"]],
        image: "/images/words/gwi.png",
      },
      {
        token: "ngai_nyau-hpe_grai_ra-ai",
        english: "I love cat so much.",
        glosses: {
          ngai: "I",
          "nyau-hpe": "cat",
          grai: "so",
          "ra-ai": "love",
        },
        image: "/images/words/nyau.png",
      },
    ],
    challenges: [
      {
        type: "TYPE_SENTENCE",
        id: "l4-pet-type-1",
        prompt: "I love cat so much.",
        answer: ["ngai_nyau-hpe_grai_ra-ai"],
      },
      {
        type: "TYPE_SENTENCE",
        id: "l4-pet-type-2",
        prompt: "I have a dog. Her name is Molly.",
        answer: ["ngai-kaw_gwi_langai_nga-ai", "shi-na_mying_gaw_molly_re"],
      },
    ],
  },

  {
    id: "l4-activities",
    title: "Activities",
    description: "Say what you play and what you did today.",
    audioDir: "level_4_Activities",
    teachPageSize: 1,
    teach: [
      {
        token: "ngai_gawdin_ginsup-ai",
        english: "I play football/soccer.",
        glosses: { ngai: "I", gawdin: "football", "ginsup-ai": "play" },
        image: "/images/words/gawdin.png",
      },
      {
        // Three recordings: the first sentence, the linking word on its own,
        // then the second sentence. Each gets its own line and play button.
        token: "ngai_nga-hkwi_grai_sharawng-ai",
        extraTokens: ["dai-majaw", "daini_awa_hte_nga-hkwi_sa-ai"],
        english:
          "I enjoy fishing very much. So, I went fishing with my father today.",
        glosses: {
          ngai: "I",
          "nga-hkwi": "fishing",
          grai: "very much",
          "sharawng-ai": "love/enjoy",
          "dai-majaw": "so",
          daini: "today",
          awa: "(my) father",
          hte: "with",
          "sa-ai": "went",
        },
        image: "/images/sentences/awa-nga-hkwi.png",
      },
    ],
    challenges: [
      {
        type: "TYPE_SENTENCE",
        id: "l4-activities-type-1",
        prompt: "I enjoy fishing very much. So, I went fishing with my father today.",
        // Two written lines; the second is two recordings joined.
        answer: [
          "ngai_nga-hkwi_grai_sharawng-ai",
          ["dai-majaw", "daini_awa_hte_nga-hkwi_sa-ai"],
        ],
      },
    ],
  },

  {
    id: "l4-food",
    title: "Food",
    description: "Say what you like and what you want added.",
    audioDir: "level_4_Food",
    teach: [
      {
        token: "ngai_nai_shatmai-ntsin_grai_ra-ai",
        english: "I like Taro soup so much.",
        glosses: {
          ngai: "I",
          nai: "taro",
          "shatmai-ntsin": "soup",
          grai: "so much",
          "ra-ai": "like",
        },
        image: "/images/words/nai.png",
      },
      {
        token: "ngai_burger_kaw_bahkri-si_hte_shakau-hkyeng_bang_mayu-ai",
        english: "I want to add tomato and onion in my burger.",
        glosses: {
          ngai: "I",
          burger: "burger",
          kaw: "in",
          "bahkri-si": "tomato",
          hte: "and",
          "shakau-hkyeng": "onion",
          bang: "add",
          "mayu-ai": "want to",
        },
        unitDisplay: { "shakau-hkyeng": "Shǎkau Hkyeng" },
        image: "/images/sentences/burger.png",
      },
    ],
    teachPageSize: 1,
    challenges: [
      {
        type: "TYPE_SENTENCE",
        id: "l4-food-type-1",
        prompt: "I like Taro soup so much.",
        answer: ["ngai_nai_shatmai-ntsin_grai_ra-ai"],
      },
      {
        type: "TYPE_SENTENCE",
        id: "l4-food-type-2",
        prompt: "I want to add tomato and onion in my burger.",
        answer: ["ngai_burger_kaw_bahkri-si_hte_shakau-hkyeng_bang_mayu-ai"],
      },
    ],
  },
];
