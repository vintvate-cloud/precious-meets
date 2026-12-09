export interface QuizOption {
  id: string;
  label: string;
  sublabel?: string;
  value: string;
  scoreModifier: number; // -10 to +10 for dimension
  hasTextInput?: boolean;
  textInputPlaceholder?: string;
  exclusive?: boolean;
}

export interface QuizQuestion {
  id: string;
  order: number;
  sectionTitle: string;
  category:
    | "table_preferences"
  | "interests_style"
  | "kind_of_evening"
  | "visit_details"
  | "comfort_table";
title: string;
subtitle ?: string;
helperNote ?: string;
type: "single_select" | "multi_select" | "scale" | "three_words" | "long_text";
dimension:
    | "social_energy"
  | "conversation_depth"
  | "curiosity"
  | "adventure"
  | "dietary"
  | "schedule";
isRequired: boolean;
maxSelect ?: number;
options: QuizOption[];
scaleMin ?: number;
scaleMax ?: number;
scaleLabels ?: { left: string; right: string };
extraTextField ?: {
  id: string;
  label: string;
  placeholder: string;
};
textPlaceholder ?: string;
}

export const SHARED_TABLE_AGREEMENTS = [
  {
    id: "respect_boundaries",
    text: "I agree to treat fellow guests and hosts respectfully, respect personal boundaries, ask permission before photographing or sharing anyone's details, and avoid unsolicited selling or romantic pressure.",
  },
  {
    id: "cancellation_policy",
    text: "I understand that each seat is thoughtfully arranged, and I will follow the cancellation policy if my plans change.",
  },
] as const;

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // =========================================================================
  // SECTION 1: Your Table Preferences
  // =========================================================================
  {
    id: "q1",
    order: 1,
    sectionTitle: "Your Table Preferences",
    category: "table_preferences",
    title: "What would you most like to discover through Precious Meets?",
    subtitle: "Choose up to two.",
    type: "multi_select",
    dimension: "curiosity",
    isRequired: true,
    maxSelect: 2,
    options: [
      {
        id: "q1_1",
        label: "Meaningful new friendships",
        value: "meaningful_friendships",
        scoreModifier: 4,
      },
      {
        id: "q1_2",
        label: "A social circle beyond work",
        value: "social_circle_beyond_work",
        scoreModifier: 3,
      },
      {
        id: "q1_3",
        label: "Interesting conversations and fresh perspectives",
        value: "interesting_conversations",
        scoreModifier: 6,
      },
      {
        id: "q1_4",
        label: "Thoughtfully hosted dinners and experiences",
        value: "thoughtfully_hosted_dinners",
        scoreModifier: 5,
      },
      {
        id: "q1_5",
        label: "A refreshing break from my usual routine",
        value: "refreshing_break",
        scoreModifier: 4,
      },
    ],
  },
  {
    id: "q2",
    order: 2,
    sectionTitle: "Your Table Preferences",
    category: "table_preferences",
    title: "When meeting a new group, which sounds most like you?",
    subtitle: "Choose one.",
    type: "single_select",
    dimension: "social_energy",
    isRequired: true,
    options: [
      {
        id: "q2_1",
        label: "I enjoy listening first and joining in when I feel comfortable.",
        value: "listener_first",
        scoreModifier: -8,
      },
      {
        id: "q2_2",
        label: "I connect with one or two people before opening up to the group.",
        value: "one_or_two_first",
        scoreModifier: -2,
      },
      {
        id: "q2_3",
        label: "I comfortably join conversations across the table.",
        value: "join_across_table",
        scoreModifier: 5,
      },
      {
        id: "q2_4",
        label: "I naturally introduce people and get conversations started.",
        value: "natural_connector",
        scoreModifier: 10,
      },
    ],
  },
  {
    id: "q3",
    order: 3,
    sectionTitle: "Your Table Preferences",
    category: "table_preferences",
    title: "What is your tolerance for small talk?",
    subtitle: "How quickly do you prefer moving past surface pleasantries? Choose one.",
    type: "scale",
    dimension: "conversation_depth",
    isRequired: true,
    options: [],
    scaleMin: 1,
    scaleMax: 5,
    scaleLabels: {
      left: "1 = Zero tolerance (dive deep)",
      right: "5 = Enjoy a gentle warm-up first",
    },
  },
  {
    id: "q4",
    order: 4,
    sectionTitle: "Your Table Preferences",
    category: "table_preferences",
    title: "A guest you've just met shares a view you strongly disagree with. What do you most likely do?",
    subtitle: "Choose one.",
    type: "single_select",
    dimension: "conversation_depth",
    isRequired: true,
    options: [
      {
        id: "q4_1",
        label: "Ask what led them to see it that way",
        value: "ask_what_led_them",
        scoreModifier: 9,
      },
      {
        id: "q4_2",
        label: "Share my view respectfully and move on",
        value: "share_respectfully",
        scoreModifier: 5,
      },
      {
        id: "q4_3",
        label: "Keep it light and change the subject",
        value: "keep_it_light",
        scoreModifier: 2,
      },
      {
        id: "q4_4",
        label: "Enjoy a spirited debate",
        value: "spirited_debate",
        scoreModifier: 8,
      },
    ],
  },

  // =========================================================================
  // SECTION 2: Your Interests & Social Style
  // =========================================================================
  {
    id: "q5",
    order: 5,
    sectionTitle: "Your Interests & Social Style",
    category: "interests_style",
    title: "How do you spend a free Saturday afternoon in your city?",
    subtitle: "Choose one.",
    type: "single_select",
    dimension: "adventure",
    isRequired: true,
    options: [
      {
        id: "q5_1",
        label: "Exploring a new neighbourhood or hidden lane",
        sublabel: "Curious exploration on foot without a rigid itinerary",
        value: "exploring_neighbourhood",
        scoreModifier: 8,
      },
      {
        id: "q5_2",
        label: "Lingering in a bookstore cafe with a notebook",
        sublabel: "Slow coffee, thoughtful reading, people watching",
        value: "bookstore_cafe",
        scoreModifier: -2,
      },
      {
        id: "q5_3",
        label: "Trying an experimental culinary or art workshop",
        sublabel: "Sensory immersion, hands-on craft or tasting",
        value: "culinary_art_workshop",
        scoreModifier: 6,
      },
      {
        id: "q5_4",
        label: "Hosting or gathering with close kindred spirits",
        sublabel: "Cosy gatherings with music and home brews",
        value: "hosting_gathering",
        scoreModifier: 2,
      },
    ],
  },
  {
    id: "q6",
    order: 6,
    sectionTitle: "Your Interests & Social Style",
    category: "interests_style",
    title: "Which interests could keep you talking long after dinner?",
    subtitle: "Choose up to four.",
    type: "multi_select",
    dimension: "curiosity",
    isRequired: true,
    maxSelect: 4,
    options: [
      { id: "q6_1", label: "Food and discovering restaurants", value: "food_restaurants", scoreModifier: 5 },
      { id: "q6_2", label: "Travel and exploring new places", value: "travel_places", scoreModifier: 6 },
      { id: "q6_3", label: "Films, theatre and storytelling", value: "films_theatre", scoreModifier: 6 },
      { id: "q6_4", label: "Music and live performances", value: "music_live", scoreModifier: 6 },
      { id: "q6_5", label: "Books and writing", value: "books_writing", scoreModifier: 6 },
      { id: "q6_6", label: "Art, architecture and design", value: "art_architecture", scoreModifier: 7 },
      { id: "q6_7", label: "Business, entrepreneurship and new ideas", value: "business_ideas", scoreModifier: 5 },
      { id: "q6_8", label: "Science, technology and the future", value: "science_tech", scoreModifier: 6 },
      { id: "q6_9", label: "Fitness, sport and the outdoors", value: "fitness_outdoors", scoreModifier: 5 },
      { id: "q6_10", label: "People, psychology and everyday life", value: "people_psychology", scoreModifier: 8 },
      {
        id: "q6_11",
        label: "Something else",
        value: "something_else",
        scoreModifier: 5,
        hasTextInput: true,
        textInputPlaceholder: "Tell us what sparks your curiosity...",
      },
    ],
  },

  // =========================================================================
  // SECTION 3: Your Kind of Evening
  // =========================================================================
  {
    id: "q7",
    order: 7,
    sectionTitle: "Your Kind of Evening",
    category: "kind_of_evening",
    title: "If your close friends described you in three words, what would they say?",
    subtitle: "Short answer.",
    type: "three_words",
    dimension: "social_energy",
    isRequired: true,
    options: [],
  },
  {
    id: "q8",
    order: 8,
    sectionTitle: "Your Kind of Evening",
    category: "kind_of_evening",
    title: "What makes you leave an evening feeling it was well spent?",
    subtitle: "Choose up to two.",
    type: "multi_select",
    dimension: "conversation_depth",
    isRequired: true,
    maxSelect: 2,
    options: [
      { id: "q8_1", label: "I had a conversation I'll keep thinking about", value: "memorable_conversation", scoreModifier: 8 },
      { id: "q8_2", label: "I laughed properly", value: "laughed_properly", scoreModifier: 6 },
      { id: "q8_3", label: "I met someone I'd like to see again", value: "met_someone_again", scoreModifier: 5 },
      { id: "q8_4", label: "I learned something new", value: "learned_something_new", scoreModifier: 7 },
      { id: "q8_5", label: "Everyone felt included", value: "everyone_included", scoreModifier: 6 },
    ],
  },
  {
    id: "q9",
    order: 9,
    sectionTitle: "Your Kind of Evening",
    category: "kind_of_evening",
    title: "What would help you feel at ease before your first meet?",
    subtitle: "Choose up to two.",
    type: "multi_select",
    dimension: "social_energy",
    isRequired: true,
    maxSelect: 2,
    options: [
      { id: "q9_1", label: "A brief welcome call from the team", value: "welcome_call", scoreModifier: -2 },
      { id: "q9_2", label: "Clear arrival, parking and venue instructions", value: "clear_instructions", scoreModifier: 0 },
      { id: "q9_3", label: "A personal introduction from the host on arrival", value: "host_introduction", scoreModifier: -1 },
      { id: "q9_4", label: "Assistance coordinating a cab booking", value: "cab_assistance", scoreModifier: 0 },
      { id: "q9_5", label: "A private conversation about a particular request", value: "private_conversation", scoreModifier: -2 },
      { id: "q9_6", label: "I'm comfortable arriving independently", value: "comfortable_independent", scoreModifier: 5 },
    ],
  },
  {
    id: "q10",
    order: 10,
    sectionTitle: "Your Kind of Evening",
    category: "kind_of_evening",
    title: "What is something you could happily talk about for ten minutes?",
    subtitle: "Optional. One or two sentences.",
    type: "long_text",
    dimension: "curiosity",
    isRequired: false,
    options: [],
    textPlaceholder: "A niche obsession, a story, a craft, or an idea you love sharing...",
  },

  // =========================================================================
  // SECTION 4: A Few Details for Your Visit
  // =========================================================================
  {
    id: "q11",
    order: 11,
    sectionTitle: "A Few Details for Your Visit",
    category: "visit_details",
    title: "Which areas would you be comfortable travelling to?",
    subtitle: "Select all that apply.",
    type: "multi_select",
    dimension: "schedule",
    isRequired: true,
    options: [
      { id: "q11_1", label: "Delhi", value: "delhi", scoreModifier: 0 },
      { id: "q11_2", label: "Gurugram", value: "gurugram", scoreModifier: 0 },
      { id: "q11_3", label: "Noida", value: "noida", scoreModifier: 0 },
      { id: "q11_4", label: "Faridabad", value: "faridabad", scoreModifier: 0 },
      { id: "q11_5", label: "Ghaziabad", value: "ghaziabad", scoreModifier: 0 },
      { id: "q11_6", label: "I'm flexible within Delhi NCR", value: "flexible_ncr", scoreModifier: 4 },
    ],
  },
  {
    id: "q12",
    order: 12,
    sectionTitle: "A Few Details for Your Visit",
    category: "visit_details",
    title: "Which dietary preference should we plan for?",
    subtitle: "Choose one.",
    type: "single_select",
    dimension: "dietary",
    isRequired: true,
    options: [
      { id: "q12_1", label: "Vegetarian", value: "vegetarian", scoreModifier: 0 },
      { id: "q12_2", label: "Eggetarian", value: "eggetarian", scoreModifier: 0 },
      { id: "q12_3", label: "Vegan", value: "vegan", scoreModifier: 0 },
      { id: "q12_4", label: "Jain", value: "jain", scoreModifier: 0 },
      { id: "q12_5", label: "Non-vegetarian", value: "non_vegetarian", scoreModifier: 0 },
      {
        id: "q12_6",
        label: "Another dietary requirement",
        value: "other_dietary",
        scoreModifier: 0,
        hasTextInput: true,
        textInputPlaceholder: "Please specify your dietary requirement...",
      },
    ],
    extraTextField: {
      id: "q12_avoid",
      label: "Any additional ingredients you avoid? (Optional)",
      placeholder: "e.g. mushrooms, refined sugar, shellfish...",
    },
  },
  {
    id: "q13",
    order: 13,
    sectionTitle: "A Few Details for Your Visit",
    category: "visit_details",
    title: "Do you have any food allergies we should know about?",
    subtitle: "Choose one.",
    helperNote:
      "Our team will confirm any specific requirements with you and the venue before your booking is finalised.",
    type: "single_select",
    dimension: "dietary",
    isRequired: true,
    options: [
      { id: "q13_1", label: "No known food allergies", value: "no_allergies", scoreModifier: 0 },
      {
        id: "q13_2",
        label: "Yes - please specify",
        value: "yes_allergies",
        scoreModifier: 0,
        hasTextInput: true,
        textInputPlaceholder: "e.g. peanuts, tree nuts, dairy, gluten...",
      },
      {
        id: "q13_3",
        label: "I would prefer to discuss this privately with the team",
        value: "discuss_privately",
        scoreModifier: 0,
      },
    ],
  },

  // =========================================================================
  // SECTION 5: Your Comfort & Our Shared Table
  // =========================================================================
  {
    id: "q14",
    order: 14,
    sectionTitle: "Your Comfort & Our Shared Table",
    category: "comfort_table",
    title: "What is your preference around alcohol at this experience?",
    subtitle: "Choose one.",
    helperNote:
      "Table preferences are subject to availability and will be confirmed before booking.",
    type: "single_select",
    dimension: "dietary",
    isRequired: true,
    options: [
      {
        id: "q14_1",
        label: "I would prefer an alcohol-free table.",
        value: "alcohol_free_table",
        scoreModifier: 0,
      },
      {
        id: "q14_2",
        label: "I won't drink, but I'm comfortable with others drinking.",
        value: "comfortable_others_drinking",
        scoreModifier: 0,
      },
      {
        id: "q14_3",
        label: "I may choose to drink.",
        value: "may_drink",
        scoreModifier: 2,
      },
      {
        id: "q14_4",
        label: "I have no preference.",
        value: "no_preference",
        scoreModifier: 0,
      },
    ],
  },
  {
    id: "q15",
    order: 15,
    sectionTitle: "Your Comfort & Our Shared Table",
    category: "comfort_table",
    title: "Is there anything we should arrange for your comfort or access?",
    subtitle: "Select all that apply.",
    type: "multi_select",
    dimension: "schedule",
    isRequired: true,
    options: [
      {
        id: "q15_1",
        label: "Nothing at present",
        value: "nothing_at_present",
        scoreModifier: 0,
        exclusive: true,
      },
      { id: "q15_2", label: "Step-free access", value: "step_free_access", scoreModifier: 0 },
      { id: "q15_3", label: "A particular seating arrangement", value: "particular_seating", scoreModifier: 0 },
      { id: "q15_4", label: "A quieter setting", value: "quieter_setting", scoreModifier: 0 },
      {
        id: "q15_5",
        label: "Another request",
        value: "another_request",
        scoreModifier: 0,
        hasTextInput: true,
        textInputPlaceholder: "Please let us know how we can make you comfortable...",
      },
      { id: "q15_6", label: "Please contact me privately", value: "contact_privately", scoreModifier: 0 },
    ],
  },
];
