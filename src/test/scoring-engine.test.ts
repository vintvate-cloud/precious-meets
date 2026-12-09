import { describe, expect, it } from "vitest";
import { calculateSocialProfile, calculateGroupCompatibility } from "@/lib/scoring-engine";

describe("Social Scoring Engine", () => {
  it("computes dynamic archetype and dimensions for a high-energy catalyst", () => {
    const catalystAnswers = {
      q1: ["meaningful_friendships", "interesting_conversations"],
      q2: "natural_connector",
      q3: 3,
      q4: "spirited_debate",
      q5: "exploring_neighbourhood",
      q6: ["food_restaurants", "music_live"],
      q7: ["Warm", "Curious", "Energetic"],
      q8: ["laughed_properly", "everyone_included"],
      q9: ["comfortable_independent"],
      q11: ["delhi", "gurugram"],
      q12: "vegetarian",
      q13: "no_allergies",
      q14: "may_drink",
      q15: ["nothing_at_present"],
    };

    const result = calculateSocialProfile(catalystAnswers);

    expect(result.algorithmVersion).toBe("v1.0.0");
    expect(result.dimensions.socialEnergy).toBeGreaterThanOrEqual(75);
    expect(result.dimensions.playfulness).toBeGreaterThanOrEqual(65);
    expect(result.archetype.title).toBe("The Radiant Catalyst");
    expect(result.archetype.keyTraits).toContain("Expressive Catalyst");
    expect(result.archetype.compatibilityRating).toBeGreaterThanOrEqual(92);
    expect(result.quizAnswers.length).toBeGreaterThan(0);
  });

  it("computes distinct archetype for a deep introspective philosopher", () => {
    const philosopherAnswers = {
      q1: ["interesting_conversations"],
      q2: "listener_first",
      q3: 1, // zero tolerance for small talk
      q4: "ask_what_led_them",
      q5: "bookstore_cafe",
      q6: ["people_psychology", "books_writing"],
      q7: ["Thoughtful", "Calm", "Observant"],
      q8: ["memorable_conversation", "learned_something_new"],
      q9: ["welcome_call", "host_introduction"],
      q11: ["delhi"],
      q12: "vegetarian",
      q13: "no_allergies",
      q14: "alcohol_free_table",
      q15: ["quieter_setting"],
    };

    const result = calculateSocialProfile(philosopherAnswers);

    expect(result.dimensions.conversationDepth).toBeGreaterThanOrEqual(75);
    expect(result.dimensions.socialEnergy).toBeLessThan(45);
    expect(["The Deep Philosopher", "The Grounded Observer", "The Intimate Confidant"]).toContain(
      result.archetype.title
    );
    expect(result.archetype.seatingSynergy).toBeDefined();
    expect(result.archetype.conversationalGift).toBeDefined();
    expect(result.archetype.idealAmbience).toBeDefined();
  });

  it("computes distinct archetype for an adventurous explorer", () => {
    const explorerAnswers = {
      q1: ["refreshing_break", "thoughtfully_hosted_dinners"],
      q2: "one_or_two_first",
      q3: 3,
      q4: "share_respectfully",
      q5: "exploring_neighbourhood",
      q6: ["food_restaurants", "art_architecture", "science_tech", "music_live"],
      q7: ["Adventurous", "Curious", "Open"],
      q8: ["learned_something_new", "met_someone_again"],
      q9: ["clear_instructions"],
      q11: ["flexible_ncr"],
      q12: "non_vegetarian",
      q13: "no_allergies",
      q14: "no_preference",
      q15: ["nothing_at_present"],
    };

    const result = calculateSocialProfile(explorerAnswers);

    expect(result.dimensions.adventure).toBeGreaterThanOrEqual(72);
    expect(result.dimensions.curiosity).toBeGreaterThanOrEqual(65);
    expect(["The Epicurean Explorer", "The Polymathic Maker"]).toContain(result.archetype.title);
  });

  it("calculates group compatibility score with shared interests bonus", () => {
    const userA = {
      socialEnergy: 75,
      conversationDepth: 70,
      playfulness: 65,
      curiosity: 80,
      adventure: 70,
      sharedInterests: ["food_wine", "cinema_books"],
      dietary: "vegetarian",
      allergies: [],
      boundaries: [],
      preferredCity: "Delhi NCR",
    };

    const userB = {
      socialEnergy: 70,
      conversationDepth: 65,
      playfulness: 60,
      curiosity: 75,
      adventure: 65,
      sharedInterests: ["food_wine", "philosophy_psych"],
      dietary: "vegetarian",
      allergies: [],
      boundaries: [],
      preferredCity: "Delhi NCR",
    };

    const match = calculateGroupCompatibility(userA, userB);

    expect(match.compatible).toBe(true);
    expect(match.score).toBeGreaterThanOrEqual(75);
    expect(match.matchReason).toContain("food wine");
  });
});
