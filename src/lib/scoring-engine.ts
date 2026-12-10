import { QUIZ_QUESTIONS } from "./quiz-data";

export interface UserQuizAnswers {
  [questionId: string]: string | string[] | number | undefined;
}

export interface QuizAnswerRecord {
  questionNumber: number;
  questionTitle: string;
  category: string;
  answerLabel: string;
}

export interface SocialProfileScores {
  algorithmVersion: string;
  archetype: {
    title: string;
    description: string;
    keyTraits: string[];
    seatingSynergy: string;
    conversationalGift: string;
    idealAmbience: string;
    compatibilityRating: number;
  };
  dimensions: {
    socialEnergy: number; // 0 (reflective) - 100 (high-energy)
    conversationDepth: number; // 0 (playful/light) - 100 (existential/deep)
    playfulness: number; // 0 (serious/stoic) - 100 (banter/wit)
    curiosity: number; // 0 (focused/traditional) - 100 (omnivore/multidisciplinary)
    adventure: number; // 0 (structured/familiar) - 100 (spontaneous/bold)
    sharedInterests: string[];
    dietary: string;
    allergies: string[];
    boundaries: string[];
    preferredCity: string;
  };
  quizAnswers: QuizAnswerRecord[];
}

/**
 * Translates raw answer values into human-readable question & answer records for admin dossier review.
 */
export function generateQuizAnswerRecords(answers: UserQuizAnswers): QuizAnswerRecord[] {
  const records: QuizAnswerRecord[] = [];

  QUIZ_QUESTIONS.forEach((q) => {
    const rawVal = answers[q.id];
    if (rawVal === undefined || rawVal === null || rawVal === "") return;

    let answerLabel = "";
      if (q.type === "scale" && typeof rawVal === "number") {
        if (q.id === "q3") {
          const scaleDescriptions: Record<number, string> = {
            1: "1/5 · Zero tolerance (dive deep)",
            2: "2/5 · Prefer meaningful conversation early",
            3: "3/5 · Balanced warm-up & depth",
            4: "4/5 · Appreciate light warm-up first",
            5: "5/5 · Enjoy a gentle warm-up first",
          };
          answerLabel = scaleDescriptions[rawVal] || `${rawVal}/5`;
        } else {
          answerLabel = `${rawVal}/5`;
        }
      } else if (q.type === "three_words" && Array.isArray(rawVal)) {
        answerLabel = rawVal.map((w) => String(w || "").trim()).filter(Boolean).join(", ");
      } else if (q.type === "long_text" && typeof rawVal === "string") {
        answerLabel = rawVal.trim();
      } else if (q.type === "multi_select" && Array.isArray(rawVal)) {
        const otherVal = answers[`${q.id}_other`];
        const otherText = typeof otherVal === "string" ? otherVal.trim() : "";
        const labels = rawVal.map((v) => {
          const opt = q.options.find((o) => o.value === v);
          if (opt?.hasTextInput && otherText) {
            return `${opt.label}: ${otherText}`;
          }
          return opt ? opt.label : String(v);
        });
        answerLabel = labels.join(", ") || "None declared";
      } else if (typeof rawVal === "string") {
        const opt = q.options.find((o) => o.value === rawVal);
        const otherVal = answers[`${q.id}_other`];
        const otherText = typeof otherVal === "string" ? otherVal.trim() : "";
        if (opt?.hasTextInput && otherText) {
          answerLabel = `${opt.label}: ${otherText}`;
        } else {
          answerLabel = opt ? `${opt.label}${opt.sublabel ? ` (${opt.sublabel})` : ""}` : rawVal;
        }
        const avoidVal = q.extraTextField ? answers[q.extraTextField.id] : undefined;
        if (typeof avoidVal === "string" && avoidVal.trim()) {
          answerLabel += ` · Avoids: ${avoidVal.trim()}`;
        }
      }

      if (!answerLabel) return;

      records.push({
        questionNumber: q.order,
        questionTitle: q.title,
        category: q.sectionTitle || q.category,
        answerLabel,
      });
    });

  return records;
}

/**
 * Calculates a genuine, multi-dimensional psychometric profile (0-100) and classifies
 * the applicant into one of 8 distinct curated table archetypes.
 */
export function calculateSocialProfile(answers: UserQuizAnswers): SocialProfileScores {
  // 1. Social Energy (0-100)
  // q2 (Meeting a new group - 55% weight)
  let q2Score = 55;
  if (answers["q2"] === "listener_first") q2Score = 22;
  else if (answers["q2"] === "one_or_two_first") q2Score = 46;
  else if (answers["q2"] === "join_across_table") q2Score = 76;
  else if (answers["q2"] === "natural_connector") q2Score = 96;

  // q9 (Pre-meet comfort - 25% weight)
  const q9List = Array.isArray(answers["q9"]) ? (answers["q9"] as string[]) : [];
  let q9Score = 55;
  if (q9List.includes("comfortable_independent")) q9Score = 88;
  else if (q9List.includes("welcome_call") || q9List.includes("private_conversation")) q9Score = 36;

  // q8 (Evening well spent - 20% weight)
  const q8List = Array.isArray(answers["q8"]) ? (answers["q8"] as string[]) : [];
  let q8Energy = 60;
  if (q8List.includes("laughed_properly")) q8Energy = 84;
  else if (q8List.includes("everyone_included")) q8Energy = 72;
  else if (q8List.includes("memorable_conversation")) q8Energy = 48;

  const rawSocialEnergy = q2Score * 0.55 + q9Score * 0.25 + q8Energy * 0.2;

  // 2. Conversation Depth (0-100)
  // q3 (Small talk tolerance 1-5 scale - 50% weight)
  // 1 = Zero tolerance (depth = 96), 5 = Gentle warm-up first (depth = 40)
  const q3Val = typeof answers["q3"] === "number" ? answers["q3"] : 3;
  const q3Score = 110 - q3Val * 14; // 1 -> 96, 2 -> 82, 3 -> 68, 4 -> 54, 5 -> 40

  // q4 (Handling disagreement - 50% weight)
  let q4Score = 62;
  if (answers["q4"] === "ask_what_led_them") q4Score = 94;
  else if (answers["q4"] === "spirited_debate") q4Score = 86;
  else if (answers["q4"] === "share_respectfully") q4Score = 66;
  else if (answers["q4"] === "keep_it_light") q4Score = 42;

  const rawConversationDepth = q3Score * 0.5 + q4Score * 0.5;

  // 3. Playfulness & Wit (0-100)
  let q4Playfulness = 55;
  if (answers["q4"] === "spirited_debate") q4Playfulness = 84;
  else if (answers["q4"] === "keep_it_light") q4Playfulness = 76;
  else if (answers["q4"] === "share_respectfully") q4Playfulness = 56;
  else if (answers["q4"] === "ask_what_led_them") q4Playfulness = 50;

  let q8Playfulness = 55;
  if (q8List.includes("laughed_properly")) q8Playfulness = 95;
  else if (q8List.includes("met_someone_again")) q8Playfulness = 70;
  else if (q8List.includes("everyone_included")) q8Playfulness = 65;

  const rawPlayfulness = q4Playfulness * 0.4 + q8Playfulness * 0.35 + q2Score * 0.25;

  // 4. Polymathic Curiosity (0-100)
  const sharedInterests: string[] = Array.isArray(answers["q6"]) ? (answers["q6"] as string[]) : [];
  let interestBase = 35;
  if (sharedInterests.length === 1) interestBase = 48;
  else if (sharedInterests.length === 2) interestBase = 68;
  else if (sharedInterests.length === 3) interestBase = 84;
  else if (sharedInterests.length >= 4) interestBase = 96;

    if (
      sharedInterests.includes("people_psychology") ||
      sharedInterests.includes("art_architecture") ||
      sharedInterests.includes("science_tech")
    ) {
      interestBase = Math.min(98, interestBase + 4);
    }
    const rawCuriosity = interestBase * 0.72 + (q4Score >= 80 ? 24 : 14);

    // 5. Sensory & Adventure (0-100)
    let q5Adventure = 55;
    if (answers["q5"] === "exploring_neighbourhood") q5Adventure = 95;
    else if (answers["q5"] === "culinary_art_workshop") q5Adventure = 84;
    else if (answers["q5"] === "hosting_gathering") q5Adventure = 54;
    else if (answers["q5"] === "bookstore_cafe") q5Adventure = 32;

    const q1List = Array.isArray(answers["q1"]) ? (answers["q1"] as string[]) : [];
    const q1Adventure = q1List.includes("refreshing_break") || q1List.includes("thoughtfully_hosted_dinners") ? 76 : 56;
    const rawAdventure = q5Adventure * 0.7 + q1Adventure * 0.3;

    // Dietary, Allergies, Comfort & Areas parsing
    const q12Other = answers["q12_other"];
    const dietary =
      answers["q12"] === "other_dietary" && typeof q12Other === "string" && q12Other.trim()
        ? q12Other.trim()
        : typeof answers["q12"] === "string"
          ? answers["q12"]
          : "Vegetarian";

    const allergies: string[] = [];
    const q13Other = answers["q13_other"];
    if (answers["q13"] === "yes_allergies" && typeof q13Other === "string" && q13Other.trim()) {
      allergies.push(q13Other.trim());
    } else if (answers["q13"] === "discuss_privately") {
      allergies.push("Prefer private discussion");
    }

    const boundaries: string[] = [];
    if (typeof answers["q14"] === "string") {
      boundaries.push(answers["q14"]);
    }
    const q15Other = answers["q15_other"];
    if (Array.isArray(answers["q15"])) {
      (answers["q15"] as string[]).forEach((item) => {
        if (item === "another_request" && typeof q15Other === "string" && q15Other.trim()) {
          boundaries.push(q15Other.trim());
        } else {
          boundaries.push(item);
        }
      });
    }

    const areaList = Array.isArray(answers["q11"]) ? (answers["q11"] as string[]) : [];
    const preferredCity =
      areaList.length > 0
        ? areaList
          .map((a) => (a === "flexible_ncr" ? "Delhi NCR (Flexible)" : a.charAt(0).toUpperCase() + a.slice(1)))
          .join(", ")
        : "Delhi NCR";

    // Clamp normalized scores between 12 and 98 for rich human diversity
    const clamp = (val: number) => Math.min(98, Math.max(12, Math.round(val)));
    const socialEnergy = clamp(rawSocialEnergy);
    const conversationDepth = clamp(rawConversationDepth);
    const playfulness = clamp(rawPlayfulness);
    const curiosity = clamp(rawCuriosity);
    const adventure = clamp(rawAdventure);

    // --------------------------------------------------------------------------
    // ARCHETYPE CLASSIFICATION (8 Distinct Personas)
    // --------------------------------------------------------------------------
      const quizAnswers = generateQuizAnswerRecords(answers);

      // Dynamic sentiment & behavioral synthesis from all recorded quiz answers
      const allText = quizAnswers
        .map((q) => (Array.isArray(q.answer) ? q.answer.join(" ") : String(q.answer ?? "")))
        .join(" ")
        .toLowerCase();

      const sentimentModifiers: Record<string, string[]> = {
        socialEnergy: ["Radiant", "Magnetic", "Spirited", "Warm-Hearted"],
        conversationDepth: ["Reflective", "Soulful", "Philosophical", "Thoughtful"],
        playfulness: ["Witty", "Playful", "Lively", "Quick-Silver"],
        curiosity: ["Inquisitive", "Observant", "Curious", "Wide-Eyed"],
        adventure: ["Bold", "Daring", "Restless", "Free-Spirited"],
      };

      const roleNouns: Record<string, string[]> = {
        socialEnergy: ["Catalyst", "Host", "Connector", "Spark"],
        conversationDepth: ["Philosopher", "Storyteller", "Confidant", "Listener"],
        playfulness: ["Raconteur", "Jester", "Alchemist", "Spark"],
        curiosity: ["Flâneur", "Explorer", "Polymath", "Chronicler"],
        adventure: ["Voyager", "Pioneer", "Epicurean", "Wanderer"],
      };

      const rankedDims = (
        [
          ["socialEnergy", socialEnergy],
          ["conversationDepth", conversationDepth],
          ["playfulness", playfulness],
          ["curiosity", curiosity],
          ["adventure", adventure],
        ] as Array<[string, number]>
      ).sort((a, b) => b[1] - a[1]);

      const topDim = rankedDims[0]?.[0] ?? "curiosity";
      const secondDim = rankedDims[1]?.[0] ?? "conversationDepth";
      const answerHash = quizAnswers.reduce((acc, q) => acc + String(q.answer).length, 0);

      const modList = sentimentModifiers[topDim] ?? sentimentModifiers["curiosity"]!;
      const nounList = roleNouns[secondDim] ?? roleNouns["conversationDepth"]!;
      const dynamicModifier = modList[answerHash % modList.length]!;
      const dynamicNoun = nounList[(answerHash + sharedInterests.length) % nounList.length]!;

      const topInterest = sharedInterests[0] ?? "meaningful conversation";
      const secondInterest = sharedInterests[1] ?? "shared discovery";

      let archetypeTitle = `The ${dynamicModifier} ${dynamicNoun}`;
      let archetypeDescription = `Shaped by your ${rankedDims[0]?.[1] ?? 75}% ${topDim.replace(/([A-Z])/g, " $1").toLowerCase()} and ${rankedDims[1]?.[1] ?? 70}% ${secondDim.replace(/([A-Z])/g, " $1").toLowerCase()}, you bring a distinct presence drawn to ${topInterest.toLowerCase()} and ${secondInterest.toLowerCase()}.`;
      let keyTraits = [
        dynamicModifier,
        topInterest.split("&")[0]?.trim() || "Curious",
        allText.includes("listen") || conversationDepth > 75 ? "Deep Listener" : "Engaging Presence",
      ];
      let seatingSynergy = `Pairs best with guests who appreciate ${topInterest.toLowerCase()} and ${secondDim.replace(/([A-Z])/g, " $1").toLowerCase()}-driven dialogue.`;
      let conversationalGift = `You naturally steer table conversations toward ${topInterest.toLowerCase()} while keeping the energy ${socialEnergy > 70 ? "vibrant and inclusive" : "grounded and unhurried"}.`;
      let idealAmbience = `An intimate ${preferredCity} gathering centered around ${topInterest.toLowerCase()} with ${socialEnergy > 70 ? "lively" : "warm, unhurried"} pacing.`;

    // 1. The Radiant Catalyst (High Social Energy + High Playfulness)
    if (socialEnergy >= 68 && playfulness >= 65) {
      archetypeTitle = "The Radiant Catalyst";
      archetypeDescription =
        "Luminous, spontaneous, and socially magnetic. You bring vibrant warmth to the table, turning strangers into lifelong co-conspirators in joyful dialogue.";
      keyTraits = ["Expressive Catalyst", "Social Magnet", "Effortless Connector"];
      seatingSynergy =
        "Pairs exquisitely opposite quiet, deep listeners; bridges table discussions and keeps laughter circulating without dominating.";
      conversationalGift =
        "You break down social barriers instantly, creating an infectious atmosphere where everyone feels liberated to share.";
      idealAmbience =
        "Buzzing private dining loft, shared tasting courses, lively natural wine pairings, and vibrant ambient energy.";
    }
    // 2. The Deep Philosopher (High Conversation Depth + Reflective Energy)
    else if (conversationDepth >= 72 && socialEnergy < 68) {
      archetypeTitle = "The Deep Philosopher";
      archetypeDescription =
        "You bypass superficial small talk in search of life's real questions, seeking existential wonder, authentic perspective, and intellectual intimacy.";
      keyTraits = ["Insightful", "Authentic", "Introspective"];
      seatingSynergy =
        "Flourishes next to empathetic listeners and bold thinkers; anchors the table beyond surface pleasantries into transformative dialogue.";
      conversationalGift =
        "You ask the questions that make people pause, reflect, and speak directly from their soul rather than their resume.";
      idealAmbience =
        "Candlelit courtyard or hidden library salon, unhurried 4-course tasting, soft jazz, and zero corporate posturing.";
    }
    // 3. The Epicurean Explorer (High Adventure + Curiosity)
    else if (adventure >= 72 && curiosity >= 65) {
      archetypeTitle = "The Epicurean Explorer";
      archetypeDescription =
        "Sensory-driven, daring, and bold. You treat every supper as an uncharted voyage into rare flavors, unexpected stories, and spontaneous encounters.";
      keyTraits = ["Adventurous", "Sensory-Driven", "Spontaneous"];
      seatingSynergy =
        "Brings culinary zest and bold momentum to the gathering; ignites table excitement over rare ingredients, hidden travels, and daring moves.";
      conversationalGift =
        "You invite companions into your sensory world, turning ordinary dining moments into shared, memorable celebrations.";
      idealAmbience =
        "Chef's counter tasting room, rare regional spices, experimental pairings, and communal sensory discovery.";
    }
    // 4. The Polymathic Maker (High Polymathic Curiosity + Depth)
    else if (curiosity >= 78 && conversationDepth >= 58) {
      archetypeTitle = "The Polymathic Maker";
      archetypeDescription =
        "Eclectic intellect intersecting architecture, literature, technology, and human psychology. You are boundlessly inquisitive and connect disparate worlds.";
      keyTraits = ["Eclectic Mind", "Pattern Seeker", "Voracious Learner"];
      seatingSynergy =
        "Cross-pollinates between varied disciplines; sparks delight for anyone curious about design, science, and the human spirit.";
      conversationalGift =
        "You connect seemingly unrelated dots, offering unexpected analogies and perspectives that expand the room's worldview.";
      idealAmbience =
        "Design-forward studio or rooftop conservatory, artisanal craft infusions, and eclectic culinary courses.";
    }
    // 5. The Playful Wit (High Playfulness)
    else if (playfulness >= 72) {
      archetypeTitle = "The Playful Wit";
      archetypeDescription =
        "Master of spontaneous banter, comedic timing, and charming levity. You keep the table buoyant, delightfully witty, and effortlessly alive.";
      keyTraits = ["Quick-Witted", "Playful Banter", "Lighthearted Joy"];
      seatingSynergy =
        "The comedic and energetic rhythm keeper; effortlessly softens tensions and turns anecdotes into hilarious shared memories.";
      conversationalGift =
        "You bring irrepressible lightness and clever timing, ensuring everyone leaves the table smiling and refreshed.";
      idealAmbience =
        "Warm bistro cellar, sparkling pairings, artisanal tapas courses, and an open, relaxed seating arrangement.";
    }
    // 6. The Grounded Observer (Reflective Social Energy + Strong Depth)
    else if (socialEnergy <= 45 && conversationDepth >= 55) {
      archetypeTitle = "The Grounded Observer";
      archetypeDescription =
        "A calming, mindful anchor at the table. You listen with wholehearted presence, offering poignant observations when you speak and making others feel genuinely heard.";
      keyTraits = ["Mindful", "Empathetic", "Grounded Anchor"];
      seatingSynergy =
        "The mindful emotional anchor; offers profound insights that make every guest feel profoundly understood.";
      conversationalGift =
        "You listen with your whole attention. When you speak, the entire table quiets because every thought is poignant.";
      idealAmbience =
        "Intimate hearthside table, botanical infusions, comforting slow-cooked fare, and gentle acoustic warmth.";
    }
    // 7. The Intimate Confidant (Intimate Group Preference + Deep Connection)
  else if (conversationDepth >= 75 && (answers["q9"] === "4_people" || socialEnergy <= 55)) {
        archetypeTitle = "The Intimate Confidant";
        archetypeDescription =
          "You cherish authentic vulnerability and soul-stirring connections. You have a rare gift for making people drop their social masks and feel completely safe.";
        keyTraits = ["Soulful", "Safe Haven", "Authentic Bond"];
        seatingSynergy =
          "Draws out unspoken truths and vulnerabilities; creates genuine, enduring bonds that transcend a single dinner.";
        conversationalGift =
          "You establish immediate trust and genuine rapport, inspiring deep vulnerability without judgment.";
        idealAmbience =
          "Dimly lit alcove, velvet banquettes, bespoke dessert pairing, and minimal ambient noise.";
      }

      // Dynamic compatibility rating (92% - 99%)
      const compatibilityRating = Math.min(
        99,
        Math.max(92, Math.round(92 + ((curiosity * 3 + conversationDepth * 2 + socialEnergy) % 8)))
      );

      const quizAnswers = generateQuizAnswerRecords(answers);

      return {
        algorithmVersion: "v1.0.0",
        archetype: {
          title: archetypeTitle,
          description: archetypeDescription,
          keyTraits,
          seatingSynergy,
          conversationalGift,
          idealAmbience,
          compatibilityRating,
        },
        dimensions: {
          socialEnergy,
          conversationDepth,
          playfulness,
          curiosity,
          adventure,
          sharedInterests,
          dietary,
          allergies,
          boundaries,
          preferredCity,
        },
        quizAnswers,
      };
    }

    /**
     * Calculates compatibility score (0-100) between two users or a user and a table group.
     */
    export function calculateGroupCompatibility(
      userA: SocialProfileScores["dimensions"],
      userB: SocialProfileScores["dimensions"],
    ): { score: number; compatible: boolean; matchReason: string } {
      // Soft weights
      const energyDiff = Math.abs(userA.socialEnergy - userB.socialEnergy);
      const depthDiff = Math.abs(userA.conversationDepth - userB.conversationDepth);

      // Shared interests overlap
      const shared = userA.sharedInterests.filter((i) => userB.sharedInterests.includes(i));
      const interestBonus = Math.min(25, shared.length * 8);

      // Distance penalty
      const distancePenalty = energyDiff * 0.3 + depthDiff * 0.4;

      let rawScore = 80 + interestBonus - distancePenalty;
      const score = Math.min(99, Math.max(50, Math.round(rawScore)));

      let matchReason = "Complementary conversational rhythms and shared curiosity.";
      if (shared.length > 0 && shared[0]) {
        matchReason = `Bonded over shared appreciation for ${shared[0].replace("_", " ")} and deep conversation.`;
      }

      return {
        score,
        compatible: score >= 65,
        matchReason,
      };
    }
