import type { Lesson } from "./types";

/**
 * LEVEL 2 — full sentences.
 *
 * One sentence per teaching page, shuffled each attempt. Every unit of a
 * sentence carries its own gloss and its own recording, so tapping a word
 * shows the English and plays just that word; the button at the end of the
 * sentence plays the whole thing.
 *
 * `linked` marks units that share one meaning (e.g. "gaw" and "re" both mean
 * "is") — they're underlined together.
 */

export const LEVEL_2_LESSONS: Lesson[] = [
  {
    id: "l2-greeting",
    title: "Greeting",
    description: "Say hello, introduce yourself, and be polite.",
    audioDir: "level_2_Greeting",
    teachPageSize: 1,
    teachShuffle: true,
    teach: [
      {
        token: "ngwi-pyaw-ai_jahpawt",
        english: "Good morning",
        glosses: { "ngwi-pyaw-ai": "Good", jahpawt: "morning" },
        image: "/images/words/jahpawt-manap.svg",
      },
      {
        token: "ngwi-pyaw-ai_shana",
        english: "Good night",
        glosses: { "ngwi-pyaw-ai": "Good", shana: "night" },
        image: "/images/words/shana.svg",
      },
      {
        token: "ngwi-pyaw-ai_shani_rai-u-ga",
        english: "Have a good day",
        glosses: {
          "ngwi-pyaw-ai": "Good",
          shani: "a day",
          "rai-u-ga": "have",
        },
        image: "/images/words/shani.svg",
      },
      {
        token: "ngwi-pyaw-ai_shana_rai-u-ga",
        english: "Have a good night",
        glosses: {
          "ngwi-pyaw-ai": "Good",
          shana: "a night",
          "rai-u-ga": "have",
        },
        image: "/images/words/shana_yuptung.svg",
      },
      {
        token: "hkam-kaja-nga-ai-i",
        english: "How are you?",
        image: "/images/words/hkam-kaja-i.svg",
      },
      {
        token: "hkrum-tsup_lu-ai-majaw_kabu-ai",
        english: "It is nice to meet",
        glosses: {
          "hkrum-tsup": "meet",
          "lu-ai-majaw": "to",
          "kabu-ai": "It's nice",
        },
        image: "/images/sentences/hkrum-tsup.svg",
      },
      {
        token: "ngai-na_mying_gaw_nawki_re",
        english: "My name is Naw Ki",
        glosses: {
          "ngai-na": "My",
          mying: "name",
          gaw: "is",
          nawki: "Naw Ki",
          re: "is",
        },
        unitDisplay: { nawki: "Naw Ki" },
        linked: [["gaw", "re"]],
        image: "/images/words/mying.svg",
      },
      {
        token: "nang_shat-sha-ngut_sai-i",
        english: "Have you eaten yet?",
        glosses: { nang: "you", "shat-sha-ngut": "eaten", "sai-i": "yet" },
        image: "/images/sentences/shat-sha-ngut.svg",
      },
      {
        token: "chyeju-kaba-sai",
        english: "Thanks",
        image: "/images/words/chyeju-kaba.svg",
      },
    ],
    challenges: [
      {
        type: "FILL_BLANK",
        id: "l2-greeting-fb-1",
        sentence: "Ngwi pyaw ai ....",
        options: ["jahpawt", "shana"],
        answers: ["jahpawt", "shana"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-greeting-fb-2",
        sentence: "Ngwi pyaw ai shani .... u ga",
        options: ["rai", "nga", "lu"],
        answers: ["rai"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-greeting-fb-3",
        sentence: "Hkam .... nga ai i",
        options: ["kaja", "nkaja", "pyaw"],
        answers: ["kaja"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-greeting-fb-4",
        sentence: "Hkrum .... lu ai majaw kabu ai",
        options: ["tsup", "pyaw", "hkan"],
        answers: ["tsup"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-greeting-fb-5",
        sentence: "Ngai na .... gaw Naw Ki re",
        options: ["myi", "mying", "na"],
        answers: ["mying"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-greeting-fb-6",
        sentence: "Nang shat .... ngut sai i",
        options: ["sha", "shadu", "lu"],
        answers: ["sha"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-greeting-fb-7",
        sentence: "Chyeju .... sai",
        options: ["kaba", "kaji", "nga"],
        answers: ["kaba"],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-greeting-arrange-1",
        words: ["jahpawt", "ngwi", "pyaw", "ai", "ga", "u", "rai"],
        answers: [["ngwi", "pyaw", "ai", "jahpawt", "rai", "u", "ga"]],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-greeting-arrange-2",
        words: ["ai", "kabu", "tsup", "hkrum", "lu", "majaw", "ai"],
        answers: [["hkrum", "tsup", "lu", "ai", "majaw", "kabu", "ai"]],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-greeting-arrange-3",
        words: ["na", "mying", "ngai", "gaw", "Naw Ki", "re"],
        answers: [["ngai", "na", "mying", "gaw", "Naw Ki", "re"]],
      },
    ],
  },

  {
    id: "l2-family",
    title: "Family",
    description: "Talk about the people at home.",
    audioDir: "level_2_Family",
    teachPageSize: 1,
    teachShuffle: true,
    teach: [
      {
        token: "ngai-kaw_kahpu_langai_nga-ai",
        english: "I have a brother",
        glosses: {
          "ngai-kaw": "I",
          kahpu: "brother",
          langai: "a",
          "nga-ai": "have",
        },
        image: "/images/words/kahpu.svg",
      },
      {
        token: "ngai-kaw_kana_langai_nga-ai",
        english: "I have a sister",
        glosses: {
          "ngai-kaw": "I",
          kana: "sister",
          langai: "a",
          "nga-ai": "have",
        },
        image: "/images/words/kashawng.svg",
      },
      {
        token: "ngai-kaw_kanau_lahkawng_nga-ai",
        english: "I have two younger brothers/sisters",
        glosses: {
          "ngai-kaw": "I",
          kanau: "younger brothers/sisters",
          lahkawng: "two",
          "nga-ai": "have",
        },
        image: "/images/sentences/kanau-lahkawng.svg",
      },
      {
        token: "nang-kaw_kahpu-kanau_nga-ai_i",
        english: "Do you have siblings?",
        glosses: {
          "nang-kaw": "you",
          "kahpu-kanau": "siblings",
          "nga-ai": "have",
          i: "Do (?)",
        },
        image: "/images/words/kahpu-kanau.svg",
      },
      {
        token: "ngai-na_anu_gaw_asak_malishi-manga_ning_re",
        english: "My mother is 45 years old.",
        glosses: {
          "ngai-na": "my",
          anu: "mother",
          gaw: "is",
          asak: "old",
          "malishi-manga": "45",
          ning: "years",
          re: "is",
        },
        linked: [["gaw", "re"]],
        image: "/images/words/anu.svg",
      },
      {
        token: "ngai-na_awa_gaw_jawng-sara_re",
        english: "My father is a teacher.",
        glosses: {
          "ngai-na": "my",
          awa: "father",
          gaw: "is",
          "jawng-sara": "a teacher",
          re: "is",
        },
        linked: [["gaw", "re"]],
        image: "/images/sentences/jawng-sara.svg",
      },
    ],
    challenges: [
      {
        type: "FILL_BLANK",
        id: "l2-family-fb-1",
        sentence: "Ngai kaw .... langai nga ai",
        options: ["kahpu", "kanau", "lahkawng"],
        answers: ["kahpu", "kanau"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-family-fb-2",
        sentence: "Nang kaw kahpu kanau nga ....",
        options: ["ai i", "na", "le"],
        answers: ["ai i"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-family-fb-3",
        sentence: "Ngai na anu gaw .... 45 ning re",
        options: ["masha", "asak", "num"],
        answers: ["asak"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-family-fb-4",
        sentence: "Ngai na .... gaw jawng sara re",
        options: ["awa", "mying", "jahpawt"],
        answers: ["awa"],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-family-arrange-1",
        words: ["kaw", "kahpu", "nga", "kanau", "ngai", "ai"],
        answers: [["ngai", "kaw", "kahpu", "kanau", "nga", "ai"]],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-family-arrange-2",
        words: ["ai", "i", "nang", "kahpu", "kaw", "kanau", "nga"],
        answers: [["nang", "kaw", "kahpu", "kanau", "nga", "ai", "i"]],
      },
    ],
  },

  {
    id: "l2-school",
    title: "School",
    description: "Getting there, being there, and the holidays.",
    audioDir: "level_2_School",
    teachPageSize: 1,
    teachShuffle: true,
    teach: [
      {
        token: "ngai_jawng_sa-ai",
        english: "I go to school",
        glosses: { ngai: "I", jawng: "school", "sa-ai": "go" },
        image: "/images/words/jawng.svg",
      },
      {
        token: "ngai_wanleng_hte_jawng_sa-ai",
        english: "I go to school by train",
        glosses: {
          ngai: "I",
          wanleng: "train",
          hte: "by",
          jawng: "school",
          "sa-ai": "go",
        },
        image: "/images/sentences/wanleng.svg",
      },
      {
        token: "ngai_jawng_dat-ten_hta_grai_pyaw-ai",
        english: "I am so happy during the school holidays",
        glosses: {
          ngai: "I",
          jawng: "school",
          "dat-ten": "holidays",
          hta: "during",
          grai: "so",
          "pyaw-ai": "(am) happy",
        },
        image: "/images/words/jawng_dat-ten.svg",
      },
      {
        token: "ngai-gaw_jawng-ma_langai_re",
        english: "I am a student",
        glosses: {
          "ngai-gaw": "I am",
          "jawng-ma": "student",
          langai: "a",
          re: "am",
        },
        image: "/images/words/jawng-ma.svg",
      },
      {
        token: "ngai_jawng_gawk_de_sa_na",
        english: "I will go to the classroom",
        glosses: {
          ngai: "I",
          jawng: "class/school",
          gawk: "room",
          de: "to",
          sa: "go",
          na: "will",
        },
        image: "/images/words/jawng_gawk.svg",
      },
    ],
    challenges: [
      {
        type: "FILL_BLANK",
        id: "l2-school-fb-1",
        sentence: "Ngai .... hte jawng sa ai",
        options: ["lam", "jawng", "wanleng"],
        answers: ["wanleng"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-school-fb-2",
        sentence: "Ngai .... ten hta grai pyaw ai",
        options: ["pyaw", "jawng dat", "kaja"],
        answers: ["jawng dat"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-school-fb-3",
        sentence: "Ngai gaw .... langai re",
        options: ["mying", "jawng ma", "shani"],
        answers: ["jawng ma"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-school-fb-4",
        sentence: "Ngai jawng .... de sa na",
        options: ["nta", "gawk", "zup"],
        answers: ["gawk"],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-school-arrange-1",
        words: ["leng", "wan", "ngai", "sa", "ai", "jawng", "hte"],
        answers: [["ngai", "wan", "leng", "hte", "jawng", "sa", "ai"]],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-school-arrange-2",
        words: ["ma", "jawng", "ngai", "re", "langai", "gaw"],
        answers: [["ngai", "gaw", "jawng", "ma", "langai", "re"]],
      },
    ],
  },

  {
    id: "l2-pet",
    title: "Pet",
    description: "Describe your animals.",
    audioDir: "level_2_Pet",
    teachPageSize: 1,
    teachShuffle: true,
    teach: [
      {
        token: "ngai-kaw_gwi_langai_nga-ai",
        english: "I have a dog",
        glosses: {
          "ngai-kaw": "I",
          gwi: "dog",
          langai: "a/one",
          "nga-ai": "have",
        },
        image: "/images/words/gwi.svg",
      },
      {
        token: "ngai-na_gwi_naw_kaji_ai",
        english: "My dog is still young",
        glosses: {
          "ngai-na": "my",
          gwi: "dog",
          naw: "still",
          kaji: "young",
          ai: "is",
        },
        image: "/images/sentences/gwi-kaji.svg",
      },
      {
        token: "ngai_nyau-hpe_grai_ra-ai",
        english: "I love cat so much",
        glosses: {
          ngai: "I",
          "nyau-hpe": "cat",
          grai: "so",
          "ra-ai": "love",
        },
        image: "/images/words/nyau.svg",
      },
      {
        token: "ngai-na_hkaike_grai_tsawm_ai",
        english: "My parrot is so beautiful",
        glosses: {
          "ngai-na": "my",
          hkaike: "parrot",
          grai: "so",
          tsawm: "beautiful",
          ai: "is",
        },
        image: "/images/words/hkaike.svg",
      },
    ],
    challenges: [
      {
        type: "FILL_BLANK",
        id: "l2-pet-fb-1",
        sentence: "Ngai kaw .... langai nga ai",
        options: ["gwi", "masha", "myi"],
        answers: ["gwi"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-pet-fb-2",
        sentence: "Ngai na gwi naw .... ai",
        options: ["kaji", "ra", "la"],
        answers: ["kaji"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-pet-fb-3",
        sentence: "Ngai .... hpe grai ra ai",
        options: ["nyau", "kaja", "ngwi pyaw"],
        answers: ["nyau"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-pet-fb-4",
        sentence: "Ngai na .... grai tsawm ai",
        options: ["hkaike", "nang", "tsawm"],
        answers: ["hkaike"],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-pet-arrange-1",
        words: ["nga", "ai", "ngai", "gwi", "kaw", "langai"],
        answers: [["ngai", "kaw", "gwi", "langai", "nga", "ai"]],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-pet-arrange-2",
        words: ["tsawm", "ngai", "na", "grai", "ai", "hkaike"],
        answers: [["ngai", "na", "hkaike", "grai", "tsawm", "ai"]],
      },
    ],
  },

  {
    id: "l2-activities",
    title: "Activities",
    description: "What you did, and what you love doing.",
    audioDir: "level_2_Activities",
    teachPageSize: 1,
    teachShuffle: true,
    teach: [
      {
        token: "ngai_gawdin_ginsup-ai",
        english: "I play football/soccer",
        glosses: { ngai: "I", gawdin: "football", "ginsup-ai": "play" },
        image: "/images/words/gawdin.svg",
      },
      {
        token: "daini_awa_hte_nga-hkwi_sa-ai",
        english: "I went fishing with my father today",
        glosses: {
          daini: "today",
          awa: "(my) father",
          hte: "with",
          "nga-hkwi": "fishing",
          "sa-ai": "went",
        },
        image: "/images/sentences/awa-nga-hkwi.svg",
      },
      {
        token: "ngai_nga-hkwi_grai_sharawng-ai",
        english: "I love/enjoy fishing very much.",
        glosses: {
          ngai: "I",
          "nga-hkwi": "fishing",
          grai: "very much",
          "sharawng-ai": "love/enjoy",
        },
        image: "/images/words/nga-hkwi.svg",
      },
    ],
    challenges: [
      {
        type: "FILL_BLANK",
        id: "l2-activities-fb-1",
        sentence: "Ngai gawdin .... ai",
        options: ["galaw", "ginsup", "lu"],
        answers: ["ginsup"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-activities-fb-2",
        sentence: "Dai ni awa hte .... sa ai",
        options: ["nga hkwi", "nta", "kaja"],
        answers: ["nga hkwi"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-activities-fb-3",
        sentence: "Ngai nga hkwi grai .... ai",
        options: ["sharawng", "pyaw", "kaja"],
        answers: ["sharawng"],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-activities-arrange-1",
        words: ["hkwi", "grai", "ai", "sharawng", "ngai", "nga"],
        answers: [["ngai", "nga", "hkwi", "grai", "sharawng", "ai"]],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-activities-arrange-2",
        words: ["awa", "hte", "dai", "ni", "sa", "ai", "nga", "hkwi"],
        answers: [["dai", "ni", "awa", "hte", "nga", "hkwi", "sa", "ai"]],
      },
    ],
  },

  {
    id: "l2-food",
    title: "Food",
    description: "What you like eating — and what you don't.",
    audioDir: "level_2_Food",
    teachPageSize: 1,
    teachShuffle: true,
    teach: [
      {
        token: "ngai_nai_grai_ra-sha-ai",
        english: "I like eating Taro so much",
        glosses: {
          ngai: "I",
          nai: "taro",
          grai: "so much",
          "ra-sha-ai": "like eating",
        },
        image: "/images/words/nai.svg",
      },
      {
        token: "shaba-si_htu_grai_mu-ai",
        english: "Pounded eggplant is very delicious",
        glosses: {
          "shaba-si": "eggplant",
          htu: "pounded",
          grai: "very",
          "mu-ai": "delicious",
        },
        unitDisplay: { "shaba-si": "Shǎba si" },
        image: "/images/sentences/shaba-si_htu.svg",
      },
      {
        token: "ngai_shakau-hkyeng_nra-sha-ai",
        english: "I don't like onion",
        glosses: {
          ngai: "I",
          "shakau-hkyeng": "onion",
          "nra-sha-ai": "don't like to eat",
        },
        unitDisplay: { "shakau-hkyeng": "Shǎkau Hkyeng" },
        image: "/images/words/shakau-hkyeng.svg",
      },
      {
        token: "ngai_shakau-hparaw_sha-ai",
        english: "I eat garlic",
        glosses: {
          ngai: "I",
          "shakau-hparaw": "garlic",
          "sha-ai": "eat",
        },
        unitDisplay: { "shakau-hparaw": "Shǎkau Hpǎraw" },
        image: "/images/words/shakau-hparaw.svg",
      },
      {
        token: "ngai_burger_kaw_bahkri-si_bang_mayu-ai",
        english: "I want to add tomato in my burger",
        glosses: {
          ngai: "I",
          burger: "burger",
          kaw: "in",
          "bahkri-si": "tomato",
          bang: "add",
          "mayu-ai": "want to",
        },
        image: "/images/sentences/burger.svg",
      },
    ],
    challenges: [
      {
        type: "FILL_BLANK",
        id: "l2-food-fb-1",
        sentence: "Ngai .... grai ra sha ai",
        options: ["nai", "sha", "ai"],
        answers: ["nai"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-food-fb-2",
        sentence: "Shǎba si htu grai .... ai",
        options: ["mu", "kaw", "lu"],
        answers: ["mu"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-food-fb-3",
        sentence: "Ngai Shǎkau Hkyeng nra .... ai",
        options: ["sha", "lu", "mu"],
        answers: ["sha"],
      },
      {
        type: "FILL_BLANK",
        id: "l2-food-fb-4",
        sentence: "Ngai burger kaw bahkri si .... mayu ai",
        options: ["bang", "hka", "shat"],
        answers: ["bang"],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-food-arrange-1",
        words: ["nra", "sha", "ngai", "shakau", "hkyeng", "ai"],
        // Both orderings are correct Kachin.
        answers: [
          ["ngai", "shakau", "hkyeng", "nra", "sha", "ai"],
          ["ngai", "shakau", "hkyeng", "sha", "nra", "ai"],
        ],
      },
      {
        type: "ARRANGE_WORDS",
        id: "l2-food-arrange-2",
        words: ["burger", "kaw", "ngai", "bahkri", "si", "mayu", "bang", "ai"],
        answers: [
          ["ngai", "burger", "kaw", "bahkri", "si", "bang", "mayu", "ai"],
        ],
      },
    ],
  },
];
